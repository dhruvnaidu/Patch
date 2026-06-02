import { useEffect } from 'react';
import { useColorScheme } from 'react-native';
import { UnistylesRuntime, UnistylesThemes } from 'react-native-unistyles';
import { useGameStore } from '../store/useGameStore';

/**
 * ThemeSync: Reads settings.theme ('dark' | 'light' | 'auto') and the
 * system color scheme, then applies the correct Unistyles theme directly.
 * Does NOT mutate the store — it only drives UnistylesRuntime.setTheme().
 */
export default function ThemeSync() {
  const themePreference = useGameStore((state) => state.settings.theme);
  const equippedPalette = useGameStore((state) => state.equippedPalette);
  const systemColorScheme = useColorScheme();

  useEffect(() => {
    // Determine if dark mode should be active
    let isDark = false;
    if (themePreference === 'auto') {
      isDark = systemColorScheme === 'dark';
    } else {
      isDark = themePreference === 'dark';
    }

    // Build Unistyles theme key from palette + mode
    // e.g. 'Default' + 'Dark' -> 'defaultDark'
    const sanitizedPalette = equippedPalette.replace(/\s+/g, '').toLowerCase();
    const modeStr = isDark ? 'Dark' : 'Light';
    const themeName = `${sanitizedPalette}${modeStr}` as keyof UnistylesThemes;

    try {
      UnistylesRuntime.setTheme(themeName);
    } catch (e) {
      console.warn(`[ThemeSync] Failed to set theme "${themeName}":`, e);
      // Fallback to default palette
      UnistylesRuntime.setTheme(isDark ? 'defaultDark' : 'defaultLight');
    }
  }, [themePreference, equippedPalette, systemColorScheme]);

  return null;
}
