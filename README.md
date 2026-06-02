# Patches — Tactile Grid Puzzle Game

*Patches* is a premium, beautifully crafted React Native mobile puzzle game built with Expo, Shopify React Native Skia, Zustand, and React Native Unistyles.

The game challenges players to solve grid puzzles by placing colored patches conforming to mathematical area and shape constraints (e.g. square, tall, wide).

---

## 🚀 Getting Started

### Prerequisites

- **Node.js**: v18 or newer
- **npm** or **yarn**
- **Expo CLI**: `npm install -g eas-cli` (for builds)

### Installation

1. Clone the repository and navigate to the project directory:
   ```bash
   cd patches
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the Expo development server:
   ```bash
   npx expo start
   ```

---

## ⚙️ Environment Variables

Create a `.env` file in the root directory. Use the following template for development and production configurations:

```env
# RevenueCat API Keys
EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY=goog_abc123xyz_placeholder
EXPO_PUBLIC_REVENUECAT_IOS_API_KEY=appl_abc123xyz_placeholder

# Google Mobile Ads (AdMob) Settings
EXPO_PUBLIC_ADMOB_ANDROID_APP_ID=ca-app-pub-3940256099942544~3347511713
EXPO_PUBLIC_ADMOB_BANNER_UNIT_ID=ca-app-pub-3940256099942544/6300978111
EXPO_PUBLIC_ADMOB_INTERSTITIAL_UNIT_ID=ca-app-pub-3940256099942544/1033173712
```

---

## 📂 Project Structure

```
patches/
├── app/                  # File-based routing pages (Expo Router)
│   ├── (tabs)/           # Tab navigation pages (levels, challenges, shop, profile)
│   ├── _layout.tsx       # Root layout configuration with Theme & ErrorBoundary
│   ├── index.tsx         # Main entry redirect or splash trigger
│   ├── settings.tsx      # App settings & account management screen
│   └── tutorial.tsx      # Onboarding interactive tutorial route
├── src/
│   ├── components/       # Custom React Native & Skia components
│   │   ├── Boundary.tsx  # Universal error boundary screen
│   │   ├── PuzzleBoardComponent.tsx # High-performance Skia board
│   │   └── ...           # Buttons, modals, custom chips
│   ├── engine/           # Puzzle logic, generation & constraint validation
│   ├── hooks/            # Custom hooks (e.g., win animation, network detection)
│   ├── store/            # Zustand global state stores (useGameStore, useAuthStore)
│   ├── styles/           # Theme definitions, Unistyles configurations
│   └── utils/            # Ad integration, sound, haptics, and analytics
├── eas.json              # EAS Build profile settings
├── app.json              # Expo application configurations
└── README.md             # Project documentation
```

---

## 🛠️ EAS Build Commands

Make sure you are logged in to your Expo account via `eas login`.

### Development Build
Build a custom Expo Go client incorporating native dependencies (e.g. Skia, AdMob):
```bash
eas build --profile development --platform android
```

### Preview (Testing APK)
Generate a shareable standalone APK for testing on physical devices:
```bash
eas build --profile preview --platform android
```

### Production (AAB)
Generate the production-ready Android App Bundle (AAB) for submitting to the Google Play Store:
```bash
eas build --profile production --platform android
```

---

## ⚠️ Important Google Play Keystore Warning

> [!WARNING]
> **DO NOT LOSE YOUR KEYSTORE OR CREDENTIALS**
>
> When configuring Google Play Store builds, EAS generates a signing keystore for your application. 
> - If you let Expo handle the credentials, they will be securely stored on the Expo servers. Make sure you back up your credentials using `eas credentials` regularly.
> - If you lose your keystore file or key credentials, **you will not be able to update your app on the Google Play Store**. Google enforces that all updates use the exact same signing key. A lost key means you will have to publish a brand new app package with a new package name!
>
> To fetch and back up your keystore file locally:
> ```bash
> eas credentials
> ```
