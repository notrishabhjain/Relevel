# Messages and suggestions
Say what happened, beside where it happened, and what to do next. Where a machine proposes, a person decides.

## Status and badge
A status is a word and a shape. A badge is a count that needs someone.
```html
<div class="rj-row"><span class="rj-status rj-status--ok">On time</span><span class="rj-status rj-status--warn">Due today</span><span class="rj-status rj-status--bad">Late</span><span class="rj-status">Waiting</span><span class="rj-badge">3<span class="rj-sr"> late loans</span></span></div>
```
Use it for: The state of one thing in a row or a bar.
Not: Colour alone. A badge for a number that is not waiting for anybody.
Options: `rj-status--ok, --warn, --bad`: Shape and colour; Without: Neutral: a dot; `rj-badge`: With a hidden word that says what it counts.
iPhone: Label with a symbol, badge. Android: Badge, AssistChip.

## Banner (JS)
For something true of the whole page: offline, a closing day, a failed save.
```html
<div class="rj-stack"><div class="rj-banner rj-banner--warn"><span class="rj-status rj-status--warn">Offline</span><div>You can keep working. Changes are sent when the connection is back.</div></div>
<div class="rj-banner rj-banner--bad" role="alert"><span class="rj-status rj-status--bad">Not saved</span><div>The card number is missing. <a href="#card">Go to the field</a></div></div>
<div class="rj-banner"><span class="rj-status">Hours</span><div>The counter is closed on public holidays.</div><button class="rj-icon-btn" type="button" data-dismiss aria-label="Hide this message"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div></div>
```
Use it for: Something true of the whole page.
Not: For one field: the message belongs there.
- `rj-banner--ok`, `rj-banner--warn` and `rj-banner--bad`; plain for news. One at a time, the most serious. Errors cannot be hidden; they go when they are solved.
Options: `rj-banner--warn, --bad`: Careful, problem; `data-dismiss`: The button that closes it.
iPhone: A row at the top of the list. Android: A card at the top of the screen.

## Site-wide alert
Above everything on every page, for something that affects everyone: a closure, a warning, an emergency.
```html
<div class="rj-alert-bar" role="region" aria-label="Important"><div class="rj-wrap"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg><p><strong>Closed on Friday.</strong> Bring tools back on Monday; nothing counts as late. <a href="#closed">What this means for you</a></p></div></div><main class="rj-wrap" style="padding-block:32px"><h1>Tool Library</h1></main>
```
Use it for: Everyone needs to know, now.
Not: For news or offers. Two at once.
Options: `rj-alert-bar`: Careful; `rj-alert-bar--bad`: An emergency: danger to people.
Keys: Tab: the link comes right after the skip link.
iPhone: A banner above the content. Android: A banner above the content.

## Test version
One line that says this service is new or a test, and asks for remarks.
```html
<div class="rj-phase"><span class="rj-chip">Test</span><span>This is a new service. <a href="#say">Tell us what is missing</a>, and it gets better.</span></div>
```
Use it for: A public test, or a copy for training.
Not: For years.
Options: `rj-phase`: Under the navigation, inside `rj-wrap`.
iPhone: A line in a List section. Android: A line under the app bar.

## Callout
For one thing inside the text that a reader must not miss.
```html
<div class="rj-callout"><p class="rj-label rj-label--accent">Good to know</p><p>The second battery is in the case.</p></div>
```
Use it for: One sentence in a text that must not be missed.
Not: More than one on a screen.
- Variants `rj-callout--warn` and `rj-callout--bad`. One in a view.
Options: `rj-callout`: In a text or a card.

## In short
The three or four things to know, at the top of a long page.
```html
<section class="rj-summary" aria-labelledby="sm"><h2 id="sm">In short</h2><ul><li>A loan lasts seven days and is free.</li><li>You can extend it twice from home.</li><li>Late costs nothing the first time.</li></ul></section>
```
Use it for: Pages that take more than two minutes to read.
Not: Something that is not on the page itself. More than five points.
Options: `rj-summary`: A `section` with a heading.
iPhone: GroupBox. Android: Card.

## Toast (JS)
For good news and for undo, for five seconds. **Never for errors: it disappears.**
```html
<button class="rj-btn" type="button" onclick="RJ.toast('Lent. Due back in a week.')">Lend it</button>
```
Use it for: Something worked, and nothing more is needed.
- Class `rj-toast`, made for you by `RJ.toast(text)`. If undo matters, keep it on the page as well.
Options: RJ.toast("text"): Shows it and has it read out.
iPhone: Changed content and a success haptic. Android: Snackbar.

## Undo (JS)
Do it at once and offer to take it back. That is quicker and kinder than asking “Are you sure?”
```html
<div class="rj-row"><button class="rj-btn" type="button" data-toast="Reservation removed" data-undo>Remove the reservation</button></div>
```
Use it for: Anything that can be taken back: remove, archive, move.
Not: For what cannot be taken back: ask first, with a dialog. As the only way: keep removed things for some days.
Options: `data-toast="text"`: The message; `data-undo`: Adds “Undo”; `rj-undo`: Event on the button: put it back; RJ.toast(text, {label, run}): The same from code.
Keys: Tab: reaches “undo”; the message waits while it has the focus.
iPhone: A banner with a button, and shake to undo. Android: Snackbar with an action.

## Dialog (JS)
For a decision that cannot wait, or a task of under a minute.
```html
<button class="rj-btn" type="button" data-dialog="dg-lost">Mark as lost</button>
<dialog class="rj-dialog" id="dg-lost" aria-labelledby="dg-lost-h"><header><h2 id="dg-lost-h">Mark the drill as lost?</h2><button class="rj-icon-btn" type="button" data-close aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>
  <div class="rj-dialog-body"><p>It leaves the shelf list. You can undo this from the tool’s record.</p></div>
  <footer><button class="rj-btn" type="button" data-close>Keep it</button><button class="rj-btn rj-btn--danger" type="button" data-close>Mark as lost</button></footer></dialog>
```
Use it for: A decision that cannot be taken back.
Not: For news. A dialog over a dialog. Buttons called “Yes” and “No”. They say what happens.
- The title asks the question, the buttons answer it in words. `rj-dialog--wide` for 860px.
- Undo is better than asking. Ask only when it cannot be undone.
Options: `data-dialog="id"`: Opens it; `data-close`: Closes it; `autofocus`: On the safest choice.
Keys: Tab: stays inside; Escape: closes, back to where people were.
iPhone: alert or confirmationDialog. Android: AlertDialog.

## Sheet (JS)
For a side task that keeps the page in view: filters, details, sharing, a short form. From below on a phone, from the side on a wide screen.
```html
<button class="rj-btn" type="button" data-dialog="sh-loan">Loan details</button>
<dialog class="rj-sheet" id="sh-loan" aria-labelledby="sh-loan-h"><button class="rj-grab" type="button" aria-label="Make the sheet taller or smaller"></button><header><h2 id="sh-loan-h">Hammer drill</h2><button class="rj-icon-btn" type="button" data-close aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>
  <div class="rj-sheet-body rj-stack"><dl class="rj-pairs"><dt>Card</dt><dd>1042</dd><dt>Due</dt><dd>Friday</dd></dl><button class="rj-btn rj-btn--primary" type="button" data-close>Extend by a week</button></div></dialog>
```
Use it for: Something beside the page: filters, details.
Not: For a long form: give it a page.
- Pulling it down, tapping outside, Escape and the button all close it. Dragging is never the only way.
- One sheet at a time. If something was typed, ask before losing it.
- Three or four choices about an action are a sheet with buttons, the dangerous one first and Cancel last.
Options: `rj-grab`: The handle to pull it down; `is-tall`: Takes nearly the whole height; `rj-sheet--side`: A drawer for navigation.
Keys: Escape: closes it.
iPhone: sheet with medium and large detents. Android: ModalBottomSheet; a side sheet when wide.

## Tip (JS)
To explain a word in place. It opens on a tap, so it works on a phone. **Never for something people need in order to go on.**
```html
<p>Safety card <span class="rj-pop-at"><button class="rj-tip-btn" type="button" data-pop aria-expanded="false" aria-controls="tp-card" aria-label="What is a safety card?">?</button><span class="rj-pop rj-pop--text" id="tp-card" role="note" hidden>One page that comes with a tool that cuts, burns or lifts.</span></span></p>
```
Use it for: A word that not everybody knows.
Not: For something people must know: write it in the page.
Options: `rj-pop--text`: A panel for a sentence.
Keys: Enter or Space: opens it; Escape: closes it.
iPhone: popover. Android: Rich tooltip.

## Notification list (JS)
Everything that happened while someone was away, newest first.
```html
<div class="rj-stack"><div class="rj-row rj-row--ends"><h3>Messages <span class="rj-badge">2</span></h3><button class="rj-btn rj-btn--small rj-btn--quiet" type="button" data-read-all="nt">Mark all as read</button></div><ul class="rj-notices" id="nt"><li class="is-new"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 2v3"/><path d="M16 2v3"/><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/></svg><div><a href="#n1">Your drill is ready to collect</a><small>Today, until 19:00</small></div><span class="rj-sr" data-new>New</span></li><li class="is-new"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg><div><a href="#n2">The spirit level is due tomorrow</a><small>Yesterday</small></div><span class="rj-sr" data-new>New</span></li><li><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m16 9-5.5 5.5L8 12"/></svg><div><a href="#n3">Thank you, the ladder is back</a><small>Last week</small></div></li></ul></div>
```
Use it for: An app or a tool where things happen without the person.
Not: For adverts. A number that never goes away.
Options: `is-new`: On a row that has not been read; `data-new`: The hidden word “New” for screen readers; `data-read-all="id"`: Marks the whole list; `rj-read`: Event, to tell your server.
iPhone: A List with unread marks. Android: ListItems with a leading icon.

## Confirmation
After something was sent: that it worked, the number to keep, and what happens now.
```html
<div class="rj-done"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m16 9-5.5 5.5L8 12"/></svg><h2>Your reservation is made</h2><p>Your number</p><p class="rj-ref">LOAN-1042</p><p>We write to you when the drill is ready, usually within a day.</p><div class="rj-row"><button class="rj-btn" type="button" data-copy="LOAN-1042">Copy the number</button><a class="rj-btn" href="#calendar"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 2v3"/><path d="M16 2v3"/><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/></svg>Add to calendar</a></div></div>
```
Use it for: At the end of every application, order or payment.
Not: “Success!” and nothing else. An offer for something new in the same box.
Options: `rj-ref`: The number; tabindex="-1" on the heading: Put the focus there when the page changes without loading.
iPhone: A full screen with a checkmark. Android: A full screen with a checkmark.

## Progress and waiting
Under a second: nothing. One to three seconds: a word that says what is happening. Longer: how far it has come.
```html
<div class="rj-stack" style="--gap:24px"><p class="rj-wait" role="status">Checking the shelf</p>
<div class="rj-progress"><label for="pr-up">Sending 3 photos</label><progress id="pr-up" max="100" value="60"></progress><span class="rj-small">60%, about 20 seconds left</span></div>
<div class="rj-stack" aria-hidden="true" style="--gap:8px"><span class="rj-skel" style="width:40%"></span><span class="rj-skel"></span><span class="rj-skel" style="width:75%"></span></div></div>
```
Use it for: Something takes longer than a second.
Not: A bar that runs without knowing how far it is. A turning ring for half a minute, without a word.
- Skeletons (`rj-skel`, `rj-skel--block`) take the shape of what is coming. Never cover content that is already there.
- Long work moves to the background and reports back.
Options: `rj-wait`: A ring with a word; `rj-skel`: A grey line or box in the size of what comes.
iPhone: ProgressView. Android: LoadingIndicator, LinearProgressIndicator.

## Progress ring
A share in a small space, with its number inside.
```html
<div class="rj-row"><div class="rj-ring" style="--v:72%" role="img" aria-label="72 percent of the application is done">72%</div><div class="rj-ring rj-hue-green" style="--v:100%;--size:64px" role="img" aria-label="Three of three papers">3 / 3</div></div>
```
Use it for: One share, seen at a glance: a card, a dashboard.
Not: Several side by side to compare: use bars. Without the number.
Options: --v: The share in percent; --size: Its diameter, 96px by itself; `rj-hue-…`: The colour of the thing it belongs to.
iPhone: Gauge with the circular style. Android: CircularProgressIndicator with a value.

## Empty state
When there is nothing yet, or nothing matches. Say why, and offer the next step.
```html
<div class="rj-empty"><h3>No loans yet</h3><p>The first one appears here.</p><button class="rj-btn rj-btn--primary" type="button">New loan</button></div>
```
Use it for: Nothing there yet, nothing found, everything done.
Not: An empty table with only its headings.
Options: `rj-spot`: May stand above the words: see Drawings.
iPhone: ContentUnavailableView. Android: A short text and a button.

## Error page
When a page is missing, broken or closed: what happened, and two ways on.
```html
<div class="rj-problem"><svg class="rj-spot" viewBox="0 0 200 140" aria-hidden="true"><ellipse cx="100" cy="124" rx="76" ry="8" fill="var(--rj-line-strong)" opacity=".45"/><path d="M34 74c0-34 26-58 62-58 40 0 70 20 70 54 0 30-24 48-64 48-42 0-68-16-68-44z" fill="var(--rj-accent-soft)"/><rect x="56" y="28" width="76" height="88" rx="8" fill="var(--rj-surface)" stroke="var(--rj-accent)" stroke-width="4"/><path d="M70 48h44M70 62h30" fill="none" stroke="var(--rj-line-strong)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="118" cy="80" r="22" fill="var(--rj-surface)" stroke="var(--rj-accent)" stroke-width="5"/><path d="M134 97l18 18" fill="none" stroke="var(--rj-accent)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg><h2>This page is not here any more</h2><p>The address may be old, or the page has moved. Nothing is wrong with your computer.</p><div class="rj-row"><a class="rj-btn rj-btn--primary" href="#search">Search</a><a class="rj-btn" href="#home">Go to the start</a></div></div>
```
Use it for: Not found, a fault on our side, closed for repair, no permission.
Not: A code alone: “404”. Jokes. The person wanted something.
Options: `rj-problem`: For the whole page; `rj-spot`: One of twelve drawings, in `assets/drawings.svg`.
iPhone: ContentUnavailableView. Android: A centred column with a button.

## No connection (JS)
Says that the connection is gone, what still works, and goes away by itself.
```html
<div class="rj-banner rj-banner--warn" role="status"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h.01"/><path d="M8.5 16.429a5 5 0 0 1 7 0"/><path d="M5 12.859a10 10 0 0 1 5.17-2.69"/><path d="M19 12.859a10 10 0 0 0-2.007-1.523"/><path d="M2 8.82a15 15 0 0 1 4.177-2.643"/><path d="M22 8.82a15 15 0 0 0-11.288-3.764"/><path d="m2 2 20 20"/></svg><p><strong>No connection.</strong> You can read everything you opened before. What you write is sent when you are back.</p></div>
```
Use it for: Apps that work without a connection, and long forms.
Not: A dialog that blocks everything. Losing what was typed.
Options: `data-offline`: On the banner: `ui.js` shows and hides it.
iPhone: A line under the bar. Android: A line under the app bar.

## About to be signed out (JS)
A warning before someone is signed out for safety, with a way to stay.
```html
<main class="rj-wrap" style="padding-block:24px"><h1>Your application</h1><button class="rj-btn" type="button" data-dialog="ss">Show the warning</button></main><dialog class="rj-dialog" id="ss" data-session="900" data-warn="120" aria-labelledby="ss-t"><header><h2 id="ss-t">Are you still there?</h2></header><div class="rj-dialog-body"><p>For your safety we sign you out in <strong data-left>2 minutes</strong>. What you typed is saved.</p></div><footer><a class="rj-btn" href="#out">Sign out</a><button class="rj-btn rj-btn--primary" type="button" data-close autofocus>Stay signed in</button></footer></dialog>
```
Use it for: Money, health, official papers: where a forgotten window is a danger.
Not: With less than two minutes’ warning. Losing what was typed.
Options: `data-session`: Seconds without a sign of life; `data-warn`: Seconds of warning before that; `rj-stay, rj-timeout`: Events: keep the session on your server, or sign out.
Keys: Enter: stays signed in; Escape: stays signed in as well.
iPhone: An alert. Android: AlertDialog.

## Please wait your turn
When more people come than a service can take: their place, and that the page may be closed.
```html
<div class="rj-problem" role="status"><svg class="rj-spot" viewBox="0 0 200 140" aria-hidden="true"><ellipse cx="100" cy="124" rx="76" ry="8" fill="var(--rj-line-strong)" opacity=".45"/><path d="M34 74c0-34 26-58 62-58 40 0 70 20 70 54 0 30-24 48-64 48-42 0-68-16-68-44z" fill="var(--rj-accent-soft)"/><circle cx="74" cy="60" r="15" fill="var(--rj-surface)" stroke="var(--rj-accent)" stroke-width="4"/><circle cx="128" cy="68" r="13" fill="var(--rj-surface)" stroke="var(--rj-accent)" stroke-width="4"/><path d="M46 114c2-22 14-32 28-32s26 10 28 32M108 114c1-16 9-24 20-24s20 8 22 24" fill="none" stroke="var(--rj-accent)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M92 26h34a8 8 0 0 1 8 8v8a8 8 0 0 1-8 8h-20l-10 8v-8a8 8 0 0 1-8-8v-8a8 8 0 0 1 4-8z" fill="var(--rj-accent)"/></svg><h2>You are number 214 in the queue</h2><p>About six minutes. This page moves on by itself, and your place is kept if you close it.</p><div class="rj-progress" style="width:100%"><progress value="62" max="100" aria-label="Your way to the front"></progress></div></div>
```
Use it for: Known rushes: the first day of a course, an application that opens.
Not: To make something look wanted.
Options: `role="status"`: So a change is read out, not more than once a minute.
iPhone: A full screen with a place in the queue. Android: A full screen with a place in the queue.

## Cookie question (JS)
To ask before counting visits. Yes and no are the same size.
```html
<section class="rj-cookies rj-cookies--here" aria-label="Cookies"><h2>May we count visits?</h2><p>It tells us which pages help. Nobody can see that it was you. <a href="#cookies">What we store</a></p><div class="rj-row"><button class="rj-btn" type="button" data-consent="yes">Yes, count</button><button class="rj-btn" type="button" data-consent="no">No, do not</button></div></section>
```
Use it for: Only if you use cookies that need permission.
Not: If you do not: then ask nothing. A large “Accept all” beside a grey “More options”. Counting before the answer.
Options: `rj-cookies`: At the bottom of the window; `rj-cookies--here`: In the page, on the cookie page itself; `data-key`: The name under which the answer is kept; `rj-consent`: Event on `document` with `yes` or `no`, on every visit: start counting there.
Keys: Tab: it does not hold people: the page stays usable.
iPhone: App Tracking Transparency. Android: A dialog at the first start.

## Was this helpful? (JS)
One question at the end of a page, answered with one tap.
```html
<div class="rj-helpful" data-thanks="Thank you. We read every answer."><span>Did this page help?</span><button class="rj-btn rj-btn--small" type="button" data-answer="yes">Yes</button><button class="rj-btn rj-btn--small" type="button" data-answer="no">No</button><a class="rj-link" href="#fault">Something is wrong here</a></div>
```
Use it for: On pages with information, right after the text.
Not: Over the page while someone reads. A long survey without asking.
Options: `data-answer`: The answer; `data-thanks`: What is said afterwards; `rj-answer`: Event with the answer: send it to your server.
Keys: Enter: answers; the thanks gets the focus.
iPhone: Two buttons in a row. Android: Two buttons in a row.

## Guided tour (JS)
Two to four tips that point at new things, one at a time. It can be left at any moment.
```html
<div class="rj-stack"><div class="rj-row" id="tr-row"><button class="rj-btn" type="button" id="tr-1">Lend</button><button class="rj-btn" type="button" id="tr-2">Take back</button><button class="rj-btn rj-btn--quiet" type="button" onclick="RJ.tour([{at:'#tr-1',text:'Scan the card here to lend a tool.'},{at:'#tr-2',text:'And here when it comes back.'}])">Show me round</button></div>
<div class="rj-coach rj-coach--here"><p>Scan the card here to lend a tool.</p><footer><span>1 of 2</span><button class="rj-btn rj-btn--small" type="button">Next</button></footer></div></div>
```
Use it for: Something moved, or a tool is new to a trained team.
Not: To explain a screen that should explain itself. At every start.
Options: RJ.tour([{at, text}]): Starts it; `at` is a selector; `rj-coach--here`: A tip that stays in the page.
Keys: Tab: next, or leave; Escape: leaves at once.
iPhone: TipKit. Android: RichTooltip, one after another.

## Suggestion
For anything a model or a rule proposes: a category, a draft, a flag.
```html
<div class="rj-suggest"><p class="rj-made">Suggested by the system</p><div><h3>Move this loan to “late”</h3><p>It was due on Friday and has not been scanned back in.</p></div><ul class="rj-sources" aria-label="Based on"><li><a class="rj-chip" href="#card">Card 1131</a></li><li><a class="rj-chip" href="#log">Counter log</a></li></ul><div class="rj-row"><button class="rj-btn rj-btn--primary" type="button">Mark as late</button><button class="rj-btn" type="button">Not late</button></div></div>
```
Use it for: A model or a rule proposes something.
Not: Using it before a person has agreed. Hiding that a machine made it.
- Always four things: what it suggests, why, from where, and a way to say no in the same place.
- Show how sure it is only if the number was measured. Say what was left out: “1 flagged, 0 deleted”.
- It never acts on its own when the result reaches someone else.
Options: `rj-made`: The mark for everything a machine made; `rj-sources`: Links to what it is based on.
iPhone: A card with Accept and Change. Android: A Card with Accept and Change.

## Conversation (JS)
When the question is open and people do not know the right words. Otherwise a form or search is quicker.
```html
<div class="rj-stack" style="--gap:24px"><div class="rj-chat" role="log" aria-label="Conversation"><div class="rj-msg rj-msg--me"><p>What do I need to cut a worktop?</p></div><div class="rj-msg"><p class="rj-made">Answer from the assistant</p><p>A jigsaw with a fine blade and two clamps. Both are on the shelf.</p><ul class="rj-sources" aria-label="Sources"><li><a class="rj-chip" href="#jigsaw">Jigsaw record</a></li></ul><div class="rj-row" style="--gap:4px"><button class="rj-icon-btn" type="button" aria-label="Copy the answer" data-copy="A jigsaw with a fine blade and two clamps."><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 5a2 2 0 0 0-2-2H6a3 3 0 0 0-3 3v8a2 2 0 0 0 2 2"/></svg></button><button class="rj-btn rj-btn--quiet rj-btn--small" type="button">This is wrong</button></div></div></div>
<form class="rj-composer" aria-label="Ask"><textarea rows="1" aria-label="Your question" placeholder="Ask about a tool"></textarea><button class="rj-icon-btn rj-btn--primary" aria-label="Send"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg></button></form></div>
```
Use it for: The question is open.
Not: In place of a form with five known fields. Answers without sources.
- Offer two or three first questions. Stop is always possible while it answers.
- Say what it can and cannot do before the first question, in one line. No name, face or feelings.
- Everything it can do can also be done without it.
Options: `rj-msg--me`: The person’s own words; `role="log"`: New answers are read out.
Keys: Enter: sends; Shift Enter: a new line.
iPhone: A List with a text field above the keyboard. Android: LazyColumn with a text field above the keyboard.

## Asking for permission
Before the phone’s own question, at the moment it is needed, with what the person gets from it.
```html
<div class="rj-suggest"><div><h3>Get a reminder the day before?</h3><p>One message per loan. Nothing else.</p></div><div class="rj-row"><button class="rj-btn rj-btn--primary" type="button">Remind me</button><button class="rj-btn" type="button">Not now</button></div></div>
```
Use it for: Just before the phone asks for the camera, the place or messages.
Not: When the app starts. If the answer was no: leave it.
- Never at the first start. If the answer is no, the app still works and says where to change it.
iPhone: Then the system alert, with a clear purpose text. Android: Then the system dialog.
