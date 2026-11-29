import Tixyel from '@tixyel/streamelements';
import {
  animate,
  type AnimationPlaybackControls,
  type AnimationSequence,
  stagger,
} from 'motion';

import type { Config } from '@/types';

// cover feels heavier so it flips slower than content pages
const COVER_SPEED_MULTIPLIER = 1.5;
const PAGE_SPEED_MULTIPLIER = 0.4;
const PAGE_STAGGER_MULTIPLIER = 0.2;

// the book is set down first, pages start moving once it lies flat
const ANIM_START_DELAY = 0.9;
const PRE_STAMP_PAUSE = 0.3;
const POST_STAMP_PAUSE = 0.3;
const POST_OPEN_PAUSE = 0.6;
const POST_HIDE_CLEANUP_DELAY = 0.5;

const CARRIED: Record<string, [string | number, string | number]> = {
  '--shift': ['140px', '0px'],
  '--turn': ['-6deg', '0deg'],
  '--lift': [0.5, 0],
  '--tilt': ['14deg', '0deg'],
};
const SET_DOWN_S = 0.9;
const SET_DOWN_EASE = [0.22, 1, 0.36, 1] as const; // fast in, long gentle stop
const PICK_UP_S = 0.7;
const PICK_UP_EASE = [0.5, 0, 0.75, 0] as const;
// share of the pick-up spent crouching before the book starts to move
const ANTICIPATION = 0.3;

// Squash and stretch --squash > 0 flattens the book, < 0 stretches it.
// crouch first (anticipation), then stretch on the way out
const PICK_UP_SQUASH = [0, 0.05, -0.05];
// an impact (cover slam, stamp) runs through the whole book
const THUD = 0.05;
const THUD_S = 0.35;
const THUD_TIMES = [0, 0.25, 0.6, 1];
const STAMP_HIT_S = 0.35; // matches the stamp-hit keyframes in index.scss

const carriedToTable = (): Record<string, (string | number)[]> =>
  Object.fromEntries(
    Object.entries(CARRIED).map(([key, [carried, onTable]]) => [
      key,
      [carried, onTable],
    ])
  );
const tableToCarried = (): Record<string, (string | number)[]> =>
  Object.fromEntries(
    Object.entries(CARRIED).map(([key, [carried, onTable]]) => [
      key,
      [onTable, onTable, carried],
    ])
  );

// the page is a chain of strips, each tilted by --page-bend
// against the previous one, so the free edge trails the spine and slaps down
const PAGE_STRIPS = 6;
const PAGE_BEND_KEYFRAMES = ['0deg', '7deg', '0deg', '2deg', '0deg'];
const PAGE_BEND_TIMES = [0, 0.4, 0.8, 0.9, 1];
const PAGE_BEND_EASE = ['easeIn', 'easeInOut', 'easeOut', 'easeIn'] as const;
// hard cover is heavy: slow start, falls flat, small rebound off the pages
const COVER_KEYFRAMES = ['180deg', '0deg', '4deg', '0deg'];
const COVER_TIMES = [0, 0.75, 0.87, 1];
const COVER_EASE = ['easeIn', 'easeOut', 'easeIn'] as const;

// a guestbook has an empty page after the last signature, so the right side
// never ends on the bare cover
const BLANK_LEAVES = 1;

type BookQueueItem = {
  count: number;
  visit?: boolean;
  onDone?: () => void;
};

class Book {
  private readonly wrapper: HTMLDivElement | null;
  private readonly list: HTMLUListElement | null;
  private readonly queue: InstanceType<
    typeof Tixyel.modules.useQueue<BookQueueItem>
  >;
  private activeSequence: AnimationPlaybackControls | undefined = undefined;

  constructor(private readonly config: Config) {
    this.config = config;
    this.wrapper = document.getElementById('wrapper') as HTMLDivElement | null;
    this.list = document.getElementById('book') as HTMLUListElement | null;
    this.queue = new Tixyel.modules.useQueue<BookQueueItem>({
      processor: async ({ value: { count, visit, onDone } }) => {
        await (visit ? this.showVisit(count) : this.showSign(count));
        onDone?.();
      },
    });
    this.applyStyles();
  }

  private applyStyles(): void {
    const { config } = this;
    const root = document.documentElement;
    root.style.setProperty('--cover-color', config.coverColor);
    root.style.setProperty(
      '--cover-texture-front',
      config.coverTextureFront ? `url(${config.coverTextureFront})` : 'none'
    );
    root.style.setProperty(
      '--cover-texture-back',
      config.coverTextureBack ? `url(${config.coverTextureBack})` : 'none'
    );
    root.style.setProperty('--page-color', config.pageColor);
    root.style.setProperty(
      '--page-texture',
      config.pageTexture ? `url(${config.pageTexture})` : 'none'
    );
    root.style.setProperty(
      '--stamp-texture',
      config.stampTexture ? `url(${config.stampTexture})` : 'none'
    );
    // texture handles the color already, border would just double up
    root.style.setProperty(
      '--stamp-color',
      config.stampTexture ? 'transparent' : config.stampColor
    );
  }

  private cancelPending(): void {
    this.activeSequence?.stop();
    this.activeSequence = undefined;
  }

  private getPage(item: HTMLDivElement | HTMLLIElement): HTMLDivElement | null {
    return item.querySelector<HTMLDivElement>('.book__page');
  }

  private reset(): void {
    const pageItemsToRemove =
      this.list?.querySelectorAll<HTMLLIElement>(
        '.book__list-item:not(:first-child):not(:last-child)'
      ) ?? [];
    for (const pageItem of pageItemsToRemove) pageItem.remove();

    for (const selector of [
      '.book__list-item:first-child',
      '.book__list-item:last-child',
    ]) {
      const cover = this.list?.querySelector<HTMLDivElement>(selector);
      if (!cover) continue;
      const page = this.getPage(cover);
      if (!page) continue;
      cover.classList.remove('is-flipped');
      page.style.removeProperty('--page-rotate');
    }
  }

  private getItems(): HTMLLIElement[] {
    return [
      ...(this.list?.querySelectorAll<HTMLLIElement>(
        ':scope > .book__list-item'
      ) ?? []),
    ];
  }

  // higher index = closer to front cover
  private setZIndices(): void {
    const items = this.getItems();
    for (const [index, item] of items.entries()) {
      item.style.zIndex = String(items.length - index);
    }
  }

  private createContentPage(): HTMLLIElement {
    const template = document.getElementById(
      'page-template'
    ) as HTMLTemplateElement;
    return (template.content.cloneNode(true) as DocumentFragment).querySelector(
      '.book__list-item'
    ) as HTMLLIElement;
  }

  private getGridLayout(stampsPerPage: number): {
    columnCount: number;
    rowCount: number;
  } {
    let columnCount = 1;
    for (let divisor = 2; divisor <= Math.sqrt(stampsPerPage); divisor++) {
      if (stampsPerPage % divisor === 0) columnCount = divisor;
    }
    return { columnCount, rowCount: stampsPerPage / columnCount };
  }

  private getStampClass(
    stampIndex: number,
    count: number,
    shouldMarkNew: boolean
  ): string {
    if (stampIndex >= count) return 'book__stamp book__stamp--empty';
    return shouldMarkNew && stampIndex === count - 1
      ? 'book__stamp book__stamp--new'
      : 'book__stamp book__stamp--filled';
  }

  // shouldMarkNew highlights the last stamp slot for the stamp-drop animation
  private buildPages(count: number, shouldMarkNew = true): void {
    const { stampsPerPage } = this.config;

    const contentPageItems =
      this.list?.querySelectorAll<HTMLElement>(
        '.book__list-item:not(:first-child):not(:last-child)'
      ) ?? [];
    for (const pageItem of contentPageItems) pageItem.remove();

    const backCover = this.list?.querySelector<HTMLElement>(
      '.book__list-item:last-child'
    );

    // each leaf = front + back face
    const STAMPS_PER_LEAF = 2 * stampsPerPage;
    const totalLeaves = Math.max(1, Math.ceil(count / STAMPS_PER_LEAF));

    // largest divisor <= sqrt gives the most square grid layout
    const { columnCount, rowCount } = this.getGridLayout(stampsPerPage);

    for (let leafIndex = 0; leafIndex < totalLeaves; leafIndex++) {
      const pageElement = this.createContentPage();
      const faces: [HTMLElement, number][] = [
        [
          pageElement.querySelector<HTMLElement>(
            ':scope .book__page-face--front .book__stamps'
          )!,
          0,
        ],
        [
          pageElement.querySelector<HTMLElement>(
            ':scope .book__page-face--back .book__stamps'
          )!,
          stampsPerPage,
        ],
      ];

      for (const [grid, faceOffset] of faces) {
        grid.style.setProperty('--cols', String(columnCount));
        grid.style.setProperty('--rows', String(rowCount));

        for (let stampSlot = 0; stampSlot < stampsPerPage; stampSlot++) {
          const stampIndex =
            leafIndex * STAMPS_PER_LEAF + faceOffset + stampSlot;
          const stamp = document.createElement('div');
          stamp.className = this.getStampClass(
            stampIndex,
            count,
            shouldMarkNew
          );
          grid.append(stamp);
        }
      }

      this.splitIntoStrips(pageElement);

      this.insertLeaf(pageElement, backCover);
    }

    // the blank leaf only flips with the back cover as one block, so it stays
    // a single rigid sheet without strips
    for (let blankIndex = 0; blankIndex < BLANK_LEAVES; blankIndex++) {
      const blank = this.createContentPage();
      blank.classList.add('book__list-item--blank');
      this.insertLeaf(blank, backCover);
    }

    this.setZIndices();
  }

  private prepareFlip(item: HTMLElement, items: HTMLElement[]): void {
    item.classList.add('is-flipped');
    // `items.length + indexOf` guarantees this page sits above the entire
    // unflipped stack regardless of how many pages are left
    item.style.zIndex = String(items.length + items.indexOf(item) + 1);
  }

  private pageEls(items: HTMLLIElement[]): HTMLDivElement[] {
    return items
      .map((item) => this.getPage(item))
      .filter((page): page is HTMLDivElement => page !== null);
  }

  private insertLeaf(
    leaf: HTMLLIElement,
    backCover?: HTMLElement | null
  ): void {
    if (backCover) {
      this.list?.insertBefore(leaf, backCover);
    } else {
      this.list?.append(leaf);
    }
  }

  private splitLeaves(items: HTMLLIElement[]): {
    used: HTMLLIElement[];
    blanks: HTMLLIElement[];
  } {
    const leaves = items.slice(1, -1);
    const isBlank = (leaf: HTMLLIElement): boolean =>
      leaf.classList.contains('book__list-item--blank');
    return {
      used: leaves.filter((leaf) => !isBlank(leaf)),
      blanks: leaves.filter((leaf) => isBlank(leaf)),
    };
  }

  // A hard flip
  private blockFlip(
    block: HTMLLIElement[],
    items: HTMLLIElement[],
    startAt: number,
    duration: number
  ): AnimationSequence {
    const pages = this.pageEls(block);
    if (pages.length === 0) return [];
    return [
      [
        () => {
          for (const item of block) {
            item.classList.add('is-flipped');
            item.style.zIndex = String(3 * items.length - items.indexOf(item));
          }
        },
        { at: startAt },
      ],
      [
        pages,
        { '--page-rotate': COVER_KEYFRAMES },
        { at: startAt, duration, times: COVER_TIMES, ease: [...COVER_EASE] },
      ],
      // the moment the hard cover hits the pages
      ...this.thud(startAt + duration * COVER_TIMES[1]),
      [
        () => {
          for (const item of block) this.prepareFlip(item, items);
        },
        { at: startAt + duration / 2 },
      ],
    ];
  }

  private paperFlip(
    items: HTMLLIElement[],
    startAt: number,
    duration: number,
    staggerS: number
  ): AnimationSequence {
    const pages = this.pageEls(items);
    if (pages.length === 0) return [];
    return [
      [
        pages,
        { '--page-rotate': ['180deg', '0deg'] },
        {
          at: startAt,
          duration,
          ease: 'easeInOut',
          delay: stagger(staggerS),
        },
      ],
      [
        pages,
        { '--page-bend': PAGE_BEND_KEYFRAMES },
        {
          at: startAt,
          duration: duration * 1.4,
          times: PAGE_BEND_TIMES,
          ease: [...PAGE_BEND_EASE],
          delay: stagger(staggerS),
        },
      ],
    ];
  }

  // Each strip holds a full copy of both faces, shifted so only its own
  // slice shows. Strips nest, so every joint adds one more --page-bend.
  private splitIntoStrips(item: HTMLLIElement): void {
    const page = this.getPage(item);
    if (!page) return;
    const faces = [...page.children] as HTMLElement[];
    page.style.setProperty('--strips', String(PAGE_STRIPS));

    let parent: HTMLElement = page;
    for (let stripIndex = 0; stripIndex < PAGE_STRIPS; stripIndex++) {
      const strip = document.createElement('div');
      strip.className = 'book__strip';
      strip.style.setProperty('--strip', String(stripIndex));
      for (const face of faces) {
        const clip = document.createElement('div');
        clip.className = face.classList.contains('book__page-face--front')
          ? 'book__strip-face book__strip-face--front'
          : 'book__strip-face book__strip-face--back';
        clip.append(face.cloneNode(true));
        strip.append(clip);
      }
      parent.append(strip);
      parent = strip;
    }
    for (const face of faces) face.remove();
  }

  private setDown(): AnimationSequence {
    if (!this.list) return [];
    return [
      [
        this.list,
        carriedToTable(),
        { at: 0, duration: SET_DOWN_S, ease: [...SET_DOWN_EASE] },
      ],
    ];
  }

  private pickUp(startAt: number): AnimationSequence {
    if (!this.list) return [];
    return [
      [
        this.list,
        { ...tableToCarried(), '--squash': PICK_UP_SQUASH },
        {
          at: startAt,
          duration: PICK_UP_S,
          times: [0, ANTICIPATION, 1],
          ease: [...PICK_UP_EASE],
        },
      ],
    ];
  }

  private thud(impactAt: number): AnimationSequence {
    if (!this.list) return [];
    return [
      [
        this.list,
        { '--squash': [0, THUD, -THUD * 0.35, 0] },
        { at: impactAt, duration: THUD_S, times: THUD_TIMES },
      ],
    ];
  }

  private showSign(count: number): Promise<void> {
    const { flipSpeed, stampsPerPage, displayDuration } = this.config;
    return new Promise((resolve) => {
      this.cancelPending();
      this.reset();
      this.buildPages(count);

      const items = this.getItems();
      const frontCover = items[0];
      const { used: contentPages, blanks } = this.splitLeaves(items);
      const backCover = items[items.length - 1];

      const COVER_S = COVER_SPEED_MULTIPLIER * flipSpeed; // cover flips slower
      const QUICK_S = PAGE_SPEED_MULTIPLIER * flipSpeed; // content pages flip fast
      const STAGGER_S = PAGE_STAGGER_MULTIPLIER * flipSpeed;

      this.wrapper?.classList.add('is-visible');

      const STAMPS_PER_LEAF = 2 * stampsPerPage;
      // if the new stamp is on the back face, flip all pages, otherwise the last leaf stays half-open
      const isNewStampOnBack = (count - 1) % STAMPS_PER_LEAF >= stampsPerPage;
      const pagesToFlip = isNewStampOnBack
        ? contentPages
        : contentPages.slice(0, -1);
      // Pages that weren't flipped open still need to be flipped during close
      const remainingPages = contentPages.slice(pagesToFlip.length);

      const seq: AnimationSequence = [
        ...this.setDown(),
        ...this.blockFlip([frontCover], items, ANIM_START_DELAY, COVER_S),
      ];

      // Flip content pages with a small stagger so they fan out slightly
      for (const [index, pageItem] of pagesToFlip.entries()) {
        seq.push([
          () => {
            this.prepareFlip(pageItem, items);
          },
          { at: ANIM_START_DELAY + COVER_S + index * STAGGER_S },
        ]);
      }
      seq.push(
        ...this.paperFlip(
          pagesToFlip,
          ANIM_START_DELAY + COVER_S,
          QUICK_S,
          STAGGER_S
        )
      );

      // wait for the last page flip before slamming the stamp
      const stampAt =
        ANIM_START_DELAY +
        COVER_S +
        pagesToFlip.length * STAGGER_S +
        (pagesToFlip.length > 0 ? QUICK_S : 0) +
        PRE_STAMP_PAUSE;

      seq.push(
        [
          () =>
            this.list
              ?.querySelectorAll<HTMLElement>('.book__stamp--new')
              .forEach((stamp) => stamp.classList.add('is-stamping')),
          { at: stampAt },
        ],
        ...this.thud(stampAt + STAMP_HIT_S / 2)
      );

      const closeAt = stampAt + POST_STAMP_PAUSE + displayDuration / 1000;
      // closing lifts the whole right stack with the back cover in one go
      seq.push(
        ...this.blockFlip(
          [...remainingPages, ...blanks, backCover],
          items,
          closeAt,
          COVER_S
        )
      );

      const hideAt = closeAt + COVER_S + STAGGER_S;

      seq.push(
        [() => this.wrapper?.classList.remove('is-visible'), { at: hideAt }],
        ...this.pickUp(hideAt),
        [
          () => {
            this.reset();
            resolve();
          },
          { at: hideAt + POST_HIDE_CLEANUP_DELAY },
        ]
      );

      this.activeSequence = animate(seq);
    });
  }

  private showVisit(count: number): Promise<void> {
    const { flipSpeed } = this.config;
    return new Promise((resolve) => {
      this.cancelPending();
      this.reset();
      this.buildPages(count, false);

      const items = this.getItems();
      const frontCover = items[0];
      const { used: contentPages, blanks } = this.splitLeaves(items);
      const backCover = items[items.length - 1];

      const QUICK_S = PAGE_SPEED_MULTIPLIER * flipSpeed;
      const STAGGER_S = PAGE_STAGGER_MULTIPLIER * flipSpeed;

      this.wrapper?.classList.add('is-visible');

      // Front cover first, then all remaining pages staggered together
      const seq: AnimationSequence = [
        ...this.setDown(),
        ...this.blockFlip([frontCover], items, ANIM_START_DELAY, QUICK_S),
      ];

      for (const [index, pageItem] of contentPages.entries()) {
        seq.push([
          () => {
            this.prepareFlip(pageItem, items);
          },
          { at: ANIM_START_DELAY + QUICK_S + index * STAGGER_S },
        ]);
      }
      seq.push(
        ...this.paperFlip(
          contentPages,
          ANIM_START_DELAY + QUICK_S,
          QUICK_S,
          STAGGER_S
        ),
        ...this.blockFlip(
          [...blanks, backCover],
          items,
          ANIM_START_DELAY + QUICK_S + contentPages.length * STAGGER_S,
          QUICK_S
        )
      );

      // Brief pause after all pages are open, then just disappear
      const hideAt =
        ANIM_START_DELAY +
        QUICK_S +
        (contentPages.length + 1) * STAGGER_S +
        QUICK_S +
        POST_OPEN_PAUSE;

      seq.push(
        [() => this.wrapper?.classList.remove('is-visible'), { at: hideAt }],
        ...this.pickUp(hideAt),
        [
          () => {
            this.reset();
            resolve();
          },
          { at: hideAt + POST_HIDE_CLEANUP_DELAY },
        ]
      );

      this.activeSequence = animate(seq);
    });
  }

  enqueueSign(count: number, onDone?: () => void): void {
    this.queue.enqueue({ count, onDone });
  }

  enqueueVisit(count: number, onDone?: () => void): void {
    this.queue.enqueue({ count, visit: true, onDone });
  }
}

const state: { instance?: Book } = {};

export function init(config: Config): void {
  state.instance = new Book(config);
}

export function queueSign(count: number, onDone?: () => void): void {
  state.instance!.enqueueSign(count, onDone);
}

export function queueVisit(count: number, onDone?: () => void): void {
  state.instance!.enqueueVisit(count, onDone);
}
