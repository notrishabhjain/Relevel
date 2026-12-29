# Data
The finding first, then the picture, and every number within reach.

## Table
Values to compare across rows. On a phone each row becomes a block.
```html
<div class="rj-table-wrap"><table class="rj-table"><caption class="rj-sr">Last loans</caption><thead><tr><th scope="col">Card</th><th scope="col">Came back</th><th scope="col" class="rj-end">Days</th></tr></thead><tbody><tr><th scope="row">0911</th><td data-label="Came back">Clean</td><td data-label="Days" class="rj-end">7</td></tr><tr><th scope="row">1042</th><td data-label="Came back">Still out</td><td data-label="Days" class="rj-end">4</td></tr></tbody></table></div>
```
Use it for: Values to compare across rows.
Not: For layout. With one row.
- A caption, and `scope` on every heading. Every `td` needs `data-label`. Numbers go right (`rj-end`).
Options: `data-label`: The heading again, for phones; `rj-end`: Numbers; `caption`: What the table shows; `rj-sr` hides it if a heading says the same.
iPhone: Table on iPad, List on iPhone. Android: Rows with a title and values.

## Data table (JS)
For long lists people work with: sort, search, choose rows, act on them, go through the pages.
```html
<div class="rj-data" data-per="4"><div class="rj-data-tools"><div class="rj-search"><label class="rj-sr" for="dt-q">Search the loans</label><input class="rj-input" type="search" id="dt-q" placeholder="Card, tool or name" data-find-rows></div><button class="rj-btn" type="button"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/></svg>Save as CSV</button></div>
<div class="rj-data-pick" hidden><span><span data-picked>0</span> chosen</span><button class="rj-btn rj-btn--small" type="button">Extend</button><button class="rj-btn rj-btn--small rj-btn--quiet" type="button" data-unpick>Choose none</button></div>
<div class="rj-table-wrap"><table class="rj-table"><caption class="rj-sr">Loans</caption><thead><tr><th class="rj-tick" scope="col"><label><input type="checkbox" aria-label="Choose all on this page"></label></th><th scope="col"><button type="button">Card</button></th><th scope="col"><button type="button">Tool</button></th><th scope="col"><button type="button">Member</button></th><th scope="col" class="rj-end"><button type="button">Days out</button></th><th scope="col"><button type="button">State</button></th></tr></thead><tbody><tr><td class="rj-tick"><label><input type="checkbox" aria-label="Choose card 1042"></label></td><th scope="row">1042</th><td data-label="Tool">Hammer drill</td><td data-label="Member">Asha M.</td><td data-label="Days out" class="rj-end">4</td><td data-label="State"><span class="rj-status rj-status--ok">On time</span></td></tr><tr><td class="rj-tick"><label><input type="checkbox" aria-label="Choose card 0877"></label></td><th scope="row">0877</th><td data-label="Tool">Spirit level</td><td data-label="Member">Tom K.</td><td data-label="Days out" class="rj-end">7</td><td data-label="State"><span class="rj-status rj-status--warn">Due today</span></td></tr><tr><td class="rj-tick"><label><input type="checkbox" aria-label="Choose card 0911"></label></td><th scope="row">0911</th><td data-label="Tool">Ladder</td><td data-label="Member">Lea P.</td><td data-label="Days out" class="rj-end">2</td><td data-label="State"><span class="rj-status rj-status--ok">On time</span></td></tr><tr><td class="rj-tick"><label><input type="checkbox" aria-label="Choose card 1130"></label></td><th scope="row">1130</th><td data-label="Tool">Pressure washer</td><td data-label="Member">Omar S.</td><td data-label="Days out" class="rj-end">10</td><td data-label="State"><span class="rj-status rj-status--bad">Late</span></td></tr><tr><td class="rj-tick"><label><input type="checkbox" aria-label="Choose card 0640"></label></td><th scope="row">0640</th><td data-label="Tool">Tile cutter</td><td data-label="Member">Asha M.</td><td data-label="Days out" class="rj-end">3</td><td data-label="State"><span class="rj-status rj-status--ok">On time</span></td></tr><tr><td class="rj-tick"><label><input type="checkbox" aria-label="Choose card 0702"></label></td><th scope="row">0702</th><td data-label="Tool">Sander</td><td data-label="Member">Lea P.</td><td data-label="Days out" class="rj-end">5</td><td data-label="State"><span class="rj-status rj-status--ok">On time</span></td></tr></tbody></table></div><p data-no-match hidden>Nothing matches. Try fewer letters.</p>
<div class="rj-data-foot"><span data-shown aria-live="polite"></span><div class="rj-row"><button class="rj-btn rj-btn--small" type="button" data-page="-1">Back</button><button class="rj-btn rj-btn--small" type="button" data-page="1">Next</button></div></div></div>
```
Use it for: More than about ten rows, and people who come to act on them.
Not: On a public page with five rows: a plain table. A column that is empty in most rows.
Options: `data-per`: Rows on a page; without it, all; `data-value`: On a cell: what to sort by, when it is not what is shown; `data-remote`: Your server sorts and pages: only the events are sent; `rj-sort, rj-page, rj-select`: The events; `rj-table-wrap--tall`: Scrolls inside, with the headings in place; `--h` is the height.
Keys: Enter on a heading: sorts, then turns the order; Space: chooses a row.
iPhone: Table on iPad, a searchable List on iPhone. Android: A LazyColumn with a header, or cards.

## Facts
Names and values of one thing.
```html
<dl class="rj-pairs"><dt>Card</dt><dd>1042</dd><dt>Borrowed</dt><dd>Hammer drill, with two batteries</dd><dt>Due</dt><dd>Friday, before 18:00</dd></dl>
```
Use it for: Facts about one thing.
Not: For comparing two things: use a table.
Options: `rj-pairs`: On a `dl`.
iPhone: LabeledContent. Android: ListItem.

## Key figure
One number people check every day, and whether it is better than before.
```html
<div class="rj-grid" style="--cols:3"><div class="rj-kpi"><span>Out now</span><b>38</b><small><span class="is-up"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 7-7 7 7"/><path d="M12 19V5"/></svg>6 more</span> than last week</small></div><div class="rj-kpi"><span>Late</span><b>3</b><small><span class="is-up"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14"/><path d="m19 12-7 7-7-7"/></svg>2 fewer</span> than last week</small></div><div class="rj-kpi"><span>In repair</span><b>5</b><small><span class="is-down"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 7-7 7 7"/><path d="M12 19V5"/></svg>4 more</span> than last week</small></div></div>
```
Use it for: Three to five at the top of a dashboard.
Not: Numbers nobody acts on. Green for “up” when up is bad: the colour says better or worse, the arrow says the direction.
Options: `is-up`: Better than before; `is-down`: Worse than before; `a.rj-kpi`: A link to the list behind the number.
iPhone: A GroupBox with a value. Android: A Card with a value.

## Figures and labelled facts
Figures: two to four numbers that belong to one thing. Labelled facts: who, what role, how long, at the start of a story.
```html
<div class="rj-stack"><div class="rj-card rj-card--edge rj-hue-green"><h3>The garden shelf pays for itself</h3><span class="rj-figs"><span><b>48</b>loans in spring</span><span><b>1</b>repair</span></span><a class="rj-go" href="#garden">Garden tools</a></div>
<dl class="rj-strip"><div><dt>Place</dt><dd><b>The old bakery</b>Ground floor</dd></div><div><dt>Run by</dt><dd><b>Eight neighbours</b>Two on each day</dd></div><div><dt>Open</dt><dd><b>Every weekday</b>16:00 to 19:00</dd></div></dl></div>
```
Use it for: Numbers or facts at the start of a story.
- `rj-card--edge` puts the colour of the thing on the top edge. `rj-go` is a link alone on its line.
iPhone: LabeledContent. Android: A Row of Text pairs.

## Bar chart
To compare amounts. The title says the finding, one bar carries the colour, and every number is written.
```html
<table class="rj-bars"><caption>Garden tools go out twice as often as the rest</caption><tbody><tr class="is-key"><th scope="row">Garden</th><td><span><i style="--v:100%"></i>48</span></td></tr><tr><th scope="row">Cleaning</th><td><span><i style="--v:50%"></i>24</span></td></tr><tr><th scope="row">Measuring</th><td><span><i style="--v:42%"></i>20</span></td></tr></tbody></table>
<div class="rj-meter"><span>Battery</span><i style="--v:80%"></i><span class="rj-num">80%</span></div>
```
Use it for: Three to about ten amounts with names.
- `--v` is the share of the longest bar, starting at zero. For time use a line, for a share a meter (`rj-meter`). No pie with more than three parts, no 3D.
- Other charts: name lines directly instead of a legend, and offer the numbers as a table in a fold.
Options: --v: Its length, as a share of the longest; `is-key`: The strong one.
iPhone: Swift Charts. Android: Bars drawn in Compose, with the numbers as text.

## Column chart (JS)
To compare a few amounts, or the same amounts in a few periods.
```html
<figure class="rj-plot" data-plot="columns" data-key><figcaption>May is the busiest month<small>Loans in each month</small></figcaption><table class="rj-table"><caption class="rj-sr">Loans in each month</caption><thead><tr><th scope="col">Month</th><th scope="col" class="rj-end">Loans</th></tr></thead><tbody><tr><th scope="row">Mar</th><td class="rj-end" data-label="Loans">51</td></tr><tr><th scope="row">Apr</th><td class="rj-end" data-label="Loans">71</td></tr><tr><th scope="row">May</th><td class="rj-end" data-label="Loans">74</td></tr><tr><th scope="row">Jun</th><td class="rj-end" data-label="Loans">65</td></tr><tr><th scope="row">Jul</th><td class="rj-end" data-label="Loans">56</td></tr></tbody></table></figure>
```
Use it for: Up to about twelve columns.
Not: Long names under the columns: lay the bars on their side with `rj-bars`. A colour for each column. One colour, and the one that matters stronger.
Options: `data-plot`: `line`, `columns`, `stack` or `share`; `data-unit`: Written after each number, such as `%`; `data-says`: What a screen reader says for the drawing; without it, the title; The table: Is where the numbers come from. `ui.js` draws it and folds it away under “See the numbers”; `data-key`: The largest column stands out, the others step back.
Keys: Tab, then Enter: opens the table with every number.
iPhone: Swift Charts, BarMark. Android: Bars drawn in Compose.

## Line chart (JS)
How something changed over time. Up to four lines, each named at its end.
```html
<figure class="rj-plot" data-plot="line"><figcaption>Garden tools overtake power tools in spring<small>Loans in each month</small></figcaption><table class="rj-table"><caption class="rj-sr">Loans in each month</caption><thead><tr><th scope="col">Month</th><th scope="col" class="rj-end">Garden</th><th scope="col" class="rj-end">Power</th></tr></thead><tbody><tr><th scope="row">Jan</th><td class="rj-end" data-label="Garden">8</td><td class="rj-end" data-label="Power">22</td></tr><tr><th scope="row">Feb</th><td class="rj-end" data-label="Garden">10</td><td class="rj-end" data-label="Power">24</td></tr><tr><th scope="row">Mar</th><td class="rj-end" data-label="Garden">26</td><td class="rj-end" data-label="Power">25</td></tr><tr><th scope="row">Apr</th><td class="rj-end" data-label="Garden">44</td><td class="rj-end" data-label="Power">27</td></tr><tr><th scope="row">May</th><td class="rj-end" data-label="Garden">48</td><td class="rj-end" data-label="Power">26</td></tr><tr><th scope="row">Jun</th><td class="rj-end" data-label="Garden">41</td><td class="rj-end" data-label="Power">24</td></tr><tr><th scope="row">Jul</th><td class="rj-end" data-label="Garden">36</td><td class="rj-end" data-label="Power">20</td></tr><tr><th scope="row">Aug</th><td class="rj-end" data-label="Garden">30</td><td class="rj-end" data-label="Power">18</td></tr><tr><th scope="row">Sep</th><td class="rj-end" data-label="Garden">28</td><td class="rj-end" data-label="Power">25</td></tr><tr><th scope="row">Oct</th><td class="rj-end" data-label="Garden">22</td><td class="rj-end" data-label="Power">28</td></tr><tr><th scope="row">Nov</th><td class="rj-end" data-label="Garden">12</td><td class="rj-end" data-label="Power">30</td></tr><tr><th scope="row">Dec</th><td class="rj-end" data-label="Garden">7</td><td class="rj-end" data-label="Power">21</td></tr></tbody></table></figure>
```
Use it for: Twelve or more points in time.
Not: Two scales in one chart. More than four lines: show one and let people choose. A scale that does not start at zero without saying so.
Options: `data-plot`: `line`, `columns`, `stack` or `share`; `data-unit`: Written after each number, such as `%`; `data-says`: What a screen reader says for the drawing; without it, the title; The table: Is where the numbers come from. `ui.js` draws it and folds it away under “See the numbers”.
Keys: Tab, then Enter: opens the table with every number.
iPhone: Swift Charts, LineMark. Android: Lines drawn in Compose.

## Stacked columns (JS)
A total and what it is made of, over a few periods.
```html
<figure class="rj-plot" data-plot="stack"><figcaption>Growth comes from the garden shelf<small>Loans by shelf</small></figcaption><table class="rj-table"><caption class="rj-sr">Loans by shelf</caption><thead><tr><th scope="col">Quarter</th><th scope="col" class="rj-end">Garden</th><th scope="col" class="rj-end">Power</th><th scope="col" class="rj-end">Cleaning</th></tr></thead><tbody><tr><th scope="row">Winter</th><td class="rj-end" data-label="Garden">25</td><td class="rj-end" data-label="Power">67</td><td class="rj-end" data-label="Cleaning">14</td></tr><tr><th scope="row">Spring</th><td class="rj-end" data-label="Garden">118</td><td class="rj-end" data-label="Power">78</td><td class="rj-end" data-label="Cleaning">30</td></tr><tr><th scope="row">Summer</th><td class="rj-end" data-label="Garden">107</td><td class="rj-end" data-label="Power">62</td><td class="rj-end" data-label="Cleaning">24</td></tr><tr><th scope="row">Autumn</th><td class="rj-end" data-label="Garden">62</td><td class="rj-end" data-label="Power">83</td><td class="rj-end" data-label="Cleaning">19</td></tr></tbody></table></figure>
```
Use it for: The total matters most, the parts second.
Not: To compare the upper parts exactly: they do not start at the same height. More than four parts.
Options: `data-plot`: `line`, `columns`, `stack` or `share`; `data-unit`: Written after each number, such as `%`; `data-says`: What a screen reader says for the drawing; without it, the title; The table: Is where the numbers come from. `ui.js` draws it and folds it away under “See the numbers”.
Keys: Tab, then Enter: opens the table with every number.
iPhone: Swift Charts, stacked BarMark. Android: Bars drawn in Compose.

## Ring chart (JS)
What one whole is made of, in two to four parts.
```html
<figure class="rj-plot" data-plot="share"><figcaption>Half of all loans go to the garden<small>Share of loans in a year</small></figcaption><table class="rj-table"><caption class="rj-sr">Share of loans</caption><thead><tr><th scope="col">Shelf</th><th scope="col" class="rj-end">Loans</th></tr></thead><tbody><tr><th scope="row">Garden</th><td class="rj-end" data-label="Loans">312</td></tr><tr><th scope="row">Power</th><td class="rj-end" data-label="Loans">190</td></tr><tr><th scope="row">Cleaning</th><td class="rj-end" data-label="Loans">87</td></tr><tr><th scope="row">Measuring</th><td class="rj-end" data-label="Loans">41</td></tr></tbody></table></figure>
```
Use it for: One whole, few parts, one clear message.
Not: Two rings side by side to compare. More than four parts: use bars.
Options: `data-plot`: `line`, `columns`, `stack` or `share`; `data-unit`: Written after each number, such as `%`; `data-says`: What a screen reader says for the drawing; without it, the title; The table: Is where the numbers come from. `ui.js` draws it and folds it away under “See the numbers”.
Keys: Tab, then Enter: opens the table with every number.
iPhone: Swift Charts, SectorMark. Android: Arcs drawn in Compose.

## Line in a row (JS)
The shape of the last weeks, the size of a word, beside its number.
```html
<div class="rj-table-wrap"><table class="rj-table"><caption class="rj-sr">Loans in the last eight weeks</caption><thead><tr><th scope="col">Shelf</th><th scope="col">Eight weeks</th><th scope="col" class="rj-end">Now</th></tr></thead><tbody><tr><th scope="row">Garden</th><td data-label="Eight weeks"><svg class="rj-spark" data-values="6 8 11 10 14 19 22 26" role="img" aria-label="Rising from 6 to 26"></svg></td><td data-label="Now" class="rj-end">26</td></tr><tr><th scope="row">Power</th><td data-label="Eight weeks"><svg class="rj-spark" data-values="12 13 11 12 14 12 11 12" role="img" aria-label="Level, about 12"></svg></td><td data-label="Now" class="rj-end">12</td></tr></tbody></table></div>
```
Use it for: The direction matters, not the values.
Not: Without the number beside it. To compare heights between rows: each has its own scale.
Options: `data-values`: The numbers, oldest first; `aria-label`: What the line shows, in words.
iPhone: Swift Charts without axes. Android: A small Canvas.

## Heat table
Where a pattern lies in two directions: days and hours, places and months.
```html
<div class="rj-heat" style="--cols:5" role="table" aria-label="Visitors by day and hour"><div role="row" style="display:contents"><span class="rj-heat-name" role="columnheader">Hour</span><span class="rj-heat-name" role="columnheader">Mon</span><span class="rj-heat-name" role="columnheader">Tue</span><span class="rj-heat-name" role="columnheader">Wed</span><span class="rj-heat-name" role="columnheader">Thu</span><span class="rj-heat-name" role="columnheader">Fri</span></div><div role="row" style="display:contents"><span class="rj-heat-name" role="rowheader">16:00</span><span role="cell" data-v="4" style="--v:13">4</span><span role="cell" data-v="6" style="--v:19">6</span><span role="cell" data-v="5" style="--v:16">5</span><span role="cell" data-v="9" style="--v:29">9</span><span role="cell" data-v="18" style="--v:58">18</span></div><div role="row" style="display:contents"><span class="rj-heat-name" role="rowheader">17:00</span><span role="cell" data-v="9" style="--v:29">9</span><span role="cell" data-v="12" style="--v:39">12</span><span role="cell" data-v="8" style="--v:26">8</span><span role="cell" data-v="15" style="--v:48">15</span><span role="cell" data-v="31" style="--v:100" class="is-deep">31</span></div><div role="row" style="display:contents"><span class="rj-heat-name" role="rowheader">18:00</span><span role="cell" data-v="7" style="--v:23">7</span><span role="cell" data-v="10" style="--v:32">10</span><span role="cell" data-v="9" style="--v:29">9</span><span role="cell" data-v="12" style="--v:39">12</span><span role="cell" data-v="22" style="--v:71">22</span></div></div>
```
Use it for: Many values, and the pattern matters more than each.
Not: Several colours. One colour, from light to strong. Without the numbers.
Options: --v: Strength from 0 to 100; --cols: Number of columns; `is-deep`: For the strongest alone: from 90 upwards; A hue class on rj-heat: Another colour.
iPhone: Swift Charts, RectangleMark. Android: A grid of coloured boxes.

## Before and now
What a piece of work changed.
```html
<table class="rj-change"><caption class="rj-sr">Before and now</caption><thead><tr><td></td><th scope="col">Before</th><th scope="col">Now</th></tr></thead><tbody><tr><th scope="row">Finding a tool</th><td data-label="Before">Ask at the counter</td><td data-label="Now">Search from home</td></tr></tbody></table>
```
Use it for: What was, and what is now.
Not: A “before” made worse than it was.
Options: `data-label`: For phones.

## Result squares
A small count, one square for each: a test, a comparison, a vote. **Not for more than about thirty.**
```html
<div class="rj-split"><ul class="rj-squares" role="img" aria-label="Six tools compared with the shop’s: 2 better, 2 level, 1 behind, 1 not comparable"><li class="is-better"></li><li class="is-better"></li><li class="is-level"></li><li class="is-level"></li><li class="is-behind"></li><li class="is-none"></li></ul>
<ul class="rj-squares-key"><li class="is-better"><b>2</b><span>better</span></li><li class="is-level"><b>2</b><span>level</span></li><li class="is-behind"><b>1</b><span>behind</span></li><li class="is-none"><b>1</b><span>not comparable</span></li></ul></div>
```
Use it for: Small counts of results.
- Show what is behind as plainly as what is ahead. The stripes and the outline carry the meaning without the colour.
iPhone: LazyVGrid. Android: LazyVerticalGrid.

## Time to scale (JS)
A history where the length of each part is its real length. With tabs it is also the control.
```html
<div class="rj-tabs"><div class="rj-scale" role="tablist" aria-label="Our history, drawn to scale"><button type="button" role="tab" id="t-shed" aria-controls="p-shed" aria-selected="false" class="rj-phase-1" style="--n:30"><b>Shed</b><span>2015</span></button><button type="button" role="tab" id="t-shop" aria-controls="p-shop" aria-selected="false" class="rj-phase-2" style="--n:18"><b>Shop</b><span>2018</span></button><button type="button" role="tab" id="t-bakery" aria-controls="p-bakery" aria-selected="true" class="rj-phase-3" style="--n:40"><b>Bakery</b><span>2020</span></button></div>
<ul class="rj-scale-key"><li class="rj-phase-1">Volunteers</li><li class="rj-phase-2">Association</li><li class="rj-phase-3">With the town</li></ul>
<div class="rj-card" role="tabpanel" id="p-shed" aria-labelledby="t-shed"><p>Twelve tools and a key under a stone.</p></div><div class="rj-card" role="tabpanel" id="p-shop" aria-labelledby="t-shop"><p>The first opening hours.</p></div><div class="rj-card" role="tabpanel" id="p-bakery" aria-labelledby="t-bakery"><p>Four collections and a bench.</p></div></div>
```
Use it for: Periods of different length.
- `--n` is the length of a part, in months for example. `rj-phase-1` to `3` are three steps of one family, for periods of the same thing.
Options: --n: Its length.
Keys: Left and Right: to the next period.
iPhone: An HStack with proportional widths. Android: A Row with weights.

## Stages
A process, in order.
```html
<ol class="rj-stages" style="--cols:4"><li><b>Reserve</b><p>Choose the tool and the day.</p></li><li><b>Collect</b><p>Show your card.</p></li><li><b>Use</b><p>Read the safety card first.</p></li><li><b>Return</b><p>We check it while you wait.</p></li></ol>
```
Use it for: How something works, in three to five steps.
Options: --cols: Number of steps; one below the other on a phone.

## Status tracker
Where an application or a delivery is now, what is done, and what comes next.
```html
<ol class="rj-track"><li class="is-done"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg><b>We have your application</b><small>12 March</small></li><li class="is-done"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg><b>Papers checked</b><small>13 March</small></li><li aria-current="step"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 22h14"/><path d="M5 2h14"/><path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22"/><path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2"/></svg><b>The team decides</b><small>By 20 March. You need to do nothing.</small></li><li><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/></svg><b>You get your card</b><small>By post, about three days later</small></li></ol>
```
Use it for: Anything that takes days and passes through several hands.
Not: “In progress” for weeks. Say who has it and until when.
Options: `is-done`: A finished step; `is-stopped`: Something is missing: say what, and add a button; `aria-current="step"`: The step now.
iPhone: A vertical list with symbols. Android: A vertical list with icons.

## Board
Items by status.
```html
<div class="rj-board" style="--cols:2"><div><h3>On loan <span>2</span></h3><ul><li class="rj-hue-vermilion"><b>Hammer drill</b>Due Friday</li><li class="rj-hue-blue"><b>Pressure washer</b>Three days late</li></ul></div><div><h3>In repair <span>1</span></h3><ul><li class="rj-hue-green"><b>Shredder</b>New blade ordered</li></ul></div></div>
```
Use it for: Work that moves through a few states.
Not: More than five columns. Pulling cards as the only way to move them.
Options: --cols: Number of states.
iPhone: Sections in a List. Android: Sections, or panes when wide.

## Month
A calendar with entries. On a phone only the days with something in them are shown.
```html
<table class="rj-month"><caption>March 2030</caption><thead><tr><th scope="col">Mon</th><th scope="col">Tue</th><th scope="col">Wed</th><th scope="col">Thu</th><th scope="col">Fri</th><th scope="col">Sat</th><th scope="col">Sun</th></tr></thead><tbody><tr><td data-day="Mon 4" class="is-empty"><span>4</span></td><td data-day="Tue 5" class="is-empty"><span>5</span></td><td data-day="Wed 6" class="is-empty"><span>6</span></td><td data-day="Thu 7" class="is-empty"><span>7</span></td><td data-day="Fri 8" class="is-empty"><span>8</span></td><td data-day="Sat 9" class="is-empty"><span>9</span></td><td data-day="Sun 10" class="is-empty"><span>10</span></td></tr><tr><td data-day="Mon 11" class="is-empty"><span>11</span></td><td data-day="Tue 12"><span>12</span><a class="rj-hue-bronze" href="#d12">New clip fitted</a></td><td data-day="Wed 13" class="is-empty"><span>13</span></td><td data-day="Thu 14" class="is-today" aria-current="date"><span>14</span></td><td data-day="Fri 15"><span>15</span><a class="rj-hue-indigo" href="#d15">Evening at the bench</a></td><td data-day="Sat 16" class="is-empty"><span>16</span></td><td data-day="Sun 17" class="is-empty"><span>17</span></td></tr><tr><td data-day="Mon 18" class="is-empty"><span>18</span></td><td data-day="Tue 19"><span>19</span><a class="rj-hue-green" href="#d19">Spring market</a></td><td data-day="Wed 20" class="is-empty"><span>20</span></td><td data-day="Thu 21" class="is-empty"><span>21</span></td><td data-day="Fri 22" class="is-empty"><span>22</span></td><td data-day="Sat 23" class="is-empty"><span>23</span></td><td data-day="Sun 24" class="is-empty"><span>24</span></td></tr></tbody></table>
```
Use it for: Entries spread over weeks: courses, closing days.
Not: For choosing a day: use the date field. More than two entries in a day: show the number.
Options: `data-day`: The day in words, for phones; `is-empty`: Not shown on a phone; `is-today, is-other`: Today, and days of the month before or after.
Keys: Tab: through the entries.
iPhone: UICalendarView. Android: A LazyVerticalGrid of days.

## Day plan
One day by the hour: what is fixed and what is free.
```html
<div class="rj-day"><time>16:00</time><div class="rj-hue-vermilion"><b>Asha M.</b><small>Collects the hammer drill</small></div><time>16:20</time><div class="is-free">Free</div><time>16:40</time><div class="rj-hue-indigo"><b>Tom K.</b><small>Bench, one hour</small></div></div>
```
Use it for: A counter, a room, a person with appointments.
Not: Empty hours drawn to scale on a phone.
Options: `rj-day`: A `time` and a `div` for each entry; `is-free`: An empty time.
iPhone: A ScrollView with hours. Android: A LazyColumn with hours.

## Organisation chart
Who works with whom. On a phone it becomes a list with steps.
```html
<ul class="rj-org"><li><div><b>Members’ meeting</b><small>Once a year</small></div><ul><li><div><b>Counter</b><small>Asha M.</small></div></li><li><div><b>Repairs</b><small>Tom K.</small></div></li><li><div><b>Garden</b><small>Lea P.</small></div></li></ul></li></ul>
```
Use it for: Up to three levels and about twelve boxes.
Not: For finding a person: use a search.
Options: `rj-org`: Lists inside lists; the lines are drawn.
iPhone: OutlineGroup. Android: A LazyColumn with indents.

## Evidence map
A claim on the left, a link to everything that shows it on the right. For skills, rules or promises. **Never a percentage or a row of stars.**
```html
<ul class="rj-map"><li><div><h3>We repair</h3><p><b>One broken drill in three</b> goes back on the shelf.</p><p class="rj-small">Motors, cables, handles</p></div><div class="rj-map-links" style="--cols:3"><a class="rj-hue-vermilion" href="#power">Power tools</a><a class="rj-hue-green" href="#garden">Garden</a><i aria-hidden="true"></i></div></li><li><div><h3>We teach</h3><p><b>Every new member</b> gets ten minutes at the bench.</p></div><div class="rj-map-links" style="--cols:3"><a class="rj-hue-vermilion" href="#power">Power tools</a><i aria-hidden="true"></i><a class="rj-hue-blue" href="#clean">Cleaning</a></div></li></ul>
```
Use it for: Claims that need proof.
- Each column is one thing in its colour; the dot says that this one does not show it.
Options: --cols: How many things there are.
iPhone: List with chips. Android: ListItem with AssistChips.

## Log
What a machine or a system did, line by line, newest first.
```html
<ul class="rj-log" tabindex="0" aria-label="What the system did"><li><time>16:20:04</time><span class="rj-status rj-status--ok">Done</span><span>Card 1042 lent to member 318</span></li><li><time>16:19:51</time><span class="rj-status rj-status--warn">Slow</span><span>The printer needed three tries</span></li><li><time>16:02:10</time><span class="rj-status rj-status--bad">Failed</span><span>Message to member 77 came back</span></li></ul>
```
Use it for: People look for the cause of something.
Not: For members: tell them the result.
Options: --h: Its height; it scrolls inside.
iPhone: A List with a monospaced time. Android: A LazyColumn.

## Diagram and flow
A drawing that explains. The caption says the finding, and the same facts are a table in a fold. For a few steps in words, the flow is enough.
```html
<figure class="rj-diagram"><div class="rj-diagram-body" tabindex="0" role="region" aria-label="Diagram: how a tool comes back" style="--minw:560px"><svg viewBox="0 0 560 120" role="img" aria-label="A tool goes from the shelf to a member and back, through a check"><line class="rj-dgrid" x1="0" x2="560" y1="110" y2="110"/><rect class="rj-dbox" x="10" y="30" width="130" height="56" rx="12"/><rect class="rj-dbox rj-dbox--open" x="210" y="30" width="130" height="56" rx="12"/><rect class="rj-dbox rj-dbox--accent" x="410" y="30" width="130" height="56" rx="12"/><path class="rj-dline" d="M140 58h58"/><path class="rj-darrow" d="M198 52l12 6-12 6z"/><path class="rj-dline rj-dline--accent" d="M340 58h58"/><path class="rj-darrow rj-darrow--accent" d="M398 52l12 6-12 6z"/><text class="rj-dt rj-dt--strong" x="75" y="63" text-anchor="middle">Shelf</text><text class="rj-dt" x="275" y="63" text-anchor="middle">Member</text><text class="rj-dt rj-dt--accent rj-dt--strong" x="475" y="63" text-anchor="middle">Check</text></svg></div><p class="rj-diagram-hint">Scroll sideways to see the whole drawing</p><figcaption><b>Nothing goes back unchecked.</b> The bench sees every tool.</figcaption><details><summary>View as a table</summary><table class="rj-table"><caption class="rj-sr">Steps</caption><thead><tr><th scope="col">Step</th><th scope="col">Who</th></tr></thead><tbody><tr><th scope="row">Shelf</th><td data-label="Who">Volunteer</td></tr><tr><th scope="row">Check</th><td data-label="Who">Bench</td></tr></tbody></table></details></figure>
<ol class="rj-flow" style="--cols:3"><li><b>Reserve</b><span>from home</span></li><li><b>Collect</b><span>with your card</span></li><li class="is-key"><b>Return</b><span>clean and dry</span></li></ol>
```
Use it for: A drawing says it faster than words.
Not: Without the same facts as text.
- In the drawing: text `rj-dt`, `rj-dt--strong`, `rj-dt--muted`, `rj-dt--accent`, `rj-dt--warn`, `rj-dt--big`; boxes `rj-dbox`, `rj-dbox--accent`, `rj-dbox--warn`, `rj-dbox--open`; lines `rj-dline`, `rj-dline--accent`, `rj-dline--warn`; `rj-darrow`, `rj-darrow--accent`; bars `rj-dbar`, `rj-dbar--accent`; `rj-ddot`, `rj-dgrid`. They follow the theme by themselves.
- Words in a drawing follow the same rule as all others: 14px or more on the smallest screen. Set `--minw` to the width of the `viewBox`, or leave the words out.
- Steps, stages or amounts need no drawing: `rj-flow`, `rj-stages` and `rj-bars` say the same and fit a phone without scrolling sideways.
Options: --cols: Boxes in one row; `rj-flow--short`: Two columns on a phone, for steps of a few words; `is-key`: The step that matters.
iPhone: A drawing with an accessibility label. Android: Canvas with a content description.
