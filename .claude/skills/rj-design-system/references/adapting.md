# Using it in an existing app

First look: what styles, component library and theme switch are there, and how do pages get their CSS? Then pick **one** route and tell the user which.

| The app is | Route |
|---|---|
| New, or plain HTML, Astro, Rails, Django and so on | **A.** All files |
| Tailwind, shadcn/ui, or its own components | **B.** Tokens, mapped to the names it already uses |
| React Native, Flutter, Swift, Kotlin, email, slides | **C.** Native kits and rules |

Move screen by screen, whole screens at a time, starting with the most used. Don't change behaviour, routes or data while restyling. Show the user one finished screen before doing the rest.

## A. All files
Copy `assets/` (without the examples) to the static folder, keeping `fonts/` beside `tokens.css`. `class="rj"` on `<body>`, or on one container to convert a part at a time.
`components.css` is in the cascade layer `rj`, so the app's own unlayered rules win. If an old global rule (`button{…}`, a reset) spoils a part, put the old sheet in an earlier layer: `@layer old, rj; @import url(old.css) layer(old);`

## B. Tailwind and shadcn/ui
Import `tokens.css`, then map. Tailwind 4:
```css
@import "tailwindcss";
@import "./rj/tokens.css";
@import "./rj/look.css";
@custom-variant dark (&:where([data-theme=dark], [data-theme=dark] *));
@theme inline {
  --font-sans: var(--rj-font);
  --color-page: var(--rj-bg); --color-surface: var(--rj-surface); --color-surface-2: var(--rj-surface-2);
  --color-ink: var(--rj-text); --color-soft: var(--rj-muted);
  --color-brand: var(--rj-accent); --color-brand-ink: var(--rj-accent-ink); --color-brand-soft: var(--rj-accent-soft);
  --color-edge: var(--rj-line); --color-ok: var(--rj-ok); --color-warn: var(--rj-warn); --color-bad: var(--rj-bad);
  --text-sm: var(--rj-t-s); --text-base: var(--rj-t-m); --text-lg: var(--rj-t-l); --text-xl: var(--rj-t-xl);
  --text-2xl: var(--rj-t-2xl); --text-3xl: var(--rj-t-3xl); --text-4xl: var(--rj-t-4xl);
  --radius-md: var(--rj-r-m); --radius-lg: var(--rj-r-l); --radius-xl: var(--rj-r-xl);
}
```
Tailwind's own scale is already in steps of 4px; avoid the half steps (`p-1.5`, `gap-2.5`) and `text-xs`. To use `components.css` as well, set the order first: `@layer theme, base, rj, components, utilities;` and import it.

shadcn/ui: keep its components, give its variables these values, and delete its `.dark` colour block (or keep the class in step with `data-theme`):
```css
:root{
  --background:var(--rj-bg); --foreground:var(--rj-text); --card:var(--rj-surface); --card-foreground:var(--rj-text);
  --popover:var(--rj-surface); --popover-foreground:var(--rj-text); --primary:var(--rj-accent); --primary-foreground:var(--rj-accent-ink);
  --secondary:var(--rj-surface-2); --secondary-foreground:var(--rj-text); --muted:var(--rj-surface-2); --muted-foreground:var(--rj-muted);
  --accent:var(--rj-accent-soft); --accent-foreground:var(--rj-accent); --destructive:var(--rj-bad); --destructive-foreground:var(--rj-bad-ink);
  --border:var(--rj-line); --input:var(--rj-field); --ring:var(--rj-accent); --radius:14px;
}
```
Then change shape: buttons are pills 44 to 48px high, cards have no border and 28px corners, tabs look like `rj-seg`, labels are `--rj-t-s`, and errors sit beside the field.

## React, Vue, Angular, Svelte
The folder is also a package: `npm install ./rj-design-system` (or a private registry). Nothing else is installed with it.
```jsx
// once, where the app starts
import 'rj-design-system/rj.css';
import RJ from 'rj-design-system';
useEffect(() => { RJ.watch(); }, []);        // Vue: onMounted · Angular: ngAfterViewInit · Svelte: onMount

// anywhere: the markup from the guide, with your data in it
<ul className="rj-list">{loans.map((l) => <li key={l.id}><div>{l.tool}<small>Card {l.id}</small></div><span className="rj-status rj-status--ok">On time</span></li>)}</ul>
```
`RJ.watch()` wires up every part that is added later. On a server the import does nothing. Parts speak through events (`rj-pick`, `rj-sort`, `rj-date` and others, all bubbling, all in `ui.d.ts`): in React listen with a `ref` and `addEventListener`.

One owner for each piece of the page. If the framework holds the state (which tab, which rows), don't let `ui.js` hold it too: leave out the hook (`rj-tabs`, `rj-data`) and write that part as a component with the same classes and this behaviour:
- **Tabs:** `aria-selected`; `tabIndex` 0 on the chosen tab and -1 on the rest; arrows wrap; Home and End; panel `hidden`, focusable, `aria-labelledby`.
- **Menu:** `aria-expanded`; closes on Escape (focus back to the button), on choosing a link and on a tap outside.
- **Dialog:** native `<dialog>` with `showModal()`; named by its heading; focus returns to what opened it.
- **Error:** `aria-invalid`, message in the DOM beside the field with `role="alert"`, linked by `aria-describedby`; removed on input.
- **Theme:** `data-theme` on `<html>`, saved under one key, set before the first paint. The same goes for `data-colour`, `data-text` and `data-space`.

Tailwind writes `p-4` and `gap-3` as numbers of its own. To make them follow the choice, map them once in `@theme`: `--padding-4: var(--rj-s4)`, `--gap-3: var(--rj-s3)` and so on for `--margin-*` and `--space-*`.

Parts that add nodes of their own (`rj-data`, `rj-combo`, `rj-cal`, `rj-plot`, `rj-editor`) get a wrapper that renders once and is not drawn again: change their data through a new `key`.

## C. Phone apps, email, slides
| Target | Take |
|---|---|
| iPhone and iPad | `native/ios`: `RJTokens.swift`, `RJKit.swift` |
| Android | `native/android`: `RjTokens.kt`, `RjLook.kt`, `RjKit.kt` |
| React Native | `native/react-native`: `tokens.ts`, `kit.tsx` |
| Flutter | `native/flutter`: `rj_tokens.dart`, `rj_kit.dart` |
| Figma, Style Dictionary and other tools | `native/tokens.json`, in the Design Tokens format; `native/look.json` for the themes, text sizes and spacing |

Read `mobile.md` first. The kits hold what makes an app ours: theme, button, card, status, field, suggestion, and an example of how they sit together. Everything else is the platform's own part, coloured by the theme.
After changing `assets/tokens.css` run `node scripts/build-tokens.mjs`; it rewrites all of these files.
Email: start from `assets/example-email.html`. The values stand in the page itself, because mail programs read no variables. Slides: one point each, the title says it, figures large.

## Another product, another colour
The system is recognised by its shape, type and restraint as much as by plum. For a product with its own colour:
```bash
node scripts/make-theme.mjs "#0B6E4F" > brand.css      # load it after tokens.css; --plain keeps the greys, --font "…" changes the typeface
```
It writes accent, greys, soft grounds, both large backgrounds and the dark theme, measures each pair and moves the colour until it can be read. Then run the checks. Don't change type sizes, corners or the state colours.

## Many sites, one system
- One folder is the source. Every site takes a copy with `scripts/sync.mjs` or the package, never edits it, and its build runs `sync.mjs --check`.
- What a site needs on top stays in its own style file, written with the tokens. If a second site needs the same thing, it belongs in the system.
- Versions: the last number is a repair, the middle one adds, the first one changes something that exists. `CHANGELOG.md` says what to do.
