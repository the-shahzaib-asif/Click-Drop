# Click & Drop

> "Click it. Drop it. Done."

Local wireless file transfer and clipboard sync between an Android phone and a laptop browser over shared WiFi or mobile hotspot — no internet, no cloud, no accounts, and no laptop installation.

## Tech Stack (Planned)

- **Mobile App:** Expo / React Native (JavaScript, Android)
- **State Management:** Redux Toolkit (`src/store/`, `src/slices/`)
- **Local Networking:** `react-native-tcp-socket` (HTTP + WebSocket server on phone)
- **Laptop Client:** Single static HTML/CSS/JS web app served directly by the phone

## Current Project Status

- Expo blank JavaScript template initialized and cleaned
- Project folder structure created under `src/` (files are empty skeletons ready for step-by-step implementation)

## Project Structure

```text
click-and-drop/
├── App.js
├── app.json
├── index.js
├── package.json
└── src/
    ├── assets/        # App icons and visual assets
    ├── components/    # Reusable UI components (PrimaryButton, SecondaryButton)
    ├── config/        # App constants (port, chunk size, timeouts)
    ├── hooks/         # Custom React hooks
    ├── navigation/    # Stack and bottom-tab navigation
    ├── screens/       # Connect, Transfer, Clipboard, SessionHistory, HowItWorks
    ├── services/      # Local TCP/HTTP/WS server, file transfer, clipboard logic
    ├── slices/        # Redux Toolkit slices (session, transfer, clipboard)
    ├── store/         # Redux store setup and root reducer
    └── theme/         # Colors, typography, spacing
```
