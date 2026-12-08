import '@styles/development-panel.scss';

import Tixyel from '@tixyel/streamelements';

import { queueSign, queueVisit } from '@/book';
import { COMMAND_PREFIX } from '@/constants';
import { signedThisStream, storage } from '@/storage';
import type { Config } from '@/types';

function getName(): string {
  const input = document.getElementById(
    'development-username'
  ) as HTMLInputElement | null;
  const name = input?.value.trim() ?? '';
  return name === '' ? 'TestUser' : name;
}

function emulateCommand(
  platform: 'twitch' | 'youtube',
  name: string,
  message: string,
  isBroadcaster = false
): void {
  if (platform === 'twitch') {
    Tixyel.Local.emulate.twitch.message({
      name,
      userId: name.toLowerCase(),
      message,
      // "broadcaster" badge satisfies the isModOrBroadcaster check in helpers.ts
      badges: isBroadcaster ? 'broadcaster' : [],
    });
  } else {
    Tixyel.Local.emulate.youtube.message({
      name,
      userId: name.toLowerCase(),
      message,
    });
  }
}

function emulateChannelPoints(name: string, rewardName: string): void {
  Tixyel.Local.emulate.send('onEventReceived', {
    provider: 'twitch',
    listener: 'event',
    event: {
      type: 'channelPointsRedemption',
      data: {
        amount: 1,
        quantity: 1,
        avatar: '',
        message: '',
        username: name.toLowerCase(),
        displayName: name,
        providerId: name.toLowerCase(),
        redemption: rewardName,
      },
    },
  } as unknown as Parameters<
    typeof Tixyel.Local.emulate.send<'onEventReceived'>
  >[1]);
}

function renderGuests(): void {
  const container = document.querySelector('#development-panel-guests');
  if (!container) return;

  const guests = Object.values(storage.data.guests).sort(
    (guestA, guestB) => guestB.count - guestA.count
  );
  container.replaceChildren();

  if (guests.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'development-panel__empty';
    empty.textContent = 'no guests yet';
    container.append(empty);
    return;
  }

  for (const [index, guest] of guests.entries()) {
    const row = document.createElement('div');
    row.className = 'development-panel__guest-row';
    const name = document.createElement('span');
    name.textContent = `${index + 1}. ${guest.displayName}`;
    const count = document.createElement('span');
    count.className = 'development-panel__guest-count';
    count.textContent = `×${guest.count}`;
    row.append(name, count);
    container.append(row);
  }
}

function command(name: string, target?: string): string {
  const base = `${COMMAND_PREFIX}${name}`;
  return target ? `${base} @${target}` : base;
}

// fallback to 1 so the animation runs even with an empty guestbook
function guestCount(): number {
  return Object.keys(storage.data.guests).length || 1;
}

export function initDevelopmentPanel(config: Config): void {
  // the guest list re-renders after storage picks up the emulated event
  const thenRender = (run: () => void) => () => {
    run();
    setTimeout(renderGuests, 50);
  };

  const buttons: Record<string, () => void> = {
    'development-sign-youtube': thenRender(() =>
      emulateCommand('youtube', getName(), command(config.signCommandName))
    ),
    'development-sign-twitch': thenRender(() =>
      emulateCommand('twitch', getName(), command(config.signCommandName))
    ),
    'development-sign-points': thenRender(() =>
      emulateChannelPoints(getName(), config.signRewardName)
    ),
    'development-visits-self': () =>
      emulateCommand('youtube', getName(), command(config.visitsCommandName)),
    'development-visits-other': () =>
      emulateCommand(
        'twitch',
        'Streamer',
        command(config.visitsCommandName, getName()),
        true
      ),
    'development-reset-other': thenRender(() =>
      emulateCommand(
        'twitch',
        'Streamer',
        command(config.resetCommandName, getName()),
        true
      )
    ),
    'development-top': () =>
      emulateCommand(
        'twitch',
        'Streamer',
        command(config.topCommandName),
        true
      ),
    'development-anim-sign': () => queueSign(guestCount()),
    'development-anim-visits': () => queueVisit(guestCount()),
    'development-reset-session': () => signedThisStream.clear(),
    'development-clear-all': () => {
      storage.update({ guests: {}, visits: {} });
      signedThisStream.clear();
      renderGuests();
    },
  };
  for (const [id, run] of Object.entries(buttons)) {
    document.getElementById(id)?.addEventListener('click', run);
  }

  renderGuests();
}
