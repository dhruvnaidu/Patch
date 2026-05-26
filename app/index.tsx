import React from 'react';
import { Redirect } from 'expo-router';
import { useGameStore } from '../src/store/useGameStore';

export default function RootIndex() {
  const tutorialCompleted = useGameStore(state => state.tutorialCompleted);
  if (!tutorialCompleted) {
    return <Redirect href="/tutorial" />;
  }
  return <Redirect href="/(tabs)/" />;
}
