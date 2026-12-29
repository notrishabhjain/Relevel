# Phone apps
For web apps on a phone, and for apps made with Swift, Kotlin, React Native or Flutter.
One rule comes first: **the platform decides how things work, we decide how they look and read.** Back, sheets, pickers, text size, share and keyboard are the phone's own. Colour, type, corners, space, words and order are ours.

## Start
| You are building | Start from |
|---|---|
| A web app people add to the home screen | `assets/example-phone.html`: `rj-screen`, `rj-dock`, `rj-appbar`, `rj-sheet`, `rj-rows` |
| iPhone or iPad | `native/ios`, `RJExampleApp` |
| Android | `native/android`, `RjExampleApp` |
| React Native | `native/react-native`, with the platform's own tabs, stack and sheets |
| Flutter | `native/flutter`, `rjTheme` |

1. List the three to five places people go most. Those are the tabs. If there is one place, there are no tabs.
2. For each screen write one sentence: who opens it, and what for. That is the large title and the first thing on it.
3. Draw the smallest phone first, one-handed. Then the widest.

Don't shrink the website into an app. No hero, no floating web bar, no footer, no hover.

## Navigation
- **Tabs at the bottom**, three to five, an icon and one word each, always visible, always in the same order. They go to places; they never do things. From 600 wide on Android, and from 861px on the web, they become a rail at the side.
- **Going deeper** pushes a screen with Back at the top left that names where it returns to. Swiping back from the edge, and Android's back gesture with its preview, always work. Never take the edges of the screen for your own gestures.
- **Coming back** to a tab returns to where the person was. Tapping the current tab goes to its top.
- **Every screen has an address**, so a message or a widget can open it, with a sensible Back.
- **No drawer** behind a menu icon for main places. Settings and rare things live under the last tab.

## Screen
- Top: a short title, under 15 characters, and at most two actions. The first screen of a tab has a large title that shrinks when scrolling.
- Middle: content on the page colour, in groups on white with 20 to 28 corners. Side margin 16.
- The main action is near the thumb: full width at the end of a form, or a floating button with words for "add". One per screen.
- Draw behind the status bar and the home indicator, and keep controls and text inside the safe area. Never a solid strip that cuts the screen off.
- One job per screen. If you scroll through three subjects, make them three screens or tabs within the screen.

## Touch
- Targets are at least 44 on iPhone and 48 on Android, with 8 between them. A small icon still has the full area.
- Standard gestures do the standard thing: tap opens, long press shows a menu, swipe on a row offers its one or two common actions, pull down refreshes.
- **Every gesture has a button that does the same.** Swipe actions are also in the row's menu; a sheet that can be pulled down also has Close.
- A press shows at once, within a tenth of a second, even if the result takes longer.

## Sheets and dialogs
- A **sheet** for a side task: half height first, a handle, pulled up for more. One at a time. Swiping it away with unsaved words asks first.
- A **dialog** only for a decision that cannot wait. The buttons say what they do.
- **Three or four choices** about one action: a sheet of buttons, the dangerous one marked, Cancel last.
- A task longer than a minute gets the full screen, with Cancel and a named button such as "Send".

## Type and colour
- Body 16, small 14 at the usual size; Small, Large and Extra large in the settings (`RjText`). Nothing smaller except the platform's own tab labels. Titles 22, 26 and 32.
- **Follow the phone's text size** all the way up. At large sizes rows stack, buttons go full width, and nothing is cut off.
- The look is the person's: colour, text size, spacing, light or dark, on a "Look" page in the settings, applied before the first frame. The values are in `native/look.json`; on Android pass them to `RjTheme(palette, text, fit)`, and take gaps from `LocalRjFit`. A widget and notifications take the colour too.
- Follow the phone's light or dark setting by default, with a choice in settings. This differs from the web version, which starts light.
- Android's dynamic colour stays off: here a colour has a meaning. The app icon does offer a single-colour version.
- Glass comes from the system on iPhone. Don't paint bars, and don't put glass on content.

## Typing
- As little as possible: scan, choose, use what the phone knows. The right keyboard for the content, and autofill for names, addresses, codes and passwords.
- The field in use stays above the keyboard, with its label and its error. Tabs step aside while typing.
- Next moves to the next field; the last one sends. Tapping outside closes the keyboard.
- Signing in: passkey, face or finger first.

## Permission and messages
- Ask when it is needed, never at the first start. First our own screen: what the person gets, and "Not now". Then the phone's question.
- Everything still works after a no, and settings say how to change it.
- **Notifications** are for things that concern this person now: "The drill is due tomorrow". Sentence case, one line, opens the right screen. No advertising, nothing private on a locked screen, never two for one thing. Sort them by kind, so people can switch off one kind.
- Ask for as little data as the task needs, work on the device where possible, and say where data goes.

## Waiting and offline
- Open straight into the last state. The first picture looks like the first screen, empty: no logo screen that waits.
- Show what is saved at once and refresh quietly. Say how old it is if that matters.
- Offline: people can read and keep writing. A banner says so, changes wait in line, and the app says when they are sent.
- Under a second nothing; up to three seconds a word; longer, how far it has come. Long work continues in the background.

## Feel
- **Haptics:** a success, a warning, a choice that snaps. Always together with something visible, never for every tap, and off when the person says so.
- **Motion:** the system's transitions for screens and sheets. Ours only inside a screen, under half a second, off with reduced motion.
- **Sound:** none, unless sound is the point.

## Bigger screens
- Tablets, foldables, landscape and split view are normal. Use the width of the window, never the name of the device.
- Under 600 one pane and tabs at the bottom. From 600 a rail. From 840 a list with its detail beside it. From 1200 a third pane, if there is something to put there.
- Turning or folding keeps the place, the text and the selection.
- Keyboard, trackpad and pen work: focus shows, shortcuts exist, a right click opens the menu.

## Outside the app
- **Icon:** one simple white shape on the plum gradient, whatever theme somebody chose, no words, in layers, with dark and single-colour versions.
- **Widget:** one fact and one tap, readable in a second: "Drill, due Friday". It opens that loan. Never a small copy of the app.
- **Live progress** on the lock screen only for something that is happening now and ends today.
- **First start:** straight to something useful. At most three short screens, each can be skipped, and tips appear where they are needed.
- **Store pictures** show the real app with real screens.

## Which part on which phone
Every part in the component guide names its iPhone and Android equivalent. The ones people most often build themselves by mistake:

| Need | iPhone | Android |
|---|---|---|
| Main places | `TabView` | `NavigationBar`, `NavigationRail`, or `NavigationSuiteScaffold` for both |
| List and detail | `NavigationSplitView` | `ListDetailPaneScaffold` |
| Side task | `.sheet` with `presentationDetents` | `ModalBottomSheet` |
| Decision | `.alert`, `.confirmationDialog` | `AlertDialog` |
| One of a few views | `Picker` with `.segmented` | Connected `ButtonGroup` |
| Date, photo, file | `DatePicker`, `PhotosPicker`, `.fileImporter` | `DatePicker`, photo picker, document picker |
| Search | `.searchable` | `SearchBar` |
| Good news | Changed content and `.sensoryFeedback(.success)` | `Snackbar` |

## Before it ships
Try each of these on a real phone:
1. The largest text size, light and dark.
2. VoiceOver or TalkBack, from start to finish of the main task.
3. One hand, on the smallest phone you support.
4. Aeroplane mode in the middle of the main task.
5. Back from every screen, by gesture.
6. Permission refused.
7. Turned sideways, and in half a window on a tablet.
