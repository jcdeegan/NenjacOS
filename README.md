# NenjacOS

An operating system from the Nenjac Universe.
Molougney Microsystems — *One Step Ahead.*™

**To run it:** open `index.html` in a browser. No build step, no server, no
dependencies. It works from `file://`.

---

## What this is

NenjacOS is a functional fictional operating system — a real desktop
environment (windows, filesystem, apps, games, settings) whose entire software
ecosystem, user base and internet exist inside the Nenjac Universe.

It is not a Windows XP clone. The design brief was: *what if the optimistic
computer design of 2002–2008 had kept evolving instead of being replaced by
flat minimalism.* The result is the **Aquagloss** design language — glossy,
dimensional, wet-looking chrome, with the show's flat vector characters
sitting inside it like stickers.

---

## Architecture

Classic scripts and a single global namespace (`window.N`), deliberately —
ES modules do not load from `file://`, and this needs to open by
double-clicking.

```
index.html                 the only entry point; declares script load order

src/css/
  tokens.css               design system: palette, gloss recipes, elevation,
                           type, motion, and all 6 themes
  controls.css             every widget primitive (buttons, inputs, menus,
                           scrollbars, progress, tooltips, empty states)
  window.css               window chrome, titlebars, resize handles, snapping
  shell.css                desktop, taskbar, launcher, tray, notifications,
                           boot, login, lock, screensaver, shutdown, BSOD
  apps.css                 per-application skins

src/core/
  kernel.js                event bus, persistent storage, utilities,
                           the SVG icon factory
  vfs.js                   persistent virtual filesystem (C: and D:)
  wm.js                    window manager — drag, resize, snap, z-order
  registry.js              app catalogue, install state, settings
  ui.js                    menus, dialogs, notifications, tooltips, sound
  users.js                 user accounts
  ambient.js               periodic in-character events
  eggs.js                  global easter eggs
  shell.js                 desktop shell + boot sequence (loads last)

src/data/
  characters.js            52 canonical characters, tiered by prominence
  lore.js                  system identity, release history, companies,
                           hardware, wallpapers
  social.js                posts, chat logs, videos, albums, email
  web.js                   the fictional internet (12 sites + wiki)

src/apps/                  one file per application
src/games/                 one file per game
assets/                    characters, backgrounds, props, audio

EASTER_EGGS.txt            developer documentation — 30 eggs, fully specified.
                           NOT reachable from inside the OS.
NENJACOS_CANON.md          invented canon. Read before adding anything.
```

### Load order matters

`data → kernel → vfs → wm → registry → ui → users → ambient → world data →
apps → games → eggs → shell`

`shell.js` is last because it boots the system. `eggs.js` is second to last
because it wraps shell functions once a session starts.

### Adding an application

1. Add an entry to `APPS` in `src/core/registry.js` (name, tagline, company,
   version, category, icon, description). Set `preinstalled: true` only if it
   should ship with the OS — otherwise it appears in The Depot.
2. Create `src/apps/yourapp.js` and call
   `N.apps.register('yourapp', function (win, args) { … })`.
3. Add the `<script>` tag to `index.html`.

The window is created for you. Append your UI to `win.content`.

### Useful APIs

```js
N.vfs.read(path) / .write(path, content) / .list(dir) / .remove(path)
N.wm.open({ title, icon, width, height })
N.ui.dialog / .alert / .confirm / .prompt / .notify / .menu / .menubar
N.apps.launch(id) / .install(id) / .uninstall(id)
N.settings.get(key) / .set(key, value) / .unlock(eggId)
N.chars.get(id) / .img(id, variant) / .tier(1, 2)
N.sound.play('startup' | 'notify' | 'error' | …)
N.on(event, fn) / N.emit(event, data)
```

---

## What persists

Files, settings, theme, wallpaper, installed programs, chat messages,
game high scores, Shoort watch count, and every easter egg discovered.
All in `localStorage` under `nenjacos.v7.*`.

`Bezel → Advanced` can restore factory files or erase everything.

---

## Verifying changes

There is a smoke test that boots the whole OS against a hand-rolled DOM in
Node — no browser, no npm packages needed. It launches all 29 apps, visits
every website, exercises the filesystem, runs every Backtalk command, fires
every easter egg, and checks that every referenced character and asset
actually resolves on disk.

```
cd tools && node smoke.js
```

Run it after any significant change. It exits non-zero on any error.

---

## Keyboard

| Key | Action |
|---|---|
| `Ctrl+Esc` / `Meta` | Launcher |
| `Alt+Tab` | Cycle windows |
| `Alt+F4` | Close window |
| `F2` | Screenshot → Pictures |
| `F5` | Refresh desktop |
| `F11` | Lock screen |
| `Ctrl+Alt+Del` | Redwing Vitals |

---

## Current state

29 applications across 9 categories, 19 preinstalled and 10 installable.
3 playable games. 12 websites. 52 characters. 30 documented easter eggs.
6 themes, 14 wallpapers.

Working: window management with edge snapping, persistent filesystem with a
functioning Recycle Bin, a paint program with flood fill and unlimited undo,
a word processor, a presentation tool with a present mode, a step sequencer,
a browser over a fictional internet, an app store with real install/uninstall,
a terminal with 40+ commands, and a synthesised system sound scheme.

See `NENJACOS_CANON.md` before extending anything, and update
`EASTER_EGGS.txt` whenever you hide something.
