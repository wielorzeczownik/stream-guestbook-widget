<h1 align="center">Stream Guestbook Widget</h1>

<p align="center">
  <a href="https://github.com/wielorzeczownik/stream-guestbook-widget/actions/workflows/release.yml"><picture><source media="(prefers-color-scheme: dark)" srcset="https://img.shields.io/github/actions/workflow/status/wielorzeczownik/stream-guestbook-widget/release.yml?branch=main&style=flat-square&labelColor=2d333b&color=3fb950"/><source media="(prefers-color-scheme: light)" srcset="https://img.shields.io/github/actions/workflow/status/wielorzeczownik/stream-guestbook-widget/release.yml?branch=main&style=flat-square&color=2ea043"/><img src="https://img.shields.io/github/actions/workflow/status/wielorzeczownik/stream-guestbook-widget/release.yml?branch=main&style=flat-square&labelColor=2d333b&color=3fb950" alt="Build"/></picture></a> <a href="https://github.com/wielorzeczownik/stream-guestbook-widget/releases/latest"><picture><source media="(prefers-color-scheme: dark)" srcset="https://img.shields.io/github/v/release/wielorzeczownik/stream-guestbook-widget?style=flat-square&labelColor=2d333b&color=3fb950"/><source media="(prefers-color-scheme: light)" srcset="https://img.shields.io/github/v/release/wielorzeczownik/stream-guestbook-widget?style=flat-square&color=2ea043"/><img src="https://img.shields.io/github/v/release/wielorzeczownik/stream-guestbook-widget?style=flat-square&labelColor=2d333b&color=3fb950" alt="Najnowsze wydanie"/></picture></a> <a href="https://github.com/wielorzeczownik/stream-guestbook-widget/blob/main/LICENSE"><picture><source media="(prefers-color-scheme: dark)" srcset="https://img.shields.io/badge/License-MIT-3fb950?style=flat-square&labelColor=2d333b"/><source media="(prefers-color-scheme: light)" srcset="https://img.shields.io/badge/License-MIT-2ea043?style=flat-square"/><img src="https://img.shields.io/badge/License-MIT-3fb950?style=flat-square&labelColor=2d333b" alt="Licencja: MIT"/></picture></a>
  <br/>
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript"/>
  <a href="https://github.com/sigma-cw/widget-io"><img src="https://img.shields.io/badge/widget.io-compatible-3fb950?style=flat-square&labelColor=2d333b" alt="widget.io compatible"/></a>
  <img src="https://img.shields.io/badge/StreamElements-FEB800?style=flat-square&logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0iI2ZmZiIgZD0iTTEyIDJMMiA3bDEwIDUgMTAtNXoiLz48L3N2Zz4=&logoColor=white" alt="StreamElements"/>
  <img src="https://img.shields.io/badge/Twitch-9146FF?style=flat-square&logo=twitch&logoColor=white" alt="Twitch"/>
  <img src="https://img.shields.io/badge/YouTube-FF0000?style=flat-square&logo=youtube&logoColor=white" alt="YouTube"/>
  <img src="https://img.shields.io/badge/Kick-53FC18?style=flat-square&logo=kick&logoColor=black" alt="Kick"/>
</p>

<p align="center">
  <img src="https://raw.githubusercontent.com/wielorzeczownik/stream-guestbook-widget/main/assets/demo.webp" alt="Stream Guestbook Widget: animacja nakładki księgi gości w StreamElements" width="600"/>
</p>

<p align="center">🇬🇧 <a href="README.md">English</a> | 🇵🇱 Polski</p>

Księga gości na Twoim streamie. Widz wpisuje `!sign` albo odbiera nagrodę za punkty kanału, na ekranie otwiera się książka, a na stronie pojawia się jego pieczątka. Widget pamięta każdego, kto się wpisał, więc czat może sprawdzić, ile razy już tu był i kto wpada najczęściej.

Działa ze StreamElements na Twitchu, YouTube i Kicku.

## Instalacja

Pobierz zip pod swoje narzędzie z [Releases](https://github.com/wielorzeczownik/stream-guestbook-widget/releases/latest):

| Plik                                                                                                                                 | Do czego                                           |
| ------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------- |
| [guestbook-widgetio.zip](https://github.com/wielorzeczownik/stream-guestbook-widget/releases/latest/download/guestbook-widgetio.zip) | [widget.io](https://github.com/sigma-cw/widget-io) |
| [guestbook.zip](https://github.com/wielorzeczownik/stream-guestbook-widget/releases/latest/download/guestbook.zip)                   | własny widget StreamElements, wklejany ręcznie     |

W widget.io kliknij **Import** i wybierz zip.

W StreamElements rozpakuj zip, wejdź w **My Overlays**, **New Overlay**, **Add Widget**, **Custom Widget** i kliknij **Open Editor**. Wklej pliki do zakładek (`HTML.html`, `CSS.css`, `SCRIPT.js`, `FIELDS.json`), kliknij **Done** i zapisz.

Przycisk **Test animation** w edytorze pokaże animację bez pisania na czacie.

## Odpowiedzi na czacie

Żeby odpowiadać na czacie, widget potrzebuje tokenu JWT ze StreamElements. Skopiuj go z **Account**, **Channels** w [panelu StreamElements](https://streamelements.com/dashboard/account/channels) i wklej w **StreamElements JWT token**. Bez niego książka dalej się otwiera, widget po prostu nic nie pisze.

> [!WARNING]
> Token daje dostęp do całego konta StreamElements. Nie udostępniaj overlaya ani wyeksportowanego widgetu z wpisanym tokenem. Więcej w [SECURITY.md](SECURITY.md).

## Komendy

| Komenda         | Domyślnie              | Kto                                         |
| --------------- | ---------------------- | ------------------------------------------- |
| `!sign`         | wł. na YouTube i Kicku | wszyscy                                     |
| Punkty kanału   | wł., `Sign Guestbook`  | wszyscy, tylko Twitch                       |
| `!visits`       | wł.                    | wszyscy, pokazuje własny wynik              |
| `!visits @nick` | wł.                    | nadawca i moderatorzy                       |
| `!top`          | wł.                    | wszyscy                                     |
| `!reset @nick`  | wył.                   | nadawca i moderatorzy                       |
| `!reset`        | wył.                   | wszyscy, jeśli włączysz reset samego siebie |

Na Twitchu komenda jest domyślnie wyłączona, więc wpisać się można tylko punktami kanału. Włącz **Enable sign command on Twitch**, żeby działało jedno i drugie. Nazwa nagrody musi się zgadzać co do znaku z tą na Twitchu.

Każdy widz może się wpisać raz na stream. Przeładowanie widgetu albo przycisk **Reset stream session** zaczyna nowy. Nazwy komend zmienisz w polach.

**Clear all guestbook data** w edytorze kasuje wszystkich. Nie da się tego cofnąć.

## Znaczniki

Odpowiedzi na czacie przyjmują:

| Znacznik   | Zamienia się na                   |
| ---------- | --------------------------------- |
| `{name}`   | widza, który użył komendy         |
| `{target}` | widza wskazanego przez moderatora |
| `{count}`  | ile razy się wpisał               |
| `{list}`   | ranking, w **Top message**        |

## Ustawienia

Wszystko ustawiasz w polach widgetu w edytorze StreamElements. Liczby spoza zakresu są przycinane, więc widget zawsze się uruchomi.

<details>
<summary>Wszystkie pola</summary>

| Pole                                                       | Domyślnie                                               | Znaczenie                                                        |
| ---------------------------------------------------------- | ------------------------------------------------------- | ---------------------------------------------------------------- |
| **StreamElements JWT token**                               | _(puste)_                                               | potrzebny do odpowiedzi na czacie                                |
| **Display duration (seconds)**                             | `5`                                                     | jak długo książka jest otwarta, od `1` do `60`                   |
| **Flip speed**                                             | Normal                                                  | Slow trwa dwa razy dłużej, Fast o połowę krócej                  |
| **Sign command name**                                      | `sign`                                                  | bez `!`                                                          |
| **Enable sign command on Twitch**                          | wył.                                                    |                                                                  |
| **Enable sign command on other platforms (YouTube, Kick)** | wł.                                                     |                                                                  |
| **Enable Channel Points reward (Twitch only)**             | wł.                                                     |                                                                  |
| **Channel Points reward name (Twitch)**                    | `Sign Guestbook`                                        | dokładna nazwa z Twitcha, z wielkością liter                     |
| **Enable sign animation**                                  | wł.                                                     | wyłączone dalej liczy i odpisuje, ale nic nie pokazuje           |
| **Enable sign message in chat**                            | wł.                                                     |                                                                  |
| **Sign message**                                           | `@{name} signed the Guestbook for the {count} time!`    |                                                                  |
| **Streak reset after X days without signing**              | `7`                                                     | od `1` do `365`                                                  |
| **Enable reset command**                                   | wył.                                                    |                                                                  |
| **Allow users to reset themselves**                        | wył.                                                    | każdy widz może skasować swój wpis                               |
| **Reset command name**                                     | `reset`                                                 |                                                                  |
| **Reset message (self)**                                   | `@{name}, your Guestbook entry has been reset!`         |                                                                  |
| **Reset message (mod resets other)**                       | `@{target}'s Guestbook entry has been reset!`           |                                                                  |
| **Reset message (user not found)**                         | `@{target} hasn't signed the Guestbook yet!`            |                                                                  |
| **Enable visits command**                                  | wł.                                                     |                                                                  |
| **Enable visits animation**                                | wł.                                                     | wyłączone odpisuje na czacie bez otwierania książki              |
| **Visits command name**                                    | `visits`                                                |                                                                  |
| **Visits message (signed)**                                | `@{name}, you've signed the Guestbook {count} time(s)!` |                                                                  |
| **Visits message (never signed)**                          | `@{name}, you haven't signed the Guestbook yet!`        |                                                                  |
| **Visits message for mods checking others (signed)**       | `@{target} has signed the Guestbook {count} time(s)!`   |                                                                  |
| **Visits message for mods checking others (never)**        | `@{target} hasn't signed the Guestbook yet!`            |                                                                  |
| **Enable top command**                                     | wł.                                                     |                                                                  |
| **Top command name**                                       | `top`                                                   |                                                                  |
| **Number of top visitors to show**                         | `5`                                                     | od `1` do `20`                                                   |
| **Top message**                                            | `Top visitors: {list}`                                  |                                                                  |
| **Top message (nobody signed yet)**                        | `Nobody has signed the Guestbook yet!`                  |                                                                  |
| **Stamps per page**                                        | `6`                                                     | ile pieczątek mieści strona, zanim się przewróci, od `1` do `50` |
| **Cover color**                                            | `#1b1920`                                               |                                                                  |
| **Front cover texture (overrides color)**                  | _(puste)_                                               |                                                                  |
| **Back cover texture (overrides color)**                   | _(puste)_                                               |                                                                  |
| **Page color**                                             | `#ffffff`                                               |                                                                  |
| **Page texture (overrides page color)**                    | _(puste)_                                               |                                                                  |
| **Stamp color**                                            | `#1b1920`                                               |                                                                  |
| **Stamp texture (empty = circle)**                         | _(puste)_                                               | bez tekstury rysuje zwykłe kółko                                 |

</details>

## Budowanie

```bash
git clone https://github.com/wielorzeczownik/stream-guestbook-widget.git
cd stream-guestbook-widget
npm install
npm run build
```

`npm run dev` otwiera podgląd z panelem do wpisywania się jako testowy widz i sprawdzania wszystkich komend.

## Podziękowania

Animacja przewracania stron jest przerobiona z [CodePena Nayary Alves](https://codepen.io/diemoritat/pen/LKROYZ).
