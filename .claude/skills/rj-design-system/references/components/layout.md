# Layout and screens
Space groups things. Lines and boxes are the last resort. On a phone, one screen has one job.

## Grid, split, stack, row
Four helpers that cover nearly every arrangement.
```html
<div class="rj-stack"><div class="rj-grid"><div class="rj-card">Grid</div><div class="rj-card">of</div><div class="rj-card">three</div></div><div class="rj-split"><div class="rj-card">Split: wide</div><div class="rj-card">and narrow</div></div><div class="rj-row rj-row--ends"><span>Row, to both ends</span><span class="rj-chip">Here</span></div></div>
```
Use it for: Nearly every arrangement.
- `rj-wrap` sets page width and gutter; `rj-sec` a section with `rj-sec-head`, `rj-sec-title` and `rj-lead`.
- `rj-grid` takes `style="--cols:4"`; one column on phones, or `rj-grid--keep` for two. `rj-stack` and `rj-row` take `--gap:8px`. `rj-full` spans a form.
- `rj-sec--tight` is a section with less space above and below; `rj-prose--wide` keeps text at reading width and lets tables and drawings use the whole column. Text helpers: `rj-small`, `rj-label`, `rj-label--accent`, `rj-num`, and `rj-sr` for screen readers only.
Options: --cols: Columns of a grid; --gap: Space between; `rj-grid--keep`: Two columns on a phone.
iPhone: Grid, VStack, HStack. Android: LazyVerticalGrid, Column, Row.

## App frame (JS)
The frame of a tool with several areas: a bar, the areas at the side, the page.
```html
<div class="rj-shell"><header class="rj-bar"><button class="rj-icon-btn rj-shell-menu" type="button" data-dialog="sh-m" aria-label="Menu"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16"/><path d="M4 12h16"/><path d="M4 19h16"/></svg></button><a class="rj-brand" href="#home">Lending desk</a><div class="rj-nav-tools"><button class="rj-icon-btn" type="button" aria-label="Messages"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/></svg></button></div></header>
<nav class="rj-side" aria-label="Main"><ul><li><a href="#home" aria-current="page"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>Today</a></li><li><a href="#loans"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h.01"/><path d="M3 12h.01"/><path d="M3 19h.01"/><path d="M8 5h13"/><path d="M8 12h13"/><path d="M8 19h13"/></svg>Loans</a></li><li><a href="#repairs"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-8.259 7.057l-7.91 7.91a1 1 0 0 1-2.999-3l7.91-7.91a6 6 0 0 1 7.057-8.259c.438.12.54.662.219.984z"/></svg>Repairs</a></li></ul></nav>
<main><div class="rj-row rj-row--ends"><h1>Today</h1><a class="rj-btn rj-btn--primary" href="#new">New loan</a></div><div class="rj-card">Eight tools are out.</div></main></div>
<dialog class="rj-sheet rj-sheet--side" id="sh-m" aria-label="Menu"><div class="rj-row rj-row--ends"><b>Menu</b><button class="rj-icon-btn" type="button" data-close aria-label="Close"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button></div><nav class="rj-side" aria-label="Areas"><ul><li><a href="#home" aria-current="page"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>Today</a></li><li><a href="#loans"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h.01"/><path d="M3 12h.01"/><path d="M3 19h.01"/><path d="M8 5h13"/><path d="M8 12h13"/><path d="M8 19h13"/></svg>Loans</a></li><li><a href="#repairs"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-8.259 7.057l-7.91 7.91a1 1 0 0 1-2.999-3l7.91-7.91a6 6 0 0 1 7.057-8.259c.438.12.54.662.219.984z"/></svg>Repairs</a></li></ul></nav></dialog>
```
Use it for: A tool with four to ten areas that people move between all day.
Not: For a website: use the navigation bar. More than ten areas in one list. Group them.
Options: `rj-shell-menu`: The menu button, shown only when the side is folded away; `rj-sheet--side`: The same list as a sheet for the phone.
Keys: Escape: closes the menu on a phone.
iPhone: NavigationSplitView. Android: NavigationSuiteScaffold.

## Rows
Settings and facts on a phone: a label, a value or a control, 56px high.
```html
<ul class="rj-rows"><li><a href="#card"><span>Card<small>1042</small></span></a></li><li><label class="rj-switch"><span>Remind me a day before</span><input type="checkbox" role="switch" checked></label></li><li><button type="button"><span class="rj-avatar rj-hue-indigo" aria-hidden="true">TK</span><span>Tom K.<small>May collect for you</small></span></button></li></ul>
```
Use it for: Settings and facts on a phone.
- A swipe on a row may offer the two most common actions, but the same actions are in the row’s menu or on its screen.
iPhone: Form or List, inset grouped. Android: ListItem.

## Panes (JS)
A tool that fills the window. Choose on the left, see in the middle, act on the right.
```html
<div class="rj-app"><header class="rj-bar"><h1 class="rj-brand">Lending desk</h1><div class="rj-seg rj-panes-seg" role="tablist" aria-label="Panes"><button type="button" role="tab" id="t-loans" aria-controls="p-loans" aria-selected="true">Loans</button><button type="button" role="tab" id="t-tool" aria-controls="p-tool" aria-selected="false">Tool</button></div></header>
<main class="rj-panes" style="--panes:320px minmax(0,1fr)"><section class="rj-pane" id="p-loans" aria-labelledby="h-loans"><div class="rj-pane-head"><h2 id="h-loans">Loans</h2></div><div class="rj-pane-body"><ul class="rj-list"><li><div><button type="button" class="rj-row-btn" aria-pressed="true" onclick="RJ.show('p-tool')">Hammer drill</button><small>Due Friday</small></div></li></ul></div></section>
<section class="rj-pane" id="p-tool" aria-labelledby="h-tool"><div class="rj-pane-head"><h2 id="h-tool">Hammer drill</h2></div><div class="rj-pane-body rj-stack"><div class="rj-card">12 loans, 1 repair</div></div></section></main></div>
```
Use it for: Tools where people go from one thing to the next.
- Two or three. Each scrolls by itself; under 1100px they become tabs. After an action in one pane that shows in another, call `RJ.show('p-tool')`.
Options: --panes: The widths; RJ.show('id'): Brings a pane to the front on a phone.
iPhone: NavigationSplitView. Android: ListDetailPaneScaffold.

## Screen (JS)
One screen, one job. Bar on top, content, tabs at the bottom; a rail at the side when there is room.
```html
<div class="rj-screen" data-views data-title="Tool Library">
<main id="top"><section class="rj-view" data-view id="home"><h1>Shelf</h1><ul class="rj-links"><li><a href="#drill"><span>Hammer drill<small>Free now</small></span></a></li></ul></section>
<section data-view data-tab="home" id="drill"><header class="rj-appbar"><a class="rj-back" href="#home">Shelf</a><p>Hammer drill</p><span></span></header><div class="rj-view"><h1>Hammer drill</h1><button class="rj-btn rj-btn--primary" type="button">Reserve</button></div></section>
<section class="rj-view" data-view id="loans"><h1>Loans</h1><p>Two are due.</p></section><section class="rj-view" data-view id="search"><h1>Search</h1></section><section class="rj-view" data-view id="you"><h1>You</h1></section></main>
<nav class="rj-dock" aria-label="Main"><ul>
  <li><a href="#home" aria-current="page"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/></svg>Shelf</a></li>
  <li><a href="#loans"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/></svg>Loans<span class="rj-badge">2<span class="rj-sr"> due</span></span></a></li>
  <li><a href="#search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>Search</a></li>
  <li><a href="#you"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 20c1-4 4-6 8-6s7 2 8 6"/></svg>You</a></li>
</ul></nav></div>
```
Use it for: Phone apps, on the web or installed.
- `data-views` turns each `data-view` into a screen with an address, so the phone’s Back works. `data-tab` says which tab a deeper screen belongs to; `data-keep` returns to where the person was.
- Safe areas are built in: `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`.
Options: `data-views`: Turns the parts into screens with addresses; `data-tab`: Which place a deeper screen belongs to.
iPhone: NavigationStack inside a TabView. Android: NavigationSuiteScaffold.

## Split view (JS)
Two panes and a bar between them that can be pulled.
```html
<div class="rj-splitter"><div class="rj-card">The list</div><div role="separator" aria-orientation="vertical" aria-label="Width of the list" aria-valuenow="40"></div><div class="rj-card">What is chosen</div></div>
```
Use it for: Tools where people compare two things side by side for a long time.
Not: On a website.
Options: `aria-valuenow`: The width of the first pane in percent, from 20 to 80.
Keys: Left and Right: move the bar; Home and End: narrowest and widest.
iPhone: NavigationSplitView. Android: ListDetailPaneScaffold with a drag handle.

## Action bar
At the end of a long form or a selection: the main action stays in reach while the page scrolls.
```html
<div class="rj-actionbar"><span class="rj-saved"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m16 9-5.5 5.5L8 12"/></svg>Saved a minute ago</span><button class="rj-btn" type="button">Save and leave</button><button class="rj-btn rj-btn--primary" type="button">Continue</button></div>
```
Use it for: The page is longer than the window and the action must not get lost.
Not: On a short page: the button belongs under the last field. With more than three actions.
Options: `rj-actionbar`: Sticks to the bottom, above the tab bar if there is one; `rj-saved`: A quiet line for the state.
Keys: Tab: after the last field.
iPhone: safeAreaInset at the bottom. Android: BottomAppBar.

## Scrolling box
For terms or a long list inside a page. The edge darkens while there is more.
```html
<div class="rj-scroller" tabindex="0" role="region" aria-label="Terms of the loan" style="--h:168px"><p>You bring the tool back clean and on the day agreed.</p><p>You tell us if something breaks. Normal wear costs nothing.</p><p>You do not lend it on. If a neighbour needs it, they can become a member too.</p><p>You read the safety card before you start, and you wear what it asks for.</p></div>
```
Use it for: Something long that people may read but need not.
Not: For the main content of a page. Asking people to scroll to the end before a button works.
Options: --h: Its greatest height; `tabindex="0" role="region" aria-label`: All three, always.
Keys: Arrow keys: scroll when it has the focus.
iPhone: ScrollView with a fixed height. Android: A Column with verticalScroll.

## Picture frame
Holds a picture, a film or a map at a fixed shape, so the page does not jump while it loads.
```html
<div class="rj-grid" style="--cols:3"><div class="rj-ratio"><svg class="rj-hue-fill rj-hue-vermilion" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g transform="translate(112 52) scale(4)" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M10 18a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H5a3 3 0 0 1-3-3 1 1 0 0 1 1-1z"/><path d="M13 10H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1l-.81 3.242a1 1 0 0 1-.97.758H8"/><path d="M14 4h3a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-3"/><path d="M18 6h4"/><path d="m5 10-2 8"/><path d="m7 18 2-8"/></g></svg></div><div class="rj-ratio" style="--ratio:4/3"><svg class="rj-hue-fill rj-hue-green" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g transform="translate(112 52) scale(4)" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20a10 10 0 0 0 10-10 25.9 25.9 0 0 0-1.04-7.281 1 1 0 0 0-1.755-.325C15.833 5.5 13 5.5 9.8 6.1A7 7 0 0 0 11 20"/><path d="M2 21a5 5 0 0 1 2.911-4.544C7.613 15.212 8.351 15.24 11 13"/></g></svg></div><div class="rj-ratio" style="--ratio:1"><svg class="rj-hue-fill rj-hue-blue" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g transform="translate(112 52) scale(4)" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2"/><path d="m11.5 9.5 2-2"/><path d="m8.5 6.5 2-2"/><path d="m17.5 15.5 2-2"/></g></svg></div></div>
```
Use it for: Around every picture, film and embedded page.
Not: Cropping away what the picture is about.
Options: --ratio: Width by height: `16/9`, `4/3`, `1`.
iPhone: aspectRatio. Android: Modifier.aspectRatio.

## Line
When space alone does not separate enough, or with a word: “or”.
```html
<div class="rj-stack"><button class="rj-btn" type="button">Sign in with your card</button><div class="rj-hr rj-hr--word">or</div><button class="rj-btn" type="button">Send me a code</button><hr class="rj-hr"></div>
```
Use it for: Two ways to do the same thing, or a clear end of a part.
Not: Between everything. Try 32px of space first.
Options: `rj-hr`: On an `hr`; `rj-hr--word`: On a `div` with the word in it.
iPhone: Divider. Android: HorizontalDivider.

## Tight layout
For people who work in a tool all day with a mouse: more rows on the screen.
```html
<div class="rj-dense"><div class="rj-table-wrap"><table class="rj-table rj-table--tight"><caption class="rj-sr">Loans</caption><thead><tr><th scope="col">Card</th><th scope="col">Tool</th><th scope="col">Due</th></tr></thead><tbody><tr><th scope="row">1042</th><td data-label="Tool">Hammer drill</td><td data-label="Due">Friday</td></tr><tr><th scope="row">0877</th><td data-label="Tool">Spirit level</td><td data-label="Due">Today</td></tr><tr><th scope="row">0911</th><td data-label="Tool">Ladder</td><td data-label="Due">Monday</td></tr></tbody></table></div></div>
```
Use it for: Trained staff, large screens, long lists.
Not: On public pages. It returns to 44px by itself when the screen is touched.
Options: `rj-dense`: Around a whole tool or one area; `rj-table--tight`: For one table alone.
iPhone: Not on a phone. Android: Not on a phone.
