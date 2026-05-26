import '../styles/theme'; // Ensure Unistyles is configured before anything else
import React, { useEffect } from 'react';
import { Pressable, Text, ViewStyle, StyleProp } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { StyleSheet } from 'react-native-unistyles';
import { useGameStore } from '../store/useGameStore';
import { playSound } from '../utils/soundManager';

interface PremiumButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
  style?: StyleProp<ViewStyle>;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function PremiumButton({
  title,
  onPress,
  variant = 'primary',
  style,
}: PremiumButtonProps) {
  const hapticsEnabled = useGameStore((state) => state.hapticsEnabled);
  
  const scaleX = useSharedValue(1);
  const scaleY = useSharedValue(1);

  const handlePressIn = () => {
    if (hapticsEnabled) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    
    // Play the tactile fabric thud, varying the pitch slightly on each press!
    playSound('fabric-thud', true);

    // Squish down: flatter Y, slightly wider X to simulate soft fabric squish
    scaleX.value = withSpring(1.04, { damping: 10, stiffness: 200 });
    scaleY.value = withSpring(0.92, { damping: 10, stiffness: 200 });
  };

  const handlePressOut = () => {
    // Bounce back with satisfying spring
    scaleX.value = withSpring(1, { damping: 12, stiffness: 300, mass: 1 });
    scaleY.value = withSpring(1, { damping: 12, stiffness: 300, mass: 1 });
  };

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { scaleX: scaleX.value },
        { scaleY: scaleY.value },
      ],
    };
  });

  return (
    <AnimatedPressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={onPress}
      style={[
        styles.button(variant),
        animatedStyle,
        style,
      ]}
    >
      <Text style={styles.text(variant)}>{title}</Text>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create((theme) => ({
  button: (variant: 'primary' | 'secondary') => {
    const isPrimary = variant === 'primary';
    const bgColor = isPrimary ? theme.colors.primary : theme.colors.surface;
    
    // Primary uses a translucent white for the plush highlight
    // Secondary uses the outline color for highlight
    const highlight = isPrimary ? 'rgba(255,255,255,0.4)' : theme.colors.outline; 
    const shadowCol = theme.colors.shadow;

    return {
      paddingVertical: 14,
      paddingHorizontal: 28,
      borderRadius: theme.borderRadius.xl,
      backgroundColor: bgColor,
      alignItems: 'center',
      justifyContent: 'center',
      ...theme.plushShadow(highlight, shadowCol),
      ...(isPrimary ? {} : theme.stitchedBorder(theme.colors.outline)),
    };
  },
  text: (variant: 'primary' | 'secondary') => {
    const isPrimary = variant === 'primary';
    return {
      // Hardcode white text for primary as accent colors are usually bright/saturated
      color: isPrimary ? '#ffffff' : theme.colors.text,
      fontSize: 16,
      fontWeight: '900',
      letterSpacing: 0.5,
      fontFamily: theme.fontFamily.display,
    };
  },
}));
