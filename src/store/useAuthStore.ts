import { create } from 'zustand';
import { supabase } from '../utils/supabase';
import { Session, User } from '@supabase/supabase-js';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';

// Optional: for expo-web-browser redirect handling
WebBrowser.maybeCompleteAuthSession();

export interface AuthState {
  user: User | null;
  session: Session | null;
  isInitialized: boolean;
  username: string | null;
  avatarUrl: string | null;
  isPremium: boolean;
  initialize: () => void;
  signInAsGuest: () => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  updateUsername: (newName: string) => Promise<void>;
  setPremium: (status: boolean) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  session: null,
  isInitialized: false,
  username: null,
  avatarUrl: null,
  isPremium: false,
  setPremium: (status) => set({ isPremium: status }),

  initialize: () => {
    if (!supabase.auth) {
      console.warn('Supabase is not initialized. Please add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY to your .env file.');
      return;
    }

    supabase.auth.getSession().then(({ data: { session } }: { data: { session: Session | null } }) => {
      set({ session, user: session?.user || null, isInitialized: true });
    });

    supabase.auth.onAuthStateChange((_event: any, session: Session | null) => {
      set({ session, user: session?.user || null });
    });
  },

  signInAsGuest: async () => {
    if (!supabase.auth) return;
    const { error } = await supabase.auth.signInAnonymously();
    if (error) {
      console.error('Error signing in anonymously:', error.message);
    }
  },

  signInWithGoogle: async () => {
    if (!supabase.auth) {
      console.error('Supabase not configured. Cannot sign in with Google.');
      return;
    }
    try {
      const redirectUri = Linking.createURL('/');
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: redirectUri,
          skipBrowserRedirect: true,
        },
      });

      if (error) throw error;
      if (!data.url) throw new Error('No redirect URL returned');

      const result = await WebBrowser.openAuthSessionAsync(data.url, redirectUri);
      
      if (result.type === 'success') {
        const { url } = result;
        // Parse the URL to get the hash or query params
        const urlParams = new URL(url.replace('#', '?'));
        const access_token = urlParams.searchParams.get('access_token');
        const refresh_token = urlParams.searchParams.get('refresh_token');

        if (access_token && refresh_token) {
          const { error: sessionError } = await supabase.auth.setSession({
            access_token,
            refresh_token,
          });
          if (sessionError) throw sessionError;
        }
      }
    } catch (error: any) {
      console.error('Google Sign-In Error:', error.message);
    }
  },

  signOut: async () => {
    if (!supabase.auth) return;
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error('Error signing out:', error.message);
    }
  },

  updateUsername: async (newName: string) => {
    // Stub for now, update in Supabase later
    set({ username: newName });
  }
}));
