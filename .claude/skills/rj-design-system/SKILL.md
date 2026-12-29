---
name: rj-design-system
description: The RJ design system - look, components, page and app layouts, phone apps, UX rules and writing style for Rishabh Jain's products. Use whenever you build, restyle or review any user interface in this project (web page, web app, dashboard, form, landing page, iPhone, Android, React Native or Flutter app, widget, email or slide), choose colours, type, spacing or layout, or write interface text, even if the design system is not mentioned.
---

# RJ design system

Warm plum on pale lilac unless the person picks another colour, one typeface, soft white surfaces, colour that means something, and one view at a time.
It should look like a product people pay for: calm, exact, quick to read.

## Before you design
Settle these three from the request and the code. Ask only if the answer would change the work.
1. **Who opens this, and what do they need first?** That goes first and largest.
2. **Is it a site, a tool or a phone app?** A site has a colour hero and floating navigation. A tool has a solid bar and panes, and no hero. A phone app has tabs at the bottom, one job per screen, and no hero either.
3. **What does the app already use?** Read `references/adapting.md` before adding files to an existing codebase. Never run two design systems side by side on one screen.

## How to build
1. Put `assets/tokens.css`, `look.css`, `components.css`, `ui.js` and `fonts/` where the app serves static files, then use `class="rj"` on `<body>`. In React, Vue or Tailwind follow `references/adapting.md`: there the tokens and rules carry over, and `components.css` is optional. For a native app read `references/mobile.md` and take the kit from `native/`.
2. Start from the closest finished page: `assets/templates/website/` (17 pages), `assets/templates/app/` (11 pages) or `assets/example-phone.html`. E-mail: `assets/example-email.html`.
3. Find the part in `references/components.md`, then read only its group in `references/components/`. There are 169 parts: search the guide for other names of a thing before you build one (the names other systems use are in it). If it is really missing, compose it from tokens in the same manner. Don't import a look from another library.
4. Check it (below), look at the screens yourself, then say what you checked.

## Rules that are never traded
- **One accent at a time.** Plum, unless the person chose another of the six themes. Every other colour is a category (`rj-hue-*`) or a state (ok, warn, bad). A colour never appears as decoration.
- **No raw values.** Colours, sizes and corners come from `--rj-` tokens. Text and spacing follow what the person chose, so a fixed `16px` or `font-size: 15px` is a mistake: write `var(--rj-s4)`, `var(--rj-t-s)`.
- **People choose the look.** Every app has a "Look" page in its settings: colour, text size, spacing, light or dark, kept on the device and applied before the first paint. It starts at plum, medium and compact, so that much fits on a screen. The part is called `prefs`; see "The look people choose" in `references/foundations.md`.
- **One view at a time.** No long scroll. Several parts means a segmented control, folds or panes. The main task is never more than two taps away.
- **Glass is for floating navigation only**, and nearly solid: words on it read over anything that scrolls by. White words only at the very top of a colour hero. Content sits on solid surfaces, grouped by space and not by lines and boxes.
- **State is a word and a shape**, never colour alone.
- **Everything can be tapped and tabbed.** Controls are 44px high or more under a finger (48 on Android; with a mouse the compact look goes down to 36), whatever can be dragged can also be tapped, the focus ring stays, fields have visible labels, and an error sits beside its field until it is fixed.
- **Light by default**, dark on request, both correct. Dark is a deep shade of the theme, never black.
- **People decide.** Software suggests, says why and from where, and takes no for an answer in the same place.
- **On a phone, the platform decides how things work.** Back, sheets, pickers and text size are the phone's own.
- **Honest.** No invented numbers, quotes, logos or people. No drawing of a figure that is not real.
- **Plain words**, sentence case, nothing that goes stale.

Not this system: black with teal, flat blue on white, gradients on ordinary cards, a hero with empty space, three identical icon cards in a row, percentage bars for skills, logo walls, carousels that move by themselves, all-caps labels, emoji as icons, stock photos of people.

## Read when needed
| File | When |
|---|---|
| `references/philosophy.md` | Deciding what a screen is for, what goes first, how it should read |
| `references/foundations.md` | Colour, type, space, layout, motion, dark, icons, drawings, charts, accessibility, languages, own colour |
| `references/components.md` | Which part for which content; then one file per group with markup, rules, and iPhone and Android names |
| `references/patterns.md` | Whole pages and tasks: tools, forms, search, sign-in, payment, booking, documents, tracking, complaints, account |
| `references/mobile.md` | Any phone app, on the web or native: tabs, screens, sheets, permissions, offline, tablets |
| `references/adapting.md` | Existing apps, Tailwind, shadcn/ui, React, Vue, Angular, npm, native kits, another colour, many sites |
| `references/sources.md` | Where a rule comes from, what is retired elsewhere, what others call a part |

## Check before you say it is done
```bash
node <skill>/scripts/sync.mjs <app>/assets/rj                       # copy the shared files in, or --check that they are current; never edit them there
node <skill>/scripts/check-css.mjs src/                          # values that are off the system
node <skill>/scripts/check-ui.mjs http://localhost:3000/ …       # real pages, every state (needs Playwright)
```
`check-ui` opens the menu, each tab, popover, fold and dialog at 390, 820 and 1280px in both themes and measures contrast against the actual pixels,
target size, sideways scroll, headings and names. Give it every page you touched, and add `--shots <folder>` to look at the result.
A checker that found nothing to check says so; that is a failure. It cannot see states it cannot reach (after a login, after a failed save):
open those yourself. If you could not run a check, say so. Native apps: build them, then go through the list at the end of `mobile.md`.
