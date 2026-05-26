import React from 'react';
import { View } from 'react-native';

export const initializeAds = async () => {
  console.log('Ads mocked on web');
};

export const loadRewardedAd = () => {};

export const showRewardedAd = (onReward: () => void, onClose: () => void) => {
  console.log('Rewarded Ad mocked on web. Granting reward.');
  onReward();
  onClose();
};

export const BannerAd = (props: any) => <View {...props} />;

export const BannerAdSize = {
  BANNER: 'BANNER',
  FULL_BANNER: 'FULL_BANNER',
  LARGE_BANNER: 'LARGE_BANNER',
  LEADERBOARD: 'LEADERBOARD',
  MEDIUM_RECTANGLE: 'MEDIUM_RECTANGLE',
  ADAPTIVE_BANNER: 'ADAPTIVE_BANNER',
  ANCHORED_ADAPTIVE_BANNER: 'ANCHORED_ADAPTIVE_BANNER',
  INLINE_ADAPTIVE_BANNER: 'INLINE_ADAPTIVE_BANNER',
  WIDE_SKYSCRAPER: 'WIDE_SKYSCRAPER',
  FLUID: 'FLUID',
};

export const TestIds = {
  BANNER: 'test-banner',
  INTERSTITIAL: 'test-interstitial',
  REWARDED: 'test-rewarded',
  REWARDED_INTERSTITIAL: 'test-rewarded-interstitial',
  NATIVE: 'test-native',
  APP_OPEN: 'test-app-open',
};
