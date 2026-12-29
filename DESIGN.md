# Design System: AI From Zero

> The interface is moving to the RJ design system (`rj-design-system` skill; shared files in
> `assets/rj`, this app's additions in `src/home.css`). The home screen has moved. What follows
> describes the screens that have not.

One system for the course app, the reading edition, the plan, the worksheet and
the Android app. Written in the DESIGN.md form used by Google's Stitch skills
(`google-labs-code/stitch-skills`), so it can be handed to a design agent.

## 1. Visual theme and atmosphere
A calm study tool. Daily-app density, mostly symmetric, restrained motion. The
text is the product: surfaces stay out of its way, and each screen has one thing
to do next.

## 2. Colour palette and roles
| Name | Light | Dark | Role |
|---|---|---|---|
| Canvas | `#FAFAFA` | `#0F0F11` | page background |
| Surface | `#FFFFFF` | `#17171A` | cards, panels |
| Sunk | `#F4F4F5` | `#202024` | chips, tracks, wells |
| Ink | `#18181B` | `#EDEDEF` | headings and text |
| Ink 2 | `#3F3F46` | `#C4C4CB` | supporting text |
| Muted | `#63636B` | `#9A9AA3` | labels, metadata |
| Hairline | `#E4E4E7` | `#2E2E34` | borders, dividers |
| Ink blue | `#2B55C9` | `#93ADF0` | the one accent: the next action, where you are, links |
| Done green | `#17704F` | `#56C596` | finished, verified. Never decoration |
| Failure red | `#B3342B` | `#F07F75` | errors and failure marks only |

## 3. Typography
Geist for everything, Geist Mono for code and measured numbers, both served from
`assets/fonts`. Headings are 600 with tight tracking (-0.022em to -0.03em).
Body is 16px or more, measure about 66 characters. No italic standfirsts.

## 4. Components
- **Buttons:** 8px radius. One filled (ink blue) per view; others are hairline
  outlines. Pressing moves 1px down.
- **Cards:** 12px radius, 1px hairline, almost no shadow. No card inside a card.
- **Sidebar:** one quiet list. The current page has a pale blue row.
- **Hero:** a flat panel, words left, picture in a sunk well. No gradients.
- **Icons:** 1.8px line icons from `src/figs.js`. No emoji as interface.
- **Focus ring:** 2px ink blue, always visible to keyboard users.

## 5. Layout
Single column on phones with no sideways scroll. Touch targets 40px or more.
Space separates groups before borders do.

## 6. Motion
Short and functional (under 0.4s), transform and opacity only, off under
`prefers-reduced-motion`.

## 7. Do not
Cream paper with serif headlines; a second accent; gradient or dark hero
banners; pill-shaped outlined nav items; pure black; glows; invented numbers.
