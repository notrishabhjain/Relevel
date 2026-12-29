# Navigation
People always see where they are and can go across without going back.

## Floating navigation (JS)
On sites. Up to five links; on a phone they fold into the menu.
```html
<div class="rj-nav-shell"><nav class="rj-nav rj-nav--on-hero" aria-label="Main">
  <a class="rj-brand" href="#top"><span class="rj-brand-mark" aria-hidden="true">TL</span><span>Tool Library</span></a>
  <ul id="menu"><li><a href="#top" aria-current="page">Collections</a></li><li><a href="#top">How it works</a></li></ul>
  <div class="rj-nav-tools"><!-- theme button: see Icon button --><a class="rj-btn rj-btn--primary rj-btn--small rj-nav-cta" href="#top">Join</a>
    <button class="rj-icon-btn rj-menu-btn" type="button" aria-label="Menu" aria-expanded="false" aria-controls="menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button></div>
</nav></div>
<header class="rj-hero rj-dusk" id="top"><div class="rj-wrap"><div><h1>Four collections</h1><p class="rj-lead">Scroll here: the bar changes as soon as the page moves.</p></div></div></header>
<main class="rj-sec"><div class="rj-wrap rj-stack"><div class="rj-card">Garden</div><div class="rj-card">Cleaning</div><div class="rj-card">Measuring</div></div></main>
```
Use it for: Websites with up to five main pages.
Not: For tools that fill the window: use the solid bar. A menu that is hidden on a wide screen.
- `rj-nav--on-hero` only on a page that starts with a colour hero. White text shows only at the very top, on dark glass; once the page moves the bar takes its normal colours. Text that stays white over whatever scrolls by is the most common fault here.
- The phone menu is a plain panel, so white link text is for wide screens only. Always open the menu at phone width, in light.
- `rj-nav-cta` hides on phones, so the same action must exist in the page.
Options: `rj-nav--on-hero`: White text at the very top, over a dark hero; `aria-current="page"`: On the link to this page; `rj-nav-cta`: The one button in the bar.
Keys: Tab: name, links, tools; Escape: closes the folded menu.

## Solid bar
On tools that fill the window. Name, state, a few tools; no menu of pages.
```html
<header class="rj-bar"><p class="rj-brand">Lending desk</p><span class="rj-status rj-status--ok">Saved</span><div class="rj-nav-tools"><a class="rj-btn rj-btn--quiet rj-btn--small" href="#help">Help</a></div></header>
```
Use it for: Tools that people keep open.
Not: On a website.
- In the page itself the name is the `h1`.
Options: `rj-bar`: Solid: nothing moves under it.
iPhone: Navigation bar. Android: TopAppBar.

## Large menu (JS)
When a site has more than about twelve pages: groups of links under one word.
```html
<nav class="rj-wrap" aria-label="Main" style="padding-block:16px"><div class="rj-row"><div class="rj-mega rj-pop-at"><button class="rj-btn" type="button" data-pop aria-expanded="false" aria-controls="mg">Services <svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button><div class="rj-pop" id="mg" hidden><div class="rj-mega-cols"><div><h2>Borrow</h2><ul><li><a href="#power">Power tools</a></li><li><a href="#garden">Garden</a></li><li><a href="#cleaning">Cleaning</a></li></ul></div><div><h2>Learn</h2><ul><li><a href="#first">First steps</a></li><li><a href="#bench">Evenings at the bench</a></li></ul></div><div><h2>Help</h2><ul><li><a href="#hours">Opening hours</a></li><li><a href="#contact">Contact</a></li></ul></div></div></div></div><a class="rj-btn rj-btn--quiet" href="#about">About</a></div></nav>
```
Use it for: Large sites. Two to four groups with a heading each.
Not: For five pages: show them in the bar. Opened by pointing at it. A tap or a key opens it.
Options: --cols: Number of columns; one on a phone; `data-pop`: Opens the panel named in `aria-controls`.
Keys: Enter or Space: opens and closes; Tab: through the links; Escape: closes and returns to the button.
iPhone: A List with sections. Android: A full-screen list.

## Side navigation
For a section with six or more pages, on a wide screen. Two levels at most.
```html
<nav class="rj-side" aria-label="Settings"><ul><li><a href="#general">General</a></li><li><a href="#people" aria-current="page">People</a><ul><li><a href="#roles">Roles</a></li><li><a href="#invites">Invitations</a></li></ul></li><li><a href="#billing">Billing</a></li></ul></nav>
```
Use it for: Six or more pages in a section, wide screens.
Not: Together with a second menu for the same pages.
- On a phone the same list is a screen of its own, reached by Back. Never a drawer behind a menu icon with the main pages in it.
- Several headings on one long page use the same part, with links to the headings.
Options: `rj-side`: A `nav` with a list; `aria-current="page"`: On the link to this page.
Keys: Tab: through the links.
iPhone: NavigationSplitView with a sidebar. Android: Expanded navigation rail (the navigation drawer is retired).

## Side drawer (JS)
On a narrow window, for the side navigation of a tool; on a wide one the side navigation itself is there.
```html
<header class="rj-bar"><button class="rj-icon-btn" type="button" data-dialog="dw" aria-label="Menu"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16"/><path d="M4 12h16"/><path d="M4 19h16"/></svg></button><h1 class="rj-brand">Lending desk</h1></header><main class="rj-wrap" style="padding-block:24px"><p>Eight tools are out.</p></main>
<dialog class="rj-sheet rj-sheet--side" id="dw" aria-label="Menu"><div class="rj-row rj-row--ends"><b>Menu</b><button class="rj-icon-btn" type="button" data-close aria-label="Close"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button></div><nav class="rj-side" aria-label="Main"><ul><li><a href="#loans" aria-current="page">Loans</a></li><li><a href="#members">Members</a></li><li><a href="#repairs">Repairs</a></li></ul></nav></dialog>
```
Use it for: A tool with more than five sections on a phone or tablet.
Not: On a wide screen: a hidden menu is used half as often as a visible one. Where a tab bar with five places would do.
Options: `rj-sheet--side`: The sheet at the side of the window; data-dialog and data-close: Open and close it.
Keys: Enter: opens it and goes in; Escape: closes and returns to the button.
iPhone: The sidebar of a NavigationSplitView. Android: ModalNavigationDrawer.

## Section links
A second row of links for the pages of one section.
```html
<nav class="rj-subnav" aria-label="Your account"><ul><li><a href="#overview" aria-current="page">Overview</a></li><li><a href="#loans">Loans <span class="rj-badge">2</span></a></li><li><a href="#reservations">Reservations</a></li><li><a href="#details">Your details</a></li></ul></nav>
```
Use it for: Three to seven pages, each with its own address.
Not: For views on the same page: those are tabs. More than two rows of navigation.
Options: `aria-current="page"`: On the link to this page; `rj-subnav`: Scrolls sideways on a phone, never wraps.
Keys: Tab: through the links.
iPhone: A segmented control or a List. Android: PrimaryTabRow with destinations.

## Tabs (JS)
To show one of two to five views of the same subject. The answer to a long page. **Not for moving between pages.**
```html
<div class="rj-tabs">
  <div class="rj-seg" role="tablist" aria-label="The drill"><button type="button" role="tab" id="t-now" aria-controls="p-now" aria-selected="true">Now</button><button type="button" role="tab" id="t-care" aria-controls="p-care" aria-selected="false">Care</button></div>
  <div role="tabpanel" id="p-now" aria-labelledby="t-now"><p>On loan until Friday.</p><button class="rj-btn rj-next" type="button" data-go="p-care">Next: care</button></div>
  <div role="tabpanel" id="p-care" aria-labelledby="t-care"><p>Charge the second battery.</p></div>
</div>
```
Use it for: Views of the same thing that people compare or choose from.
Not: For steps in order. If people need to see two of them at once.
- `rj-tabs--side` puts the choices on the left; wrap the panels in one extra `<div>`.
- `data-hash` lets a view be linked. A link to anything inside a hidden view opens it.
- One or two words each. Tabs may sit inside tabs once. Without scripts every view shows.
Options: `data-hash`: Each view gets an address of its own; `rj-tabs--side`: A list at the side, for more than five; `data-go="id"`: A button that opens another view.
Keys: Left and Right: to the next view; Home and End: first and last; Tab: into the view.
iPhone: Picker with the segmented style. Android: ButtonGroup, connected (segmented buttons are retired).

## Tab bar (JS)
The main navigation of a phone app: three to five places of equal weight, always in the same order. **Not for actions, and never hidden or greyed out.**
```html
<div class="rj-screen"><main class="rj-view"><h1>Shelf</h1><div class="rj-card"><h2>Hammer drill</h2><p>Back on the shelf.</p></div></main>
<nav class="rj-dock" aria-label="Main"><ul>
  <li><a href="#home" aria-current="page"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/></svg>Shelf</a></li>
  <li><a href="#loans"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/></svg>Loans<span class="rj-badge">2<span class="rj-sr"> due</span></span></a></li>
  <li><a href="#search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>Search</a></li>
  <li><a href="#you"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 20c1-4 4-6 8-6s7 2 8 6"/></svg>You</a></li>
</ul></nav></div>
```
Use it for: Phone apps with three to five main places.
Not: For actions: those go into the bar on top or into the page. Signs without words.
- One word under each icon, always visible. A badge only for something that needs the person.
- From 861px it becomes a rail at the side by itself.
- It steps aside while the keyboard is open.
Options: `rj-dock`: Becomes a rail at the side on a wide window; `rj-badge`: A count with a hidden word.
Keys: Tab: through the places.
iPhone: TabView. Android: NavigationBar; NavigationRail from 600dp.

## App bar (JS)
At the top of a phone screen: Back, a short title, one or two actions.
```html
<div class="rj-screen"><header class="rj-appbar"><a class="rj-back" href="#loans">Loans</a><p>Hammer drill</p><div><button class="rj-icon-btn" type="button" aria-label="More for this loan"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h.01M12 12h.01M19 12h.01"/></svg></button></div></header>
<main class="rj-view"><h1>Hammer drill</h1><p>Card 1042, due Friday.</p><div class="rj-card">Scroll and the bar gets a surface.</div><div class="rj-card">Three loans this month.</div></main></div>
```
Use it for: Every screen below the first level.
Not: A long title. The large one stands in the page.
- Back names the place it goes to. A first screen has no Back and shows its title large in the page, as the `h1` of `rj-view` or with `rj-title`.
- The title is under 15 characters and is not the name of the app.
Options: `rj-appbar`: Gets an edge when the page scrolls under it; `rj-back`: A real link: the phone’s Back works too.
iPhone: Navigation bar, large title on first screens. Android: TopAppBar.

## Path
On pages two or more levels down.
```html
<nav class="rj-crumb" aria-label="Path"><ol><li><a href="#home">Home</a></li><li><a href="#garden">Garden</a></li><li><span aria-current="page">Shredder</span></li></ol></nav>
```
Use it for: Two or more levels below the start.
Not: On the first level. In place of the browser’s Back.
Options: `aria-label="Path"`: On the `nav`; `aria-current="page"`: On the last one.
iPhone: Back button. Android: Up button.

## On this page (JS)
Beside a long text: its headings, with the one being read marked.
```html
<nav class="rj-toc" aria-label="On this page"><b>On this page</b><ol><li><a href="#toc-1" aria-current="true">Before the loan</a></li><li><a href="#toc-2">During the loan</a></li><li><a href="#toc-3">After the loan</a></li></ol></nav>
```
Use it for: Three or more headings on a page people search rather than read.
Not: Together with tabs for the same content.
Options: `rj-toc`: Each link names the id of a heading; `aria-current`: Set by `ui.js` while the page scrolls.
Keys: Tab: through the headings; Enter: jumps there.
iPhone: A sheet with the headings. Android: A sheet with the headings.

## Link list
To send people on: related pages, the next case, a phone app’s first level.
```html
<ul class="rj-links"><li><a href="#shredder"><span>Garden shredder<small>Needs a safety card</small></span></a></li><li><a href="#strimmer"><span>Strimmer<small>On the shelf</small></span></a></li></ul>
```
Use it for: The end of a page, or the first screen of a phone app.
Options: `small`: One line that says what is there.
iPhone: NavigationLink in a List. Android: ListItem.

## Pages
For results people come back to. Prefer filters first, and never endless loading.
```html
<nav class="rj-pages" aria-label="Pages of results"><ol><li><a href="#p1" aria-current="page" aria-label="Page 1">1</a></li><li><a href="#p2" aria-label="Page 2">2</a></li><li><span>…</span></li><li><a href="#p9" aria-label="Page 9">9</a></li><li><a href="#p2" rel="next">Next</a></li></ol></nav>
```
Use it for: Results people come back to: “it was on page three”.
Not: Loading more and more while people scroll.
Options: `rj-pages`: A `nav` with a list; `aria-current="page"`: On the number of this page.
iPhone: A “Show 20 more” row. Android: A “Show 20 more” row.

## Step indicator
Above a form that takes three to six steps.
```html
<div class="rj-steps"><p><b>Step 2 of 4:</b> Choose the tool</p><ol aria-hidden="true"><li class="is-done">Your card</li><li aria-current="step">Tool</li><li>Dates</li><li>Check</li></ol></div>
```
Use it for: A form in three to six steps, always in this order.
Not: When people may choose the order: use a task list.
- The sentence is the information; the bar only repeats it. The last step shows everything for checking, and each part can be changed.
- Going back keeps what was typed.
Options: `is-done`: A finished step; `aria-current="step"`: The one now.
iPhone: “Step 2 of 4” in the bar. Android: “Step 2 of 4” with a progress bar.

## Task list
For a long application done in parts, in any order, over several visits.
```html
<ul class="rj-tasks"><li><div><a href="#you">Your details</a></div><span class="rj-status rj-status--ok">Done</span></li><li><div><a href="#address">Proof of address</a><small>A bill or a letter from this year</small></div><span class="rj-status">Not started</span></li><li><div>Pay the deposit<small>Opens when the parts above are done</small></div><span class="rj-status">Cannot start yet</span></li></ul>
```
Use it for: More than about ten questions, or papers people have to look for.
Not: For a form that takes five minutes: use steps.
Options: `rj-tasks`: A list; each row has at most one link; No link: A part that cannot start yet, with the reason.
Keys: Tab: through the parts that can be opened.
iPhone: A List with a status in each row. Android: ListItem with a trailing status.

## Tree (JS)
For things inside things: folders, departments, categories more than two levels deep.
```html
<div class="rj-card"><ul class="rj-tree" role="tree" aria-label="Shelves"><li role="treeitem" aria-expanded="true"><span>Power tools</span><ul role="group"><li role="treeitem" aria-selected="true"><span>Drills</span></li><li role="treeitem"><span>Saws</span></li></ul></li><li role="treeitem" aria-expanded="false"><span>Garden</span><ul role="group"><li role="treeitem"><span>Spades</span></li></ul></li></ul></div>
```
Use it for: People know the structure and move around in it.
Not: As the menu of a website: use side navigation.
Options: `role="treeitem"`: On each `li`; `aria-expanded` only if it holds more; `rj-pick`: Event with the chosen entry.
Keys: Up and Down: to the next visible entry; Right: opens, then goes in; Left: closes, then goes out; A letter: jumps to the next entry that starts with it; Enter: chooses it.
iPhone: OutlineGroup. Android: A LazyColumn with indents.

## A to Z
For a long list people search by name: tap a letter, land on it.
```html
<nav class="rj-letters" aria-label="Letters"><ul><li><span>A</span></li><li><a href="#az-B">B</a></li><li><span>C</span></li><li><a href="#az-D">D</a></li><li><span>E</span></li><li><span>F</span></li><li><span>G</span></li><li><a href="#az-H">H</a></li><li><span>I</span></li><li><span>K</span></li><li><a href="#az-L">L</a></li><li><span>M</span></li><li><span>N</span></li><li><span>O</span></li><li><a href="#az-P">P</a></li><li><span>R</span></li><li><a href="#az-S">S</a></li><li><a href="#az-T">T</a></li><li><span>U</span></li><li><span>V</span></li><li><span>W</span></li></ul></nav>
```
Use it for: More than about fifty names, known by name.
Not: For services: people do not know what you call them. Offer a search as well.
Options: `rj-letters`: A `nav` with a list; each link names the heading of its letter.
Keys: Tab: through the letters that have something.
iPhone: Section index titles in a List. Android: A LazyColumn with sticky headers.

## Account menu (JS)
Behind the initials at the top: who is signed in, their pages, and signing out.
```html
<div class="rj-pop-at"><button class="rj-icon-btn" type="button" data-pop aria-haspopup="menu" aria-expanded="false" aria-controls="ac" aria-label="Your account, Asha M."><span class="rj-avatar rj-hue-rose" aria-hidden="true">AM</span></button><div class="rj-pop" id="ac" role="menu" aria-label="Your account" hidden><a role="menuitem" href="#loans">Your loans</a><a role="menuitem" href="#details">Your details</a><a role="menuitem" href="#settings">Settings</a><hr><a role="menuitem" href="#out">Sign out</a></div></div>
```
Use it for: Any site or tool with accounts.
Not: Main navigation hidden in it.
Options: `hr`: A line before “Sign out”.
Keys: Enter or Space: opens it; Up and Down: through the entries; Escape: closes.
iPhone: A sheet from the avatar. Android: A sheet from the avatar.

## Sign in with…
To sign in through a service people already have: a national identity, an employer, a wallet.
```html
<div class="rj-stack"><button class="rj-btn rj-btn--primary" type="button"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M13 19a4 4 0 0 0-8 0"/><path d="M16 10h2"/><path d="M16 14h2"/><circle cx="9" cy="12" r="3"/><rect x="2" y="5" width="20" height="14" rx="2"/></svg>Sign in with your citizen card</button><p class="rj-small">You go to the page of the town and come straight back. We learn your name and your address, nothing else.</p><div class="rj-hr rj-hr--word">or</div><a class="rj-link" href="#code">Send me a code instead</a></div>
```
Use it for: The other service is known and trusted by nearly everybody who comes.
Not: As the only way in. Six of them in a row. Without saying what you will learn about the person.
Options: Their rules: Many identity services prescribe their own button. Then use theirs, unchanged.
iPhone: SignInWithAppleButton, or a Button with their sign. Android: A Button with their sign, through Credential Manager.

## Language choice (JS)
To change the language. Each language is written in itself.
```html
<div class="rj-pop-at"><button class="rj-btn" type="button" data-pop aria-haspopup="menu" aria-expanded="false" aria-controls="lg"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/></svg><span><span class="rj-sr">Language: </span>English</span></button><div class="rj-pop" id="lg" role="menu" aria-label="Language" hidden><a role="menuitemradio" aria-checked="true" href="?lang=en" lang="en">English</a><a role="menuitemradio" aria-checked="false" href="?lang=hi" lang="hi" hreflang="hi">हिन्दी</a><a role="menuitemradio" aria-checked="false" href="?lang=ta" lang="ta" hreflang="ta">தமிழ்</a><a role="menuitemradio" aria-checked="false" href="?lang=ur" lang="ur" hreflang="ur">اردو</a></div></div>
```
Use it for: Two languages: a plain link to the other one. Three or more: this menu.
Not: Flags. A flag is a country, not a language. Sending people to the home page: keep them on the same page.
Options: lang and hreflang: So a screen reader changes its voice; `dir="rtl"`: On `<html>` for Urdu, Arabic and Hebrew: every part turns round by itself.
Keys: Up and Down: through the languages; Enter: changes it; Escape: closes.
iPhone: The language setting of the app. Android: Per-app language settings.

## Look and reading settings (JS)
Lets people choose the colour, the text size and the spacing, and make text calmer to read. It is kept in their browser and used on every page.
```html
<form class="rj-stack rj-prefs"><fieldset class="rj-field"><legend>Colour</legend><div class="rj-options"><label><input type="radio" name="pc" value="" data-pref="colour" checked><i class="rj-dot-plum"></i>Plum</label><label><input type="radio" name="pc" value="indigo" data-pref="colour"><i class="rj-dot-indigo"></i>Indigo</label><label><input type="radio" name="pc" value="blue" data-pref="colour"><i class="rj-dot-blue"></i>Blue</label><label><input type="radio" name="pc" value="teal" data-pref="colour"><i class="rj-dot-teal"></i>Teal</label><label><input type="radio" name="pc" value="green" data-pref="colour"><i class="rj-dot-green"></i>Green</label><label><input type="radio" name="pc" value="graphite" data-pref="colour"><i class="rj-dot-graphite"></i>Graphite</label></div></fieldset>
<fieldset class="rj-field"><legend>Text size</legend><div class="rj-options"><label><input type="radio" name="pf" value="small" data-pref="text">Small</label><label><input type="radio" name="pf" value="" data-pref="text" checked>Medium</label><label><input type="radio" name="pf" value="large" data-pref="text">Large</label><label><input type="radio" name="pf" value="xlarge" data-pref="text">Extra large</label></div></fieldset>
<fieldset class="rj-field"><legend>Spacing</legend><div class="rj-options"><label><input type="radio" name="ps" value="" data-pref="space" checked>Compact</label><label><input type="radio" name="ps" value="roomy" data-pref="space">Roomy</label></div></fieldset>
<label class="rj-switch"><span>More space between letters and lines</span><input type="checkbox" role="switch" value="wide" data-pref="spacing"></label><label class="rj-switch"><span>Stronger contrast</span><input type="checkbox" role="switch" value="more" data-pref="contrast"></label><label class="rj-switch"><span>Underline every link</span><input type="checkbox" role="switch" value="line" data-pref="links"></label><label class="rj-switch"><span>No movement</span><input type="checkbox" role="switch" value="off" data-pref="motion"></label>
<button class="rj-btn" type="button" data-reset>Back to the usual look</button></form>
```
Use it for: Every app and tool: one page of the settings, called “Look”. Public services and anything read for a long time. Put it in a sheet behind a visible word, “Display”.
Not: Instead of a page that is readable from the start. A widget from another company laid over the page.
Options: `data-pref`: `colour`, `text`, `space`, `spacing`, `contrast`, `links` or `motion`. The usual choice has an empty value; `data-colour, data-text…`: Set on `<html>`; `look.css` and the styles do the rest; RJ.look(): Reads or changes the choice from code.
Keys: Arrow keys: between the sizes; Space: turns a switch.
iPhone: Dynamic Type and the system settings. Android: Font size and the system settings.

## Identity strip
One line above everything that says who runs this site, and how to tell the real one from a copy.
```html
<div class="rj-masthead"><details><summary class="rj-wrap"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 18v-7"/><path d="M11.119 2.205a2 2 0 0 1 1.762 0l7.84 3.846A.5.5 0 0 1 20.5 7h-17a.5.5 0 0 1-.22-.949z"/><path d="M14 18v-7"/><path d="M18 18v-7"/><path d="M3 22h18"/><path d="M6 18v-7"/></svg><span>An official site of the town</span><b>How you can tell</b></summary><div class="rj-wrap"><p><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg><span><strong>The address ends in .example</strong><br>Only public bodies can have one.</span></p><p><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg><span><strong>The connection is protected</strong><br>Share private details only on pages that start with https.</span></p></div></details></div><main class="rj-wrap" style="padding-block:32px"><h1>Tool Library</h1></main>
```
Use it for: A public body, a bank, a hospital: anyone people try to copy.
Not: On a private site that wants to look official.
Options: `rj-masthead`: Full width, above the navigation; `details`: The explanation folds; no script needed.
Keys: Enter or Space: opens and closes the explanation.
iPhone: A line in the About screen. Android: A line in the About screen.

## Skip link
The first thing on every page. It appears when someone presses Tab and jumps over the navigation.
```html
<a class="rj-skip" href="#content" autofocus>Skip to content</a><main class="rj-wrap" id="content" tabindex="-1" style="padding-block:72px"><h1>Tool Library</h1></main>
```
Use it for: Always, on every page.
Not: Removed because nobody sees it. The people who need it do.
Options: `href="#id"`: The id of `<main>`.
Keys: Tab: shows it; Enter: jumps to the content.
iPhone: Not needed: headings and landmarks. Android: Not needed: headings and landmarks.
