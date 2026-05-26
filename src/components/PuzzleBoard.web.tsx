import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { WithSkiaWeb } from '@shopify/react-native-skia/lib/module/web';

export default function PuzzleBoardWeb(props: any) {
  return (
    <WithSkiaWeb
      getComponent={() => import('./PuzzleBoardComponent')}
      fallback={
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#4ADE80" />
        </View>
      }
      // Pass props down to the imported component
      {...props}
    />
  );
}
