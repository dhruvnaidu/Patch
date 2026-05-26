## Phase 10: The Root Layout Architecture (`app/_layout.tsx`)

**Prompt:**
> Please completely refactor `app/_layout.tsx`. This file needs to serve as the global provider for our premium UI architecture.
> 
> Here are the requirements:
> 1. **Font Loading:** Use `expo-font` and `expo-splash-screen` to keep the splash screen visible until our new custom fonts (e.g., Nunito) are fully loaded.
> 2. **Global Providers:** Wrap the `<Stack />` in the following providers:
>    - `SafeAreaProvider` (from `react-native-safe-area-context`)
>    - `GestureHandlerRootView` (from `react-native-gesture-handler`, required for our Skia puzzle board)
> 3. **Unistyles Initialization:** Import our Unistyles registry here so the theme is available globally.
> 4. **Stack Configuration:** Set the `<Stack>` screen options to `headerShown: false` globally, as we will use custom headers in our premium game UI.

---

## Phase 11: The Tab Navigation Layout (`app/(tabs)/_layout.tsx`)

**Prompt:**
> Now let's refactor `app/(tabs)/_layout.tsx` to implement the custom floating tab bar we built earlier.
> 
> 1. Set up the Expo Router `<Tabs>` component.
> 2. Pass our custom `FloatingTabBar` component to the `tabBar` prop: `tabBar={(props) => <FloatingTabBar {...props} />}`.
> 3. Set `headerShown: false` for all tab screens (index, levels, shop, profile).
> 4. Ensure the scene container background is completely transparent so our `FabricBackground` (which we will place in the screens) is visible.

---

## Phase 12: The Reusable Screen Layout Wrapper

**Prompt:**
> We need a standardized way to wrap all our individual screens so they look consistent, respect phone notches, and don't get hidden behind our new floating tab bar.
> 
> Please create a reusable component at `src/components/ScreenLayout.tsx`.
> 1. It should accept `children`, an optional `title`, and a `hasTabBar` boolean prop.
> 2. It must render our `FabricBackground` as the absolute bottom layer.
> 3. Use `useSafeAreaInsets` to apply dynamic `paddingTop` (for the notch/status bar).
> 4. If `hasTabBar` is true, apply extra `paddingBottom` (e.g., 100px) so the screen content can scroll safely past our floating tab bar.
> 5. Make it available to wrap around the contents of `app/(tabs)/index.tsx` and `app/(tabs)/levels.tsx`.