import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useUnistyles } from 'react-native-unistyles';

interface StarRatingProps {
  stars: number;
  size?: number;
  gap?: number;
}

export default function StarRating({ stars, size = 24, gap = 6 }: StarRatingProps) {
  const { theme } = useUnistyles();

  return (
    <View style={[styles.container, { gap }]}>
      {[1, 2, 3].map((starIndex) => {
        const isFilled = starIndex <= stars;
        return (
          <Ionicons
            key={starIndex}
            name="star"
            size={size}
            color={isFilled ? theme.colors.coin : theme.colors.outline}
            style={isFilled ? styles.glow : undefined}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  glow: {
    textShadowColor: 'rgba(239, 159, 39, 0.4)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 6,
  },
});
