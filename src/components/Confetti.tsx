import React, { useEffect, useRef } from 'react';
import { StyleSheet, View, Animated, Dimensions, Easing } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface ConfettiProps {
  active: boolean;
  onComplete?: () => void;
}

const CONFETTI_COLORS = [
  '#FF8A65', // coral
  '#296956', // emerald
  '#53397b', // purple
  '#acedd5', // mint
  '#e4d0ff', // lavender
  '#ff9b85', // peach
  '#FBBF24', // coin gold
  '#60A5FA', // light blue
];

interface Particle {
  id: number;
  color: string;
  size: { w: number; h: number };
  xStart: number;
  animatedY: Animated.Value;
  animatedX: Animated.Value;
  animatedRotate: Animated.Value;
}

export default function Confetti({ active, onComplete }: ConfettiProps) {
  const particlesRef = useRef<Particle[]>([]);

  if (active && particlesRef.current.length === 0) {
    // Generate 40 random particles
    particlesRef.current = Array.from({ length: 40 }).map((_, index) => {
      const w = Math.random() * 8 + 6;
      const h = Math.random() * 12 + 8;
      const xStart = Math.random() * SCREEN_WIDTH;
      return {
        id: index,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        size: { w, h },
        xStart,
        animatedY: new Animated.Value(-20),
        animatedX: new Animated.Value(0),
        animatedRotate: new Animated.Value(0),
      };
    });
  }

  useEffect(() => {
    if (!active || particlesRef.current.length === 0) return;

    const animations = particlesRef.current.map((p) => {
      const duration = Math.random() * 1200 + 1800; // 1.8s - 3s
      const delay = Math.random() * 800; // staggered spawn delays
      const fallDistance = SCREEN_HEIGHT + 40;
      const swayDistance = Math.random() * 80 - 40; // horizontal sway limit

      return Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(p.animatedY, {
            toValue: fallDistance,
            duration,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(p.animatedX, {
            toValue: swayDistance,
            duration,
            easing: Easing.linear,
            useNativeDriver: true,
          }),
          Animated.timing(p.animatedRotate, {
            toValue: Math.random() * 720 + 360, // rotate 1-3 full turns
            duration,
            easing: Easing.linear,
            useNativeDriver: true,
          }),
        ]),
      ]);
    });

    Animated.parallel(animations).start(() => {
      // Clean up particles
      particlesRef.current = [];
      if (onComplete) onComplete();
    });
  }, [active]);

  if (!active || particlesRef.current.length === 0) return null;

  return (
    <View style={[StyleSheet.absoluteFill, { pointerEvents: 'none' as any }]}>
      {particlesRef.current.map((p) => {
        const rotationInterpolated = p.animatedRotate.interpolate({
          inputRange: [0, 360],
          outputRange: ['0deg', '360deg'],
        });

        const style = {
          position: 'absolute' as const,
          width: p.size.w,
          height: p.size.h,
          backgroundColor: p.color,
          borderRadius: 2,
          transform: [
            { translateX: p.animatedX.interpolate({
                inputRange: [-100, 100],
                outputRange: [p.xStart - 100, p.xStart + 100]
              })
            },
            { translateY: p.animatedY },
            { rotate: rotationInterpolated },
          ],
        };

        return <Animated.View key={p.id} style={style} />;
      })}
    </View>
  );
}
