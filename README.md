# Click & Drop

> "Click it. Drop it. Done."

Local wireless file transfer and clipboard sync between an Android phone and a laptop browser over shared WiFi or mobile hotspot — no internet, no cloud, no accounts, and no laptop installation.

## Tech Stack

- **Mobile App:** Expo SDK 58 / React Native (JavaScript, Android)
- **Navigation:** React Navigation (Native Stack + Material 3 Bottom Tabs)
- **State Management:** Redux Toolkit (`src/store/`, `src/slices/`)
- **Local Networking (D2):** `react-native-tcp-socket` (HTTP + WebSocket server on phone)
- **Laptop Client (D2):** Single static HTML/CSS/JS web app served directly by the phone

## Current Project Status (Deliverable 1 — Frontend Complete)

- **Design System:** Google Material 3 light theme (`Colors`, `Typography`, `Spacing`, `Shadows`) and reusable UI components (`Header`, `StatusBadge`, `PrimaryButton`, `SecondaryButton`)
- **Redux Store:** Configured `sessionSlice`, `transferSlice`, and `clipboardSlice` wrapped around `App.js`
- **Navigation:** Stack (`Connect`, `MainTabs`, `HowItWorks`) + Bottom Tabs (`Transfer`, `Clipboard`, `History`)
- **All 5 Mobile Screens Implemented & Interactive:**
  - `ConnectScreen`: Clean Quick Share-style home view, `Start Sharing` pairing card with copyable local URL, 6-digit PIN boxes, optional QR code modal, and Demo Workspace entry
  - `HowItWorksScreen`: 3-step setup guide and Phone Hotspot recommendation
  - `TransferScreen`: Send file card, live progress bar (`%` and `MB/s`), received files list, and session disconnect
  - `ClipboardScreen`: Two-way text box, Paste/Copy/Clear toolbar, recent clips history, and clipboard image preview
  - `SessionHistoryScreen`: Sent/received counters, session transfer log, and clear history
- **Next (Deliverable 2):** Wire real local TCP/HTTP/WebSocket server (`src/services/server/`), file streaming (`src/services/transfer/`), and native clipboard sync (`src/services/clipboard/`)

## Getting Started

```bash
npm install
npm start
```

## Project Structure

```text
click-and-drop/
├── App.js
├── app.json
├── index.js
├── package.json
└── src/
    ├── assets/        # App icons and splash assets
    ├── components/    # Header, StatusBadge, PrimaryButton, SecondaryButton
    ├── config/        # App constants (port, chunk size, timeouts, statuses)
    ├── hooks/         # Planned D2 custom hooks (useLocalServer)
    ├── navigation/    # AppNavigator (Stack) and MainTabNavigator (Bottom Tabs)
    ├── screens/       # Connect, HowItWorks, Transfer, Clipboard, SessionHistory
    ├── services/      # Planned D2 local server, file transfer, clipboard services
    ├── slices/        # Redux Toolkit slices (session, transfer, clipboard)
    ├── store/         # Redux store setup and root reducer
    ├── theme/         # Colors, typography, spacing, shadows
    └── utils/         # Cross-platform alerts and file size/time formatters
```
