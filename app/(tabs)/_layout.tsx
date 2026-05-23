import React from 'react';
import { StyleSheet, Text, View, Dimensions, Platform } from 'react-native';
import { Tabs } from 'expo-router';
import { useTheme } from '../../src/styles/theme';
import BouncyPressable from '../../src/components/BouncyPressable';

const { width } = Dimensions.get('window');

interface TabBarProps {
  state: any;
  descriptors: any;
  navigation: any;
}

function CustomTabBar({ state, descriptors, navigation }: TabBarProps) {
  const { colors, isDark } = useTheme();

  const TAB_META: Record<string, { icon: string; label: string }> = {
    index: { icon: '⛺', label: 'Home' },
    levels: { icon: '🧩', label: 'Levels' },
    rewards: { icon: '🎁', label: 'Rewards' },
    settings: { icon: '⚙️', label: 'Settings' },
  };

  return (
    <View style={tabStyles.navBarContainer}>
      <View style={[
        tabStyles.floatingDock,
        {
          backgroundColor: isDark ? 'rgba(30, 41, 59, 0.96)' : 'rgba(255, 255, 255, 0.97)',
          borderColor: colors.outline,
          shadowColor: colors.primary,
        }
      ]}>
        {state.routes.map((route: any, index: number) => {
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
              navigation.navigate(route.name);
            }
          };

          return (
            <BouncyPressable
              key={route.key}
              onPress={onPress}
              activeScale={0.9}
              style={[
                tabStyles.tabTarget,
                isFocused && [
                  tabStyles.activeTab,
                  { backgroundColor: isDark ? 'rgba(74, 222, 128, 0.1)' : 'rgba(74, 222, 128, 0.08)' }
                ],
              ]}
            >
              <Text style={[
                tabStyles.tabIcon,
                { opacity: isFocused ? 1 : 0.5 },
                isFocused && tabStyles.activeTabIcon
              ]}>
                {meta.icon}
              </Text>
              <Text style={[
                tabStyles.tabLabel,
                { color: isFocused ? colors.text : colors.textMuted }
              ]}>
                {meta.label}
              </Text>
              {isFocused && (
                <View style={[tabStyles.indicator, { backgroundColor: colors.primary }]} />
              )}
            </BouncyPressable>
          );
        })}
      </View>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="levels" />
      <Tabs.Screen name="rewards" />
      <Tabs.Screen name="settings" />
    </Tabs>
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
    width: width - 32,
    borderRadius: 24,
    paddingVertical: 6,
    paddingHorizontal: 8,
    justifyContent: 'space-around',
    alignItems: 'center',
    marginBottom: Platform.OS === 'ios' ? 16 : 20,
    borderWidth: 1.5,
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.12,
        shadowRadius: 10,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  tabTarget: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    borderRadius: 18,
    position: 'relative',
  },
  activeTab: {},
  tabIcon: {
    fontSize: 20,
    marginBottom: 2,
  },
  activeTabIcon: {
    transform: [{ scale: 1.1 }],
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '700',
  },
  indicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    position: 'absolute',
    bottom: 2,
  },
});
