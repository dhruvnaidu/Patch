import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';
import Svg, { Defs, Pattern, Rect, Path } from 'react-native-svg';

export default function FabricBackground() {
  const { theme } = useUnistyles();

  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: theme.colors.background, zIndex: -1 }]} pointerEvents="none">
      <Svg width="100%" height="100%">
        <Defs>
          <Pattern id="fabric" x="0" y="0" width="16" height="16" patternUnits="userSpaceOnUse">
            <Path d="M0 16 L16 0 M-4 4 L4 -4 M12 20 L20 12" stroke={theme.colors.outline} strokeWidth="1" opacity="0.15" />
          </Pattern>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#fabric)" />
      </Svg>
    </View>
  );
}
