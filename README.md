# Click & Drop

> "Click it. Drop it. Done."

Local wireless file transfer and clipboard sync between an Android phone and any laptop or phone browser over shared WiFi or Phone Hotspot — **no internet, no cloud, no accounts, and no laptop app installation**.

## Key Features

- **Offline Local Server on Android:** Runs a single TCP server (`react-native-tcp-socket`, port `8080`, fallback `8081`) that serves the browser dashboard (`GET /`), streams files over HTTP (`GET /download`, `POST /upload`), and syncs live events over WebSocket (`/ws`).
- **Built-in Laptop Web Dashboard:** Self-contained HTML/CSS/JS app with 6-digit PIN login, drag-and-drop file upload, download buttons, `Ctrl+V` text & screenshot clipboard paste, live progress bars (`%` and `MB/s`), and zero external CDN dependencies.
- **Two-Way File Transfer:** Picks any file (`expo-document-picker`), streams in 64 KB chunks (`expo-file-system` `FileHandle`) with TCP backpressure to prevent RAM overflow, and opens/shares received files safely (`File.preview()` / `expo-sharing`).
- **Clipboard Sync:** Bidirectional text & image sync, automatic foreground clipboard check on app resume (`AppState` + `expo-clipboard`), character count, source tags (`Phone` / `Laptop`), and clip history.
- **Security & Stability:** Random 6-digit PIN, session token authentication, wrong-PIN attempt limit (`5`), 1-client limit, 15-minute inactivity timeout, filename path-traversal sanitization, and screen wake lock (`expo-keep-awake`).

## Tech Stack

- **Mobile App:** Expo SDK 58 / React Native 0.88 (JavaScript, Android)
- **Navigation:** React Navigation v7 (Native Stack + Material 3 Bottom Tabs)
- **State Management:** Redux Toolkit (`src/store/`, `src/slices/`)
- **Networking:** `react-native-tcp-socket`, `expo-network`, `expo-crypto` (RFC 6455 SHA-1 handshake)
- **Files & Media:** `expo-document-picker`, `expo-file-system`, `expo-sharing`, `expo-clipboard`, `expo-keep-awake`
- **UI & Visuals:** `expo-linear-gradient`, `@expo/vector-icons`, `react-native-qrcode-svg`, reusable component library (`SectionCard`, `IconBadge`, `ProgressBar`, `EmptyState`, `PulseHero`, `ToastBanner`)

## Build & Run (Android)

Because Click & Drop uses native TCP sockets (`react-native-tcp-socket`), run it as a native Android build (not Expo Go):

```bash
npm install
npx expo prebuild --platform android
cd android
.\gradlew assembleRelease
```

The standalone installable APK is generated at:
`android/app/build/outputs/apk/release/app-release.apk`

## Project Structure

```text
click-and-drop/
├── App.js
├── app.json
├── index.js
├── package.json
└── src/
    ├── assets/          # Branded app icon, adaptive icons, splash icon
    ├── components/      # Header, StatusBadge, PrimaryButton, SecondaryButton,
    │                    # SectionCard, IconBadge, ProgressBar, EmptyState, PulseHero, ToastBanner
    ├── config/          # Server config, WebSocket message types, status enums
    ├── hooks/           # useLocalServer (ServerProvider + useServer context hook)
    ├── navigation/      # AppNavigator (Stack + ref) and MainTabNavigator (Bottom Tabs)
    ├── screens/         # Connect, HowItWorks, Transfer, Clipboard, SessionHistory
    ├── services/
    │   ├── server/      # localServer, httpHandler, wsHandler, laptopClientHtml
    │   ├── transfer/    # fileTransferService (64 KB streaming read/write + preview/share)
    │   └── clipboard/   # clipboardService (expo-clipboard wrapper)
    ├── slices/          # Redux Toolkit slices (session, transfer, clipboard)
    ├── store/           # Redux store and root reducer
    ├── theme/           # Colors, typography, spacing, shadows
    └── utils/           # formatters, alerts, network (PIN/token/IPv4 helpers)
```
