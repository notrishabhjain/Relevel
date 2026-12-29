# Sources
What this system learned from whom. Read in December 2026 from the owners' own sites and packages. Ideas and structure only: no code, picture, icon, font, logo or brand colour was copied.

## Who gave what
| Source | Read | What we took | Where we differ |
|---|---|---|---|
| **Apple**, Human Interface Guidelines | The current pages, iOS with Liquid Glass | Glass for navigation and never for content; tab bars, sheets with two heights, one prominent action; text that follows the reader's size; asking for permission in context; people in control of AI | Our glass is far more solid, because words on it must always read; smallest text is 15, not 11 |
| **Google**, Material 3 with the Expressive update, and Android's design guides | The component pages and Android's guides | Three to five places in a bar that becomes a rail; layouts by window width; content behind the system bars; back with a preview; floating toolbars | Dynamic colour is off, since colour has a meaning here; less shape play |
| **Microsoft**, Fluent 2 | Guidance pages and React components 9.75 | Clear time limits for waiting; onboarding that is relevant and optional; handing over with everything kept; solid as the ordinary material | One density, larger targets |
| **Meta**, Astryx | Package 0.7.36, in beta | One reference written for people and coding agents alike; every element a part made of smaller open parts; themes as plain variables; conversation parts | No framework needed; far fewer parts |
| **Swiss Confederation**, design system | The repository, state of 21 December 2026 | Page structure, tables, skip link, printing, plain and exact order | No federal identity: no arms, no red, no federal font |
| **Canton of Zurich**, design system | The website, and its web components 0.30 | Every way of doing something side by side; forms in steps; rules first; only asking what is needed; patterns beside components | No cantonal identity |
| **United States**, Web Design System | Package 3.14 | Step indicator, memorable dates, file input, summary box, plain language | Fewer borders, larger type |
| **National Design Studio**, Washington | Its own site. It has published its aims there, and we found no public component library | Measure the time given back: fewer clicks, finish on the first try, in one sitting | Nothing of its look |
| **W3C**, WCAG 2.2, level AA | The nine criteria new in 2.2 | Focus never hidden, another way than dragging, help in one place, nothing asked twice, signing in without a puzzle, target size | Our targets are 44, where the standard asks for 24 |
| **X** | | We found no public design system, so nothing here claims to follow one | |

## Retired elsewhere, so not used here
| Old part | Why | Here instead |
|---|---|---|
| Navigation drawer | Google no longer recommends it since the Expressive update | Tab bar and rail; side navigation on wide screens |
| Segmented buttons on Android | Replaced by the connected button group | The same choice, drawn as our tabs; `ButtonGroup` on Android |
| Bottom app bar | Replaced by the docked toolbar | Toolbar |
| Small floating button, speed dial | No longer recommended | One floating button with words; a menu for more |
| Endless circular spinner as the only sign of waiting | Google and Microsoft both ask for more | A word, then a measured bar |
| Tooltips that need a mouse | Do nothing on a phone | Tip that opens with a tap |
| Six separate boxes for a code | Break autofill and pasting | One field |

## Left out on purpose
- **Star ratings, endorsements, logo walls, percentage bars for skills:** claims without proof.
- **Banners that change by themselves:** few people see the second one, and moving text is hard to read. The sliding row only moves when asked.
- **Endless scrolling:** no end, no footer, no way back.
- **Colour picker, rich text editor, tree, calendar grid, transfer list, image viewer, command palette:** too special for a common system. Use a well-tested library and give it our tokens.

## The same part, by its other names
For finding the original guidance. Names are the owners' own, as listed in December 2026. Empty: we found no part of that kind.

| Here | Apple | Google | Microsoft | Meta | Swiss Confederation | Canton of Zurich | US Web Design System |
|---|---|---|---|---|---|---|---|
| Button | Buttons | Buttons | button | Button | Btn | buttons-und-links | usa-button |
| Link |  |  |  |  |  |  |  |
| Icon button | Buttons | Icon buttons | button | IconButton |  |  |  |
| Button group |  |  |  |  |  |  |  |
| Toggle buttons |  |  |  |  |  |  |  |
| Menu | Menus | Menus | menu | DropdownMenu |  |  |  |
| Split button |  | Split buttons |  | ButtonGroup |  |  | usa-button-group |
| Toolbar | Toolbars | Toolbars | toolbar | Toolbar |  |  |  |
| Floating action |  | Extended FABs | button |  |  |  |  |
| Copy |  |  |  |  |  |  |  |
| Share |  |  |  |  |  |  |  |
| Edit in place |  |  |  |  |  |  |  |
| Command search |  |  |  |  |  |  |  |
| Quick exit |  |  |  |  |  |  |  |
| Back to top |  |  |  |  |  |  |  |
| Floating navigation | Toolbars |  | nav | TopNav | TopHeader | header-und-hauptnavigation | usa-header |
| Solid bar | Toolbars | App bars | navigationbar | AppShell |  |  |  |
| Large menu |  |  |  |  |  |  |  |
| Side navigation | Sidebars | Navigation rail | nav | SideNav |  | seitenspaltennavigation | usa-sidenav |
| Side drawer |  |  |  |  |  |  |  |
| Section links |  |  |  |  |  |  |  |
| Tabs | Segmented controls | Button groups | tablist | TabList | Tabs | reiter |  |
| Tab bar | Tab bars | Navigation bar | tablist | MobileNav |  |  |  |
| App bar | Toolbars | App bars | navigationbar |  |  |  |  |
| Path | Path controls |  | breadcrumb | Breadcrumbs | Breadcrumb | breadcrumb | usa-breadcrumb |
| On this page |  |  |  |  |  |  |  |
| Link list | Lists and tables | Lists |  | List | Lists | navigationslisten |  |
| Pages | Page controls |  |  | Pagination | Pagination | paginierung | usa-pagination |
| Step indicator |  |  |  | Stepper |  | prozessschritte | usa-step-indicator |
| Task list |  |  |  |  |  |  |  |
| Tree |  |  |  |  |  |  |  |
| A to Z |  |  |  |  |  |  |  |
| Account menu |  |  |  |  |  |  |  |
| Sign in with… |  |  |  |  |  |  |  |
| Language choice |  |  |  |  |  |  |  |
| Look and reading settings |  |  |  |  |  |  |  |
| Identity strip |  |  |  |  |  |  |  |
| Skip link |  |  |  |  |  |  |  |
| Text field and error | Text fields | Text fields | input | TextInput | Input | eingabefelder | usa-input |
| Long text |  |  |  |  |  |  |  |
| Field with a unit |  | Text fields |  | InputGroup |  |  | usa-input-prefix-suffix |
| Password |  |  |  |  |  |  |  |
| One-time code | Digit entry views |  |  |  |  |  |  |
| Phone number |  |  |  |  |  |  |  |
| Amount of money |  |  |  |  |  |  |  |
| Number in groups |  |  |  |  |  |  |  |
| Address |  |  |  |  |  |  |  |
| File upload | Image wells |  |  | FileInput |  | datei-hochladen | usa-file-input |
| Photo |  |  |  |  |  |  |  |
| Signature |  |  |  |  |  |  |  |
| Text with formatting |  |  |  |  |  |  |  |
| Add another |  |  |  |  |  |  |  |
| Declaration and consent |  |  |  |  |  |  |  |
| Check your answers |  |  |  |  |  |  |  |
| Error summary |  |  |  |  |  |  |  |
| Checkbox and radio |  | Radio button | radiogroup | RadioList | Radio | radiobutton-und-checkbox | usa-checkbox |
| Picks |  | Cards |  | SelectableCard |  |  | usa-radio |
| Switch | Toggles | Switch | switch | Switch |  | schalter-und-schieberegler |  |
| Segmented choice |  |  |  |  |  |  |  |
| Select |  |  |  |  |  |  |  |
| Choice with search | Combo boxes |  | combobox | Typeahead | MultiSelect | dropdown-auswahlfeld | usa-combo-box |
| Several choices |  |  |  |  |  |  |  |
| Choices with groups |  |  |  |  |  |  |  |
| Number and range | Steppers | Sliders | slider | NumberInput |  | schalter-und-schieberegler | usa-range |
| Range with two ends |  |  |  |  |  |  |  |
| Date | Pickers | Date pickers |  | DateInput |  | auswahl-von-datum-und-uhrzeit | usa-memorable-date |
| Date with calendar |  |  |  |  |  |  |  |
| From and to |  |  |  |  |  |  |  |
| Time |  |  |  |  |  |  |  |
| Time slots |  |  |  |  |  |  |  |
| Rating |  |  |  |  |  |  |  |
| Colour choice |  |  |  |  |  |  |  |
| Order of things |  |  |  |  |  |  |  |
| Question table |  |  |  |  |  |  |  |
| Search | Search fields | Search | searchbox | PowerSearch | SearchResultsFilters | filtern-und-suchen | usa-search |
| Filters |  | Chips | tag | SegmentedControl | SearchResultsFilters | filtern-und-suchen |  |
| Status and badge |  | Badges | badge | StatusDot | Badge | statusanzeige | usa-tag |
| Banner |  |  | messagebar | Banner | NotificationBanner | meldungen | usa-alert |
| Site-wide alert |  |  |  |  |  |  |  |
| Test version |  |  |  |  |  |  |  |
| Callout |  |  |  | Banner | Notification | boxen | usa-summary-box |
| In short |  |  |  |  |  |  |  |
| Toast |  | Snackbar | toast | Toast |  |  |  |
| Undo |  |  |  |  |  |  |  |
| Dialog | Alerts | Dialogs | dialog | Dialog | Modal | dialogfenster | usa-modal |
| Sheet | Sheets | Bottom sheets | drawer | BottomSheet |  |  |  |
| Tip | Popovers | Tooltips | tooltip | InfoTip | Popover | tooltip | usa-tooltip |
| Notification list |  |  |  |  |  |  |  |
| Confirmation |  |  |  |  |  |  |  |
| Progress and waiting | Progress indicators | Progress indicators | spinner | ProgressBar |  | statusbalken |  |
| Progress ring |  |  |  |  |  |  |  |
| Empty state |  |  |  | EmptyState |  |  |  |
| Error page |  |  |  |  |  |  |  |
| No connection |  |  |  |  |  |  |  |
| About to be signed out |  |  |  |  |  |  |  |
| Please wait your turn |  |  |  |  |  |  |  |
| Cookie question |  |  |  |  |  |  |  |
| Was this helpful? |  |  |  |  |  |  |  |
| Guided tour |  |  |  |  |  |  |  |
| Suggestion |  |  |  | Citation |  |  |  |
| Conversation |  |  |  | Chat |  |  |  |
| Asking for permission | Notifications |  |  |  |  |  |  |
| Hero |  |  |  |  | Hero |  | usa-hero |
| Card and figure | Boxes | Cards | card | Card | Card | karte | usa-card |
| Tile |  |  |  | ClickableCard | CardsVariants | teaser |  |
| News card |  |  |  |  |  |  |  |
| Event |  |  |  |  |  |  |  |
| Contact card |  |  |  |  |  |  |  |
| Chip and avatar |  | Chips | avatar | Token | TagItem | tags-und-chips | usa-tag |
| Avatar |  |  |  |  |  |  |  |
| List | Lists and tables | Lists | list | List | Lists | aktionslisten | usa-collection |
| Documents |  |  |  |  |  |  |  |
| Piece of work |  |  |  |  |  | teaser | usa-collection |
| Decision |  |  |  |  |  |  |  |
| Do and don’t |  |  |  |  |  |  |  |
| Folds | Disclosure controls |  | accordion | Collapsible | Accordion | akkordeon | usa-accordion |
| Sliding row | Collections | Carousel | carousel | Carousel | Carousel |  |  |
| Gallery |  |  |  |  |  |  |  |
| Film and sound |  |  |  |  |  |  |  |
| Place |  |  |  |  |  |  |  |
| Plans and prices |  |  |  |  |  |  |  |
| Comparison |  |  |  |  |  |  |  |
| Order lines |  |  |  |  |  |  |  |
| Receipt |  |  |  |  |  |  |  |
| Ticket |  |  |  |  |  |  |  |
| Comments |  |  |  |  |  |  |  |
| Timeline |  |  |  |  |  |  |  |
| Last checked |  |  |  |  |  |  |  |
| Keep me informed |  |  |  |  |  |  |  |
| Certificates | Wallet |  |  |  |  |  |  |
| Text, picture, quote, code | Text views |  | text | Text | QuoteSection | zitat | usa-prose |
| Icons |  |  |  |  |  |  |  |
| Drawings |  |  |  |  |  |  |  |
| Closing panel and footer |  |  |  |  | FooterInformation | footer | usa-footer |
| Table | Lists and tables |  |  | Table | Table | tabelle | usa-table |
| Data table |  |  |  |  |  |  |  |
| Facts | Labels |  |  | MetadataList | MetaInfo | datenliste |  |
| Key figure |  |  |  |  |  |  |  |
| Figures and labelled facts |  |  |  | MetadataList | MetaInfo |  |  |
| Bar chart | Charts |  |  |  |  | infografiken-und-visualisierungen |  |
| Column chart |  |  |  |  |  |  |  |
| Line chart |  |  |  |  |  |  |  |
| Stacked columns |  |  |  |  |  |  |  |
| Ring chart |  |  |  |  |  |  |  |
| Line in a row |  |  |  |  |  |  |  |
| Heat table |  |  |  |  |  |  |  |
| Before and now |  |  |  |  |  |  |  |
| Result squares | Charts |  |  |  |  |  |  |
| Time to scale | Charts |  |  |  |  |  |  |
| Stages |  |  |  | Stepper |  | anleitung | usa-process-list |
| Status tracker |  |  |  |  |  |  |  |
| Board |  |  |  |  |  |  |  |
| Month |  |  |  |  |  |  |  |
| Day plan |  |  |  |  |  |  |  |
| Organisation chart |  |  |  |  |  |  |  |
| Evidence map |  |  |  |  |  |  |  |
| Log |  |  |  |  |  |  |  |
| Diagram and flow |  |  |  | Diagram |  | infografiken-und-visualisierungen |  |
| Grid, split, stack, row | Boxes |  |  | Grid | Grids | layout-und-raster | usa-layout-grid |
| App frame |  |  |  |  |  |  |  |
| Rows | Lists and tables | Lists | list | Item |  |  |  |
| Panes | Split views |  |  | AppShell |  |  |  |
| Screen | Tab views | App bars |  | AppShell |  |  |  |
| Split view |  |  |  |  |  |  |  |
| Action bar |  |  |  |  |  |  |  |
| Scrolling box |  |  |  |  |  |  |  |
| Picture frame |  |  |  |  |  |  |  |
| Line |  |  |  |  |  |  |  |
| Tight layout |  |  |  |  |  |  |  |

## Government systems
Every part of nine of them, and ours that does the same job. `node scripts/check-coverage.mjs` checks this list. Left out: parts for one country’s own offices.

**India, UX4G** (3.0, read on the website): aadhaar-input = number in groups; accordion = folds; avatar = avatar; biometric-verification = proving who you are, photo; button = button; card = card and figure, news card, tile; carousel = sliding row, gallery; category = card and figure, link list; checkbox = checkbox and radio, choices with groups; chip = chip and avatar; chip-group = filters, several choices; combobox = choice with search, several choices; date-picker = date with calendar, from and to; divider = line; dropdown = select, menu; field = text field and error; file-upload = file upload; icon-button = icon button; image = picture frame, gallery; input = text field and error; list = list, rows; otp-input = one-time code; pan-card-input = number in groups; radio = checkbox and radio; range-slider = range with two ends; result-list-row = list, searching; search = search; slider = number and range; slot-grid = time slots; spinner = progress and waiting; status-pipeline = step indicator, status tracker; table = table, data table; tag = chip and avatar, status and badge; time-picker = time; timeline = timeline; toggle = switch; tooltip = tip; vertical-status-pipeline = status tracker; Eligibility Check Wizard = am i eligible; Journey Progress Indicator = step indicator, task list; Government Form with Validation = forms, error summary; Document Scan and Upload = sending documents, file upload; Save and Resume = stop and come back, action bar; Submission Acknowledgement = confirmation; Consent Capture = declaration and consent; Data Sharing Consent = declaration and consent, permission; Declaration Before Submission = declaration and consent, check your answers; My Applications = my account, list; Pending Tasks = task list, my account; Citizen Profile = my account, edit in place; Inline Feedback and Status Communication = every state, banner; Service Completion and Feedback = confirmation, was this helpful?, rating; Contact and Support = help, contact card; Language Switcher = language choice; Sign In = signing in; Sign Up = signing in; OTP Verification = one-time code, signing in; Forgot Password = signing in; Session Timeout = about to be signed out; Auth Errors & Lockout = signing in; Aadhaar Authentication Gate = sign in with…, proving who you are; Biometric Verification = proving who you are; Notification Centre = notification list; Proactive Status Updates = messages people get, status tracker; SMS and Email Notification Templates = messages people get; Reminder Sequences = messages people get; Notification Preferences = messages people get, switch; Payment and Confirmation = paying, receipt; Search Browse and Book = searching, booking; Global Service Discovery = searching, large menu; Consultation Slot Booking = booking, time slots; Application Status Tracker = status tracker, where is it now; Grievance Status Tracker = status tracker, complaints; Inspection and Test Slot Scheduling = booking, time slots.

**United States, USWDS** (3.14.0): accordion = folds; add-aspect = picture frame; alert = banner; banner = identity strip; breadcrumb = path; button = button; button-group = button group; card = card and figure; character-count = long text; checkbox = checkbox and radio; checklist = password; collection = list, news card; combo-box = choice with search; content = text, picture, quote, code; dark-background = hero; date-picker = date with calendar; date-range-picker = from and to; display = text, picture, quote, code; embed-container = picture frame; error-message = text field and error; fieldset = checkbox and radio; file-input = file upload; fonts = type; footer = closing panel and footer; form = text field and error; form-group = text field and error; graphic-list = grid, split, stack, row, icons; header = floating navigation; hero = hero; hint = text field and error; icon = icons; icon-list = do and don’t, icons; identifier = closing panel and footer, identity strip; in-page-navigation = on this page; input = text field and error; input-list = text field and error; input-mask = number in groups; input-prefix-suffix = field with a unit; intro = text, picture, quote, code; label = text field and error; language-selector = language choice; layout-docs = side navigation; layout-grid = grid, split, stack, row; legend = checkbox and radio; link = link; list = text, picture, quote, code; media-block = list; memorable-date = date; modal = dialog; nav = floating navigation, large menu; pagination = pages; paragraph = text, picture, quote, code; process-list = stages; prose = text, picture, quote, code; radio = checkbox and radio; range = number and range; search = search; section = grid, split, stack, row; select = select; sidenav = side navigation; site-alert = site-wide alert; site-title = floating navigation; skipnav = skip link; step-indicator = step indicator; summary-box = in short; table = table; tag = chip and avatar; textarea = long text; time-picker = time; tooltip = tip; type-line-length = text, picture, quote, code; type-setting = type; type-spacing = type; validation = password.

**United Kingdom, GOV.UK** (6.6.0): accordion = folds; back-link = link; breadcrumbs = path; button = button; character-count = long text; checkboxes = checkbox and radio; cookie-banner = cookie question; date-input = date; details = folds; error-message = text field and error; error-summary = error summary; exit-this-page = quick exit; feedback = was this helpful?; fieldset = checkbox and radio; file-upload = file upload; footer = closing panel and footer; generic-header = floating navigation; header = floating navigation; hint = text field and error; input = text field and error; inset-text = callout; label = text field and error; language-navigation = language choice; notification-banner = banner; pagination = pages; panel = confirmation; password-input = password; phase-banner = test version; radios = checkbox and radio; select = select; service-navigation = section links; skip-link = skip link; summary-list = check your answers, facts; table = table; tabs = tabs; tag = status and badge; task-list = task list; textarea = long text; warning-text = callout.

**United Kingdom, NHS** (10.7.2): action-link = link; back-link = link; breadcrumb = path; button = button; caption = text, picture, quote, code; card = card and figure; character-count = long text; checkboxes = checkbox and radio; code = text, picture, quote, code; contents-list = on this page; date-input = date; details = folds; do-dont-list = do and don’t; environment-banner = test version; error-message = text field and error; error-summary = error summary; fieldset = checkbox and radio; file-upload = file upload; footer = closing panel and footer; header = floating navigation; heading = text, picture, quote, code; hero = hero; hint = text field and error; images = picture frame, text, picture, quote, code; input = text field and error; inset-text = callout; label = text field and error; legend = checkbox and radio; link = link; notification-banner = banner; pagination = pages; panel = confirmation; password-input = password; radios = checkbox and radio; scroll = scrolling box; search-input = search; select = select; skip-link = skip link; summary-list = check your answers, facts; tables = table; tabs = tabs; tag = status and badge; task-list = task list; textarea = long text; visually-hidden = grid, split, stack, row; warning-callout = callout.

**United Kingdom, Ministry of Justice** (13.1.0): action-bar = toolbar, action bar; add-another = add another; alert = banner; badge = chip and avatar; banner = banner; button-menu = menu; cookie-banner = cookie question; currency-input = amount of money; date-picker = date with calendar; filter = filters; filter-toggle-button = filters, sheet; form-validator = error summary; header = floating navigation; identity-bar = solid bar, facts; interruption-card = asking for permission; messages = conversation, comments; multi-file-upload = file upload; multi-select = data table; notification-badge = status and badge; organisation-switcher = account menu; page-header-actions = grid, split, stack, row; pagination = pages; password-reveal = password; primary-navigation = floating navigation; progress-bar = step indicator; rich-text-editor = text with formatting; scrollable-pane = scrolling box; search = search; search-toggle = command search, search; side-navigation = side navigation; sortable-table = data table; sub-navigation = section links; tag = status and badge; task-list = task list; ticket-panel = ticket; timeline = timeline.

**France, DSFR** (1.15.4): accordion = folds; alert = banner; badge = status and badge; breadcrumb = path; button = button; callout = callout; card = news card, card and figure; checkbox = checkbox and radio; connect = sign in with…; consent = cookie question; content = text, picture, quote, code; display = look and reading settings; download = documents; follow = keep me informed; footer = closing panel and footer; form = text field and error; header = floating navigation; highlight = callout; input = text field and error; link = link; logo = floating navigation; modal = dialog; navigation = floating navigation, large menu; notice = site-wide alert; pagination = pages; password = password; quote = text, picture, quote, code; radio = checkbox and radio, picks; range = number and range, range with two ends; search = search; segmented = segmented choice; select = select; share = share; sidemenu = side navigation; skiplink = skip link; stepper = step indicator; summary = on this page; tab = tabs; table = table; tag = chip and avatar; tile = tile; toggle = switch; tooltip = tip; transcription = film and sound; translate = language choice; upload = file upload.

**Singapore, SGDS** (3.34.0): Accordion = folds; Alert = banner; Appnav = solid bar; Avatar = avatar; Badge = status and badge, chip and avatar; Breadcrumb = path; Button = button; Card = card and figure; Checkbox = checkbox and radio; CloseButton = icon button; ComboBox = choice with search, several choices; DataTable = data table; Datepicker = date with calendar, from and to; DescriptionList = facts; Divider = line; Drawer = sheet, side drawer; Dropdown = menu; FileUpload = file upload; Footer = closing panel and footer; Icon = icons; IconButton = icon button; IconCard = tile; IconList = do and don’t, icons; ImageCard = news card; Input = text field and error; Link = link; Mainnav = floating navigation; Masthead = identity strip; Modal = dialog; OtpInput = one-time code; OverflowMenu = menu; Pagination = pages; ProgressBar = progress and waiting; QuantityToggle = number and range; Radio = checkbox and radio; Select = select; Sidebar = side navigation, side drawer; Sidenav = side navigation; Skeleton = progress and waiting; Spinner = progress and waiting; StatusDot = status and badge; Stepper = step indicator; Subnav = section links; Switch = switch; SystemBanner = site-wide alert; Tab = tabs; Table = table; TableOfContents = on this page; Textarea = long text; ThumbnailCard = piece of work, list; Toast = toast; Tooltip = tip.

**Canada, GC Design System** (0.47.0): alert = banner; breadcrumbs = path; button = button; card = card and figure, news card; checkboxes = checkbox and radio; container = grid, split, stack, row; date-input = date; date-modified = last checked; details = folds; error-message = text field and error; error-summary = error summary; fieldset = checkbox and radio; file-uploader = file upload; footer = closing panel and footer; grid = grid, split, stack, row; header = floating navigation; heading = text, picture, quote, code; hint = text field and error; icon = icons; input = text field and error; label = text field and error; lang-toggle = language choice; link = link; nav-group = side navigation; nav-link = floating navigation; notice = callout, banner; pagination = pages; phase-banner = test version; radios = checkbox and radio; search = search; select = select; side-nav = side navigation; signature = identity strip; sr-only = grid, split, stack, row; stepper = step indicator; text = text, picture, quote, code; textarea = long text; top-nav = floating navigation; topic-menu = large menu; verify-banner = identity strip.

**Netherlands, Utrecht (NL Design System)** (9.0.17): accordion = folds; action-group = button group; alert = banner; alert-dialog = dialog; alternate-lang-nav = language choice; article = text, picture, quote, code; backdrop = dialog; badge-counter = status and badge; badge-data = chip and avatar; badge-list = chip and avatar; badge-status = status and badge; blockquote = text, picture, quote, code; breadcrumb-nav = path; button = button; button-group = button group; button-link = link; calendar = date with calendar; checkbox = checkbox and radio; code = text, picture, quote, code; code-block = text, picture, quote, code; color-sample = colour choice; column-layout = grid, split, stack, row; combobox = choice with search; currency-data = amount of money; custom-checkbox = checkbox and radio; data-list = facts; data-placeholder = progress and waiting; digid-button = sign in with…; drawer = side drawer, sheet; figure = text, picture, quote, code; form-field = text field and error; form-fieldset = checkbox and radio; form-toggle = switch; iban-data = number in groups; icon = icons; index-char-nav = a to z; link = link; link-button = button; link-list = link list; link-social = keep me informed; listbox = select, choice with search; logo = floating navigation; map-marker = place; mark = text, picture, quote, code; nav-bar = floating navigation; nav-list = side navigation; navigation = floating navigation; navigation-drawer = side drawer; note = callout; number-badge = status and badge; number-data = facts; ordered-list = text, picture, quote, code; page-footer = closing panel and footer; page-header = floating navigation; page-layout = grid, split, stack, row; pagination = pages; paragraph = text, picture, quote, code; pre-heading = text, picture, quote, code; radio-button = checkbox and radio; rich-text = text, picture, quote, code; search-bar = search; select = select; separator = line; sidenav = side navigation; skip-link = skip link; spotlight-section = in short, callout; status-badge = status and badge; surface = card and figure; table = table; table-of-contents = on this page; textarea = long text; textbox = text field and error; toptask-link = tile, link list; unordered-list = text, picture, quote, code; url-data = copy.
