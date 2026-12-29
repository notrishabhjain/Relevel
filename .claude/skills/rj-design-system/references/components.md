# Components
169 parts in plain HTML. Class names start with `rj-`; a variant is `rj-btn--primary`. `ui.js` runs the parts marked JS.
Find the part here, then read only its file in `components/`. See them working on the website, or in the examples in `assets/`.

## Page frame
```html
<html lang="en">
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="/rj/tokens.css"><link rel="stylesheet" href="/rj/look.css"><link rel="stylesheet" href="/rj/components.css">
  <script>try{var l=localStorage,h=document.documentElement;if(l.getItem('rj-theme')==='dark')h.setAttribute('data-theme','dark');['colour','text','space'].forEach(function(k){var v=l.getItem('rj-'+k);if(v)h.setAttribute('data-'+k,v)})}catch(e){}</script>
  <script src="/rj/ui.js" defer></script>
</head>
<body class="rj">
  <a class="rj-skip" href="#main">Skip to content</a>
  <main id="main">
    <section class="rj-sec"><div class="rj-wrap">
      <div class="rj-sec-head"><h2 class="rj-sec-title">Four collections</h2><p class="rj-lead">One sentence.</p></div>
    </div></section>
  </main>
</body>
```
The inline line stops a white flash in dark. Another storage name: `<html data-theme-key="myapp-theme">`, and change the inline line to match. `rj-no-print` keeps something off paper.

## Which part for which content
| You have | Use |
|---|---|
| Two to five views of one subject | Tabs |
| Six or more pages in one section | Side navigation, with the path on a phone |
| Questions, rules, extra detail | Folds |
| Items people open or act on | List |
| One thing's names and values | Facts |
| Values to compare across rows | Table |
| Amounts to compare | Bar chart |
| Then and now | Before and now |
| Items by status | Board |
| A process | Stages |
| A handful of projects or products | Tiles, one hue each, the most important one wide |
| Five to twelve small equal things | Sliding row |
| Two to four headline numbers | Facts in a hero, figures elsewhere |
| A share of something measured | Meter, with the number written out |
| Something the reader must not miss | Callout; for the whole page, banner |
| A decision | Dialog |
| A side task | Sheet |
| Less common actions | Menu |
| "It worked" | Toast |
| A problem with a field | Error beside the field |
| Something a machine proposes | Suggestion |

## Actions: `components/actions.md`
| Part | Use |
|---|---|
| Button | To do something. One primary per view; grey is the ordinary button, not a disabled one. |
| Link | To go somewhere. In a sentence it is underlined; alone on its line it stands without one and gets an icon that says what kind it is. |
| Icon button | For a well-known action where words do not fit: close, more, search, theme. |
| Button group | For two to four actions of the same kind on the same thing. |
| Toggle buttons | For settings of a view that are on or off at once: bold, wrap, show names. |
| Menu | For three to eight less common actions, or to choose a sort order. |
| Split button | When one choice is right most of the time and a few others are close to it. |
| Toolbar | For actions on what is selected. It appears with the selection and says how many. |
| Floating action | On a phone, for the one thing people came to add. It is a full button with words. |
| Copy | For a number, an address or a command people take somewhere else. |
| Share | To send a page to someone. It opens the phone’s own share sheet, or copies the address. |
| Edit in place | To change one short value where it stands, without opening a form. |
| Command search | In a tool people use all day: every page and action one search away. |
| Quick exit | On pages that could put someone in danger if they were seen. It hides the page at once and opens a harmless one. |
| Back to top | On a page longer than four screens that cannot be split. |

## Navigation: `components/navigation.md`
| Part | Use |
|---|---|
| Floating navigation | On sites. Up to five links; on a phone they fold into the menu. |
| Solid bar | On tools that fill the window. Name, state, a few tools; no menu of pages. |
| Large menu | When a site has more than about twelve pages: groups of links under one word. |
| Side navigation | For a section with six or more pages, on a wide screen. Two levels at most. |
| Side drawer | On a narrow window, for the side navigation of a tool; on a wide one the side navigation itself is there. |
| Section links | A second row of links for the pages of one section. |
| Tabs | To show one of two to five views of the same subject. The answer to a long page. |
| Tab bar | The main navigation of a phone app: three to five places of equal weight, always in the same order. |
| App bar | At the top of a phone screen: Back, a short title, one or two actions. |
| Path | On pages two or more levels down. |
| On this page | Beside a long text: its headings, with the one being read marked. |
| Link list | To send people on: related pages, the next case, a phone app’s first level. |
| Pages | For results people come back to. Prefer filters first, and never endless loading. |
| Step indicator | Above a form that takes three to six steps. |
| Task list | For a long application done in parts, in any order, over several visits. |
| Tree | For things inside things: folders, departments, categories more than two levels deep. |
| A to Z | For a long list people search by name: tap a letter, land on it. |
| Account menu | Behind the initials at the top: who is signed in, their pages, and signing out. |
| Sign in with… | To sign in through a service people already have: a national identity, an employer, a wallet. |
| Language choice | To change the language. Each language is written in itself. |
| Look and reading settings | Lets people choose the colour, the text size and the spacing, and make text calmer to read. It is kept in their browser and used on every page. |
| Identity strip | One line above everything that says who runs this site, and how to tell the real one from a copy. |
| Skip link | The first thing on every page. It appears when someone presses Tab and jumps over the navigation. |

## Forms and typing: `components/input.md`
| Part | Use |
|---|---|
| Text field and error | For anything typed. The label is always visible, above the field. |
| Long text | For an answer of more than one line. |
| Field with a unit | When the unit is fixed: money, weight, a web address. Also for showing a password. |
| Password | For signing in or choosing a new password. The rules tick themselves off while someone types. |
| One-time code | For the code from a message. One field, not six boxes. |
| Phone number | A country code and a number, in one field to look at and two to fill in. |
| Amount of money | For a sum. The currency is always visible. |
| Number in groups | For long numbers on a card or a paper: identity, account, tax. The groups match the card. |
| Address | Fields in the order people write them. The browser fills them in if you name them right. |
| File upload | To hand over documents or pictures. |
| Photo | To add a picture of oneself or of a thing, and see it before it is sent. |
| Signature | To sign with a finger, a pen or a mouse. A typed name is always accepted as well. |
| Text with formatting | For notices and pages that need a heading, bold words or a list. |
| Add another | When people may have one or several of something: children, jobs, addresses. |
| Declaration and consent | To ask for a promise or a permission. What is agreed to stands right there, in plain words. |
| Check your answers | The last page before something is sent: every answer, each with a way to change it. |
| Error summary | At the top of a long form that was sent with mistakes: how many, which, and a link to each. |

## Choosing: `components/choose.md`
| Part | Use |
|---|---|
| Checkbox and radio | Radio for one of two to six; checkbox for any number, or a single yes. |
| Picks | When each choice needs a line of explanation. |
| Switch | For a setting that takes effect at once. |
| Segmented choice | One of two to four short choices in a form, all visible. |
| Select | One choice from five to about fifteen known ones, when radios would take too much room. |
| Choice with search | For one choice from a long list: a town, a colleague, a tool. |
| Several choices | To choose any number from a long list. Each choice becomes a chip that can be taken away. |
| Choices with groups | Checkboxes inside checkboxes: the upper one stands for all below it. |
| Number and range | A stepper for small counts, a slider when the rough position matters more than the exact number. |
| Range with two ends | To narrow a list by a lowest and a highest value. |
| Date | A calendar for a day near today; three small fields for a date people know by heart. |
| Date with calendar | A date someone types, with a calendar behind a button for those who would rather see the week. |
| From and to | Two dates that belong together: a loan, a stay, a report. |
| Time | For any time of day. For fixed appointments use time slots. |
| Time slots | To book one of the free times. Full ones stay visible, so people see the pattern. |
| Rating | To say how something was, in one tap. Beside it: how others found it. |
| Colour choice | To give a thing one of the system’s colours. |
| Order of things | To put a list in order: by pulling, or with two buttons that do the same. |
| Question table | Several short questions with the same answers. On a phone each question stands alone. |
| Search | When there are more than about twenty things to choose from. Results change while typing. |
| Filters | To narrow a list that is already on the screen. |

## Messages and suggestions: `components/messages.md`
| Part | Use |
|---|---|
| Status and badge | A status is a word and a shape. A badge is a count that needs someone. |
| Banner | For something true of the whole page: offline, a closing day, a failed save. |
| Site-wide alert | Above everything on every page, for something that affects everyone: a closure, a warning, an emergency. |
| Test version | One line that says this service is new or a test, and asks for remarks. |
| Callout | For one thing inside the text that a reader must not miss. |
| In short | The three or four things to know, at the top of a long page. |
| Toast | For good news and for undo, for five seconds. |
| Undo | Do it at once and offer to take it back. That is quicker and kinder than asking “Are you sure?” |
| Dialog | For a decision that cannot wait, or a task of under a minute. |
| Sheet | For a side task that keeps the page in view: filters, details, sharing, a short form. From below on a phone, from the side on a wide screen. |
| Tip | To explain a word in place. It opens on a tap, so it works on a phone. |
| Notification list | Everything that happened while someone was away, newest first. |
| Confirmation | After something was sent: that it worked, the number to keep, and what happens now. |
| Progress and waiting | Under a second: nothing. One to three seconds: a word that says what is happening. Longer: how far it has come. |
| Progress ring | A share in a small space, with its number inside. |
| Empty state | When there is nothing yet, or nothing matches. Say why, and offer the next step. |
| Error page | When a page is missing, broken or closed: what happened, and two ways on. |
| No connection | Says that the connection is gone, what still works, and goes away by itself. |
| About to be signed out | A warning before someone is signed out for safety, with a way to stay. |
| Please wait your turn | When more people come than a service can take: their place, and that the page may be closed. |
| Cookie question | To ask before counting visits. Yes and no are the same size. |
| Was this helpful? | One question at the end of a page, answered with one tap. |
| Guided tour | Two to four tips that point at new things, one at a time. It can be left at any moment. |
| Suggestion | For anything a model or a rule proposes: a category, a draft, a flag. |
| Conversation | When the question is open and people do not know the right words. Otherwise a form or search is quicker. |
| Asking for permission | Before the phone’s own question, at the moment it is needed, with what the person gets from it. |

## Content: `components/content.md`
| Part | Use |
|---|---|
| Hero | The top of a site’s home page. One sentence for whom and what, one main action, and something useful to look at. |
| Card and figure | A card holds one subject. A figure is a number with its unit and what it means. |
| Tile | For a handful of projects or products. Each has its own colour everywhere; the most important one is wide. |
| News card | A piece of news or an article: what it is about, a title, one sentence, and how long it takes. |
| Event | Something at a time and a place, with the day large. |
| Contact card | A person or an office people can write to or call. |
| Chip and avatar | A chip names a category in its colour. An avatar is initials; photos of people only where they chose them. |
| Avatar | A person as initials in a colour that stays the same everywhere. |
| List | Items people open or act on. |
| Documents | Files to open or save, each with its kind and size. |
| Piece of work | A list of projects or cases: a drawing in its colour, what it was, two figures. |
| Decision | What was decided, why, and what it cost. |
| Do and don’t | Rules that come in pairs: what is right, what is not. |
| Folds | Questions, rules, extra detail. The heading alone already helps. |
| Sliding row | Five to twelve small things of equal weight. The next one shows at the edge. |
| Gallery | Four or more pictures of one thing. Each opens large. |
| Film and sound | A film with subtitles, and everything it says as text below. |
| Place | Where something is, when it is open, how to get there. |
| Plans and prices | Two or three offers side by side, with the whole price. |
| Comparison | What each choice has and has not, in the same rows. |
| Order lines | Things chosen, how many, and the sum: a basket, a set of tools. |
| Receipt | What was paid, line by line, to print or to keep. |
| Ticket | Something to show at a door: what, when, and a code that can be scanned. |
| Comments | What people say about one thing, with answers one step in. |
| Timeline | What happened, in order. The newest is on top if people come back to check. |
| Last checked | Under a page that has to be right: when someone last checked it, and who answers for it. |
| Keep me informed | To get news by e-mail, with what comes, how often, and how to stop. |
| Certificates | Degrees, licences, memberships: a kind, a name, who gave it. |
| Text, picture, quote, code | For reading. Lines of 66 characters at most. |
| Icons | One set of 194 signs in one weight. They stand beside a word, or replace one that everybody knows. |
| Drawings | Twelve small pictures for empty pages, confirmations and faults. They take the accent colour and follow the theme. |
| Closing panel and footer | At the end of a site: one invitation, then the small print. |

## Data: `components/data.md`
| Part | Use |
|---|---|
| Table | Values to compare across rows. On a phone each row becomes a block. |
| Data table | For long lists people work with: sort, search, choose rows, act on them, go through the pages. |
| Facts | Names and values of one thing. |
| Key figure | One number people check every day, and whether it is better than before. |
| Figures and labelled facts | Figures: two to four numbers that belong to one thing. Labelled facts: who, what role, how long, at the start of a story. |
| Bar chart | To compare amounts. The title says the finding, one bar carries the colour, and every number is written. |
| Column chart | To compare a few amounts, or the same amounts in a few periods. |
| Line chart | How something changed over time. Up to four lines, each named at its end. |
| Stacked columns | A total and what it is made of, over a few periods. |
| Ring chart | What one whole is made of, in two to four parts. |
| Line in a row | The shape of the last weeks, the size of a word, beside its number. |
| Heat table | Where a pattern lies in two directions: days and hours, places and months. |
| Before and now | What a piece of work changed. |
| Result squares | A small count, one square for each: a test, a comparison, a vote. |
| Time to scale | A history where the length of each part is its real length. With tabs it is also the control. |
| Stages | A process, in order. |
| Status tracker | Where an application or a delivery is now, what is done, and what comes next. |
| Board | Items by status. |
| Month | A calendar with entries. On a phone only the days with something in them are shown. |
| Day plan | One day by the hour: what is fixed and what is free. |
| Organisation chart | Who works with whom. On a phone it becomes a list with steps. |
| Evidence map | A claim on the left, a link to everything that shows it on the right. For skills, rules or promises. |
| Log | What a machine or a system did, line by line, newest first. |
| Diagram and flow | A drawing that explains. The caption says the finding, and the same facts are a table in a fold. For a few steps in words, the flow is enough. |

## Layout and screens: `components/layout.md`
| Part | Use |
|---|---|
| Grid, split, stack, row | Four helpers that cover nearly every arrangement. |
| App frame | The frame of a tool with several areas: a bar, the areas at the side, the page. |
| Rows | Settings and facts on a phone: a label, a value or a control, 56px high. |
| Panes | A tool that fills the window. Choose on the left, see in the middle, act on the right. |
| Screen | One screen, one job. Bar on top, content, tabs at the bottom; a rail at the side when there is room. |
| Split view | Two panes and a bar between them that can be pulled. |
| Action bar | At the end of a long form or a selection: the main action stays in reach while the page scrolls. |
| Scrolling box | For terms or a long list inside a page. The edge darkens while there is more. |
| Picture frame | Holds a picture, a film or a map at a fixed shape, so the page does not jump while it loads. |
| Line | When space alone does not separate enough, or with a word: “or”. |
| Tight layout | For people who work in a tool all day with a mouse: more rows on the screen. |
