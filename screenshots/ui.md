# Patches: Premium UI/UX Overhaul - AI Assistant Prompts

**Instructions for Use:**
Do not feed all of these prompts to the AI at once. To ensure a stable build, copy and paste these prompts **one phase at a time**. Wait for the AI to complete the task, test the app in your simulator to ensure it works, and only then proceed to the next phase.

---

## Phase 1: Infrastructure & Dependencies

**Prompt:**
> I am upgrading my React Native (Expo) game 'Patches' to have a premium, 60fps 'tactile and textile' UI as outlined in my Game Design Document. Please update my `package.json` and provide the exact terminal commands to:
> 1. Remove `react-native-canvas` and `react-native-web` (we are no longer using WebView-based rendering).
> 2. Install `@shopify/react-native-skia` for high-performance 2D grid rendering.
> 3. Install `react-native-reanimated` (v3) for UI-thread animations.
> 4. Install `react-native-unistyles` for high-performance theme switching.
> 5. Install `expo-haptics` (if not already installed).
> 
> Also, please write the necessary configuration updates for `babel.config.js` or `app.json` required to make Reanimated and Skia work with Expo Router.

---

## Phase 2: Theme & Styles Architecture

**Prompt:**
> Now, I need to refactor `src/styles/theme.ts` using `react-native-unistyles`. 
> 
> We have 5 custom palettes (Default, Terra, Midnight, Cherry, Forest) and a light/dark mode currently managed by Zustand (`useGameStore`). Please rewrite `theme.ts` to integrate with Unistyles so I no longer need to use inline styles. 
> 
> Specifically, ensure the new Unistyles setup includes:
> 1. A global background fabric texture (provide instructions to implement a subtle SVG noise or opacity pattern).
> 2. The `stitchedBorder` utility.
> 3. A new `plushShadow` utility that creates a 'padded fabric' look (inner highlight at the top, soft drop shadow at the bottom) rather than standard geometric shadows.
> 4. Instructions on how to sync my Zustand `equippedPalette` state with the Unistyles theme registry.

---

## Phase 3: The "Plush" Button & Haptics Component

**Prompt:**
> Create a new core component at `src/components/PremiumButton.tsx`. This will replace the standard `BouncyPressable`. 
> 
> Using `react-native-reanimated` and `expo-haptics`, build a button that behaves like a physical, squishy fabric patch. 
> - On press in: trigger a light haptic impact and use a spring animation to slightly squish the button down (scale down on Y axis slightly, scale up on X axis slightly).
> - On press out: bounce back to original size with a satisfying spring physics profile.
> - Apply the `plushShadow` and `stitchedBorder` from our new Unistyles theme. 
> Make this component reusable so it accepts `title`, `onPress`, `variant` (primary/secondary), and `style` props.

---

## Phase 4: Decluttering & Redesigning the Main Menu

**Prompt:**
> Please refactor `app/(tabs)/index.tsx`. The current UI is too cluttered and uses legacy inline styles and the `Animated` API. We need to implement a clean, premium 'zen' aesthetic.
> 
> Here are the requirements:
> 1. **Styling:** Use our new Unistyles setup. Apply the fabric texture to the background.
> 2. **Declutter:** Remove the 'Daily Deal' entirely from this screen (it belongs in the shop). Move the 'Rewards' logic to a bottom tab.
> 3. **Top Bar:** Shrink the Streak Badge. Put it neatly in the top-right corner. 
> 4. **Centerpiece:** Keep the Patches Logo overlapping design, but animate its entrance using Reanimated `withSpring` instead of the legacy `Animated` API.
> 5. **Primary Action:** Replace the standard 'Play Now' button with our new `PremiumButton` component. It should be massive, central, and the undisputed focal point of the screen.
> 6. Keep the code clean and strictly typed.

---

## Phase 5: The Game Board Engine (Skia)

**Prompt:**
> Create the foundation for our core game board at `src/components/PuzzleBoard.tsx`. We are ditching HTML5 Canvas and using `@shopify/react-native-skia`.
> 
> Write a Skia `Canvas` component that draws a 5x5 grid.
> - Use Skia's `Path` and `Paint` APIs to draw the grid lines. The lines should use our Unistyle `outline` color and have a `pathEffect` that makes them look like dashed sewing stitches (e.g., `<DashPathEffect intervals={[8, 4]} />`).
> - Create a placeholder Skia `RoundedRect` to represent a 'patch' placed on the board, using our theme's `mint` color.
> - Set up a basic `Gesture.Pan()` from `react-native-gesture-handler` (compatible with Reanimated/Skia) to track drag gestures across this grid, which we will later use for drawing patches.
> Do not write the full puzzle logic yet, just the high-performance Skia rendering and gesture wrapper.

---

## Phase 6: Typography & Premium Icons

**Prompt:**
> Let's upgrade the typography and icons. Standard system fonts make games feel like utility apps.
> 
> 1. Please write the code to install and configure `expo-font` with a rounded, friendly geometric font like 'Nunito', 'Quicksand', or 'Fredoka' from Google Fonts. 
> 2. Update our `app/_layout.tsx` to preload this font before rendering the app.
> 3. Update our new Unistyles `theme.ts` so that this font is applied globally to all text variants (headers, body, labels).
> 4. Ensure we have `@expo/vector-icons` installed and configured so we can use rounded, minimalist icons (like Feather or Ionicons) instead of emojis for our UI elements.

---

## Phase 7: The Floating Pill Tab Bar

**Prompt:**
> I want to replace the default bottom tab bar in `app/(tabs)/_layout.tsx` with a custom, floating 'pill' shaped tab bar.
> 
> Using `react-native-reanimated`, create a custom `TabBar` component that:
> 1. Floats slightly above the bottom of the screen with our `plushShadow`.
> 2. Has a background color matching our Unistyles `surface` color, with a `stitchedBorder`.
> 3. When a tab is selected, the icon should scale up slightly with a spring animation, and a soft background highlight (using our theme's `primary` or `secondary` color with low opacity) should appear behind it.
> 4. Remove all default borders and backgrounds from the standard Expo Router tab configuration to let the custom component shine. Ensure it respects the safe area insets.

---

## Phase 8: The "Tactile" Soundscape

**Prompt:**
> We need to update our `src/utils/soundManager.ts` to support our tactile UI using `expo-av`.
> 
> 1. Write the code to properly preload short, low-latency UI sound effects (e.g., 'tap.mp3', 'fabric-thud.mp3', 'chime-win.mp3', 'error-buzz.mp3').
> 2. Create a global function to play these sounds with a slight volume variation (pitch/rate shifting if possible in `expo-av` to avoid auditory fatigue).
> 3. Show me how to integrate the 'tap' or 'fabric-thud' sound into the `PremiumButton` component we created earlier, so it plays in sync with the haptic feedback when pressed.

---

## Phase 9: The "Win State" Stitch Wave

**Prompt:**
> Now let's build the 'Win Animation' for when a player successfully completes a puzzle. 
> 
> Write a custom React hook `useWinAnimation` using `react-native-reanimated`.
> 1. When triggered, it should iterate through an array of placed 'patches' on the board.
> 2. It should apply a staggered animation (like a wave) where each patch briefly scales up to 1.05, brightens (opacity changes), and scales back down to 1.0 with a spring.
> 3. The wave should stagger based on the patch's position (e.g., top-left to bottom-right).
> 4. Play the 'chime-win' sound via our `soundManager` when the animation sequence begins.
> 5. Provide an example of how to attach this hook to our new Skia `PuzzleBoard` component.