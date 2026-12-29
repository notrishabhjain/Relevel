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
- **One accent, plum.** Green, amber and red are states (done, take care, wrong) and always come with a word or a shape.
- **One filled button on a screen:** the next step. The rest are quiet pills.
- **One part at a time.** A page that is a list of large parts shows the list first and opens each part where it stands (`src/app/75-folds.js`). The glossary shows one letter, the listening list one week.
- **Light by default, dark on request,** one choice for all modules (`rj-theme` in the browser's storage, set through `window.rjTheme`).
- **Everything you can press is 44px high,** text is 15px or more, and code is the only place with another typeface.
- **Paper stays paper:** a certificate and a printed page use the light colours in both themes (`.rj-paper`).

## Known exception
Words inside drawings (figures and lab simulations) scale with the drawing, so on a phone some of
them are smaller than 15px. The widest ones scroll sideways inside their own card instead.
