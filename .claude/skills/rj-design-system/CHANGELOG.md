# Changes

## 3.2.0
- People choose the look: six colour themes (plum, indigo, blue, teal, green, graphite), four text sizes, compact or roomy, each with light and dark. New file `look.css`, loaded after `tokens.css`; every theme is measured for contrast.
- It starts more compact: body text 16px instead of 17, smaller gaps, 36px controls with a mouse. Under a finger everything stays 44px or more. Large with roomy brings the 3.1 look back, and so does leaving out `look.css`.
- The part "Reading settings" is now "Look and reading settings", with colour and spacing. `RJ.look()` reads and sets the choice.
- Spacing in `components.css` comes from the tokens, so every part follows the choice.
- Android: `RjLook.kt`, and `RjTheme` takes `palette`, `text` and `fit`. `native/look.json` has the values for all other platforms.
- `check-ui.mjs --look teal,xlarge,roomy` checks a page in any look.

## 3.1.0
- Words in a drawing follow the 15px rule like all others: `rj-dt` is 15px, and `check-ui.mjs` measures them on the screen. `rj-dt--small` no longer makes them smaller.
- The line chart draws amounts below zero, and names every point when there are five or fewer.
- Bar chart: on a phone the name stands above its bar, so a long value is never cut. Flow: `rj-flow--short` keeps two columns on a phone.

## 3.0.0
- 169 parts instead of 67, so that whole public services and business tools can be built from it. Compared name by name with nine government systems (UX4G, USWDS, GOV.UK, NHS, Ministry of Justice, DSFR, SGDS, Canada, Utrecht): `source/coverage.mjs`, checked by a script.
- Every part has a picture, a numbered explanation, when to use it and when not, a good and a bad example, its states, options, keys, and its names elsewhere.
- 194 icons, 12 drawings, four chart colours, charts that draw themselves from a table.
- Two complete templates: a website of 17 pages and an app of 11, made only of parts. An e-mail.
- Your own colour: `scripts/make-theme.mjs`, measured for contrast in light and dark.
- Links go straight to their place. The smooth scroll of 2.x dragged people past everything in between; it is gone, and a row of cards moves one card per swipe.
- The website can be part of a larger site: `build-site.mjs --home` adds the way back.
- A package for bundlers: `dist/`, types, `RJ.watch()` for React, Vue, Angular and Svelte.
- Right-to-left languages, Indian and Arabic scripts, reader settings for size, spacing, contrast, links and motion.
- New guides: 13 patterns for services (eligibility, documents, payment, booking, complaints and others), layout, accessibility, languages, charts.

Coming from 2: nothing was renamed. `rj-sunset` and `rj-dusk` now take their colours from `--rj-g1` to `--rj-g7`.

## 2.1.0
- Eight parts that first proved themselves on a real site: figures and labelled facts, piece of work, decision, evidence map, time to scale, result squares, certificates, diagram and flow.
- An address with a copy button for the closing panel. An empty `data-copy` copies the address of the page.
- A `data-group` with nothing left after filtering hides, heading and all.
- The floating bar changes its colours at once instead of fading: halfway through the fade its words could not be read.
- A message is never hidden behind an open dialog.
- `check-ui.mjs` waits until the page is still before it compares colours with the picture.
- `scripts/sync.mjs` puts the shared files into an app and says when they are out of date.

## 2.0.0
- Phone apps: a guide, web parts, an example app, and kits for SwiftUI, Jetpack Compose, React Native and Flutter.
- 59 parts in all. New among them: menus, search, choice with search, files, switches, sheets, progress, side navigation, conversation, suggestions and others.
- A website made from the same source as the guide.
- Tokens for design tools, in the Design Tokens format.
- The floating bar takes its normal colours as soon as the page moves, and its glass is nearly solid. In version 1 white words could end up on a white card.
- Follows the visitor's wish for more contrast and less transparency.

## 1.0.0
- First version: tokens, the basic web parts, two examples, two checkers.
