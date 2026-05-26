import '../../src/styles/theme'; // Ensure Unistyles is configured before StyleSheet.create
import React, { useEffect } from 'react';
import { View, Dimensions, Platform, Pressable } from 'react-native';
import { Tabs } from 'expo-router';
import { StyleSheet } from 'react-native-unistyles';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring
} from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';
import { playSound } from '../../src/utils/soundManager';
import * as Haptics from 'expo-haptics';

const { width } = Dimensions.get('window');

interface TabBarProps {
  state: any;
  descriptors: any;
  navigation: any;
}

function TabButton({ isFocused, onPress, label, iconName }: any) {
  // Reanimated shared values
  const scale = useSharedValue(isFocused ? 1.15 : 1);
  
  useEffect(() => {
    scale.value = withSpring(isFocused ? 1.15 : 1, { damping: 12, stiffness: 150 });
  }, [isFocused, scale]);

  const animatedIconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = async () => {
    if (!isFocused) {
      Haptics.selectionAsync();
      await playSound('click');
      onPress();
    }
  };

  return (
    <Pressable 
      onPress={handlePress}
      style={styles.tabButton}
    >
      <Animated.View style={animatedIconStyle}>
        <Feather 
          name={iconName} 
          size={18} 
          style={[styles.iconStyle, isFocused && styles.activeIconStyle]} 
        />
      </Animated.View>
      <Animated.Text style={[styles.tabLabel, isFocused && styles.activeTabLabel]}>
        {label}
      </Animated.Text>
    </Pressable>
  );
}

function CustomTabBar({ state, descriptors, navigation }: TabBarProps) {
  const TAB_META: Record<string, { icon: any; label: string }> = {
    index: { icon: 'home', label: 'home' },
    levels: { icon: 'grid', label: 'levels' },
    challenges: { icon: 'calendar', label: 'daily' },
    shop: { icon: 'shopping-bag', label: 'shop' },
    profile: { icon: 'user', label: 'you' },
  };

  return (
    <View style={styles.navBarWrapper}>
      <View style={styles.navBarContainer}>
        {state.routes.map((route: any, index: number) => {
          const isFocused = state.index === index;
          const meta = TAB_META[route.name] || { icon: 'circle', label: route.name };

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
            <TabButton
              key={route.key}
              isFocused={isFocused}
              onPress={onPress}
              label={meta.label}
              iconName={meta.icon}
            />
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
        sceneStyle: { backgroundColor: 'transparent' }
      }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="levels" />
      <Tabs.Screen name="challenges" />
      <Tabs.Screen name="shop" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}

const styles = StyleSheet.create((theme) => ({
  navBarWrapper: {
    backgroundColor: theme.colors.background,
    borderTopWidth: 1,
    borderTopColor: theme.colors.surfaceContainer,
    width: '100%',
  },
  navBarContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 24 : 12,
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
  },
  tabButton: {
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'column',
    gap: 3,
    flex: 1,
  },
  iconStyle: {
    color: '#888',
  },
  activeIconStyle: {
    color: theme.colors.primary,
  },
  tabLabel: {
    fontFamily: theme.fontFamily.body,
    fontSize: 9,
    color: '#888',
  },
  activeTabLabel: {
    color: theme.colors.primary,
  },
}));
