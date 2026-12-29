# Forms and typing
Ask for the least, keep what was typed, and say the problem beside the field.

## Text field and error (JS)
For anything typed. The label is always visible, above the field.
```html
<form class="rj-form" data-check>
  <div class="rj-field"><label for="f-card">Card number</label><input class="rj-input" id="f-card" required pattern="[0-9]{4}" inputmode="numeric" aria-describedby="f-card-h" data-msg="Enter the four digits on the card."><p class="rj-hint" id="f-card-h">Four digits, under the barcode.</p></div>
  <div class="rj-field"><label for="f-tool">Tool</label><select class="rj-input" id="f-tool"><option>Hammer drill</option><option>Spirit level</option></select></div>
  <div class="rj-field rj-full"><label for="f-note">Note, optional</label><textarea class="rj-input" id="f-note" aria-describedby="f-left"></textarea><p class="rj-hint" id="f-left" data-count-of="f-note" data-max="200"></p></div>
  <div class="rj-row rj-full"><button class="rj-btn rj-btn--primary">Lend it</button></div>
</form>
```
Use it for: Names, titles, short answers.
Not: A hint inside the field that disappears when someone types. Marking every field as needed. Mark the few that are not: “(optional)”. Checking before someone has finished.
- `data-check` tests the form on submit, puts each message (`rj-error`) beside its field and moves to the first. It stays until the field changes. From your own code: `RJ.fieldError(field, 'What is wrong and what to do')`.
- `data-count-of` counts characters down and speaks only near the end.
- Use `autocomplete` and the right `inputmode`, so the phone offers what it knows. Never ask for the same thing twice.
Options: `data-check`: On the form: checks when it is sent, and shows each message at its field; `data-msg`: What to do, in your words; `data-count-of="id"`: Letters left; `rj-full`: Spans both columns.
Keys: Enter: sends the form.
iPhone: TextField with the right keyboard. Android: OutlinedTextField.

## Long text (JS)
For an answer of more than one line.
```html
<div class="rj-field"><label for="ar">What happened?</label><p class="rj-hint" id="ar-h">What you were doing, and what you heard or saw.</p><textarea class="rj-input" id="ar" rows="4" maxlength="400" aria-describedby="ar-h ar-c"></textarea><p class="rj-small" id="ar-c" data-count-of="ar"></p></div>
```
Use it for: A description, a reason, a message.
Not: For a name or an address: its size says how long the answer should be.
Options: `rows`: The height at the start; `data-count-of="id"`: Counts down to `maxlength`, and tells a screen reader now and then.
Keys: Enter: a new line, never sends.
iPhone: TextEditor. Android: OutlinedTextField with several lines.

## Field with a unit (JS)
When the unit is fixed: money, weight, a web address. Also for showing a password.
```html
<div class="rj-form"><div class="rj-field"><label for="a-dep">Deposit</label><div class="rj-affix"><span aria-hidden="true">€</span><input class="rj-input" id="a-dep" inputmode="decimal"></div></div>
<div class="rj-field"><label for="a-pw">Password</label><div class="rj-affix"><input class="rj-input" id="a-pw" type="password" autocomplete="current-password"><button class="rj-btn rj-btn--quiet rj-btn--small" type="button" data-reveal="a-pw" aria-pressed="false">Show</button></div></div></div>
```
Use it for: The unit never changes.
- Signing in never needs a puzzle or a memory test: allow pasting, password managers and passkeys.
Options: `rj-affix`: Joins a word, a sign, a button or a select to the field; `data-reveal="id"`: Shows a password.

## Password (JS)
For signing in or choosing a new password. The rules tick themselves off while someone types.
```html
<div class="rj-field"><label for="pw">New password</label><div class="rj-affix"><input class="rj-input" id="pw" type="password" autocomplete="new-password" data-ticks="pw-r" aria-describedby="pw-r"><button class="rj-btn" type="button" data-reveal="pw" aria-pressed="false">Show</button></div><ul class="rj-ticks" id="pw-r"><li data-rule=".{12,}">12 characters or more</li><li data-rule="^(?!.*(.)\1\1).+$">Not the same character three times</li></ul></div>
```
Use it for: Passkeys or a one-time code are not possible.
Not: Stopping people from pasting: password managers paste. Rules nobody can remember. Length does more than symbols.
Options: `autocomplete`: `current-password` to sign in, `new-password` to choose one; `data-ticks="id"`: The list of rules; `data-rule`: A pattern the password has to match.
Keys: Tab: field, then “show”.
iPhone: SecureField with textContentType. Android: SecureTextField.

## One-time code
For the code from a message. One field, not six boxes.
```html
<div class="rj-field"><label for="o-code">Code from the message</label><input class="rj-input rj-code" id="o-code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" aria-describedby="o-code-h"><p class="rj-hint" id="o-code-h">Six digits. It works for ten minutes.</p></div>
```
Use it for: A code sent by message or made by an app.
Not: One box for each digit: pasting and reading aloud stop working.
Options: `autocomplete="one-time-code"`: The phone offers the code from the message; `inputmode="numeric"`: Number keys.
iPhone: textContentType(.oneTimeCode). Android: Autofill with the SMS code type.

## Phone number (JS)
A country code and a number, in one field to look at and two to fill in.
```html
<div class="rj-field"><label for="ph">Mobile number</label><p class="rj-hint" id="ph-h">We send a message when your tool is ready.</p><div class="rj-affix"><select class="rj-input" aria-label="Country code" autocomplete="tel-country-code"><option>+91</option><option>+44</option><option>+1</option><option>+41</option></select><input class="rj-input" id="ph" type="tel" inputmode="numeric" autocomplete="tel-national" data-mask="00000 00000" aria-describedby="ph-h"></div></div>
```
Use it for: You will really call or write.
Not: Asked “just in case”. Refused because of spaces or dashes.
Options: `data-mask="00000 00000"`: Groups the digits while typing; `data-raw="id"`: A hidden field that gets the number without spaces.
iPhone: TextField with the phone pad. Android: KeyboardType.Phone.

## Amount of money
For a sum. The currency is always visible.
```html
<div class="rj-field"><label for="am">Deposit</label><p class="rj-hint" id="am-h">You get it back when the tool is back.</p><div class="rj-affix"><span aria-hidden="true">₹</span><input class="rj-input rj-num" id="am" inputmode="decimal" autocomplete="off" aria-describedby="am-h" size="8" value="1,500"></div></div>
```
Use it for: Money that someone types.
Not: A slider for an exact sum. `type="number"`: a turn of the mouse wheel would change it.
Options: `inputmode="decimal"`: Number keys with a decimal point; `rj-num`: Figures of equal width.
iPhone: TextField with a currency format. Android: KeyboardType.Decimal with a prefix.

## Number in groups (JS)
For long numbers on a card or a paper: identity, account, tax. The groups match the card.
```html
<div class="rj-field"><label for="ms">Card number</label><p class="rj-hint" id="ms-h">The 12 digits on the front.</p><input class="rj-input rj-num" id="ms" inputmode="numeric" autocomplete="off" data-mask="0000 0000 0000" data-raw="ms-raw" placeholder="" aria-describedby="ms-h" size="16"><input type="hidden" id="ms-raw" name="card"></div>
```
Use it for: The number has groups on the paper people hold.
Not: Several boxes, one for each group: pasting stops working. Showing the whole number again later. Show the last four.
Options: `data-mask`: `0` a digit, `A` a letter, `*` either; anything else is written for you; `data-raw="id"`: The hidden field that is sent, without spaces.
Keys: Paste: works, with or without spaces.
iPhone: TextField with a formatter. Android: VisualTransformation.

## Address
Fields in the order people write them. The browser fills them in if you name them right.
```html
<div class="rj-form"><div class="rj-field rj-full"><label for="a1">Address</label><input class="rj-input" id="a1" autocomplete="address-line1"></div><div class="rj-field rj-full"><label for="a2">Area or landmark (optional)</label><input class="rj-input" id="a2" autocomplete="address-line2"></div><div class="rj-field"><label for="a3">Town</label><input class="rj-input" id="a3" autocomplete="address-level2"></div><div class="rj-field"><label for="a4">Postal code</label><input class="rj-input" id="a4" autocomplete="postal-code" inputmode="numeric" size="8"></div></div>
```
Use it for: Something is sent or has to be proved.
Not: Fields that half the world does not have, marked as needed. Refusing an address because a list does not know it.
Options: `autocomplete`: `address-line1`, `address-line2`, `address-level2`, `address-level1`, `postal-code`, `country-name`.
iPhone: TextFields with textContentType. Android: Fields with ContentType for autofill.

## File upload (JS)
To hand over documents or pictures.
```html
<div class="rj-field"><div class="rj-drop" data-list="u-list"><label class="rj-btn" for="u-file">Choose files</label><input type="file" id="u-file" multiple accept=".pdf,.jpg,.png" data-max-mb="10" aria-describedby="u-hint"><p class="rj-hint" id="u-hint">Or drop them here. PDF, JPG or PNG, 10 MB each at most.</p></div><ul class="rj-files" id="u-list" aria-label="Chosen files"></ul></div>
```
Use it for: Documents or pictures are needed.
Not: Dragging as the only way. Saying the limits only after the mistake.
- Say the types and the limit before, not after. Every file can be removed.
Options: `data-list="id"`: Where the chosen files are listed; `data-max-mb`: The largest size; `multiple`: More than one.
Keys: Space: opens the files.
iPhone: fileImporter, PhotosPicker. Android: Photo picker, document picker.

## Photo (JS)
To add a picture of oneself or of a thing, and see it before it is sent.
```html
<div class="rj-photo"><output><svg class="rj-icon rj-icon--l" viewBox="0 0 24 24" aria-hidden="true"><path d="M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z"/><circle cx="12" cy="13" r="3"/></svg></output><div class="rj-stack" style="--gap:8px"><b>Photo of the tool</b><p class="rj-small">JPG or PNG, up to 5 MB</p><div class="rj-row"><label class="rj-btn rj-btn--small">Choose a photo<input type="file" accept="image/*"></label><button class="rj-btn rj-btn--small rj-btn--quiet" type="button" data-clear hidden>Take it away</button></div></div></div>
```
Use it for: The picture helps: a damaged tool, a card with a photo.
Not: Asked for where initials would do.
Options: `accept="image/*"`: On a phone it offers the camera; `data-clear`: Takes the picture away again.
Keys: Space: opens the files.
iPhone: PhotosPicker. Android: PickVisualMedia.

## Signature (JS)
To sign with a finger, a pen or a mouse. A typed name is always accepted as well.
```html
<div class="rj-stack"><div class="rj-field"><label for="sg">Your full name</label><input class="rj-input" id="sg" autocomplete="name"></div><div class="rj-sign"><p class="rj-label" id="sg-l">Sign here, if you like</p><canvas role="img" aria-labelledby="sg-l"></canvas><input type="hidden" name="signature"><div class="rj-row"><button class="rj-btn rj-btn--small" type="button" data-clear>Clear</button></div></div></div>
```
Use it for: A signature is really needed.
Not: As the only way: many people cannot draw with a mouse.
Options: `input type="hidden"`: Gets the drawing as a picture; `rj-sign`: Event after each stroke.
Keys: Tab: the name comes first and is enough.
iPhone: PencilKit canvas. Android: A Canvas that takes strokes.

## Text with formatting (JS)
For notices and pages that need a heading, bold words or a list.
```html
<div class="rj-field"><span class="rj-label" id="ed-l">Notice for the board</span><div class="rj-editor"><div class="rj-tools" role="toolbar" aria-label="Formatting"><button class="rj-icon-btn" type="button" data-do="bold" aria-label="Bold" aria-pressed="false"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8"/></svg></button><button class="rj-icon-btn" type="button" data-do="italic" aria-label="Italic" aria-pressed="false"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><line x1="19" x2="10" y1="4" y2="4"/><line x1="14" x2="5" y1="20" y2="20"/><line x1="15" x2="9" y1="4" y2="20"/></svg></button><button class="rj-icon-btn" type="button" data-do="h3" aria-label="Heading" aria-pressed="false"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 20V4"/><path d="M6 12h12"/><path d="M6 20V4"/></svg></button><button class="rj-icon-btn" type="button" data-do="insertUnorderedList" aria-label="List" aria-pressed="false"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h.01"/><path d="M3 12h.01"/><path d="M3 19h.01"/><path d="M8 5h13"/><path d="M8 12h13"/><path d="M8 19h13"/></svg></button><button class="rj-icon-btn" type="button" data-do="undo" aria-label="Undo"><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11"/></svg></button></div><div contenteditable="true" role="textbox" aria-multiline="true" aria-labelledby="ed-l"></div><textarea name="notice" hidden><h3>Closed on Friday</h3><p>We are at the <b>spring market</b>. Bring tools back on Monday.</p></textarea></div></div>
```
Use it for: People write for other people to read.
Not: For a message or a reason: plain text is enough. Colours and typefaces. The system decides those.
Options: `data-do`: `bold`, `italic`, `h3`, `insertUnorderedList`, `insertOrderedList`, `undo`; `textarea`: Holds the HTML and is sent. Clean it on the server too.
Keys: Ctrl B, Ctrl I: bold, italic; Left and Right: between the tools.
iPhone: TextEditor with AttributedString. Android: A field with annotated text.

## Add another (JS)
When people may have one or several of something: children, jobs, addresses.
```html
<div class="rj-repeat" data-word="Person" data-max="5"><fieldset><legend>Person 1</legend><div class="rj-field"><label for="who-1">Full name</label><input class="rj-input" id="who-1" name="who-1"></div><button class="rj-btn rj-btn--small rj-btn--quiet" type="button" data-drop>Remove</button></fieldset><button class="rj-btn" type="button" data-add><svg class="rj-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/><path d="M12 5v14"/></svg>Add another person</button></div>
```
Use it for: You do not know how many there are.
Not: Empty rows shown in advance. More than three fields in each: give every one its own page.
Options: `data-word`: The word in the heading; `data-max`: How many at most; `data-add, data-drop`: The two buttons.
Keys: After “Add”: the first new field has the focus; After “Remove”: the next one has it.
iPhone: A List with an add button. Android: A list of cards with an add button.

## Declaration and consent (JS)
To ask for a promise or a permission. What is agreed to stands right there, in plain words.
```html
<form class="rj-card rj-stack" data-check novalidate><h3>May we share your address with the driver?</h3><ul class="rj-ticks"><li class="is-done">Only the street and the house number</li><li class="is-done">Deleted a day after the delivery</li></ul><label class="rj-check"><input type="checkbox" required data-msg="Tick the box if you agree, or choose collection instead."><span>Yes, share it for this delivery</span></label><div class="rj-row"><button class="rj-btn rj-btn--primary" type="submit">Continue</button><a class="rj-btn" href="#collect">I will collect it myself</a></div></form>
```
Use it for: Personal data goes to someone else, or a declaration has legal weight.
Not: A box that is ticked already. One box for several permissions. “I have read the terms” with no terms beside it.
Options: `required`: Only for a declaration that is needed; `data-msg`: What to do if it is missing.
Keys: Space: ticks the box.
iPhone: Toggle with the text above it. Android: Checkbox with the text above it.

## Check your answers
The last page before something is sent: every answer, each with a way to change it.
```html
<dl class="rj-review"><div><dt>Name</dt><dd>Asha M.</dd><dd><a class="rj-link" href="#name">Change<span class="rj-sr"> name</span></a></dd></div><div><dt>Collect</dt><dd>Friday at 16:20, the old bakery</dd><dd><a class="rj-link" href="#time">Change<span class="rj-sr"> day and time</span></a></dd></div></dl>
```
Use it for: Before anything that costs money, is official or cannot be taken back.
Not: Sending people through the whole form again after one change.
Options: `rj-review`: A `dl` with one `div` for each answer; `rj-sr`: Says what will be changed.
iPhone: A List of LabeledContent with edit links. Android: ListItems with an edit button.

## Error summary (JS)
At the top of a long form that was sent with mistakes: how many, which, and a link to each.
```html
<div class="rj-errors" role="alert"><h2>Two answers need another look</h2><ul><li><a href="#er-1">Write your full name</a></li><li><a href="#er-2">Choose a day after today</a></li></ul></div>
```
Use it for: Forms longer than one screen. Each message also stands beside its field.
Not: Alone, without the messages at the fields. Words that blame: “invalid”, “illegal”.
Options: Inside form[data-check]: Start it empty with `hidden`; `ui.js` fills it and moves the focus there; `data-title`: On the box: its heading, in your words; `data-msg`: On each field: what to do, in your words.
Keys: Enter on a line: puts the focus into that field.
iPhone: A section at the top, then scroll to the first. Android: A card at the top, then scroll to the first.
