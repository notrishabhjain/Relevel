# Choosing
Show the choices when there are few, and let people search when there are many.

## Checkbox and radio
Radio for one of two to six; checkbox for any number, or a single yes.
```html
<div class="rj-stack"><fieldset class="rj-set"><legend>How long</legend><label class="rj-check"><input type="radio" name="len" checked> One week</label><label class="rj-check"><input type="radio" name="len"> Two weeks</label></fieldset><label class="rj-check"><input type="checkbox"> The safety card was read</label></div>
```
Use it for: Two to about eight choices. All are visible, so people compare.
Not: A radio already chosen when the answer matters. Two checkboxes for yes and no.
Options: `rj-check`: The whole line can be tapped; `rj-set`: A `fieldset` with its question.
Keys: Space: turns a checkbox; Arrow keys: move a radio.
iPhone: Picker, or rows with a tick. Android: RadioButton, Checkbox.

## Picks
When each choice needs a line of explanation.
```html
<fieldset class="rj-set"><legend>Membership</legend><div class="rj-grid" style="--cols:2"><label class="rj-pick"><input type="radio" name="plan" checked><span><b>Household</b><small>Up to four cards, three tools at once</small></span></label><label class="rj-pick"><input type="radio" name="plan"><span><b>Single</b><small>One card, one tool at a time</small></span></label></div></fieldset>
```
Use it for: Choices that need a line of explanation.
Options: `rj-pick`: On the `label`.
Keys: Arrow keys: to the next.
iPhone: Rows with a title, a line and a tick. Android: Selectable card.

## Switch
For a setting that takes effect at once. **In a form that is sent later, use a checkbox.**
```html
<div class="rj-card"><label class="rj-switch"><span>Remind me a day before<small>By message, never by call</small></span><input type="checkbox" role="switch" checked></label><label class="rj-switch"><span>Share my loans with the household</span><input type="checkbox" role="switch"></label></div>
```
Use it for: Settings that work at once.
- The label says what is on, so it reads right in both positions.
Options: `role="switch"`: So it is read as on or off.
Keys: Space: turns it.
iPhone: Toggle. Android: Switch.

## Segmented choice
One of two to four short choices in a form, all visible.
```html
<fieldset class="rj-field"><legend>How will you collect it?</legend><div class="rj-options"><label><input type="radio" name="how" checked>At the counter</label><label><input type="radio" name="how">From the locker</label></div></fieldset>
```
Use it for: The words are short and the choices are equal.
Not: For more than four, or for words that wrap: use radios.
Options: `rj-options`: Works on a `fieldset` or a `div`; `input type="radio"`: Real radios: it works without `ui.js` and is sent with the form.
Keys: Arrow keys: move the choice; Tab: goes in and out of the group.
iPhone: Picker with the segmented style. Android: SingleChoiceSegmentedButtonRow.

## Select
One choice from five to about fifteen known ones, when radios would take too much room.
```html
<div class="rj-field"><label for="sel">Where will you collect it?</label><select class="rj-input" id="sel"><option value="">Choose a place</option><optgroup label="In town"><option>The old bakery</option><option>The station</option></optgroup><optgroup label="Villages"><option>Upper Mill</option></optgroup></select></div>
```
Use it for: The choices are known and short, like a place or a language.
Not: For two to four choices: show them. For more than fifteen: use a choice with search.
Options: `optgroup`: Groups with a heading; The first option: Empty, and says what to choose.
Keys: Up and Down: change the choice; A letter: jumps to it.
iPhone: Picker with the menu style. Android: ExposedDropdownMenuBox.

## Choice with search (JS)
For one choice from a long list: a town, a colleague, a tool.
```html
<div class="rj-field"><label for="c-tool">Tool</label><div class="rj-combo"><input class="rj-input" id="c-tool"><ul role="listbox" id="c-tool-l" aria-label="Tools"><li role="option" data-value="Hammer drill">Hammer drill <small>On loan</small></li><li role="option" data-value="Spirit level">Spirit level <small>Free</small></li><li role="option" data-value="Garden shredder">Garden shredder <small>Free</small></li><li role="option" data-value="Pressure washer">Pressure washer <small>Free</small></li></ul></div></div>
```
Use it for: More than fifteen choices, or names people know.
Not: For five: show them.
- Type to narrow, arrows and Enter to choose, Escape to close. `data-free` lets people keep their own words.
- Under seven choices show them all: radio buttons or picks. Several choices: chips below the field, each with a remove button.
- It sends `rj-pick` when something is chosen.
Options: `data-free`: Anything typed is accepted; `data-many`: Several choices: see “Several choices”; `data-value`: What is sent, if not the text; `data-words`: On a choice: other words people may type for it; `rj-pick`: Event with the choice.
Keys: Up and Down: through the matches; Enter: takes one; Escape: closes the list.
iPhone: A searchable List in a sheet. Android: ExposedDropdownMenuBox.

## Several choices (JS)
To choose any number from a long list. Each choice becomes a chip that can be taken away.
```html
<div class="rj-field"><label for="mu">What can you help with?</label><div class="rj-chosen" id="mu-c" aria-label="Chosen"></div><div class="rj-combo" data-many="mu-c" data-name="skills"><input class="rj-input" id="mu" placeholder=""><ul role="listbox" id="mu-l" aria-label="Skills" data-none="Nothing of that name"><li role="option">Repairs</li><li role="option">Opening hours</li><li role="option">Garden tools</li><li role="option">First aid</li><li role="option">Accounts</li></ul></div></div>
```
Use it for: More than about eight choices, several allowed.
Not: For up to eight: show checkboxes.
Options: `data-many="id"`: Where the chips go; `data-name`: The name under which each choice is sent.
Keys: Up and Down: through the matches; Enter: adds one; Backspace in the empty field: takes the last one away.
iPhone: A searchable List with several selected. Android: InputChips over a search field.

## Choices with groups (JS)
Checkboxes inside checkboxes: the upper one stands for all below it.
```html
<fieldset class="rj-field"><legend>Tell me when these come in</legend><ul class="rj-checks"><li><label class="rj-check"><input type="checkbox"><span>Power tools</span></label><ul><li><label class="rj-check"><input type="checkbox" checked><span>Drills</span></label></li><li><label class="rj-check"><input type="checkbox"><span>Saws</span></label></li></ul></li></ul></fieldset>
```
Use it for: Groups that people often want as a whole.
Not: More than two levels.
Options: `rj-checks`: On the outer list; `ui.js` keeps the levels in step.
Keys: Space: turns one, or the whole group.
iPhone: An OutlineGroup of Toggles. Android: TriStateCheckbox.

## Number and range (JS)
A stepper for small counts, a slider when the rough position matters more than the exact number.
```html
<div class="rj-form"><div class="rj-field"><label for="n-people">People in the household</label><div class="rj-stepper"><button class="rj-icon-btn" type="button" data-step="-1" aria-label="One fewer"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/></svg></button><input id="n-people" type="number" min="1" max="8" value="2"><button class="rj-icon-btn" type="button" data-step="1" aria-label="One more"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></div></div>
<div class="rj-field"><label for="n-dist">Distance</label><input class="rj-range" id="n-dist" type="range" min="1" max="20" value="5"><p class="rj-range-row"><span>Within</span><output for="n-dist" data-unit=" km">5 km</output></p></div></div>
```
Use it for: Small counts, or a rough position.
Not: A slider for an exact value.
- Everything that can be dragged can also be typed or tapped.
Options: `data-step`: By how much a button changes it; `min, max`: The limits; `output for="id"`: Shows the value of the slider; `data-unit` adds the unit.
Keys: Arrow keys: one step; Page Up and Page Down: a larger step on the slider.
iPhone: Stepper, Slider. Android: Slider with a text field beside it.

## Range with two ends (JS)
To narrow a list by a lowest and a highest value.
```html
<fieldset class="rj-field"><legend>Weight</legend><output data-dual="dl" data-unit=" kg"></output><div class="rj-dual" id="dl" data-gap="1"><input type="range" min="0" max="40" value="4" aria-label="At least"><input type="range" min="0" max="40" value="18" aria-label="At most"></div></fieldset>
```
Use it for: A rough range is enough, as in a filter.
Not: For exact values: use two fields.
Options: `data-gap`: The smallest distance between the two; `data-dual, data-unit, data-before`: On the `output`: which range, and its unit.
Keys: Tab: from one handle to the other; Arrow keys: move it one step.
iPhone: Two Sliders. Android: RangeSlider.

## Date
A calendar for a day near today; three small fields for a date people know by heart.
```html
<div class="rj-form"><div class="rj-field"><label for="d-back">Bring it back on</label><input class="rj-input" id="d-back" type="date"></div>
<fieldset class="rj-set"><legend>Date of birth</legend><div class="rj-parts"><label>Day<input class="rj-input" inputmode="numeric" maxlength="2" autocomplete="bday-day"></label><label>Month<input class="rj-input" inputmode="numeric" maxlength="2" autocomplete="bday-month"></label><label>Year<input class="rj-input" inputmode="numeric" maxlength="4" autocomplete="bday-year"></label></div></fieldset></div>
```
Use it for: The simplest way: the browser’s own calendar, or three fields for a birthday.
- The browser’s own date field: it speaks the visitor’s language and works with every keyboard.
Options: `autocomplete="bday-day"…`: The browser fills in a birthday; `rj-parts`: Three short fields in one line.
iPhone: DatePicker. Android: DatePicker, TimePicker.

## Date with calendar (JS)
A date someone types, with a calendar behind a button for those who would rather see the week.
```html
<div class="rj-field"><label for="dp">Day of collection</label><p class="rj-hint" id="dp-h">For example 27/03/2030</p><div class="rj-date"><div class="rj-affix"><input class="rj-input" id="dp" inputmode="numeric" autocomplete="off" aria-describedby="dp-h" size="12"><button class="rj-btn" type="button" aria-label="Open the calendar"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 2v3"/><path d="M16 2v3"/><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/></svg></button></div><input type="hidden" name="day"><div class="rj-cal" data-min="2026-01-01"></div></div></div>
```
Use it for: A day in the next weeks, where the weekday matters.
Not: For a date of birth: three small fields are quicker. A calendar without a field: typing must always work.
Options: `data-order="mdy"`: Month first; `data-min, data-max`: First and last day, as YYYY-MM-DD; `data-off="2030-12-25 2030-12-26"`: Days that cannot be chosen; `data-sunday`: The week starts on Sunday; `input type="hidden"`: Gets the date as YYYY-MM-DD.
Keys: Arrow keys: a day or a week on or back; Page Up and Page Down: a month; Home and End: the start and the end of the week; Enter: chooses the day; Escape: closes the calendar.
iPhone: DatePicker. Android: DatePickerDialog.

## From and to (JS)
Two dates that belong together: a loan, a stay, a report.
```html
<div class="rj-field"><p class="rj-label" id="dr-l">When do you need it?</p><div class="rj-cal" data-range data-value="2030-03-11" data-to="2030-03-15" aria-labelledby="dr-l"></div></div>
```
Use it for: The length matters as much as the days.
Not: For two dates far apart: use two date fields.
Options: `data-range`: Two choices: the first day, then the last; data-value and data-to: The days at the start; `rj-date`: Event with `from` and `to`.
Keys: Arrow keys: a day or a week on or back; Enter: sets the first day, then the last.
iPhone: MultiDatePicker or two DatePickers. Android: DateRangePicker.

## Time
For any time of day. For fixed appointments use time slots.
```html
<div class="rj-field"><label for="tm">From when may we call?</label><input class="rj-input" id="tm" type="time" step="900" value="09:00"></div>
```
Use it for: An exact time that someone knows.
Not: A clock face to turn: typing is faster.
Options: `step="900"`: Every 15 minutes; `min, max`: First and last time.
Keys: Up and Down: an hour or a step; Tab: from hours to minutes.
iPhone: DatePicker with hour and minute. Android: TimePicker.

## Time slots
To book one of the free times. Full ones stay visible, so people see the pattern.
```html
<fieldset class="rj-field"><legend>Friday, at the counter</legend><div class="rj-slots"><label><input type="radio" name="sl">16:00</label><label><input type="radio" name="sl" checked>16:20</label><label><input type="radio" name="sl" disabled>16:40<small>Full</small></label><label><input type="radio" name="sl">17:00<small>Last one</small></label></div></fieldset>
```
Use it for: Appointments with a fixed length.
Not: More than about twelve at once: choose the day first. A countdown to make people hurry.
Options: `rj-slots`: On a `div` in a `fieldset`; the radios are real; `small`: One short remark.
Keys: Arrow keys: to the next free time.
iPhone: A LazyVGrid of buttons. Android: A FlowRow of FilterChips.

## Rating
To say how something was, in one tap. Beside it: how others found it.
```html
<div class="rj-stack"><fieldset class="rj-field"><legend>How was the drill?</legend><div class="rj-stars"><label><input type="radio" name="st" value="1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.9-4.8 4.6 1.2 6.6L12 17.5l-5.9 3.2 1.2-6.6L2.5 9.5l6.6-.9z"/></svg><span class="rj-sr">1 of 5</span></label><label><input type="radio" name="st" value="2"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.9-4.8 4.6 1.2 6.6L12 17.5l-5.9 3.2 1.2-6.6L2.5 9.5l6.6-.9z"/></svg><span class="rj-sr">2 of 5</span></label><label><input type="radio" name="st" value="3"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.9-4.8 4.6 1.2 6.6L12 17.5l-5.9 3.2 1.2-6.6L2.5 9.5l6.6-.9z"/></svg><span class="rj-sr">3 of 5</span></label><label><input type="radio" name="st" value="4" checked><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.9-4.8 4.6 1.2 6.6L12 17.5l-5.9 3.2 1.2-6.6L2.5 9.5l6.6-.9z"/></svg><span class="rj-sr">4 of 5</span></label><label><input type="radio" name="st" value="5"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.9-4.8 4.6 1.2 6.6L12 17.5l-5.9 3.2 1.2-6.6L2.5 9.5l6.6-.9z"/></svg><span class="rj-sr">5 of 5</span></label></div></fieldset>
<p class="rj-score"><i style="--v:84%" aria-hidden="true"></i>4.2 of 5 <small>from 38 members</small></p></div>
```
Use it for: After people have used something.
Not: For skills of a person. An average from three answers. Say how many there were.
Options: `rj-stars`: To give a rating; `rj-score`: To show one; `--v` is the share of five in percent.
Keys: Arrow keys: more or fewer stars.
iPhone: A row of star buttons. Android: A Row of IconToggleButtons.

## Colour choice
To give a thing one of the system’s colours.
```html
<fieldset class="rj-field"><legend>Colour of the shelf</legend><div class="rj-swatches"><label class="rj-hue-rose"><input type="radio" name="sw" aria-label="Rose"></label><label class="rj-hue-vermilion"><input type="radio" name="sw" aria-label="Vermilion"></label><label class="rj-hue-bronze"><input type="radio" name="sw" aria-label="Bronze"></label><label class="rj-hue-green"><input type="radio" name="sw" aria-label="Green" checked></label><label class="rj-hue-blue"><input type="radio" name="sw" aria-label="Blue"></label><label class="rj-hue-indigo"><input type="radio" name="sw" aria-label="Indigo"></label></div></fieldset>
```
Use it for: People group their own things.
Not: Free choice of any colour: it breaks contrast. Colour as the only name of something.
Options: `rj-swatches`: Labels with a hue class; the radio carries the name of the colour.
Keys: Arrow keys: to the next colour.
iPhone: A row of circles, or ColorPicker. Android: A FlowRow of circles.

## Order of things (JS)
To put a list in order: by pulling, or with two buttons that do the same.
```html
<ol class="rj-sortable"><li><span class="rj-handle" aria-hidden="true"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="12" r="1"/><circle cx="9" cy="5" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="19" r="1"/></svg></span><span>Repairs</span><button class="rj-icon-btn" type="button" data-move="-1" aria-label="Repairs: up"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m18 15-6-6-6 6"/></svg></button><button class="rj-icon-btn" type="button" data-move="1" aria-label="Repairs: down"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button></li><li><span class="rj-handle" aria-hidden="true"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="12" r="1"/><circle cx="9" cy="5" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="19" r="1"/></svg></span><span>Opening hours</span><button class="rj-icon-btn" type="button" data-move="-1" aria-label="Opening hours: up"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m18 15-6-6-6 6"/></svg></button><button class="rj-icon-btn" type="button" data-move="1" aria-label="Opening hours: down"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button></li><li><span class="rj-handle" aria-hidden="true"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="12" r="1"/><circle cx="9" cy="5" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="19" r="1"/></svg></span><span>Garden tools</span><button class="rj-icon-btn" type="button" data-move="-1" aria-label="Garden tools: up"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m18 15-6-6-6 6"/></svg></button><button class="rj-icon-btn" type="button" data-move="1" aria-label="Garden tools: down"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button></li></ol>
```
Use it for: Up to about fifteen things whose order matters.
Not: Pulling as the only way: some people cannot. For long lists: ask for a number.
Options: `data-move`: `-1` up, `1` down; `rj-order`: Event with the rows in their new order.
Keys: Enter on an arrow: moves it, says the new place, and stays on the button.
iPhone: onMove in an edit-mode List. Android: A LazyColumn with drag handles.

## Question table
Several short questions with the same answers. On a phone each question stands alone.
```html
<table class="rj-ask-table"><caption class="rj-sr">How was your visit?</caption><thead><tr><td></td><th scope="col">Good</th><th scope="col">So-so</th><th scope="col">Poor</th></tr></thead><tbody><tr><th scope="row">Finding the tool</th><td><label data-label="Good"><input type="radio" name="qt-a" aria-label="Finding the tool: Good" checked></label></td><td><label data-label="So-so"><input type="radio" name="qt-a" aria-label="Finding the tool: So-so"></label></td><td><label data-label="Poor"><input type="radio" name="qt-a" aria-label="Finding the tool: Poor"></label></td></tr><tr><th scope="row">Help at the counter</th><td><label data-label="Good"><input type="radio" name="qt-b" aria-label="Help at the counter: Good"></label></td><td><label data-label="So-so"><input type="radio" name="qt-b" aria-label="Help at the counter: So-so"></label></td><td><label data-label="Poor"><input type="radio" name="qt-b" aria-label="Help at the counter: Poor"></label></td></tr></tbody></table>
```
Use it for: Three to six questions, three to five answers.
Not: Long lists of statements. People stop reading and tick down one column.
Options: `data-label`: The answer again, for phones; `aria-label`: Question and answer together, for screen readers.
Keys: Arrow keys: between the answers of one question; Tab: to the next question.
iPhone: A section for each question. Android: A card for each question.

## Search
When there are more than about twenty things to choose from. Results change while typing.
```html
<form role="search" class="rj-field"><label for="s-tools">Search tools</label><div class="rj-search"><input class="rj-input" id="s-tools" type="search" placeholder="Drill, ladder, shredder"></div></form>
```
Use it for: More than about twenty things.
Not: A search field without results for a simple spelling mistake.
- Show the number of results in words, and what to do when there are none.
- Start wide, then let people narrow with filters.
Options: `type="search"`: The keyboard of a phone shows “Search”.
Keys: Enter: searches; Escape: empties it.
iPhone: searchable. Android: SearchBar.

## Filters (JS)
To narrow a list that is already on the screen.
```html
<div data-filter-scope class="rj-stack"><div class="rj-seg rj-filters" role="group" aria-label="Which loans"><button type="button" data-f="all" aria-pressed="true">All</button><button type="button" data-f="late" aria-pressed="false">Late</button><button type="button" data-f="lost" aria-pressed="false">Lost</button></div>
  <p class="rj-small"><span data-count>2</span> shown</p>
  <ul class="rj-list"><li data-tags="out"><div>Hammer drill</div><span class="rj-status rj-status--ok">On time</span></li><li data-tags="out late"><div>Pressure washer</div><span class="rj-status rj-status--bad">Late</span></li></ul>
  <div class="rj-empty" data-no-match hidden><p>No lost tools.</p></div></div>
```
Use it for: A list on the screen is too long to read.
Not: Filters that lead to nothing, without saying how many there are.
- A second group takes `data-facet="stage"` and items take `data-stage="…"`.
- What is chosen can stand as chips that go away when tapped: `<button class="rj-chip" type="button" data-remove>Garden</button>`. A chip that stays takes `aria-pressed`.
Options: `data-filter-scope="id"`: The list it works on; `data-f`: The word a row has in `data-tags`; `data-no-match`: What is shown when nothing is left.
Keys: Tab: through the filters; Space: turns one.
iPhone: Menu or chips above the list. Android: FilterChip.
