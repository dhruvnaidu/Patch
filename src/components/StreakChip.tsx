import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useUnistyles } from 'react-native-unistyles';

interface StreakChipProps {
  streak: number;
  freezes?: number;
  showFreeze?: boolean;
}

export default function StreakChip({ streak, freezes = 0, showFreeze = false }: StreakChipProps) {
  const { theme } = useUnistyles();

  return (
    <View style={styles.container}>
      <View style={[styles.chip, { backgroundColor: theme.colors.surfaceContainer, borderColor: theme.colors.outline }]}>
        <Ionicons name="flame" size={16} color={theme.colors.tertiary} />
        <Text style={[styles.num, { color: theme.colors.text }]}>{streak}</Text>
        <Text style={[styles.label, { color: theme.colors.textMuted }]}>day streak</Text>
        
        {showFreeze && (
          <>
            <View style={[styles.sep, { backgroundColor: theme.colors.border }]} />
            <View style={styles.freezeRow}>
              <Ionicons name="snow-outline" size={12} color={theme.colors.primary} />
              <Text style={[styles.freezeText, { color: theme.colors.primary }]}>
                {freezes} {freezes === 1 ? 'freeze' : 'freezes'}
              </Text>
            </View>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    borderWidth: 1,
    paddingVertical: 5,
    paddingHorizontal: 12,
    gap: 6,
  },
  num: {
    fontSize: 14,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  label: {
    fontSize: 10,
  },
  sep: {
    width: 1,
    height: 12,
    marginHorizontal: 2,
  },
  freezeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  freezeText: {
    fontSize: 10,
    fontWeight: '600',
  },
});
