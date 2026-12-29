# Content
Every kind of content gets the form that makes it quickest to read.

## Hero
The top of a site’s home page. One sentence for whom and what, one main action, and something useful to look at. **Never a headline alone in an empty field, and never in a tool.**
```html
<header class="rj-hero rj-sunset"><div class="rj-wrap"><div><h1>Borrow the tool, not the clutter.</h1><p class="rj-lead">A neighbourhood library for things you need twice a year.</p><div class="rj-row rj-hero-actions"><a class="rj-btn rj-btn--primary" href="#join">Become a member</a><a class="rj-btn" href="#how">How it works</a></div></div>
  <div class="rj-hero-panel"><p>On the shelf today: the shredder and both ladders.</p></div>
  <dl class="rj-facts"><div><dt>7 days</dt><dd>to use each tool</dd></div><div><dt>0 fees</dt><dd>when it comes back on time</dd></div></dl></div></header>
```
Use it for: The first page of a site.
- Backgrounds: `rj-sunset` for home, `rj-dusk` for a second page, `rj-hue-fill` with a hue class for a page about one thing. Text sits on the dark side; anything on the bright side gets `rj-hero-panel` or a card.
- Hues: `rj-hue-rose`, `rj-hue-vermilion`, `rj-hue-bronze`, `rj-hue-green`, `rj-hue-blue`, `rj-hue-indigo`. One hue names one thing everywhere.
- A page without a hero: `<header class="rj-page-head"><div class="rj-wrap"><h1>…</h1><p class="rj-lead">…</p></div></header>`.
Options: `rj-sunset, rj-dusk`: The two backgrounds; `rj-hero-panel`: A surface for words on the bright side.

## Card and figure
A card holds one subject. A figure is a number with its unit and what it means.
```html
<div class="rj-grid"><a class="rj-card" href="#drill"><h3>Hammer drill</h3><p>The whole card is one link.</p></a><div class="rj-card rj-figure rj-hue-green"><b>12</b><span>loans on its record</span></div><div class="rj-card rj-figure rj-hue-green"><b>1 repair</b><span>in all of them</span></div></div>
```
Use it for: One subject that stands alone.
Not: A card in a card in a card. Everything in equal cards. Use the part made for the content.
- `rj-figure--big` for the figures that open a story.
- `rj-card--inset` inside another card. No border: surface and space do the work.
- Don’t use the same three cards for everything. Look at the other parts on this page first.
Options: `rj-card--inset`: Inside another card; `rj-card--edge`: The colour of the thing on its top edge; `rj-figure--big`: For the opening of a story.
iPhone: GroupBox. Android: Card.

## Tile
For a handful of projects or products. Each has its own colour everywhere; the most important one is wide.
```html
<div class="rj-grid" style="--cols:2"><a class="rj-tile rj-tile--wide rj-hue-vermilion" href="#power"><div><h3>Power tools, checked after every loan</h3><p>Each with its case and a safety card.</p></div><span>Most borrowed</span></a><a class="rj-tile rj-hue-green" href="#garden"><h3>Garden</h3><p>Spades, strimmers, a shredder.</p><span>Busiest in spring</span></a><a class="rj-tile rj-hue-blue" href="#clean"><h3>Cleaning</h3><p>Carpet and pressure washers.</p><span>Reserve a week ahead</span></a></div>
```
Use it for: Two to six projects, products or subjects.
Options: `rj-tile--wide`: Two columns wide; `rj-hue-…`: Its colour.
iPhone: A coloured card in a grid. Android: A coloured Card in a grid.

## News card
A piece of news or an article: what it is about, a title, one sentence, and how long it takes.
```html
<div class="rj-grid"><article class="rj-news"><div class="rj-ratio"><svg class="rj-hue-fill rj-hue-green" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g transform="translate(112 52) scale(4)" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14 9.536V7a4 4 0 0 1 4-4h1.5a.5.5 0 0 1 .5.5V5a4 4 0 0 1-4 4 4 4 0 0 0-4 4c0 2 1 3 1 5a5 5 0 0 1-1 3"/><path d="M4 9a5 5 0 0 1 8 4 5 5 0 0 1-8-4"/><path d="M5 21h14"/></g></svg></div><div class="rj-row"><span class="rj-chip rj-hue-green">Garden</span><span class="rj-small">3 minutes</span></div><h3><a href="#shredder">One shredder, forty gardens</a></h3><p>How a street shares what each house needs twice a year.</p></article><article class="rj-news"><div class="rj-ratio"><svg class="rj-hue-fill rj-hue-vermilion" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g transform="translate(112 52) scale(4)" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-8.259 7.057l-7.91 7.91a1 1 0 0 1-2.999-3l7.91-7.91a6 6 0 0 1 7.057-8.259c.438.12.54.662.219.984z"/></g></svg></div><div class="rj-row"><span class="rj-chip rj-hue-vermilion">Repairs</span><span class="rj-small">Film, 2 minutes</span></div><h3><a href="#motor">What a tired motor sounds like</a></h3><p>Four sounds, and what to do about each.</p></article></div>
```
Use it for: Articles, reports, announcements.
Not: “Read more” under each: the title is the link. A picture that says nothing: leave it out.
Options: `rj-news`: An `article`; Without a picture: Leave the frame out; the text moves up.
Keys: Tab: one stop for each card.
iPhone: A card with an image. Android: ElevatedCard with an image.

## Event
Something at a time and a place, with the day large.
```html
<article class="rj-event rj-hue-indigo"><time datetime="2030-03-15"><b>15</b>March</time><div><h3>Evening at the bench</h3><small>Friday, 18:00 to 20:00, the old bakery. Free, 4 places left</small></div><a class="rj-btn" href="#book">Book</a></article>
```
Use it for: Courses, meetings, open days.
Not: Left standing when it is over.
Options: `datetime`: The full date for machines; A hue class: The kind of event.
iPhone: A row with a date badge. Android: ListItem with a leading date.

## Contact card
A person or an office people can write to or call.
```html
<article class="rj-person"><span class="rj-avatar rj-hue-indigo" aria-hidden="true">TK</span><div><h3>Tom K.</h3><small>Repairs, every Tuesday and Friday</small></div><ul class="rj-row"><li><a class="rj-btn rj-btn--small" href="mailto:repairs@toollibrary.example"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"/><rect x="2" y="4" width="20" height="16" rx="2"/></svg>Write</a></li><li><a class="rj-btn rj-btn--small" href="tel:+910000000000"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384"/></svg>Call</a></li></ul></article>
```
Use it for: Someone answers there.
Not: A form when an address would do. A photo without asking the person.
Options: mailto: and tel:: Open the right app.
iPhone: ContactAccessButton or a card. Android: A Card with actions.

## Chip and avatar
A chip names a category in its colour. An avatar is initials; photos of people only where they chose them.
```html
<div class="rj-row"><span class="rj-chip rj-hue-green">Garden</span><a class="rj-chip rj-hue-blue" href="#cleaning">Cleaning</a><span class="rj-chip">Needs a safety card</span><span class="rj-avatars"><span class="rj-avatar rj-hue-rose" role="img" aria-label="Asha M.">AM</span><span class="rj-avatar rj-hue-indigo" role="img" aria-label="Tom K.">TK</span></span></div>
```
Use it for: A category in its colour.
Not: For a state: use a status. Ten beside each other.
Options: `rj-hue-…`: Its colour; a or button: If it can be tapped; `data-remove`: On a button: takes the chip away.
iPhone: Capsule label. Android: AssistChip.

## Avatar
A person as initials in a colour that stays the same everywhere.
```html
<div class="rj-row"><span class="rj-avatar rj-hue-rose" role="img" aria-label="Asha M.">AM</span><span class="rj-row" style="--gap:8px"><span class="rj-avatar rj-hue-indigo" aria-hidden="true">TK</span><span>Tom K.</span></span><span class="rj-avatars"><span class="rj-avatar rj-hue-green" role="img" aria-label="Lea P.">LP</span><span class="rj-avatar rj-hue-blue" role="img" aria-label="Omar S.">OS</span><span class="rj-avatar" role="img" aria-label="And three more">+3</span></span></div>
```
Use it for: Who did it, who is on it.
Not: As the only name of someone. A photo people did not choose themselves.
Options: `rj-avatars`: Overlaps those inside it; A hue class: Choose it from the name, so it never changes.
iPhone: A circle with initials. Android: A Box with initials.

## List
Items people open or act on.
```html
<ul class="rj-list"><li><div><button type="button" class="rj-row-btn" aria-pressed="false">Hammer drill</button><small>Card 1042, due Friday</small></div><span class="rj-status rj-status--ok">On time</span></li><li><div><button type="button" class="rj-row-btn" aria-pressed="false">Spirit level</button><small>Card 0877, due today</small></div><span class="rj-status rj-status--warn">Due today</span></li></ul>
```
Use it for: Things people open, one after the other.
- The whole row can be pressed, but there is exactly one real button in it.
- In a phone app use `rj-rows` for settings and facts: see the phone page.
Options: `rj-row-btn`: Covers the whole row; `aria-pressed`: The row that is open.
iPhone: List, inset grouped. Android: ListItem.

## Documents
Files to open or save, each with its kind and size.
```html
<ul class="rj-docs"><li><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></svg><div><a href="rules.pdf" download="House_rules.pdf">House rules</a><small>PDF, 2 pages, 120 KB, English</small></div><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/></svg></li><li><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h18"/><path d="M9 3v18"/><rect x="3" y="3" width="18" height="18" rx="2"/></svg><div><a href="tools.csv" download="All_tools.csv">All tools as a list</a><small>CSV, 18 KB</small></div><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/></svg></li></ul>
```
Use it for: Things people keep or print.
Not: A PDF for something that should be a page.
Options: `download="Name.pdf"`: A name people recognise in their folder.
iPhone: A List with ShareLink. Android: ListItems with a leading icon.

## Piece of work
A list of projects or cases: a drawing in its colour, what it was, two figures.
```html
<div class="rj-items"><a class="rj-item rj-hue-green" href="#garden"><div class="rj-item-art"><svg viewBox="0 0 120 100" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M60 100V44M60 70c-24 0-32-14-32-30 20 0 32 10 32 30zM60 56c22 0 30-14 30-30-20 0-30 12-30 30z" fill="none" stroke="#fff" stroke-width="7" stroke-linejoin="round"/></svg></div><div class="rj-item-text"><b>Garden</b><h3>A shed that forty gardens share</h3><p>Spades, strimmers and one shredder.</p><span class="rj-small">Open all year</span></div><span class="rj-figs"><span><b>48</b>loans in spring</span><span><b>40</b>gardens</span></span></a></div>
```
Use it for: A list of projects or cases.
- The drawing shows the work or a true figure. `rj-item-art--full` lets it fill its field. On a phone the drawing steps aside and the colour stays on the edge.
Options: `rj-item-art--full`: The drawing fills its field.
iPhone: A row with an image in a List. Android: ListItem with leading content.

## Decision
What was decided, why, and what it cost.
```html
<div class="rj-stack"><div class="rj-point"><h3><i>1</i>Lend for a week, not a month.</h3><p>Every tool comes round four times as often.</p><p class="rj-cost"><b>What it cost</b>More trips for people with long jobs.</p></div></div>
```
Use it for: Decisions that need a reason.
- Saying the cost is what makes a decision believable.
iPhone: GroupBox with a number. Android: Card with a number.

## Do and don’t
Rules that come in pairs: what is right, what is not.
```html
<div class="rj-pairof"><section><h3><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m16 9-5.5 5.5L8 12"/></svg>Do</h3><ul><li>Take the battery out first</li><li>Wear the glasses in the case</li></ul></section><section><h3><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/></svg>Don’t</h3><ul><li>Hold the drill by the cable</li><li>Work on a ladder alone</li></ul></section></div>
```
Use it for: Safety, writing rules, house rules.
Not: “Don’t” with no better way beside it.
Options: `rj-pairof`: Two sections; the first is right.
iPhone: Two GroupBoxes. Android: Two Cards.

## Folds
Questions, rules, extra detail. The heading alone already helps.
```html
<div class="rj-folds"><details class="rj-fold" name="fq"><summary><h3>What if it breaks?</h3></summary><div><p>Tell us. Normal wear costs nothing.</p></div></details><details class="rj-fold" name="fq"><summary><h3>Can a neighbour collect it?</h3></summary><div><p>Yes, with your card.</p></div></details></div>
```
Use it for: Questions, details, rules for a few.
Not: For something everybody needs.
- The same `name` keeps one open at a time. Nothing essential hides in a fold.
- A fold may hold folds, one level deep: the inner ones take the page colour.
Options: `name="…"`: The same name: one open at a time; `open`: Open at the start.
Keys: Enter or Space: opens and closes.
iPhone: DisclosureGroup. Android: An expandable ListItem.

## Sliding row (JS)
Five to twelve small things of equal weight. The next one shows at the edge. **Never moves by itself, never one big banner after another.**
```html
<div class="rj-stack"><div class="rj-deck" id="dk" tabindex="0" role="group" aria-label="New on the shelf"><div class="rj-card"><h3>Ladder</h3><p>Three metres.</p></div><div class="rj-card"><h3>Laser level</h3><p>With a tripod.</p></div><div class="rj-card"><h3>Tile cutter</h3><p>Up to 60 cm.</p></div><div class="rj-card"><h3>Sander</h3><p>With paper.</p></div></div><div class="rj-row"><button class="rj-btn rj-btn--small" type="button" data-deck="dk" data-by="-1">Back</button><button class="rj-btn rj-btn--small" type="button" data-deck="dk" data-by="1">Next</button></div></div>
```
Use it for: Several small things of equal weight.
Options: `data-deck="id" data-by`: Moves it by one.
Keys: Left and Right: move it when it has the focus.
iPhone: ScrollView with paging by view. Android: HorizontalUncontainedCarousel.

## Gallery (JS)
Four or more pictures of one thing. Each opens large.
```html
<div><ul class="rj-gallery" data-viewer="gv"><li><button type="button" aria-label="The drill with its two batteries, open large" data-caption="The drill with its two batteries"><svg class="rj-hue-fill rj-hue-vermilion" viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g transform="translate(52 52) scale(4)" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M10 18a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H5a3 3 0 0 1-3-3 1 1 0 0 1 1-1z"/><path d="M13 10H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1l-.81 3.242a1 1 0 0 1-.97.758H8"/><path d="M14 4h3a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-3"/><path d="M18 6h4"/><path d="m5 10-2 8"/><path d="m7 18 2-8"/></g></svg></button></li><li><button type="button" aria-label="The bench on a Tuesday, open large" data-caption="The bench on a Tuesday"><svg class="rj-hue-fill rj-hue-blue" viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g transform="translate(52 52) scale(4)" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-8.259 7.057l-7.91 7.91a1 1 0 0 1-2.999-3l7.91-7.91a6 6 0 0 1 7.057-8.259c.438.12.54.662.219.984z"/></g></svg></button></li><li><button type="button" aria-label="The garden shelf in spring, open large" data-caption="The garden shelf in spring"><svg class="rj-hue-fill rj-hue-green" viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g transform="translate(52 52) scale(4)" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20a10 10 0 0 0 10-10 25.9 25.9 0 0 0-1.04-7.281 1 1 0 0 0-1.755-.325C15.833 5.5 13 5.5 9.8 6.1A7 7 0 0 0 11 20"/><path d="M2 21a5 5 0 0 1 2.911-4.544C7.613 15.212 8.351 15.24 11 13"/></g></svg></button></li><li><button type="button" aria-label="Measuring tools, checked each month, open large" data-caption="Measuring tools, checked each month"><svg class="rj-hue-fill rj-hue-bronze" viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g transform="translate(52 52) scale(4)" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2"/><path d="m11.5 9.5 2-2"/><path d="m8.5 6.5 2-2"/><path d="m17.5 15.5 2-2"/></g></svg></button></li></ul>
<dialog class="rj-viewer" id="gv" aria-label="Pictures"><figure><svg aria-hidden="true"></svg><figcaption></figcaption></figure><nav aria-label="Pictures"><span data-at aria-live="polite"></span><button class="rj-icon-btn" type="button" data-by="-1" aria-label="Previous picture"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg></button><button class="rj-icon-btn" type="button" data-by="1" aria-label="Next picture"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg></button><button class="rj-icon-btn" type="button" data-close aria-label="Close"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button></nav></dialog></div>
```
Use it for: Pictures people want to look at closely.
Not: Decoration. A slideshow that moves by itself.
Options: --cols: Pictures in a row, 4 by itself, 2 on a phone; `data-caption`: The line under the large picture; `data-full`: Address of the large version, for `img`.
Keys: Enter: opens it large; Left and Right: the next picture; Escape: closes, back to the same picture.
iPhone: LazyVGrid, then a full-screen TabView. Android: LazyVerticalGrid, then HorizontalPager.

## Film and sound
A film with subtitles, and everything it says as text below.
```html
<figure class="rj-media"><div class="rj-ratio"><video controls preload="none" aria-label="How to change the blade" poster="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 9'%3E%3Crect width='16' height='9' fill='%23542A4C'/%3E%3C/svg%3E"><track kind="captions" srclang="en" label="English" src="blade.vtt" default></video></div><figcaption>How to change the blade, 2 minutes</figcaption><details class="rj-fold"><summary><h3>The film as text</h3></summary><div><p>Take the battery out first. Turn the collar to the left until it clicks. Pull the old blade straight out.</p></div></details></figure>
```
Use it for: Showing is easier than telling.
Not: Starting by itself. Without subtitles and text. From a site that watches your visitors, before they agree.
Options: `preload="none"`: Nothing is loaded before someone presses play; `track kind="captions"`: The subtitles; `audio controls`: For sound alone, in the same figure.
Keys: Space: plays and stops; Left and Right: a few seconds back or on.
iPhone: VideoPlayer. Android: PlayerView from Media3.

## Place
Where something is, when it is open, how to get there.
```html
<section class="rj-place" aria-labelledby="pl"><div><svg viewBox="0 0 320 240" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Map: the old bakery stands at the corner of Mill Street and Station Road"><g fill="none" stroke="var(--rj-surface)" stroke-width="16"><path d="M0 150h320M110 0v240M230 0v150"/></g><path d="M0 210c80-30 180 30 320-10v40H0z" fill="var(--rj-accent-soft)"/><g transform="translate(150 92)" fill="var(--rj-accent)"><path d="M20 0a20 20 0 0 1 20 20c0 14-20 34-20 34S0 34 0 20A20 20 0 0 1 20 0z"/><circle cx="20" cy="20" r="7" fill="var(--rj-surface)"/></g></svg></div><div class="rj-stack"><h3 id="pl">The old bakery</h3><p>2 Mill Street, ground floor, no steps</p><dl class="rj-pairs"><dt>Open</dt><dd>Every weekday, 16:00 to 19:00</dd><dt>Bus</dt><dd>4 and 9, stop “Mill”</dd></dl><a class="rj-link" href="https://www.openstreetmap.org" rel="external"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M10.03 15.76a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8l17-7a1 1 0 0 1 1.3 1.3l-7 17a1 1 0 0 1-1.86-.04z"/></svg>Show me the way</a></div></section>
```
Use it for: People really go there.
Not: A moving map that catches the page while scrolling: use a picture and a link.
Options: `rj-place`: Map and text; one above the other on a phone.
iPhone: Map with a Marker. Android: A map with a Marker.

## Plans and prices
Two or three offers side by side, with the whole price.
```html
<ul class="rj-plans"><li><h3>Neighbour</h3><p><b class="rj-price">Free</b></p><p>One tool at a time, for seven days.</p><button class="rj-btn" type="button">Join</button></li><li class="is-best"><div class="rj-row"><h3>Household</h3><span class="rj-chip rj-hue-rose">Most choose this</span></div><p><b class="rj-price">₹1,200 <small>a year, everything included</small></b></p><p>Four tools at a time, for two weeks.</p><button class="rj-btn rj-btn--primary" type="button">Choose Household</button></li><li><h3>Workshop</h3><p><b class="rj-price">₹4,800 <small>a year, everything included</small></b></p><p>Ten tools, and the bench whenever we are open.</p><button class="rj-btn" type="button">Choose Workshop</button></li></ul>
```
Use it for: People choose between offers.
Not: A price without tax or fees. More than three. Then compare them in a table. “Only today”.
Options: --cols: 3 by itself; `is-best`: The one with the ring.
iPhone: SubscriptionStoreView or cards. Android: Cards in a Row, or a pager.

## Comparison
What each choice has and has not, in the same rows.
```html
<div class="rj-table-wrap"><table class="rj-table"><caption class="rj-sr">What each membership has</caption><thead><tr><th scope="col">What you get</th><th scope="col">Neighbour</th><th scope="col">Household</th></tr></thead><tbody><tr><th scope="row">Tools at a time</th><td data-label="Neighbour">1</td><td data-label="Household">4</td></tr><tr><th scope="row">Use of the bench</th><td data-label="Neighbour"><span class="rj-yes"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg>No</span></td><td data-label="Household"><span class="rj-yes rj-yes--on"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>Yes</span></td></tr></tbody></table></div>
```
Use it for: Two to four choices that differ in known points.
Not: A tick without a word. Rows where all are the same.
Options: `rj-yes`: A sign with a word; `rj-yes--on` for yes.
iPhone: Grid. Android: A Row for each feature.

## Order lines
Things chosen, how many, and the sum: a basket, a set of tools.
```html
<ul class="rj-lines"><li><div><svg class="rj-hue-fill rj-hue-vermilion" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g transform="translate(2 2) scale(4)" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M10 18a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H5a3 3 0 0 1-3-3 1 1 0 0 1 1-1z"/><path d="M13 10H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1l-.81 3.242a1 1 0 0 1-.97.758H8"/><path d="M14 4h3a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-3"/><path d="M18 6h4"/><path d="m5 10-2 8"/><path d="m7 18 2-8"/></g></svg></div><div><h3>Hammer drill</h3><small>With two batteries, seven days</small></div><b>₹0</b></li><li><div><svg class="rj-hue-fill rj-hue-blue" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g transform="translate(2 2) scale(4)" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2"/><path d="m11.5 9.5 2-2"/><path d="m8.5 6.5 2-2"/><path d="m17.5 15.5 2-2"/></g></svg></div><div><h3>Screws, one box</h3><small>200 pieces</small></div><b>₹150</b></li><li class="rj-total"><span>To pay</span><span>₹150</span></li></ul>
```
Use it for: Before paying or collecting.
Not: New costs in the last step.
Options: `rj-total`: The last row; `rj-stepper`: Put one in a row to change the count.
iPhone: A List with a Stepper. Android: ListItems with a stepper.

## Receipt
What was paid, line by line, to print or to keep.
```html
<article class="rj-slip" aria-labelledby="rc"><h3 id="rc">Receipt</h3><p class="rj-small">LOAN-1042, 15 March 2030</p><table><caption class="rj-sr">What you paid</caption><tbody><tr><th scope="row">Household, one year</th><td>₹1,017</td></tr><tr><th scope="row">Tax, 18%</th><td>₹183</td></tr></tbody><tfoot><tr><th scope="row">Paid</th><td>₹1,200</td></tr></tfoot></table><p class="rj-small">By card, ending 4417</p></article>
```
Use it for: After every payment.
Not: Only as an e-mail. The whole number of a card.
Options: `rj-slip`: A table with `tfoot` for the total. It prints well.
iPhone: A List with a total. Android: A Card with rows.

## Ticket
Something to show at a door: what, when, and a code that can be scanned.
```html
<article class="rj-ticket rj-hue-indigo"><div class="rj-stack" style="--gap:8px"><p class="rj-small">Evening at the bench</p><h3>Friday 15 March, 18:00</h3><p>The old bakery, ground floor</p><p class="rj-small">Asha M., one place</p></div><div><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><rect width="5" height="5" x="3" y="3" rx="1"/><rect width="5" height="5" x="16" y="3" rx="1"/><rect width="5" height="5" x="3" y="16" rx="1"/><path d="M21 16h-3a2 2 0 0 0-2 2v3"/><path d="M21 21v.01"/><path d="M12 7v3a2 2 0 0 1-2 2H7"/><path d="M3 12h.01"/><path d="M12 3h.01"/><path d="M12 16v.01"/><path d="M16 12h1"/><path d="M21 12v.01"/><path d="M12 21v-1"/></svg><span>7K2-9QF</span></div></article>
```
Use it for: Someone checks it.
Not: The code without letters: scanners fail.
Options: `rj-ticket`: Text on one side, code on the other; The code: Put your real QR picture there, on a white ground.
iPhone: A pass in Wallet. Android: A pass in Google Wallet.

## Comments
What people say about one thing, with answers one step in.
```html
<ul class="rj-thread"><li><article><span class="rj-avatar rj-hue-rose" aria-hidden="true">AM</span><header><b>Asha M.</b><small>Tuesday</small></header><p>The case is missing one clip. It still closes.</p><p><button class="rj-btn rj-btn--small rj-btn--quiet" type="button">Answer</button></p></article><ul><li><article><span class="rj-avatar rj-hue-indigo" aria-hidden="true">TK</span><header><b>Tom K.</b><small>Wednesday, repairs</small></header><p>Thank you. A new clip is ordered.</p></article></li></ul></li></ul>
```
Use it for: People work on the same thing.
Not: More than one step in: a long talk becomes a thin column.
Options: `rj-thread`: A list; answers are a list inside the item.
iPhone: A List with indents. Android: A LazyColumn with indents.

## Timeline
What happened, in order. The newest is on top if people come back to check.
```html
<ol class="rj-timeline"><li><time datetime="2030-03-15T16:20">Friday, 16:20</time><b>Collected</b><span>By Tom K., with two batteries</span></li><li><time datetime="2030-03-14">Thursday</time><b>Ready at the counter</b></li><li class="rj-hue-bronze"><time datetime="2030-03-12">Tuesday</time><b>New clip fitted</b><span>Repairs</span></li></ol>
```
Use it for: The record of a loan, a case, a machine.
Not: For steps still to come: use the tracker.
Options: `rj-timeline`: An ordered list; A hue class on a row: The kind of thing that happened.
iPhone: A List with a line. Android: A LazyColumn with a line.

## Last checked
Under a page that has to be right: when someone last checked it, and who answers for it.
```html
<p class="rj-updated"><span>Checked on <time datetime="2030-03-15">15 March 2030</time></span><span>Answered for by <a href="#repairs">Repairs</a></span></p>
```
Use it for: Rules, prices, health, law.
Not: On a page that does not get old: a date only makes it look forgotten. A date that changes by itself.
Options: `datetime`: The date for machines.
iPhone: Small text at the end. Android: Small text at the end.

## Keep me informed (JS)
To get news by e-mail, with what comes, how often, and how to stop.
```html
<form class="rj-card rj-stack" data-check novalidate><h3>News from the shelf</h3><p>Once a month: new tools and the next evenings. One tap in each e-mail ends it.</p><div class="rj-field"><label for="nl">E-mail</label><input class="rj-input" id="nl" type="email" autocomplete="email" required data-msg="Write your e-mail address, like asha@example.org."></div><div class="rj-row"><button class="rj-btn" type="submit">Send me the news</button></div></form>
```
Use it for: There is really something to tell.
Not: Over the page while someone reads. Signing people up because they bought something.
Options: `data-check`: Checks the address when it is sent.
iPhone: Ask for notifications instead. Android: Ask for notifications instead.

## Certificates
Degrees, licences, memberships: a kind, a name, who gave it.
```html
<ul class="rj-passes" style="--cols:2"><li class="rj-hue-rose"><small>Certificate</small><b>Safe use of power tools</b><span>Trade school</span></li><li class="rj-hue-rose"><small>Membership</small><b>Friend of the library</b><span>Tool Library</span></li></ul>
```
Use it for: Degrees, licences, memberships.
- No logos of the issuer, unless they allow it.
iPhone: A coloured card. Android: A coloured Card.

## Text, picture, quote, code
For reading. Lines of 66 characters at most.
```html
<div class="rj-prose"><h3>Look after the blade</h3><p>Wipe it dry. Press <kbd class="rj-kbd">?</kbd> for help, or read <code>care.txt</code>.</p><ul><li>Never in the dishwasher</li><li>Oil it once a season</li></ul></div>
<figure class="rj-media"><svg viewBox="0 0 320 90" role="img" aria-label="Three tools on hooks and one empty hook" class="rj-hue-fill rj-hue-green"><g stroke="#fff" stroke-width="6" stroke-linecap="round"><path d="M50 26v38M110 26v38M170 26v38"/><path d="M230 26v38" stroke-dasharray="1 11"/></g></svg><figcaption>The empty hook is the point: it shows what is out.</figcaption></figure>
<blockquote class="rj-quote">Bring it back clean, and it is free.<footer>House rule</footer></blockquote>
<pre class="rj-pre" tabindex="0"><code>lend --tool drill --days 7</code></pre>
```
Use it for: Reading.
- Quotes are real and approved, or left out. Video has captions and a transcript, and never starts by itself.
- Pictures have an `alt` that says what they add; decoration has an empty one.
iPhone: Text with Dynamic Type. Android: Text in sp.

## Icons
One set of 194 signs in one weight. They stand beside a word, or replace one that everybody knows.
```html
<div class="rj-row"><span><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 2v3"/><path d="M16 2v3"/><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/></svg> Friday</span><span><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg> The old bakery</span><svg class="rj-icon rj-icon--l" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 18a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H5a3 3 0 0 1-3-3 1 1 0 0 1 1-1z"/><path d="M13 10H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1l-.81 3.242a1 1 0 0 1-.97.758H8"/><path d="M14 4h3a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-3"/><path d="M18 6h4"/><path d="m5 10-2 8"/><path d="m7 18 2-8"/></svg></div>
```
Use it for: They make a list quicker to scan.
Not: Signs people have to guess. Emoji: they look different on every device. Icons from another set beside these.
Options: `rj-icon`: The size of the text; takes its colour; `rj-icon--l`: 32px; `assets/icons.svg#name`: Each as a symbol, for `<use>`; `aria-hidden="true"`: Always, with the word beside it or in `aria-label`.
iPhone: SF Symbols with the same meaning. Android: Material Symbols with the same meaning.

## Drawings
Twelve small pictures for empty pages, confirmations and faults. They take the accent colour and follow the theme.
```html
<div class="rj-grid" style="--cols:3"><figure class="rj-card"><svg class="rj-spot" viewBox="0 0 200 140" aria-hidden="true"><ellipse cx="100" cy="124" rx="76" ry="8" fill="var(--rj-line-strong)" opacity=".45"/><path d="M34 74c0-34 26-58 62-58 40 0 70 20 70 54 0 30-24 48-64 48-42 0-68-16-68-44z" fill="var(--rj-accent-soft)"/><rect x="46" y="34" width="108" height="80" rx="8" fill="var(--rj-surface)" stroke="var(--rj-accent)" stroke-width="4"/><path d="M46 74h108M70 34v14M100 34v14M130 34v14" fill="none" stroke="var(--rj-accent)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M66 100h20M112 100h22" fill="none" stroke="var(--rj-line-strong)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg><figcaption class="rj-small">An empty shelf</figcaption></figure><figure class="rj-card"><svg class="rj-spot" viewBox="0 0 200 140" aria-hidden="true"><ellipse cx="100" cy="124" rx="76" ry="8" fill="var(--rj-line-strong)" opacity=".45"/><path d="M34 74c0-34 26-58 62-58 40 0 70 20 70 54 0 30-24 48-64 48-42 0-68-16-68-44z" fill="var(--rj-accent-soft)"/><rect x="58" y="26" width="74" height="90" rx="8" fill="var(--rj-surface)" stroke="var(--rj-accent)" stroke-width="4"/><path d="M74 48h42M74 64h42M74 80h24" fill="none" stroke="var(--rj-line-strong)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="134" cy="94" r="24" fill="var(--rj-ok)"/><path d="M124 95l7 7 13-14" fill="none" stroke="var(--rj-surface)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg><figcaption class="rj-small">A finished list with a tick</figcaption></figure><figure class="rj-card"><svg class="rj-spot" viewBox="0 0 200 140" aria-hidden="true"><ellipse cx="100" cy="124" rx="76" ry="8" fill="var(--rj-line-strong)" opacity=".45"/><path d="M34 74c0-34 26-58 62-58 40 0 70 20 70 54 0 30-24 48-64 48-42 0-68-16-68-44z" fill="var(--rj-accent-soft)"/><path d="M66 96a22 22 0 0 1 2-44 32 32 0 0 1 60-4 24 24 0 0 1 8 48z" fill="var(--rj-surface)" stroke="var(--rj-accent)" stroke-width="4" stroke-linejoin="round"/><path d="M82 112h8M110 112h8" fill="none" stroke="var(--rj-line-strong)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M92 66l16 16M108 66L92 82" fill="none" stroke="var(--rj-bad)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg><figcaption class="rj-small">A cloud with a gap in the line</figcaption></figure></div>
```
Use it for: A page is empty, finished or broken.
Not: Beside text that is already clear. Two on one page.
Options: `rj-spot`: 200px wide; `assets/drawings.svg#name`: Every drawing as a symbol: `<svg class="rj-spot" viewBox="0 0 200 140"><use href="/rj/drawings.svg#done"/></svg>`.
iPhone: Export them as symbols or PDF. Android: Import them as vector drawables.

## Closing panel and footer
At the end of a site: one invitation, then the small print.
```html
<footer class="rj-foot"><div class="rj-wrap"><div class="rj-foot-panel rj-sunset"><div><h2>Bring one proof of address.</h2><p>Joining takes five minutes at the counter.</p></div><div class="rj-stack"><div class="rj-contact"><a href="mailto:desk@toollibrary.example">desk@toollibrary.example</a><button class="rj-btn rj-btn--small" type="button" data-copy="desk@toollibrary.example">Copy</button></div><div class="rj-row"><a class="rj-btn" href="#join">Join</a></div></div></div><div class="rj-foot-base"><span>Open every weekday.</span><nav aria-label="Footer"><a href="#access">Accessibility</a><a href="#privacy">Privacy</a><a href="#contact">Contact</a></nav></div></div></footer>
```
Use it for: The end of every page of a site.
- Contact and help are in the same place on every page.
- `rj-contact` is an address people can use or copy. An empty `data-copy` copies the address of the page.
