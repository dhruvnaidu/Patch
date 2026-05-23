import React, { useRef } from 'react';
import { Pressable, Animated, StyleProp, ViewStyle, PressableProps } from 'react-native';

interface BouncyPressableProps extends PressableProps {
  style?: StyleProp<ViewStyle> | ((state: { pressed: boolean }) => StyleProp<ViewStyle>);
  children: React.ReactNode;
  activeScale?: number;
}

export default function BouncyPressable({ style, children, activeScale = 0.94, ...props }: BouncyPressableProps) {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.timing(scale, {
      toValue: activeScale,
      duration: 100,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      friction: 4,
      tension: 40,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Pressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      {...props}
    >
      {({ pressed }) => {
        // Resolve style if it is a function
        const resolvedStyle = typeof style === 'function' ? style({ pressed }) : style;
        return (
          <Animated.View style={[resolvedStyle, { transform: [{ scale }] }]}>
            {children}
          </Animated.View>
        );
      }}
    </Pressable>
  );
}
