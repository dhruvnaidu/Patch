import { useState, useEffect } from 'react';
import { AppState, AppStateStatus } from 'react-native';

export function useNetworkStatus() {
  const [isOnline, setIsOnline] = useState(true);

  const checkConnection = async () => {
    try {
      const controller = new AbortController();
      const id = setTimeout(() => controller.abort(), 2000);
      const response = await fetch('https://clients3.google.com/generate_204', {
        signal: controller.signal,
        cache: 'no-store'
      });
      clearTimeout(id);
      setIsOnline(response.status === 204 || response.ok);
    } catch (e) {
      setIsOnline(false);
    }
  };

  useEffect(() => {
    checkConnection();

    const subscription = AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
      if (nextAppState === 'active') {
        checkConnection();
      }
    });

    const interval = setInterval(checkConnection, 10000);

    return () => {
      subscription.remove();
      clearInterval(interval);
    };
  }, []);

  return { isOnline };
}
