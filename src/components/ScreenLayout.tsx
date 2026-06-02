import React from 'react';
import { View, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import FabricBackground from './FabricBackground';

interface ScreenLayoutProps {
  children: React.ReactNode;
  title?: string;
  hasTabBar?: boolean;
  style?: any;
}

export default function ScreenLayout({ children, title, hasTabBar = false, style }: ScreenLayoutProps) {
  const insets = useSafeAreaInsets();
  const { theme } = useUnistyles();

  return (
    <View style={[styles.container, style]}>
      <FabricBackground />
      <View 
        style={[
          styles.content, 
          { 
            paddingTop: insets.top,
            paddingBottom: hasTabBar ? 80 : Math.max(insets.bottom, 20)
          }
        ]}
      >
        {title && (
          <View style={styles.header}>
            <Text style={[styles.titleText, { color: theme.colors.text, fontFamily: theme.fontFamily.display }]}>{title}</Text>
          </View>
        )}
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  titleText: {
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: -0.5,
  }
});
