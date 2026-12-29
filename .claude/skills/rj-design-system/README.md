# RJ design system

A complete design system for websites, tools and phone apps, packed as a skill for Claude Code. In a project that has it, Claude builds new screens in this style and checks them. It also works without Claude: the styles are plain files, and the website shows every part.

## Put it in a project
Unzip so that this file is at `.claude/skills/rj-design-system/README.md`, and commit it. Committing matters if you use Claude Code on the web or on your phone: each session starts from the repository.

On your own computer you can put it in `~/.claude/skills/rj-design-system/` instead, and it is there in every project.

Or attach the zip to a Claude Code session and say:

> Unzip this into .claude/skills/ and commit it. Then add this line to CLAUDE.md: "All interface work follows the rj-design-system skill." Then restyle [screen] with it and show me before doing the rest.

A public repository makes these files public. They contain no private information: only the style, the example of an invented tool library, and your initials and name in SKILL.md.

## Use it
Ask as usual ("add a settings page"), or call it: `/rj-design-system restyle the dashboard`.

## Put its website online
The website is a folder of plain files with relative links. Upload it to any web host, in any folder. To make it again after a change:

```bash
node scripts/build-site.mjs website --zip rj-design-system.zip     # leave out --zip if there is no download
node scripts/sync.mjs <app>/assets/rj              # put the shared files into an app; add --check to see if they are current
```

## Use it in a phone app
`native/` has a kit each for SwiftUI, Jetpack Compose, React Native and Flutter. Read `references/mobile.md` first.

## Change it
| To change | Edit | Then run |
|---|---|---|
| A colour, size or corner | `assets/tokens.css` | `node scripts/build-all.mjs` |
| The colour themes, text sizes and spacing people can choose | the top of `scripts/build-look.mjs` | `node scripts/build-all.mjs` |
| A part's rules or example | `source/catalogue.mjs`, `source/details.mjs`, `source/parts/` | `node scripts/build-all.mjs` |
| How a part looks | `assets/components.css` | `node scripts/build-all.mjs`, then `node scripts/build-pictures.mjs <part>` |

Then make the website again, run `check-ui` on it, add a line to `CHANGELOG.md`, and copy the folder to the other projects.

## What is inside
| | |
|---|---|
| `SKILL.md` | What Claude reads first: the rules and the way of working |
| `references/` | Philosophy, foundations, components, patterns, phone apps, adapting to other stacks, sources |
| `assets/` | Tokens, components, behaviour, the Inter font, icons, drawings, templates for a website and an app |
| `dist/` | The same in one style file and one script, for bundlers and for copying |
| `native/` | Kits for iPhone, Android, React Native and Flutter, and `tokens.json` for design tools |
| `source/` | What the guide and the website are made from |
| `scripts/` | Checkers and builders. Only `check-ui` and `build-pictures` need something else: Playwright |

Inter is under the SIL Open Font License (`assets/fonts/inter-LICENSE.txt`), the icons come from Lucide under the ISC licence (`assets/icons-LICENSE.txt`).
