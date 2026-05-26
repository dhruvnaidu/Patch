import { useEffect } from 'react';
import { useColorScheme } from 'react-native';
import { UnistylesRuntime, UnistylesThemes } from 'react-native-unistyles';
import { useGameStore } from '../store/useGameStore';

export default function ThemeSync() {
  const themePreference = useGameStore((state) => state.themePreference);
  const setDarkModeEnabled = useGameStore((state) => state.setDarkModeEnabled);
  const darkModeEnabled = useGameStore((state) => state.darkModeEnabled);
  const equippedPalette = useGameStore((state) => state.equippedPalette);

  const systemColorScheme = useColorScheme();

  useEffect(() => {
    let isDark = false;
    if (themePreference === 'auto') {
      isDark = systemColorScheme === 'dark';
    } else {
      isDark = themePreference === 'dark';
    }
    
    if (darkModeEnabled !== isDark) {
      setDarkModeEnabled(isDark);
    }
  }, [themePreference, systemColorScheme, darkModeEnabled, setDarkModeEnabled]);

  useEffect(() => {
    // Strip spaces to prevent DOMTokenList errors on Web, e.g. "Sunset Vibes" -> "sunsetvibes"
    const sanitizedPalette = equippedPalette.replace(/\s+/g, '').toLowerCase();
    const modeStr = darkModeEnabled ? 'Dark' : 'Light';
    
    const themeName = `${sanitizedPalette}${modeStr}` as keyof UnistylesThemes;

    try {
      UnistylesRuntime.setTheme(themeName);
    } catch (e) {
      console.warn(`[ThemeSync] Failed to set Unistyles theme to ${themeName}:`, e);
      // Fallback in case of an invalid palette key
      UnistylesRuntime.setTheme(darkModeEnabled ? 'defaultDark' : 'defaultLight');
    }
  }, [darkModeEnabled, equippedPalette]);

  return null;
}
