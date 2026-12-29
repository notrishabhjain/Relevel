# Foundations
Values live in `assets/tokens.css`. This file says how to use them.

## Colour
| Token | Light | Dark | Use |
|---|---|---|---|
| `--rj-bg` | #F5F3F6 | #241B2B | Page |
| `--rj-surface` | #FFFFFF | #33283C | Cards, fields, menus |
| `--rj-surface-2` | #EAE6ED | #43364E | Tracks, grey buttons, columns of a board |
| `--rj-tint` | #FBE4EF | #4B1C35 | Callout |
| `--rj-text` / `--rj-muted` / `--rj-faint` | #1E1A22 / #5E5866 / #6A6373 | #F4F0F6 / #C9C0D1 / #B5ABBF | Main, secondary, placeholder text |
| `--rj-accent`, `-hover`, `-ink`, `-soft` | #A8316F | #FFA9D0 | Links, the main action, the chosen item |
| `--rj-line`, `--rj-field` | #DFDAE3, #857C90 | #4A3B55, #9A89A8 | Divider; edge of a field (3:1) |
| `--rj-ok`, `--rj-warn`, `--rj-bad` + `-soft` | green, amber, red | lighter | States, with a word and a shape |

**Amount.** Most of a screen is page, surface and text. Accent appears on the one main action, links and the chosen item. If three things are in the accent, two are wrong.

**Categories.** `rj-hue-rose`, `-vermilion`, `-bronze`, `-green`, `-blue`, `-indigo`. Give one to each project, team or product line and keep it everywhere.
The class sets `--rj-h1`/`--rj-h2` (gradient under white text), `--rj-hue` (text on a surface) and `--rj-hue-soft` (fill). On `<body>` it recolours the accent of
the whole page. More than six categories: use grey chips and words. Don't use green, bronze or vermilion as a category beside ok, warn and bad in the same list: choose rose, blue or indigo there.

**Glass.** Only what floats over content and belongs to navigation: the site bar and the phone tab bar. It is nine tenths solid, so words on it can always be read, and it turns fully solid when the visitor asks for less transparency. White text on it only at the very top of a colour hero, on dark glass.

**Gradients** belong to heroes (`rj-sunset`, `rj-dusk`), category tiles and the closing panel. Text sits on the dark plum side; anything on the bright side gets a solid card or `rj-hero-panel`.

## Type
Inter, one family (bundled, SIL Open Font License). Hierarchy comes from size and weight, not from more fonts.
| Token | Size | Use |
|---|---|---|
| `--rj-t-4xl` | 38 to 64px | Page title |
| `--rj-t-3xl` | 32 to 48px | Hero title, section title |
| `--rj-t-2xl` | 26 to 34px | Title of a view, large figures |
| `--rj-t-xl` | 22 to 24px | Card group, dialog title |
| `--rj-t-l` | 18 to 20px | Lead, card title |
| `--rj-t-m` | 16px | Body |
| `--rj-t-s` | 14px | Labels, hints, captions. The smallest text there is |

Body and small are at the size Medium, where every app starts. The headings are at Large; at Medium they are 6% smaller.

Headings 650 to 700, tight: letter-spacing -.02em to -.036em and line-height 1.04 to 1.2 as size grows. Body 1.5. Reading width 62 to 68 characters.
Headings go down one level at a time; the size is a class, the level is the structure. Figures that line up use `rj-num`.

## Space
Write the token, never the number: `--rj-s1` … `--rj-s20`. Roomy is 4, 8, 12, 16, 20, 24, 32, 40, 48, 56, 80; compact, where every app starts, is 4, 6, 8, 12, 14, 16, 24, 28, 36, 40, 56. Closer means related. The numbers below are for roomy.
- 4 to 8 inside a control or between a title and its line; 12 to 16 between items of a group; 24 to 40 between groups; 32 to 56 above and below a section.
- Card padding 20 to 28. Page width 1120px with a gutter of 16 to 32.
- Equal things get equal space. If a gap looks wrong, fix the grouping before the number.

## Layout
One page width, one gutter, and grids that decide for themselves how many columns fit.
| Window | What happens |
|---|---|
| under 620px | One column. Tables become cards, side navigation becomes a path |
| 620 to 860px | Two columns where things are short |
| from 860px | Navigation beside the content, split layouts, three columns |
| from 1120px | The page stops growing; the space goes to the sides |

- `rj-wrap` holds the width and the gutter; `rj-sec` the space above and below a section.
- `rj-grid` for equal things, `rj-split` for one wide and one narrow, `rj-row` for things in a line, `rj-stack` for things below each other. Nothing else is needed.
- Parts ask how much room they have, not which device it is. Test at 320, 390, 820 and 1280px, and at 200% zoom.
- `rj-dense` on a table or a form makes everything closer, for people who work in it all day. With a finger it stays large.

## Corners and depth
Pill for buttons, chips and navigation; 40 hero and closing panel; 28 cards; 20 folds, tables and callouts; 14 fields; 10 small things. A corner inside a corner is smaller.
Depth is surface on page. A shadow only on what floats (navigation, menu, dialog) or on a card under the pointer. No borders around cards.

## Motion
| Time | For |
|---|---|
| .15s | A press, a colour change |
| .2s to .3s | A fold, a switch, a message |
| .35s to .45s | A sheet, a tile that lifts |

Everything uses `--rj-ease`: quick at first, soft at the end. Motion shows where something came from and where it went. Things respond; nothing moves by itself. With reduced motion everything is instant. The page itself never slides: a link goes straight to its place, and a row of cards moves one card per swipe.

## Dark
Same system, other values. Set by the visitor and remembered. Drawings on coloured tiles stay the same. Check both themes every time, including open menus and dialogs.

Visitors who ask their device for more contrast, less transparency, less motion or their own colours get them: `components.css` follows all four.

## Icons
24px grid, 1.8 stroke, round ends, `currentColor`, no fill. An icon alone needs an `aria-label`; beside a word it is `aria-hidden="true"`.
All of them are in `icons.svg`: `<svg class="rj-icon" aria-hidden="true"><use href="/rj/icons.svg#drill"/></svg>`. The shapes come from Lucide (ISC licence, in the folder). `rj-icon--l` is 32px.
One meaning for one icon in the whole product. If people need a legend, use the word.

## Drawings
Twelve small scenes for empty pages, results and first steps, in `drawings.svg`. They take their colours from the page, so they are right in dark and in your own colour.
Flat shapes that show the idea: a shelf with one empty place, a queue. True to the facts, or plainly decorative (`aria-hidden="true"`). One that says something gets `role="img"` and an `aria-label`. No stock illustration, no 3D, no photo of a person as decoration.

## Charts
Four colours in a fixed order, `--rj-c1` to `--rj-c4`: they can be told apart with every kind of colour vision, in light and in dark. A fifth series becomes “other”, or a second chart.
- The title says what the chart shows, in a sentence: “May is the busiest month”.
- One axis. Bars start at zero. Names stand at the line, not only in a legend.
- Every chart can open its numbers as a table. That is also what a screen reader gets.

## Accessibility
The goal is WCAG 2.2, level AA. The checks in this package measure what a machine can measure; the rest needs people.
| What | How it is kept |
|---|---|
| Contrast | 4.5:1 for all text, 3:1 for edges of fields and for icons that carry meaning |
| Touch | 44px or more under a finger; 36px is enough with a mouse in a wide window; 8px between neighbours |
| Keyboard | Everything works without a mouse; the focus ring is always visible, 3px |
| Screen reader | Real elements first, then `aria-`. Changes are announced once, politely |
| Not by colour alone | A state is a word, a shape and a colour |
| Zoom | 200% without loss, 400% in one column |
| Movement | None when people ask for less |
| Reading | 14px at the usual size, 13px only when somebody picks Small, 1.5 line height, up to 68 characters in a line |

Before a release: go through the main task with the keyboard only, once with a screen reader, once at 200%, and once with somebody who has never seen it.

## Languages
Set `lang` on `<html>` and, for a passage in another language, on the passage. Spacing uses start and end, so `dir="rtl"` turns the whole layout; arrows turn with it, clocks and ticks do not.
Indian scripts, Arabic, Hebrew, Chinese, Japanese and Korean use the font of the device, with more line height where the script needs it. Leave a third more room than English needs. Never put words in a picture.

## The look people choose
Load `look.css` after `tokens.css`. It has three choices, set on `<html>`; light and dark stay `data-theme`.
| Attribute | Values | Without it |
|---|---|---|
| `data-colour` | `indigo`, `blue`, `teal`, `green`, `graphite` | plum |
| `data-text` | `small` 15 and 13px, `large` 17 and 15px, `xlarge` 20 and 17.5px | medium, 16 and 14px |
| `data-space` | `roomy` | compact |

- The part "Look and reading settings" (`prefs`) is the finished settings page; `ui.js` keeps the choice and sets it on every page. `RJ.look()` reads it, `RJ.look({ colour: 'teal' })` sets it.
- Keep it on the device, not in the account: a phone and a desk screen want different sizes. Set it before the first paint, with the small script in the page frame.
- A theme changes the page, the surfaces, the text, the lines and the accent. States, hues, charts and the app icon stay, because they mean something.
- Large with roomy is the look of version 3.1. Without `look.css` the page has that look and no choices.
- Check a page in the look that needs most room as well: `check-ui.mjs --look teal,xlarge,roomy <address>`.
- Another theme: one line in `THEMES` in `scripts/build-look.mjs`, then `build-all`. It is measured for contrast in light and dark, and the build stops if a pair cannot be read.

## Your own colour
One colour in, a full set out, light and dark: `node scripts/make-theme.mjs "#0B6E4F" > brand.css`, loaded after `tokens.css`. It takes the place of plum as the usual colour, so name that choice after your product. Each pair of text and ground is measured, and the colour is moved until it can be read. Green, amber and red for states stay as they are.
Change values only through the tokens, never in a part. Then every new version of the system can be taken as it is.

## Every value
The names are the same everywhere: in CSS, in the native kits and in `native/tokens.json` for design tools.
