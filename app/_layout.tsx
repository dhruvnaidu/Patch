import '../src/styles/theme'; // Ensure Unistyles is configured before anything else
import React, { useEffect } from 'react';
import { StyleSheet, Text, View, SafeAreaView, ActivityIndicator } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useGameStore } from '../src/store/useGameStore';
import { useTheme } from '../src/styles/theme';
import ThemeSync from '../src/components/ThemeSync';
import { useAuthStore } from '../src/store/useAuthStore';
import { PRESET_PUZZLES } from '../src/store/presetPuzzles';
import * as SplashScreen from 'expo-splash-screen';
import { 
  useFonts, 
  Nunito_400Regular, 
  Nunito_600SemiBold, 
  Nunito_700Bold 
} from '@expo-google-fonts/nunito';
import { preloadSounds } from '../src/utils/soundManager';
import { setupPurchases } from '../src/utils/purchases';
import { requestUserPermission, setupNotificationListeners } from '../src/utils/notifications';
import { initializeAds } from '../src/utils/ads';
import { cachePuzzles } from '../src/engine/generator';
import ErrorBoundary from '../src/components/ErrorBoundary';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const {
    isRehydrated,
    puzzle,
    loadPuzzle,
    streakFreezes,
    solvedDates,
    refreshDailyQuests,
    unlockedPacks,
  } = useGameStore();

  const { colors, isDark } = useTheme();

  const [fontsLoaded, fontError] = useFonts({
    Nunito_400Regular,
    Nunito_600SemiBold,
    Nunito_700Bold,
  });

  const { isInitialized, session, initialize, signInAsGuest } = useAuthStore();

  useEffect(() => {
    preloadSounds();
    setupPurchases();
    initializeAds();
    
    // Notifications setup
    requestUserPermission();
    const unsubscribe = setupNotificationListeners();

    // Check game store state on boot
    useGameStore.getState().checkAchievements();

    return () => {
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    initialize();
  }, [initialize]);

  useEffect(() => {
    if (isInitialized && !session) {
      signInAsGuest();
    }
  }, [isInitialized, session, signInAsGuest]);

  // Streak verification logic
  useEffect(() => {
    if (isRehydrated && solvedDates.length > 0) {
      const today = new Date().toISOString().split('T')[0];
      const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
      
      const lastSolved = solvedDates[solvedDates.length - 1];
      if (lastSolved !== today && lastSolved !== yesterday) {
        if (streakFreezes > 0) {
          useGameStore.setState(s => ({
            streakFreezes: Math.max(0, s.streakFreezes - 1),
            solvedDates: [...s.solvedDates, yesterday] // Patch the hole to save streak
          }));
          alert('❄️ Streak Freeze Used! Your streak was saved.');
        } else {
          useGameStore.setState({ currentStreak: 0 });
        }
      }
    }
  }, [isRehydrated, solvedDates, streakFreezes]);

  useEffect(() => {
    if (isRehydrated) {
      refreshDailyQuests();
    }
  }, [isRehydrated, refreshDailyQuests]);

  // Trigger cache generation for unlocked packs on boot
  useEffect(() => {
    if (isRehydrated && unlockedPacks) {
      unlockedPacks.forEach((diff) => {
        if (['beginner', 'easy', 'medium', 'hard', 'expert'].includes(diff)) {
          cachePuzzles(diff as any).catch(err => console.error(`Error caching ${diff}:`, err));
        }
      });
    }
  }, [isRehydrated, unlockedPacks]);

  // Load first puzzle on boot if none loaded
  useEffect(() => {
    if (isRehydrated && !puzzle) {
      loadPuzzle(PRESET_PUZZLES[0]);
    }
  }, [isRehydrated, puzzle, loadPuzzle]);


  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!isRehydrated || (!fontsLoaded && !fontError)) {
    return (
      <SafeAreaView style={[styles.safeArea, styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.text }]}>Restoring your patches...</Text>
      </SafeAreaView>
    );
  }

  // Redirection is handled in app/index.tsx

  return (
    <ErrorBoundary>
      <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.background }}>
        <SafeAreaProvider style={{ backgroundColor: colors.background }}>
          <View style={styles.container}>
            <ThemeSync />
            <StatusBar style={isDark ? 'light' : 'dark'} />
            <Stack screenOptions={{ headerShown: false }}>
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="tutorial" />
              <Stack.Screen name="active-puzzle" />
              <Stack.Screen name="level-select" />
              <Stack.Screen name="settings" />
              <Stack.Screen name="store" />
              <Stack.Screen name="how-to-play" />
              <Stack.Screen name="win" />
              <Stack.Screen name="daily-puzzle" />
              <Stack.Screen name="weekly-puzzle" />
            </Stack>
          </View>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    fontWeight: '600',
  },
  container: {
    flex: 1,
  },
});
