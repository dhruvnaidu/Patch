import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useGameStore } from '../src/store/useGameStore';
import TutorialScreenComponent from '../src/screens/TutorialScreen';

export default function TutorialScreen() {
  const router = useRouter();
  const { completeTutorial } = useGameStore();

  const handleComplete = () => {
    completeTutorial();
    router.replace('/(tabs)');
  };

  return (
    <View style={styles.container}>
      <TutorialScreenComponent onComplete={handleComplete} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D0D0D',
  },
});
