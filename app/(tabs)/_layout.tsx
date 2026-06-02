import '../../src/styles/theme';
import React, { useEffect } from 'react';
import { View, Dimensions, Platform, Pressable } from 'react-native';
import { Tabs } from 'expo-router';
import { useUnistyles } from 'react-native-unistyles';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { playSound } from '../../src/utils/soundManager';
import * as Haptics from 'expo-haptics';

const { width } = Dimensions.get('window');

const DOCK_WIDTH = width - 40;
const DOCK_BOTTOM = Platform.OS === 'ios' ? 14 : 20;

// Tab metadata: name maps to filled + outline Ionicons name
const TAB_META: Record<string, { filled: any; outline: any; label: string }> = {
  index:      { filled: 'home',     outline: 'home-outline',     label: 'Home'   },
  levels:     { filled: 'grid',     outline: 'grid-outline',     label: 'Levels' },
  challenges: { filled: 'calendar', outline: 'calendar-outline', label: 'Daily'  },
  shop:       { filled: 'bag',      outline: 'bag-outline',      label: 'Shop'   },
  profile:    { filled: 'person',   outline: 'person-outline',   label: 'You'    },
};

function TabButton({
  isFocused,
  onPress,
  routeName,
}: {
  isFocused: boolean;
  onPress: () => void;
  routeName: string;
}) {
  const { theme } = useUnistyles();
  const scale = useSharedValue(isFocused ? 1.1 : 1);

  useEffect(() => {
    scale.value = withSpring(isFocused ? 1.1 : 1, { damping: 14, stiffness: 180 });
  }, [isFocused, scale]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    alignItems: 'center',
  }));

  const meta = TAB_META[routeName] ?? { filled: 'ellipse', outline: 'ellipse-outline', label: routeName };
  const iconName = isFocused ? meta.filled : meta.outline;
  const iconColor = isFocused ? '#534AB7' : (theme.isDark ? '#555' : '#888');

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
      style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 10 }}
      hitSlop={4}
    >
      <Animated.View style={animStyle}>
        <Ionicons name={iconName} size={22} color={iconColor} />
      </Animated.View>
    </Pressable>
  );
}

function FloatingTabBar({ state, navigation }: { state: any; navigation: any }) {
  const { theme } = useUnistyles();

  // Floating dock colors: always dark pill regardless of theme (per spec)
  const dockBg = 'rgba(20,20,20,0.96)';
  const dockBorder = '#1E1E1E';

  return (
    <View
      style={{
        position: 'absolute',
        bottom: DOCK_BOTTOM,
        left: 20,
        width: DOCK_WIDTH,
        backgroundColor: dockBg,
        borderRadius: 26,
        borderWidth: 1.5,
        borderColor: dockBorder,
        flexDirection: 'row',
        alignItems: 'center',
        // Shadow
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.4,
        shadowRadius: 16,
        elevation: 12,
      }}
    >
      {state.routes.map((route: any, index: number) => {
        const isFocused = state.index === index;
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
            routeName={route.name}
          />
        );
      })}
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <FloatingTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: 'transparent' },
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
