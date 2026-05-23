import React, { useEffect } from 'react';
import { StyleSheet, Text, View, SafeAreaView, ActivityIndicator } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useGameStore } from '../src/store/useGameStore';
import { useTheme } from '../src/styles/theme';
import TutorialScreen from '../src/screens/TutorialScreen';
import { PRESET_PUZZLES } from '../src/store/presetPuzzles';

export default function RootLayout() {
  const {
    isRehydrated,
    tutorialCompleted,
    completeTutorial,
    puzzle,
    loadPuzzle,
    darkModeEnabled
  } = useGameStore();

  const { colors, isDark } = useTheme();

  // Load first puzzle on boot if none loaded
  useEffect(() => {
    if (isRehydrated && !puzzle) {
      loadPuzzle(PRESET_PUZZLES[0]);
    }
  }, [isRehydrated, puzzle, loadPuzzle]);

  if (!isRehydrated) {
    const splashBg = darkModeEnabled ? '#112117' : '#F0FDF4';
    const textThemeColor = darkModeEnabled ? '#F8FAFC' : '#0F172A';
    const loaderThemeColor = '#4ADE80';

    return (
      <SafeAreaView style={[styles.safeArea, styles.center, { backgroundColor: splashBg }]}>
        <ActivityIndicator size="large" color={loaderThemeColor} />
        <Text style={[styles.loadingText, { color: textThemeColor }]}>Restoring your patches...</Text>
      </SafeAreaView>
    );
  }

  if (!tutorialCompleted) {
    return <TutorialScreen onComplete={completeTutorial} />;
  }

  return (
    <View style={styles.container}>
      <StatusBar style={darkModeEnabled ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="active-puzzle" />
        <Stack.Screen name="levels" />
        <Stack.Screen name="settings" />
        <Stack.Screen name="store" />
        <Stack.Screen name="how-to-play" />
      </Stack>
    </View>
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
