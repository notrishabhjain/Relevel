# Native kits
Tokens are generated from `assets/tokens.css`; the kits are written by hand and small on purpose. Rules: `references/mobile.md`.

| Kit | Checked | Not checked |
|---|---|---|
| React Native | Type check against React Native 0.89 and React 19 | Running on a phone |
| Android | Compiled against Compose Material 3, desktop build 1.7.3 | Running on a phone; the Android build itself |
| iPhone | Syntax only | Compiling in Xcode |
| Flutter | Syntax only | Compiling |

Build each one once in your project before you rely on it. Inter is not included as an app font: the files in `assets/fonts` are for the web. Get the app files from rsms.me/inter.
