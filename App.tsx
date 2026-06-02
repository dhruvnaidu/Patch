import React, { useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  SafeAreaView, 
  ActivityIndicator, 
  Dimensions, 
  Platform
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator, BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { useGameStore } from './src/store/useGameStore';
import { useTheme } from './src/styles/theme';
import TutorialScreen from './src/screens/TutorialScreen';
import HomeScreen from './src/screens/HomeScreen';
import LevelSelectScreen from './src/screens/LevelSelectScreen';
import ActivePuzzleScreen from './src/screens/ActivePuzzleScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import ChallengeScreen from './src/screens/ChallengeScreen';
import { PRESET_PUZZLES } from './src/store/presetPuzzles';
import BouncyPressable from './src/components/BouncyPressable';
import ErrorBoundary from './src/components/ErrorBoundary';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();
const { width } = Dimensions.get('window');

// Custom Floating Tab Bar — 3-tab game dashboard
function CustomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const { colors, isDark } = useTheme();

  // Icon and label mappings for each tab
  const TAB_META: Record<string, { icon: string; label: string }> = {
    HomeTab: { icon: '🏠', label: 'Home' },
    Challenge: { icon: '🏆', label: 'Challenge' },
    Settings: { icon: '⚙️', label: 'Settings' },
  };

  return (
    <View style={tabStyles.navBarContainer}>
      <View style={[
        tabStyles.floatingDock,
        {
          backgroundColor: isDark ? 'rgba(31, 42, 56, 0.96)' : 'rgba(250, 248, 245, 0.97)',
          borderColor: colors.outline,
          shadowColor: colors.shadow,
        }
      ]}>
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const isFocused = state.index === index;
          const meta = TAB_META[route.name] || { icon: '📱', label: route.name };

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              (navigation.navigate as any)({ name: route.name, merge: true });
            }
          };

          const onLongPress = () => {
            navigation.emit({
              type: 'tabLongPress',
              target: route.key,
            });
          };

          return (
            <BouncyPressable
              key={route.key}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel}
              testID={(options as any).tabBarTestID}
              onPress={onPress}
              onLongPress={onLongPress}
              activeScale={0.9}
              style={[
                tabStyles.tabTarget,
                isFocused && [
                  tabStyles.activeTab,
                  { backgroundColor: isDark ? 'rgba(233,155,135,0.12)' : 'rgba(120,48,33,0.08)' },
                ],
              ]}
            >
              <Text style={[
                tabStyles.tabIcon,
                isFocused && tabStyles.activeTabIcon,
                { opacity: isFocused ? 1 : 0.55 },
              ]}>
                {meta.icon}
              </Text>
              <Text style={[
                tabStyles.tabLabel,
                { color: isFocused ? colors.primary : colors.textMuted },
              ]}>
                {meta.label}
              </Text>
            </BouncyPressable>
          );
        })}
      </View>
    </View>
  );
}

// Stack Navigator for Home tab (Home → LevelSelect → ActivePuzzle)
function HomeStackNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="LevelsHome" component={HomeScreen} />
      <Stack.Screen name="LevelSelect" component={LevelSelectScreen} />
      <Stack.Screen name="ActivePuzzle" component={ActivePuzzleScreen} />
    </Stack.Navigator>
  );
}

export default function App() {
  const {
    isRehydrated,
    tutorialCompleted,
    completeTutorial,
    puzzle,
    loadPuzzle,
    darkModeEnabled
  } = useGameStore();

  // Load the first puzzle by default on cold start if none is loaded
  useEffect(() => {
    if (isRehydrated && !puzzle) {
      loadPuzzle(PRESET_PUZZLES[0]);
    }
  }, [isRehydrated, puzzle, loadPuzzle]);

  // Loading/Splash Screen while rehydrating Zustand state from AsyncStorage
  if (!isRehydrated) {
    const splashBg = darkModeEnabled ? '#15202B' : '#FAF8F5';
    const textThemeColor = darkModeEnabled ? '#F5F5F0' : '#4A3F35';
    const loaderThemeColor = darkModeEnabled ? '#E99B87' : '#783021';
    
    return (
      <SafeAreaView style={[styles.safeArea, styles.center, { backgroundColor: splashBg }]}>
        <ActivityIndicator size="large" color={loaderThemeColor} />
        <Text style={[styles.loadingText, { color: textThemeColor }]}>Restoring your patches...</Text>
      </SafeAreaView>
    );
  }

  // Intercept first launch with the Onboarding Tutorial Screen
  if (!tutorialCompleted) {
    return <TutorialScreen onComplete={completeTutorial} />;
  }

  const activeThemeBg = darkModeEnabled ? '#111A24' : '#FAF8F5';

  return (
    <View style={[styles.safeArea, { backgroundColor: activeThemeBg }]}>
      <StatusBar style={darkModeEnabled ? 'light' : 'dark'} />
      <ErrorBoundary>
        <NavigationContainer>
          <Tab.Navigator
            tabBar={(props) => <CustomTabBar {...props} />}
            screenOptions={{
              headerShown: false,
            }}
          >
            <Tab.Screen 
              name="HomeTab" 
              component={HomeStackNavigator} 
            />
            <Tab.Screen 
              name="Challenge" 
              component={ChallengeScreen} 
            />
            <Tab.Screen 
              name="Settings" 
              component={SettingsScreen} 
            />
          </Tab.Navigator>
        </NavigationContainer>
      </ErrorBoundary>
    </View>
  );
}

const tabStyles = StyleSheet.create({
  navBarContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  floatingDock: {
    flexDirection: 'row',
    width: width - 40,
    borderRadius: 26,
    paddingVertical: 8,
    paddingHorizontal: 12,
    justifyContent: 'space-around',
    alignItems: 'center',
    marginBottom: Platform.OS === 'ios' ? 14 : 20,
    borderWidth: 1.5,
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.14,
        shadowRadius: 12,
      },
      android: {
        elevation: 10,
      },
    }),
  },
  tabTarget: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 20,
  },
  activeTab: {
    // Background dynamic via inline
  },
  tabIcon: {
    fontSize: 20,
    marginBottom: 3,
  },
  activeTabIcon: {
    transform: [{ scale: 1.15 }],
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '700',
  },
});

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
});
