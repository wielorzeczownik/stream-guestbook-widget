<h1 align="center">Stream Guestbook Widget</h1>

<p align="center">
  <a href="https://github.com/wielorzeczownik/stream-guestbook-widget/actions/workflows/release.yml"><picture><source media="(prefers-color-scheme: dark)" srcset="https://img.shields.io/github/actions/workflow/status/wielorzeczownik/stream-guestbook-widget/release.yml?branch=main&style=flat-square&labelColor=2d333b&color=3fb950"/><source media="(prefers-color-scheme: light)" srcset="https://img.shields.io/github/actions/workflow/status/wielorzeczownik/stream-guestbook-widget/release.yml?branch=main&style=flat-square&color=2ea043"/><img src="https://img.shields.io/github/actions/workflow/status/wielorzeczownik/stream-guestbook-widget/release.yml?branch=main&style=flat-square&labelColor=2d333b&color=3fb950" alt="Build"/></picture></a> <a href="https://github.com/wielorzeczownik/stream-guestbook-widget/releases/latest"><picture><source media="(prefers-color-scheme: dark)" srcset="https://img.shields.io/github/v/release/wielorzeczownik/stream-guestbook-widget?style=flat-square&labelColor=2d333b&color=3fb950"/><source media="(prefers-color-scheme: light)" srcset="https://img.shields.io/github/v/release/wielorzeczownik/stream-guestbook-widget?style=flat-square&color=2ea043"/><img src="https://img.shields.io/github/v/release/wielorzeczownik/stream-guestbook-widget?style=flat-square&labelColor=2d333b&color=3fb950" alt="Latest Release"/></picture></a> <a href="https://github.com/wielorzeczownik/stream-guestbook-widget/blob/main/LICENSE"><picture><source media="(prefers-color-scheme: dark)" srcset="https://img.shields.io/badge/License-MIT-3fb950?style=flat-square&labelColor=2d333b"/><source media="(prefers-color-scheme: light)" srcset="https://img.shields.io/badge/License-MIT-2ea043?style=flat-square"/><img src="https://img.shields.io/badge/License-MIT-3fb950?style=flat-square&labelColor=2d333b" alt="License: MIT"/></picture></a>
  <br/>
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript"/>
  <a href="https://github.com/sigma-cw/widget-io"><img src="https://img.shields.io/badge/widget.io-compatible-3fb950?style=flat-square&labelColor=2d333b" alt="widget.io compatible"/></a>
  <img src="https://img.shields.io/badge/StreamElements-FEB800?style=flat-square&logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0iI2ZmZiIgZD0iTTEyIDJMMiA3bDEwIDUgMTAtNXoiLz48L3N2Zz4=&logoColor=white" alt="StreamElements"/>
  <img src="https://img.shields.io/badge/Twitch-9146FF?style=flat-square&logo=twitch&logoColor=white" alt="Twitch"/>
  <img src="https://img.shields.io/badge/YouTube-FF0000?style=flat-square&logo=youtube&logoColor=white" alt="YouTube"/>
  <img src="https://img.shields.io/badge/Kick-53FC18?style=flat-square&logo=kick&logoColor=black" alt="Kick"/>
</p>

<p align="center">
  <img src="https://raw.githubusercontent.com/wielorzeczownik/stream-guestbook-widget/main/assets/demo.webp" alt="Stream Guestbook Widget demo: guestbook overlay animation in StreamElements" width="600"/>
</p>

<p align="center">🇬🇧 English | 🇵🇱 <a href="README.pl.md">Polski</a></p>

A guestbook for your stream. Viewers type `!sign` or redeem a Channel Points reward, a book flips open on screen and their signature gets stamped on a page. The widget remembers everyone who signed, so chat can check how many times they've been here and who visits the most.

Works with StreamElements on Twitch, YouTube and Kick.

## Installation

Download the zip for where you're putting it from [Releases](https://github.com/wielorzeczownik/stream-guestbook-widget/releases/latest):

| File                                                                                                                                 | For                                                |
| ------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------- |
| [guestbook-widgetio.zip](https://github.com/wielorzeczownik/stream-guestbook-widget/releases/latest/download/guestbook-widgetio.zip) | [widget.io](https://github.com/sigma-cw/widget-io) |
| [guestbook.zip](https://github.com/wielorzeczownik/stream-guestbook-widget/releases/latest/download/guestbook.zip)                   | a StreamElements custom widget, pasted in by hand  |

For widget.io, click **Import** and pick the zip.

For StreamElements, extract the zip, then go to **My Overlays**, **New Overlay**, **Add Widget**, **Custom Widget** and click **Open Editor**. Paste each file into its tab (`HTML.html`, `CSS.css`, `SCRIPT.js`, `FIELDS.json`), click **Done** and save.

Hit **Test animation** in the editor to see it without going to chat.

## Chat replies

To answer in chat the widget needs your StreamElements JWT token. Copy it from **Account**, **Channels** in the [StreamElements dashboard](https://streamelements.com/dashboard/account/channels) and paste it into **StreamElements JWT token**. Without it the book still opens, the widget just stays quiet in chat.

> [!WARNING]
> The token unlocks your whole StreamElements account. Don't share the overlay or an exported widget with it filled in. See [SECURITY.md](SECURITY.md).

## Commands

| Command         | Default                 | Who                                  |
| --------------- | ----------------------- | ------------------------------------ |
| `!sign`         | on for YouTube and Kick | everyone                             |
| Channel Points  | on, `Sign Guestbook`    | everyone, Twitch only                |
| `!visits`       | on                      | everyone, shows their own count      |
| `!visits @user` | on                      | broadcaster and mods                 |
| `!top`          | on                      | everyone                             |
| `!reset @user`  | off                     | broadcaster and mods                 |
| `!reset`        | off                     | everyone, if self reset is turned on |

On Twitch the sign command is off by default so Channel Points is the only way in. Turn on **Enable sign command on Twitch** to allow both. The reward name has to match the one on Twitch exactly.

Each viewer can sign once per stream. Reloading the widget, or the **Reset stream session** button, starts a new one. Command names can be changed in the fields.

**Clear all guestbook data** in the editor wipes everyone. There's no undo.

## Text

Chat replies take these placeholders:

| Placeholder | Becomes                             |
| ----------- | ----------------------------------- |
| `{name}`    | the viewer who ran the command      |
| `{target}`  | the viewer a mod named              |
| `{count}`   | how many times they've signed       |
| `{list}`    | the ranking, in the **Top message** |

## Configuration

Everything is set in the widget's fields in the StreamElements editor. Numbers outside the allowed range are clamped, so the widget always starts.

<details>
<summary>All fields</summary>

| Field                                                      | Default                                                 | Meaning                                         |
| ---------------------------------------------------------- | ------------------------------------------------------- | ----------------------------------------------- |
| **StreamElements JWT token**                               | _(empty)_                                               | needed for chat replies                         |
| **Display duration (seconds)**                             | `5`                                                     | how long the book stays open, `1` to `60`       |
| **Flip speed**                                             | Normal                                                  | Slow is twice as long, Fast is half             |
| **Sign command name**                                      | `sign`                                                  | without the `!`                                 |
| **Enable sign command on Twitch**                          | off                                                     |                                                 |
| **Enable sign command on other platforms (YouTube, Kick)** | on                                                      |                                                 |
| **Enable Channel Points reward (Twitch only)**             | on                                                      |                                                 |
| **Channel Points reward name (Twitch)**                    | `Sign Guestbook`                                        | exact Twitch name, capitals included            |
| **Enable sign animation**                                  | on                                                      | off still counts and replies, but shows nothing |
| **Enable sign message in chat**                            | on                                                      |                                                 |
| **Sign message**                                           | `@{name} signed the Guestbook for the {count} time!`    |                                                 |
| **Streak reset after X days without signing**              | `7`                                                     | `1` to `365`                                    |
| **Enable reset command**                                   | off                                                     |                                                 |
| **Allow users to reset themselves**                        | off                                                     | lets any viewer wipe their own entry            |
| **Reset command name**                                     | `reset`                                                 |                                                 |
| **Reset message (self)**                                   | `@{name}, your Guestbook entry has been reset!`         |                                                 |
| **Reset message (mod resets other)**                       | `@{target}'s Guestbook entry has been reset!`           |                                                 |
| **Reset message (user not found)**                         | `@{target} hasn't signed the Guestbook yet!`            |                                                 |
| **Enable visits command**                                  | on                                                      |                                                 |
| **Enable visits animation**                                | on                                                      | off replies in chat without opening the book    |
| **Visits command name**                                    | `visits`                                                |                                                 |
| **Visits message (signed)**                                | `@{name}, you've signed the Guestbook {count} time(s)!` |                                                 |
| **Visits message (never signed)**                          | `@{name}, you haven't signed the Guestbook yet!`        |                                                 |
| **Visits message for mods checking others (signed)**       | `@{target} has signed the Guestbook {count} time(s)!`   |                                                 |
| **Visits message for mods checking others (never)**        | `@{target} hasn't signed the Guestbook yet!`            |                                                 |
| **Enable top command**                                     | on                                                      |                                                 |
| **Top command name**                                       | `top`                                                   |                                                 |
| **Number of top visitors to show**                         | `5`                                                     | `1` to `20`                                     |
| **Top message**                                            | `Top visitors: {list}`                                  |                                                 |
| **Top message (nobody signed yet)**                        | `Nobody has signed the Guestbook yet!`                  |                                                 |
| **Stamps per page**                                        | `6`                                                     | stamps on a page before it flips, `1` to `50`   |
| **Cover color**                                            | `#1b1920`                                               |                                                 |
| **Front cover texture (overrides color)**                  | _(empty)_                                               |                                                 |
| **Back cover texture (overrides color)**                   | _(empty)_                                               |                                                 |
| **Page color**                                             | `#ffffff`                                               |                                                 |
| **Page texture (overrides page color)**                    | _(empty)_                                               |                                                 |
| **Stamp color**                                            | `#1b1920`                                               |                                                 |
| **Stamp texture (empty = circle)**                         | _(empty)_                                               | a plain circle when empty                       |

</details>

## Building from source

```bash
git clone https://github.com/wielorzeczownik/stream-guestbook-widget.git
cd stream-guestbook-widget
npm install
npm run build
```

`npm run dev` opens a local preview with a panel for signing as a test user and running every command.

## Credits

The book flip is adapted from a [CodePen by Nayara Alves](https://codepen.io/diemoritat/pen/LKROYZ).
