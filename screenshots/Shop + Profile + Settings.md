
Read AGENTS.md before writing any code.
All game screens are complete. Now build the meta screens.

---

CREATE: src/screens/ShopScreen.tsx

DATA from useGameStore: coins, hintPack, settings, spendCoins, addHints, addCoins

LAYOUT (SafeAreaView, bg #0D0D0D, ScrollView):

1. Header (padding 12px 18px 0):
   "Shop" (18px Nunito 600, #F5F3EE)
   Coin chip (right): Ionicons coin (#EF9F27) + bold count (#EF9F27)
     bg #1A1200, border #412402, border-radius 20

2. Category tabs (padding 10px 18px 0, flex row gap 6px):
   Power-ups · Themes · Bundles
   Active: bg #534AB7, text #EEEDFE
   Inactive: border #222, text #555
   Show/hide sections based on active tab

3. [Power-ups tab]

   Section label "Hints" (12px 600, #666, padding 14px 18px 6px)
   
   2-column grid (gap 8px, margin 0 18px):
     3 Hints card:
       Bulb icon (22px, #444)
       "3 Hints" (12px 600, #F5F3EE)
       "Reveal a cell in any puzzle" (10px, #444)
       Buy button: coin icon + "60 coins" (#EF9F27 text, #1A1200 bg, #412402 border)
       onPress: if coins >= 60 → spendCoins(60), addHints(3)
     
     10 Hints card (featured, border #412402):
       "Best value" badge (#EF9F27, 9px, #1A1200 bg)
       Same layout as above but "10 Hints" + "180 coins"
       onPress: if coins >= 180 → spendCoins(180), addHints(10)

   Section label "Streak protection"
   
   List rows (margin 0 18px, flex column gap 7px):
     Streak freeze row:
       Left icon (32px, bg #1A1A2A, snowflake Ionicons, blue)
       "Streak freeze" (12px 600) + "Skip one day, keep your streak" (10px, #444)
       Right: coin button "80 coins"
       onPress: spendCoins(80), addStreakFreeze()
     
     7-day shield row:
       Shield icon (amber)
       "7-day shield" + "One week of auto-freezes"
       "400 coins"
       onPress: spendCoins(400), store adds 7 streak freezes

4. [Themes tab]

   2-column grid (gap 8px, margin 0 18px):
     Dark mode card (owned):
       Moon icon (#7F77DD)
       "Dark mode" + "Default dark theme"
       "Active" button (#5DCAA5 text, #091912 bg, #0F3024 border)
     
     Forest theme card:
       Leaf icon (#5DCAA5)
       "Forest" + "Earthy greens and moss"
       "Unlock — $1.99" button (#534AB7 bg, #EEEDFE text)
       onPress: RevenueCat purchase flow
         import Purchases from 'react-native-purchases'
         Purchases.purchaseStoreProduct(product)
         On success: update settings theme, store purchased themes

   Note: Additional themes can be added here later

5. [Bundles tab]

   Starter bundle card (full width, margin 0 18px):
     "Starter Pack" + "Best for new players"
     Contains: 10 hints + 2 freezes + Forest theme
     "$2.99" primary button
     RevenueCat purchase

INSUFFICIENT COINS:
  Show Alert "Not enough coins" with "Get more" button → switch to Bundles tab

---

CREATE: src/screens/ProfileScreen.tsx

DATA from useGameStore: profile, coins, streakCount, longestStreak, totalStars,
  tierProgress, recentActivity, badges, gameState

LAYOUT (SafeAreaView, bg #0D0D0D, ScrollView):

1. Header row (padding 14px 18px 0):
   "Profile" (16px Nunito 600, #F5F3EE)
   Settings gear icon (right, Ionicons settings-outline, #444)
     onPress → navigate to SettingsScreen

2. Hero section (centered, padding 16px 18px 12px):
   Avatar (60px circle, bg linear-gradient #1C1A3A→#2A2050, border 2px #534AB7):
     Initials (20px Nunito 600, #AFA9EC)
     Edit pencil (18px circle overlay, bg #534AB7, Ionicons pencil, 9px)
       onPress → navigate to SettingsScreen (Account section)
   Display name (16px Nunito 600, #F5F3EE)
   Username (11px, #444)
   Join date (10px, #333)

3. Coin row (centered, margin 0 0 12px):
   Coin chip: Ionicons coin + "N coins" (#EF9F27, #1A1200 bg, #412402 border)
   "+" button (28px circle, same gold style) → navigate to ShopScreen

4. Stats row (4 columns, gap 6px, margin 0 18px 14px):
   puzzles solved (white)
   streak count (orange #D85A30)
   total stars (gold #EF9F27)
   clean solves (teal #5DCAA5)
   Each: bg #141414, border #1E1E1E, border-radius 12, padding 8px

5. Solve time chart (margin 0 18px 14px):
   Label row: "Solve times this week" (11px, #555) + "mins" (#333, right)
   Bar chart: 7 bars (Mon–Sun)
     Bar heights proportional to solve time (0 if not played)
     Done days: bg #1C1A3A, border #534AB7
     Not played: bg #1E1E1E, border #2A2A2A
     Today: bg #7F77DD
   Day labels below (8px): Mo Tu We Th Fr Sa Su
     Missed day: #D85A30 label
     Today: #7F77DD label

6. Badges section (margin 0 18px 14px):
   Label row: "Badges" (11px 600, #555) + "see all" (#534AB7, 10px)
   5-column grid of 10 badge slots:
     Earned: colored bg/border + icon
       purple (streak), gold (stars), teal (clean), purple (puzzles)
     Locked: bg #141414, border #1E1E1E, grey icon, "locked" label
     +N overflow: dashed border, dots icon, grey "+N" label
   Badge id → icon mapping:
     first_solve: puzzle-piece
     streak_7/14/30: flame
     clean_10/50: bulb
     stars_45/100: star
     beginner_done: checkmark-circle
     weekly_first: trophy
     coins_500: coin

7. Recent activity (margin 0 18px 4px):
   "Recent activity" label (11px 600, #555)
   List (max 3 items, flex column gap 1px):
     Each row (bg #141414, border-bottom #1A1A1A, padding 9px 11px):
       Left icon (28px, border-radius 8): type-colored (daily=purple, level=teal, weekly=gold)
       Body: puzzle name + difficulty/size
       Right: stars (gold, 10px) + time (9px, #333)

---

MODIFY: src/screens/SettingsScreen.tsx

Full redesign. Back arrow + "Settings" title.

LAYOUT (SafeAreaView, bg #0D0D0D, ScrollView):

Section pattern: section label (10px uppercase, #444, padding 14px 18px 6px)
                 then a group (border-radius 14, overflow hidden, margin 0 18px)
                 rows inside group (bg #141414, border-bottom 1px #1A1A1A)
                 last row: border-bottom none
                 group border: 1px #1A1A1A

Row types:
  A: Icon + title + chevron (tappable, navigate or modal)
  B: Icon + title + subtitle + chevron
  C: Icon + title + toggle (right side)
  D: Custom content (theme picker, diff picker)

SECTION: Account
  Row A: user-outline icon (purple bg) + "Display name" + value subtitle + chevron
  Row A: at-circle icon + "Username" + value + chevron
  Row A: mail icon + "Email" + masked value + chevron
  Tapping each → inline edit Alert with TextInput

SECTION: Appearance
  Row D: "Theme" label + 3-segment picker (Dark / Light / Auto)
    Active segment: bg #534AB7, text #EEEDFE
    onPress → updateSettings({ theme })
  Row B: palette icon (amber bg) + "Patch color set" + "Default · 5 colors" + chevron

SECTION: Gameplay
  Row C: volume icon (teal bg) + "Sound effects" + toggle
  Row C: musical-notes icon (teal bg) + "Background music" + toggle
  Row C: phone-portrait icon (teal bg) + "Haptic feedback" + toggle
  Row C: hand-left icon (teal bg) + "Show clue legend" + subtitle + toggle
  Row D: "Daily puzzle difficulty" label +
    4-segment picker (Easy / Medium / Hard / Auto)

SECTION: Notifications
  Row C: bell icon (amber bg) + "Daily reminder" + "9:00 AM" subtitle + toggle
  Row C: notifications icon (amber bg) + "Streak reminder" + subtitle + toggle
  Row C: trophy icon (amber bg) + "Weekly results" + subtitle + toggle

SECTION: Privacy
  Row B: eye icon (dark bg) + "Profile visibility" + "Everyone" + chevron
  Row C: bar-chart icon + "Show on leaderboard" + toggle

SECTION: Support
  Row A: help-circle icon + "How to play"
  Row A: chatbubble icon + "Send feedback" → Linking.openURL('mailto:support@...')
  Row A: star icon + "Rate Patches" → Linking.openURL(storeUrl)
  Row A: lock-closed icon + "Privacy policy" → open web browser

SECTION: Danger zone (border #2A1010)
  Row (bg #141414, icon bg #1E0D08, text #D85A30):
    Ionicons refresh (#D85A30) + "Reset progress" + subtitle + chevron
    onPress → Alert confirm → reset all tierProgress, coins, activity
  Row (same danger style):
    Ionicons trash + "Delete account" + subtitle + chevron
    onPress → Alert confirm → delete Supabase user, clear store

Footer: "Patches v1.0.0 · Made with 🧩" (10px, #2A2A2A, centered, padding 14px 0)

Toggles: all bound to settings via updateSettings()
  Width 36px, height 20px, border-radius 10
  On: bg #534AB7, knob right
  Off: bg #2A2A2A, knob left
  Animated with Reanimated translateX

---

CONSTRAINTS:
- RevenueCat: initialize in App.tsx on launch with your public SDK key
- All IAP product IDs must be constants (src/config/products.ts)
- Shop shows current coin balance reactively (re-renders on store change)
- Settings toggles must update store AND take effect immediately
  (e.g. toggling haptics off → next tap has no haptic immediately)
- Profile avatar initials derived from displayName automatically
- Chart bars use actual solve time data from recentActivity