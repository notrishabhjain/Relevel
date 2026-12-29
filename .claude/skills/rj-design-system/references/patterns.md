# Patterns

## A site
1. **Home:** hero with one sentence that says what this is and for whom, one main action and one other, and three or four facts. Then the most important things as tiles, one wide. Then one block of tabs for the rest. Then the closing panel. That is all: about three screens on a laptop.
2. **Index:** plain page head, filters, list or tiles.
3. **Detail:** hue hero with the path to it; three or four results; a strip of facts; side tabs (problem, decisions, result, lesson); links to the sibling pages at the end, so any other is one tap away.
4. **Text page:** plain page head, side tabs or folds, 62 to 68 characters wide.

Show each item in the form that fits it (`components.md`, first table), and vary the form from section to section.

## A tool
Solid bar, no hero, work visible at once. Left: what to choose from. Middle: the thing. Right: the action or result. On a phone the same panes are tabs, and an action moves you to its result.
- Dense is fine; small is not. Keep the text tokens and 44px, and remove words instead.
- One primary action per pane. Rare and dangerous actions are quiet buttons that open a dialog.
- Keep input on the device where you can, and say where data goes.
- Leave the keyboard where it was after redrawing a list or saving a line. Losing focus throws people to the top.
- Clear is one tap, and undo is offered.

## A dashboard
Begin with the answer in words, then the figures behind it, then the table. Two to four figures, each with a comparison. One accent series, the rest grey; a hue only for a category that has one.
Label lines directly instead of using a legend. Give every chart a title that states the finding and a table with the same numbers in a fold.

## Forms
Labels above, hints under the label or field, never only a placeholder. Ask for the least. Put related fields side by side only on wide screens. Mark the optional ones ("Note, optional") when most are required.
Check on submit, not on each key. Keep what was typed. Say the problem beside the field; it stays until the field changes. A form longer than one screen gets an error summary at the top (`rj-errors`, filled by `ui.js`) as well. If sending itself fails, a `rj-callout--bad` with `role="alert"` above the button says so and keeps every answer.

## Every state
Design each of these before calling a screen finished: empty, loading, partly loaded, one item, very many items, long names, error, offline, no permission, done.
Waiting under a second: show nothing. One to three seconds: the button is busy, or one line says what is happening. Longer: how far it has come, or move it to the background and report back. Never a full-page spinner over content that is already there.

## Several steps
Three to six steps, one subject each, with the step indicator. Every step can be left and picked up later. The last one shows all answers with a link to change each. After sending: what happens next, by when, and a number to quote.
If a rule decides who may apply, ask those one to three questions first, so nobody fills in a form for nothing.

## More than one way to do it
When something can be done online, at a counter, by phone or by post, show the ways as tabs with the easiest first, each complete in itself. With only one way, just say it.

## Searching
Field first, results while typing, the number of results in words. Filters beside the list on a wide screen and in a sheet on a phone, with what is chosen shown as chips. No results: say what was searched, and offer a wider search.

## Signing in
Passkey or the device's own way first, then an e-mail link or a password that can be pasted and shown. No puzzles. After signing in, people are where they were.
- **New here:** ask for one thing, the e-mail or the number. Everything else can wait until it is needed.
- **Wrong password:** say that one of the two is wrong, never which. After three tries offer the other way in; after five, wait a few minutes, say how many, and keep the other way open.
- **Forgotten:** one field, then “If we know this address, a link is on its way. It works for an hour.” The link leads to one field for the new password, and from there straight in.
- **Code:** one field that the phone can fill, “Send again” after thirty seconds, and a way without a phone.
- **A long pause:** a warning two minutes before signing out, and nothing typed is lost.

## Am I eligible
If a rule decides who may apply, check it before the form. One question on a page, two to five in all, each with radios. Stop at the first answer that rules someone out, say which rule it was, and what they can do instead. At the end: “You can apply. You need these three papers, and about ten minutes.” Nothing is stored, and no name is asked.

## Stop and come back
Save by itself after every page and say so quietly (“Saved a minute ago”). “Save and leave” is always beside the main action. Coming back opens the task list with what is done and what is missing. Say how long the draft is kept, and write a week before it is deleted.

## Sending documents
Say first what is needed, why, and which papers count, with an example. Accept a photo as well as a file. Show every file with its name, its size and a way to take it away. If one cannot be read, say so within the minute and not three weeks later. One paper is asked for once; what the office already has, it does not ask for.

## Permission
One question for one purpose. Show what is shared, with whom, for how long, and what happens after a no. The box is empty at the start. A list in the account shows every permission given, with the day and one button to take it back. Taking it back is as easy as giving it.

## Proving who you are
Say what is checked and why before the check begins. Offer two ways at least: a service people already have, a card and a photo, or the counter. With a camera: a frame, one sentence at a time (“Hold the card inside the frame”), three tries, then a person. Never keep the picture longer than the check takes, and say so. A face is never the only key.

## Paying
Show the whole amount before the first field, line by line, tax included. Offer the ways people here use, the most common first. While the bank works, say that it does and that the page should stay open; the button cannot be pressed twice. If it fails, say whether money has moved. Afterwards: the confirmation, the receipt to save, and the same by e-mail. Say in the same place how to get the money back.

## Booking
First what, then where, then the day, then the time. Show the next free time straight away, so most people need one tap. Full times stay visible. After booking: day, time and place in one sentence, “Add to calendar”, how to change it, and what to bring. Remind people the day before, with a link to move it.

## Where is it now
The first line answers the question: “The team decides by 20 March. You need to do nothing.” Under it the tracker with the steps, then everything that happened. If something is late, say so before people ask, with a new day. If something is missing, that is the main action of the page. It can be opened with the number and a name, without an account.

## Complaints
Easy to find, in the same place as help. Ask what happened and what would put it right; nothing else is needed to begin. Give a number, a day for the answer and the name of who has it. If the answer does not help, the next step up is written under it.

## My account
One page that answers: what needs me, what is running, what is done. What needs me comes first, as tasks with a day. Then the applications as a list with a state each. Details can be changed one by one, in place. Permissions, messages and signing out are one level down. Closing the account is possible there, and says what is kept and for how long.

## Messages people get
Every message says what happened, what to do, and until when, in the first line. The words are the same on the phone, in the e-mail and in the account.
| Where | How it is written |
|---|---|
| Text message | Under 160 letters, the name of the service first, no link to a sign-in page. “Tool Library: your drill is ready. Collect it by Friday, 19:00, at the old bakery. Number LOAN-1042.” |
| E-mail | The subject is the message itself. One button. The number at the end. `assets/example-email.html` is written the way mail programs need it: a table, with the values in place. |
| On the phone | One line and one action. Asked for at the first moment it helps, not at the start. |
| In the app | The notification list, newest first. |
A reminder comes a week before, a day before, and on the day; then it stops. People choose the kinds and the ways in one table of switches. What they must know, such as a decision, always comes, and the page says so.

## Taking something away
What can be put back is done at once, with “Undo”. What cannot is asked once, in a dialog that names the thing and says what goes with it. For something large, people type its name. Deleted things stay thirty days where they can be found.

## Languages
Keep people on the same page when they change the language. Write each language in itself. Words grow by a third in German and Tamil, so nothing has a fixed width. For Urdu, Arabic and Hebrew set `dir="rtl"` on `<html>`: every part turns round by itself. Devanagari, Tamil and the other Indian scripts get more height between the lines when `lang` is set. Numbers, days and money are written the way the reader’s country does; `Intl` in the browser knows how. Never put words into pictures.

## Help
Contact and help sit in the same place on every page. First the answer, then a person.

## Small screens
Check 320, 390, 820 and 1280px. The order on a phone is the order of importance. Navigation folds into the menu; panes become tabs; tables become blocks; drawings shrink or go.
The main action is visible without scrolling. Nothing scrolls sideways except a control that shows it does.

## Screen readers and keyboard
One `h1`. Every fold, tab panel and dialog has a heading or a name. The chosen view is `aria-selected` or `aria-pressed`, the page in the menu is `aria-current`. Tab reaches everything, arrows move inside tabs and menus, Escape closes, and focus returns to what opened it. What has focus is never hidden behind a bar. Everything that can be dragged can also be tapped.

## Where software decides
Show the suggestion, the reason and its source, and a way to overrule it in the same place. Say who is responsible. Count what was left out ("1 flagged, 0 deleted"). Label machine text as such. When the software hands over to a person or another tool, everything typed so far goes along.

## Paper
Printing is a layout of its own and comes with `components.css`: dark on white, all folds and views open, no controls. Mark what should not print with `rj-no-print`.
