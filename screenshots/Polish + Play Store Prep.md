
Read AGENTS.md before writing any code.
All screens are complete. This is the final polish pass before Play Store submission.

---

TASK 1: app.json — Play Store ready config

Update app.json:
{
  "expo": {
    "name": "Patches",
    "slug": "patches-puzzle",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "userInterfaceStyle": "dark",
    "splash": {
      "image": "./assets/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#0D0D0D"
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#0D0D0D"
      },
      "package": "com.dhruvnaidu.patches",
      "versionCode": 1,
      "targetSdkVersion": 34,
      "permissions": [
        "RECEIVE_BOOT_COMPLETED",
        "VIBRATE"
      ],
      "googleServicesFile": "./google-services.json"
    },
    "ios": {
      "supportsTablet": false,
      "bundleIdentifier": "com.dhruvnaidu.patches"
    },
    "plugins": [
      "expo-router",
      "expo-font",
      "expo-secure-store",
      ["@react-native-firebase/app", {}],
      ["react-native-google-mobile-ads", {
        "androidAppId": "ca-app-pub-XXXXXXXXXXXXXXXX~XXXXXXXXXX"
      }]
    ],
    "extra": {
      "eas": { "projectId": "YOUR_EAS_PROJECT_ID" }
    }
  }
}

---

TASK 2: Performance audit

Check and fix these issues:

1. COLD START: App must show splash/loading in under 2s
   - Defer non-critical asset loading (sounds, non-visible screens)
   - Use expo-splash-screen to hold splash until fonts + store rehydrated
   - Only load Nunito weights actually used (400, 600, 700)

2. GRID RENDERING: Skia canvas must not re-render unnecessarily
   - Wrap PuzzleGrid in React.memo
   - Only re-render when placedRects or activeRect changes
   - Pre-compute cell positions outside render (useMemo)

3. ANIMATIONS: All animations must use useNativeDriver or Skia (no JS thread)
   - Audit every Reanimated usage — ensure worklet functions only
   - Tab bar bounce must not block main thread

4. MEMORY: Puzzle cache
   - Cap AsyncStorage puzzle cache at 150 puzzles total (30 × 5 difficulties)
   - Evict oldest when over limit

---

TASK 3: Error boundaries

CREATE: src/components/ErrorBoundary.tsx
  - Catches render errors
  - Shows friendly "Something went wrong" screen with restart button
  - Logs error to Firebase Analytics

Wrap NavigationContainer in App.tsx with ErrorBoundary

---

TASK 4: Offline detection

CREATE: src/hooks/useNetworkStatus.ts
  - Use @react-native-community/netinfo or expo-network
  - Export: isOnline: boolean
  
In ChallengesHubScreen and leaderboard areas:
  If !isOnline: show subtle banner "Playing offline · some features unavailable"
  Daily puzzle still works (deterministic seed, no network needed)
  Weekly leaderboard shows cached data with "Last updated N mins ago" note

---

TASK 5: Onboarding / Tutorial polish

MODIFY: src/screens/TutorialScreen.tsx

3-step interactive tutorial:
  Step 1: "This is a Patches grid. Each number tells you how many cells a rectangle covers."
    → Show 3×3 grid with one clue (area=4)
    → Player draws a 2×2 rectangle
    → Celebrate with haptic + color fill
  
  Step 2: "Some clues are shapes. ▮ means tall. ▬ means wide. ■ means square."
    → Show 4×4 grid with one shape clue
    → Player draws the matching rectangle
  
  Step 3: "Fill the whole grid! Every cell must belong to a rectangle."
    → Full 4×4 beginner puzzle
    → Player solves it completely
    → Confetti burst, "You're ready!"
    → completeTutorial(), navigate to HomeScreen

Each step: clear instruction text + interactive grid + skip button (top right)
Progress dots at bottom (3 dots)

---

TASK 6: Accessibility

Add to all interactive elements:
  accessibilityLabel (descriptive)
  accessibilityRole ('button', 'grid', etc.)
  accessibilityState ({ selected, disabled })

Grid cells: accessibilityLabel="Row N Column N, [clue description]"
Tab bar items: already have accessibilityLabel

Add to SettingsScreen (Appearance section):
  Row C: "Colorblind mode" toggle
  When on: add pattern overlay to patch colors (hatching, dots, diagonal lines)
    Pattern drawn via Skia in PuzzleGrid when colorblindMode === true

---

TASK 7: Privacy policy + data safety

CREATE: src/config/privacyPolicy.ts
  export const PRIVACY_POLICY_URL = 'https://YOUR_SITE/privacy'
  export const TERMS_URL = 'https://YOUR_SITE/terms'

Data collected (for Play Store Data Safety form):
  - User-provided: display name, username (stored in Supabase)
  - App activity: puzzle completion, solve times (Firebase Analytics)
  - Device info: crash data (Firebase Crashlytics)
  - Financial: purchase history (RevenueCat, not stored locally)
  NOT collected: location, contacts, messages, health data

---

TASK 8: eas.json for build

CREATE: eas.json
{
  "cli": { "version": ">= 16.0.0" },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal",
      "android": { "buildType": "apk" }
    },
    "production": {
      "android": { "buildType": "aab" }
    }
  },
  "submit": {
    "production": {
      "android": {
        "serviceAccountKeyPath": "./google-play-key.json",
        "track": "internal"
      }
    }
  }
}

Build commands to document in README:
  Development:  eas build --profile development --platform android
  Preview APK:  eas build --profile preview --platform android
  Production:   eas build --profile production --platform android
  Submit:       eas submit --platform android

---

TASK 9: README.md

CREATE: README.md
  - Project description (1 paragraph from GDD)
  - Tech stack list
  - Setup instructions (npm install, add google-services.json, eas build)
  - Environment variables needed (.env.example)
  - Folder structure overview
  - Build + submit commands
  - Keystore warning (NEVER commit keystore, store in 3 places)

---

CONSTRAINTS:
- Do NOT add any new dependencies in this phase — use what's in package.json
- Colorblind mode patterns must be drawn with Skia, not images
- Tutorial must be skippable but completion stored — skip counts as tutorialCompleted
- EAS build config must target API 34 for Play Store compliance
- All Privacy Policy / Terms URLs are placeholders — flag them with TODO comments