import mobileAds, { BannerAd, BannerAdSize, TestIds, RewardedAd, RewardedAdEventType, AdEventType } from 'react-native-google-mobile-ads';

export const initializeAds = async () => {
  try {
    await mobileAds().initialize();
  } catch (error) {
    console.error('Failed to initialize AdMob', error);
  }
};

const rewarded = RewardedAd.createForAdRequest(TestIds.REWARDED, {
  requestNonPersonalizedAdsOnly: true,
});

export const loadRewardedAd = () => {
  if (!rewarded.loaded) {
    rewarded.load();
  }
};

export const showRewardedAd = (onReward: () => void, onClose: () => void) => {
  if (!rewarded.loaded) {
    onClose();
    return;
  }

  const unsubscribeEarned = rewarded.addAdEventListener(
    RewardedAdEventType.EARNED_REWARD,
    reward => {
      onReward();
    },
  );

  const unsubscribeClosed = rewarded.addAdEventListener(
    AdEventType.CLOSED,
    () => {
      onClose();
      // Preload next ad
      rewarded.load();
      unsubscribeEarned();
      unsubscribeClosed();
    },
  );

  rewarded.show();
};

export { BannerAd, BannerAdSize, TestIds };
