import { Audio } from 'expo-av';
import { useGameStore } from '../store/useGameStore';

// Public CDN static audio assets representing cozy/tactile game sounds
const SOUND_URLS = {
  placement: 'https://www.soundjay.com/buttons/sounds/button-37a.mp3', // Soft click/thud
  rejection: 'https://www.soundjay.com/buttons/sounds/button-10.mp3',   // Muted alert tone
  solve: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.mp3',    // Ascent bell solve
  unlock: 'https://www.soundjay.com/misc/sounds/magic-chime-01.mp3'    // Milestone unlock chime
};

export async function playSound(type: keyof typeof SOUND_URLS) {
  const { soundEnabled } = useGameStore.getState();
  if (!soundEnabled) return;

  try {
    // Configure audio mode to ensure sound plays even when silent mode is on, if allowed
    await Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
      playThroughEarpieceAndroid: false,
    });

    const { sound } = await Audio.Sound.createAsync(
      { uri: SOUND_URLS[type] },
      { shouldPlay: true, volume: 0.8 }
    );

    // Release audio resource handles from native layers when playback completes
    sound.setOnPlaybackStatusUpdate((status) => {
      if (status.isLoaded && status.didJustFinish) {
        sound.unloadAsync().catch(() => {});
      }
    });
  } catch (error) {
    // Fail silently so network timeouts or offline mode do not crash the game
    console.warn(`Failed to play sound: ${type}`, error);
  }
}
