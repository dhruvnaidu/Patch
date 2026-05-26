import { AppState } from 'react-native';
import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';

// Initialize client only if credentials are provided to prevent crash on boot
export const supabase = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    })
  : ({} as any); // Mock or throw depending on usage, but prevents bundle crash

if (supabase.auth) {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') {
      supabase.auth.startAutoRefresh();
    } else {
      supabase.auth.stopAutoRefresh();
    }
  });
}

// ---- Leaderboard API ----

export const submitScore = async (challengeId: string, score: number, timeMs: number, hints: number) => {
  const { data: user } = await supabase.auth.getUser();
  if (!user.user) return { error: 'Not authenticated' };

  // Try to insert or update if better
  const { data: existing, error: fetchErr } = await supabase
    .from('leaderboard_scores')
    .select('score')
    .eq('user_id', user.user.id)
    .eq('challenge_id', challengeId)
    .single();

  if (existing && existing.score >= score) {
    return { success: true, improved: false }; // Didn't beat personal best
  }

  const { error } = await supabase
    .from('leaderboard_scores')
    .upsert({
      user_id: user.user.id,
      challenge_id: challengeId,
      score,
      time_ms: timeMs,
      hints_used: hints,
    }, { onConflict: 'user_id,challenge_id' });

  return { success: !error, error };
};

export const getLeaderboard = async (challengeId: string) => {
  const { data, error } = await supabase
    .from('leaderboard_scores')
    .select(`
      score,
      time_ms,
      hints_used,
      user_id,
      profiles ( username, avatar_url )
    `)
    .eq('challenge_id', challengeId)
    .order('score', { ascending: false })
    .limit(100);

  return { data, error };
};

// ---- Friends API ----

export const sendFriendRequest = async (friendUsername: string) => {
  const { data: user } = await supabase.auth.getUser();
  if (!user.user) return { error: 'Not authenticated' };

  // Lookup friend's UUID by username
  const { data: friendProfile, error: profileErr } = await supabase
    .from('profiles')
    .select('id')
    .eq('username', friendUsername)
    .single();

  if (!friendProfile || profileErr) return { error: 'User not found' };

  const { error } = await supabase
    .from('friends')
    .insert({
      user_id: user.user.id,
      friend_id: friendProfile.id,
      status: 'pending'
    });

  return { success: !error, error };
};

export const getFriends = async () => {
  const { data: user } = await supabase.auth.getUser();
  if (!user.user) return { data: null, error: 'Not authenticated' };

  // Fetch accepted friends
  const { data, error } = await supabase
    .from('friends')
    .select(`
      status,
      friend_id,
      profiles!friends_friend_id_fkey ( username, avatar_url )
    `)
    .eq('user_id', user.user.id)
    .eq('status', 'accepted');

  return { data, error };
};

