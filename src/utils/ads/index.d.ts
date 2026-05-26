import React from 'react';
import { ViewProps } from 'react-native';

export const initializeAds: () => Promise<void>;
export const loadRewardedAd: () => void;
export const showRewardedAd: (onReward: () => void, onClose: () => void) => void;

export const BannerAd: React.FC<any>;

export const BannerAdSize: {
  BANNER: string;
  FULL_BANNER: string;
  LARGE_BANNER: string;
  LEADERBOARD: string;
  MEDIUM_RECTANGLE: string;
  ADAPTIVE_BANNER: string;
  ANCHORED_ADAPTIVE_BANNER: string;
  INLINE_ADAPTIVE_BANNER: string;
  WIDE_SKYSCRAPER: string;
  FLUID: string;
};

export const TestIds: {
  BANNER: string;
  INTERSTITIAL: string;
  REWARDED: string;
  REWARDED_INTERSTITIAL: string;
  NATIVE: string;
  APP_OPEN: string;
};
