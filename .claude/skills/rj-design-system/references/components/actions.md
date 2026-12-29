# Actions
One main action in a view. It is the most solid thing on the screen, and it says what will happen.

## Button
To do something. One primary per view; grey is the ordinary button, not a disabled one.
```html
<div class="rj-row">
  <button class="rj-btn rj-btn--primary" type="button">Lend it</button>
  <button class="rj-btn" type="button">Save for later</button>
  <button class="rj-btn rj-btn--quiet" type="button">Clear</button>
  <button class="rj-btn rj-btn--danger" type="button">Mark as lost</button>
  <button class="rj-btn" type="button" aria-busy="true" disabled>Saving</button>
</div>
```
Use it for: Saving, sending, adding, removing: anything that changes something.
Not: To go to another page: that is a link, even if it looks like a button. Two primary buttons in one view. A disabled button without a word why. Let people press it and say what is missing.
- `rj-btn--small` is 44px high, for bars and rows.
- A link goes somewhere, a button does something. A link that leaves takes `rel="external"`, which draws the arrow. A download takes `download="Name_of_file.pdf"`.
- While it works: `aria-busy="true"` and `disabled`, and the label says so.
- Copy: `data-copy="text"`.
Options: `rj-btn--primary`: The main action; `rj-btn--quiet`: No surface until it is touched; `rj-btn--danger`: For removing; `rj-btn--small`: 44px high, for rows and bars; `aria-busy="true"`: Shows that it works.
Keys: Tab: goes to it; Enter or Space: does it.
iPhone: Button with a bordered or prominent style. Android: Button, FilledTonalButton, TextButton.

## Link
To go somewhere. In a sentence it is underlined; alone on its line it stands without one and gets an icon that says what kind it is.
```html
<div class="rj-stack"><p>Read the <a href="#rules">house rules</a> before the first loan.</p>
<div class="rj-row" style="gap:4px 24px"><a class="rj-link" href="#shelf"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>Back to the shelf</a><a class="rj-link" href="#hours">See opening hours<svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg></a><a class="rj-link" href="card.pdf" download="Safety_card.pdf"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/></svg><span>Safety card <small>PDF, 2 pages, 180 KB</small></span></a><a class="rj-link" href="https://example.org" rel="external"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>Town repair café</a></div></div>
```
Use it for: To another page, a part of this page, a file, a phone number or an address.
Not: For something that changes data: that is a button. With words like “click here”. The words say where it goes.
Options: `rj-link`: A link alone on its line, 44px high; `download="Name.pdf"`: Saves the file under a readable name; `rel="external"`: Leaves the site; on `rj-btn` the arrow is drawn for you; tel: and mailto:: Numbers and addresses open the right app.
Keys: Tab: goes to the link; Enter: opens it.
iPhone: Link. Android: Text with a LinkAnnotation.

## Icon button (JS)
For a well-known action where words do not fit: close, more, search, theme.
```html
<div class="rj-row">
  <button class="rj-icon-btn" type="button" aria-label="Search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg></button>
  <button class="rj-icon-btn" type="button" aria-label="Pin the drill" aria-pressed="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4h6l-1 6 3 3H7l3-3zM12 13v7"/></svg></button>
  <button class="rj-icon-btn rj-theme-btn" type="button" aria-label="Dark theme" aria-pressed="false"><svg class="rj-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg><svg class="rj-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/></svg></button>
</div>
```
Use it for: Bars and rows with little room.
Not: For the main action. For signs people have to guess.
- Always an `aria-label`. If people have to guess, use words.
- The theme button is `rj-theme-btn`.
- One that stays on takes `aria-pressed`. The theme button keeps its own state.
Options: `aria-label`: What it does, always; `aria-pressed`: If it stays on; `rj-theme-btn`: Changes the theme and remembers it.
Keys: Tab: goes to it; Enter or Space: does it.
iPhone: Toolbar button with an SF Symbol. Android: IconButton, FilledTonalIconButton.

## Button group
For two to four actions of the same kind on the same thing.
```html
<div class="rj-btns" role="group" aria-label="The loan"><button class="rj-btn" type="button">Extend</button><button class="rj-btn" type="button">Hand over</button><button class="rj-btn" type="button">Return</button></div>
```
Use it for: The actions are equal and belong together.
Not: With the main action of the page in it: that stands alone. For switching views: use tabs.
Options: `rj-btns`: Joins the buttons inside it; `role="group" aria-label`: Always. It says what the buttons act on.
Keys: Tab: each button in turn.
iPhone: ControlGroup. Android: ButtonGroup.

## Toggle buttons (JS)
For settings of a view that are on or off at once: bold, wrap, show names.
```html
<div class="rj-row"><div class="rj-btns" role="group" aria-label="Show"><button class="rj-btn" type="button" aria-pressed="true">Free now</button><button class="rj-btn" type="button" aria-pressed="false">On loan</button><button class="rj-btn" type="button" aria-pressed="false">In repair</button></div>
<div class="rj-btns" role="group" aria-label="Size of the pictures" data-one><button class="rj-btn" type="button" aria-pressed="false">Small</button><button class="rj-btn" type="button" aria-pressed="true">Large</button></div></div>
```
Use it for: Several may be on together, or one of a few with `data-one`.
Not: In a form that is sent later: use checkboxes or a segmented choice.
Options: `aria-pressed`: The state. `ui.js` turns it over; `data-one`: Only one at a time; `rj-toggle`: Event on the button after a change.
Keys: Space or Enter: turns it on or off.
iPhone: Toggle with the button style. Android: FilledTonalIconToggleButton, ConnectedButtonGroup.

## Menu (JS)
For three to eight less common actions, or to choose a sort order. **Not for the main action, and not for moving between pages.**
```html
<div class="rj-row">
  <div class="rj-pop-at"><button class="rj-icon-btn" type="button" data-pop aria-haspopup="menu" aria-expanded="false" aria-controls="m-more" aria-label="More for the drill"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h.01M12 12h.01M19 12h.01"/></svg></button>
    <div class="rj-pop" id="m-more" role="menu" aria-label="More for the drill" hidden><button type="button" role="menuitem">Extend the loan</button><button type="button" role="menuitem">Print the card</button><hr><button type="button" role="menuitem" class="rj-danger">Mark as lost</button></div></div>
  <div class="rj-pop-at"><button class="rj-btn" type="button" data-pop aria-haspopup="menu" aria-expanded="false" aria-controls="m-sort">Sort <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>
    <div class="rj-pop" id="m-sort" role="menu" aria-label="Sort" hidden><button type="button" role="menuitemradio" aria-checked="true">Due first</button><button type="button" role="menuitemradio" aria-checked="false">Name</button></div></div>
</div>
```
Use it for: Actions that are needed now and then.
- Arrows, Home, End and first letters move; Escape closes and returns to the button.
- It flips by itself near an edge. The dangerous action is last, after a line.
- A long press or a right click may open the same menu, but never as the only way to it.
Options: `data-pop`: Opens the panel named in `aria-controls`; `role="menuitemradio" aria-checked`: One of several, with a tick; `rj-danger`: For an entry that removes; `hr`: A line between groups.
Keys: Enter or Space: opens it; Up and Down: through the entries; Escape: closes, back to the button; A letter: jumps to the entry.
iPhone: Menu. Android: DropdownMenu.

## Split button (JS)
When one choice is right most of the time and a few others are close to it.
```html
<div class="rj-split-btn"><button class="rj-btn rj-btn--primary" type="button">Lend for a week</button><div class="rj-pop-at"><button class="rj-btn rj-btn--primary" type="button" data-pop aria-haspopup="menu" aria-expanded="false" aria-controls="m-len" aria-label="Other lengths"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>
  <div class="rj-pop" id="m-len" role="menu" aria-label="Other lengths" hidden><button type="button" role="menuitem">Lend for two weeks</button><button type="button" role="menuitem">Lend for a day</button></div></div></div>
```
Use it for: One way is right most of the time.
Not: When all ways are equal: use a menu.
Options: `rj-split-btn`: Joins the two buttons.
Keys: Enter or Space: opens it; Up and Down: through the entries; Escape: closes, back to the button.
iPhone: Menu with a primary action. Android: SplitButtonLayout.

## Toolbar (JS)
For actions on what is selected. It appears with the selection and says how many.
```html
<div class="rj-tools" role="toolbar" aria-label="Two loans selected"><span class="rj-small">2 selected</span><button class="rj-btn rj-btn--quiet rj-btn--small" type="button">Extend</button><button class="rj-btn rj-btn--quiet rj-btn--small" type="button">Remind</button><button class="rj-icon-btn" type="button" aria-label="Clear the selection"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
```
Use it for: Something is selected and can be acted on.
Not: For the navigation of a site.
- Tab enters it once, arrows move inside. On a phone it takes the place of the tab bar, never both.
Options: `role="toolbar" aria-label`: Always; `rj-tools`: Floats on glass, because the page moves under it.
Keys: Tab: goes in and out; Left and Right: between the tools.
iPhone: Bottom toolbar. Android: HorizontalFloatingToolbar (the bottom app bar is retired).

## Floating action
On a phone, for the one thing people came to add. It is a full button with words. **Not on a wide screen, where the action has a place in the layout, and never two.**
```html
<main class="rj-screen"><div class="rj-view"><h1>Loans</h1><p>Two tools are out.</p></div><button class="rj-btn rj-btn--primary rj-fab" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>New loan</button></main>
```
Use it for: Phone apps where people come to add something.
Not: On a website. More than one on a screen.
Options: `rj-fab`: Keeps its distance from the tab bar and the rounded corners of the phone.
Keys: Tab: goes to it; Enter or Space: does it.
iPhone: Prominent toolbar button at the trailing edge. Android: ExtendedFloatingActionButton (the small one is retired).

## Copy (JS)
For a number, an address or a command people take somewhere else.
```html
<div class="rj-field"><label for="cp">Your reference</label><div class="rj-affix"><input class="rj-input" id="cp" value="LOAN-1042-7" readonly><button class="rj-btn" type="button" data-copy="LOAN-1042-7">Copy</button></div></div>
```
Use it for: The value is needed in another place and is hard to type.
Not: In place of a link that could simply be opened.
Options: `data-copy="text"`: What to copy. Empty copies the address of the page.
Keys: Tab: field, then button; Enter: copies.
iPhone: Button with UIPasteboard. Android: IconButton with the clipboard.

## Share (JS)
To send a page to someone. It opens the phone’s own share sheet, or copies the address.
```html
<div class="rj-row"><button class="rj-btn" type="button" data-share data-title="Hammer drill"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/></svg>Share</button></div>
```
Use it for: Pages people send on: a tool, an event, a result.
Not: A row of logos of social networks. The phone already knows where people share.
Options: `data-share="address"`: Empty shares this page; `data-title`: The title that is sent along.
Keys: Enter: opens the share sheet.
iPhone: ShareLink. Android: Intent.ACTION_SEND.

## Edit in place (JS)
To change one short value where it stands, without opening a form.
```html
<div class="rj-card"><div class="rj-edit" data-label="Name of the shelf"><span data-value>Power tools</span><button class="rj-btn rj-btn--small rj-btn--quiet" type="button">Change</button></div></div>
```
Use it for: One value, changed now and then.
Not: For several values that belong together, or for anything with rules to explain.
Options: `data-label`: The name of the field for screen readers; `rj-save`: Event with the new value in `detail`.
Keys: Enter: saves; Escape: keeps the old value.
iPhone: A TextField in a row. Android: A field that replaces the text.

## Command search (JS)
In a tool people use all day: every page and action one search away. **It is an extra way, never the only one.**
```html
<main class="rj-wrap" style="padding-block:24px"><h1>Lending desk</h1><button class="rj-btn" type="button" data-dialog="cmd"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/></svg>Search or do something <kbd class="rj-kbd">Ctrl K</kbd></button></main>
<dialog class="rj-dialog rj-palette" id="cmd" data-hotkey="k" aria-label="Search or do something"><div class="rj-combo"><label class="rj-sr" for="cmd-i">Page or action</label><input class="rj-input" id="cmd-i" placeholder="Page or action" autofocus><ul role="listbox" id="cmd-l" aria-label="Pages and actions" data-none="Nothing of that name"><li role="option" data-href="#lend">Lend a tool <small>Action</small></li><li role="option" data-href="#return">Take a tool back <small>Action</small></li><li role="option" data-href="#members">Members <small>Page</small></li><li role="option" data-href="#repairs">Repairs <small>Page</small></li></ul></div></dialog>
```
Use it for: More than about ten pages or actions, and people who come every day.
Not: On a public site: there a search field does it.
Options: `data-hotkey="k"`: Opens the dialog with Ctrl or Command and that key; `data-href`: Where a choice leads; `rj-pick`: Event for choices that do something else.
Keys: Ctrl K or Command K: opens it; Up and Down: move through the matches; Enter: goes there; Escape: closes it.
iPhone: searchable with suggestions. Android: SearchBar.

## Quick exit (JS)
On pages that could put someone in danger if they were seen. It hides the page at once and opens a harmless one.
```html
<div class="rj-wrap" style="padding-block:16px"><div class="rj-exit"><button class="rj-btn rj-btn--danger" type="button" data-exit="https://www.wikipedia.org">Leave this page now</button></div><div class="rj-stack"><h1>Help when home is not safe</h1><p>What you read here is not saved by us.</p></div></div>
```
Use it for: Violence, abuse, health, debt: when reading is a risk.
Not: On ordinary pages. It makes people afraid of nothing. As a promise: say that the browser may still remember the visit.
Options: `rj-exit`: Holds the button at the top while the page scrolls; `data-exit="address"`: Where to go. The page is replaced, so Back does not return to it.
Keys: Tab: first thing after the skip link.
iPhone: A button in the toolbar that covers the screen. Android: A button in the app bar that finishes the task.

## Back to top (JS)
On a page longer than four screens that cannot be split.
```html
<main class="rj-wrap rj-prose" style="padding-block:24px"><h1>All rules</h1><h2>Before the loan</h2><p>Read this part when you need it. Everything on this page can also be asked at the counter.</p><h2>During the loan</h2><p>Read this part when you need it. Everything on this page can also be asked at the counter.</p><h2>After the loan</h2><p>Read this part when you need it. Everything on this page can also be asked at the counter.</p><h2>If something breaks</h2><p>Read this part when you need it. Everything on this page can also be asked at the counter.</p><h2>If it is late</h2><p>Read this part when you need it. Everything on this page can also be asked at the counter.</p></main><button class="rj-icon-btn rj-top" type="button" aria-label="Back to top"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 7-7 7 7"/><path d="M12 19V5"/></svg></button>
```
Use it for: Long reference pages.
Not: As an excuse for a page that should be several.
Options: `rj-top`: The button. It hides itself near the top.
Keys: Enter: goes to the heading at the top.
iPhone: A tap on the status bar does it. Android: A small floating action.
