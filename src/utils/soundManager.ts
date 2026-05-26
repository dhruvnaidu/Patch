import { Audio } from 'expo-av';
import { useGameStore } from '../store/useGameStore';

// Public CDN static audio assets representing cozy/tactile game sounds
const SOUND_ASSETS = {
  click: 'https://www.soundjay.com/buttons/sounds/button-37a.mp3',
  tap: 'https://www.soundjay.com/buttons/sounds/button-15.mp3',
  'fabric-thud': 'https://www.soundjay.com/buttons/sounds/button-10.mp3',
  'chime-win': 'https://www.soundjay.com/misc/sounds/bell-ringing-05.mp3',
  'error-buzz': 'https://www.soundjay.com/buttons/sounds/button-10.mp3',
  placement: 'https://www.soundjay.com/buttons/sounds/button-37a.mp3',
  rejection: 'https://www.soundjay.com/buttons/sounds/button-10.mp3',
  unlock: 'https://www.soundjay.com/misc/sounds/magic-chime-01.mp3'
};

export type SoundType = keyof typeof SOUND_ASSETS;

const preloadedSounds: Partial<Record<SoundType, Audio.Sound>> = {};

export async function preloadSounds() {
  try {
    await Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
      playThroughEarpieceAndroid: false,
    });

    const loadPromises = Object.entries(SOUND_ASSETS).map(async ([key, uri]) => {
      try {
        const { sound } = await Audio.Sound.createAsync({ uri });
        preloadedSounds[key as SoundType] = sound;
      } catch (e) {
        console.warn(`Failed to preload sound: ${key}`, e);
      }
    });

    await Promise.all(loadPromises);
  } catch (e) {
    console.warn('Failed to set audio mode', e);
  }
}

export async function playSound(type: SoundType, varyPitch: boolean = false) {
  const { soundEnabled } = useGameStore.getState();
  if (!soundEnabled) return;

  const sound = preloadedSounds[type];
  if (!sound) {
    // Fallback if not preloaded (e.g. if called before init)
    try {
      const { sound: tempSound } = await Audio.Sound.createAsync(
        { uri: SOUND_ASSETS[type] },
        { shouldPlay: true, volume: 0.8 }
      );
      tempSound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded && status.didJustFinish) {
          tempSound.unloadAsync().catch(() => {});
        }
      });
    } catch (error) {
      console.warn(`Failed to play fallback sound: ${type}`, error);
    }
    return;
  }

  try {
    if (varyPitch) {
      // Shift playback rate slightly between 0.9 and 1.1 for tactile variety
      // Setting shouldCorrectPitch to false ensures the pitch shifts alongside the speed!
      const rate = 0.9 + Math.random() * 0.2;
      await sound.setRateAsync(rate, false);
    } else {
      await sound.setRateAsync(1.0, false);
    }
    
    // Play from the beginning (cuts off if currently playing, ideal for rapid tapping)
    await sound.replayAsync();
  } catch (error) {
    console.warn(`Failed to play sound: ${type}`, error);
  }
}
