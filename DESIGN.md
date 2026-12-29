# Design system: AI From Zero

Every screen follows the RJ design system: the course app, the reading edition, the plan, the
worksheet and the Android app. The rules themselves live in the `rj-design-system` skill
(`CLAUDE.md` says so); this file says where they meet this code.

## Where things are
| File | What it is |
|---|---|
| `assets/rj/` | the system's tokens, parts and fonts, copied in by its own sync script. Never edited here |
| `src/shell.mjs` | what every page shares: the tokens, light or dark, the bar's icons |
| `src/frame.css` | the app's bar, side navigation and the shared parts of every screen but home |
| `src/home.css` | the home screen |
| `src/module.css` | the bar, controls and folds of the book, the plan and the worksheet |
| `src/styles.css`, `book/style.css`, and the sheets in `plan/build.mjs` and `worksheet/build.mjs` | each module's own layout. Colours, sizes and corners come from `--rj-` tokens; older names such as `--paper` are aliases of them |

## How this app uses it
- **A tool, not a site:** a solid bar and side navigation, no colour hero.
- **One accent at a time.** Plum, unless the person picked another of the six colours. Green, amber and red are states (done, take care, wrong) and always come with a word or a shape.
- **One filled button on a screen:** the next step. The rest are quiet pills.
- **One part at a time.** A page that is a list of large parts shows the list first and opens each part where it stands (`src/app/75-folds.js`). The glossary shows one letter, the listening list one week.
- **People choose the look** on `#/look` (`src/app/76-look.js`): colour, text size, spacing, light or dark, and calmer reading. It starts plum, light, medium and compact. The choice stays on the device (`rj-*` in the browser's storage), holds for all modules, and is set before the first paint by `THEME_HEAD` in `src/shell.mjs` through `window.rjLook` and `window.rjTheme`. The Android app's notifications take the colour too.
- **Write the token, never the number:** `var(--rj-s4)`, `var(--rj-t-s)`, `var(--rj-tap)`. A fixed `16px` does not follow the choice.
- **Everything you can press is 44px high under a finger** (48 in the Android app, 36 with a mouse in the compact look). Small text is 14px at the usual size. Code is the only place with another typeface.
- **Paper stays paper:** a certificate and a printed page use the light colours in both themes (`.rj-paper`).

## Known exception
Words inside drawings (figures and lab simulations) scale with the drawing, so on a phone some of
them are smaller than the page's own text, whatever size was chosen. The widest ones scroll sideways inside their own card instead.
