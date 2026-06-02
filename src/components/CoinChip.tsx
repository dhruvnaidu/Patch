import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useUnistyles } from 'react-native-unistyles';
import { useRouter } from 'expo-router';

interface CoinChipProps {
  coins: number;
  showAdd?: boolean;
  onPressAdd?: () => void;
}

export default function CoinChip({ coins, showAdd = false, onPressAdd }: CoinChipProps) {
  const { theme } = useUnistyles();
  const router = useRouter();

  const handlePress = () => {
    if (onPressAdd) {
      onPressAdd();
    } else {
      router.push('/shop');
    }
  };

  return (
    <View style={styles.row}>
      <View style={[
        styles.chip,
        {
          backgroundColor: theme.isDark ? '#1A1200' : 'rgba(239, 159, 39, 0.1)',
          borderColor: theme.isDark ? '#EF9F27' : 'rgba(239, 159, 39, 0.3)',
        }
      ]}>
        <Ionicons name="star" size={14} color="#EF9F27" style={styles.icon} />
        <Text style={[styles.coinText, { color: '#EF9F27' }]}>{coins}</Text>
      </View>
      {showAdd && (
        <Pressable 
          onPress={handlePress}
          style={[
            styles.addBtn,
            {
              backgroundColor: theme.isDark ? '#2A1D00' : 'rgba(239, 159, 39, 0.15)',
              borderColor: theme.isDark ? '#EF9F27' : 'rgba(239, 159, 39, 0.3)',
            }
          ]}
        >
          <Ionicons name="add" size={12} color="#EF9F27" />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    borderWidth: 1,
    paddingVertical: 5,
    paddingHorizontal: 11,
    gap: 5,
  },
  icon: {
    textShadowColor: 'rgba(239, 159, 39, 0.4)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 4,
  },
  coinText: {
    fontSize: 13,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  addBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
