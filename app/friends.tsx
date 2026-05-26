import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, FlatList, Pressable, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { Feather } from '@expo/vector-icons';
import { getFriends, sendFriendRequest } from '../src/utils/supabase';
import { playSound } from '../src/utils/soundManager';
import ScreenLayout from '../src/components/ScreenLayout';

export default function FriendsScreen() {
  const router = useRouter();
  const { theme } = useUnistyles();
  
  const [friends, setFriends] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [addUsername, setAddUsername] = useState('');
  const [adding, setAdding] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    fetchFriends();
  }, []);

  const fetchFriends = async () => {
    setLoading(true);
    const { data } = await getFriends();
    if (data) {
      setFriends(data);
    }
    setLoading(false);
  };

  const handleAddFriend = async () => {
    if (!addUsername.trim()) return;
    await playSound('click');
    setAdding(true);
    setMsg('');
    const res = await sendFriendRequest(addUsername.trim());
    if (res.error) {
      setMsg(res.error);
    } else {
      setMsg('Request sent!');
      setAddUsername('');
    }
    setAdding(false);
  };

  const renderFriend = ({ item }: { item: any }) => (
    <View style={styles.friendRow}>
      <View style={styles.fLeft}>
        <View style={styles.fAvatar}>
          <Text style={styles.fAvatarText}>
            {item.profiles?.username?.substring(0, 2).toUpperCase() || '??'}
          </Text>
        </View>
        <Text style={styles.fName}>{item.profiles?.username}</Text>
      </View>
      <View style={styles.fRight}>
        <Text style={styles.fStatus}>{item.status}</Text>
      </View>
    </View>
  );

  return (
    <ScreenLayout>
      <View style={styles.setHdr}>
        <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={15}>
          <Feather name="arrow-left" size={24} color={theme.colors.text} />
        </Pressable>
        <Text style={styles.setTitle}>Friends</Text>
      </View>

      <View style={styles.container}>
        <View style={styles.addCard}>
          <Text style={styles.addTitle}>Add a Friend</Text>
          <View style={styles.inputRow}>
            <TextInput
              style={[styles.input, { color: theme.colors.text, borderColor: theme.colors.outline }]}
              placeholder="Username..."
              placeholderTextColor={theme.colors.textMuted}
              value={addUsername}
              onChangeText={setAddUsername}
              autoCapitalize="none"
            />
            <Pressable style={styles.addBtn} onPress={handleAddFriend} disabled={adding}>
              {adding ? <ActivityIndicator color="#fff" size="small" /> : <Text style={styles.addBtnText}>Add</Text>}
            </Pressable>
          </View>
          {msg ? <Text style={styles.msgText}>{msg}</Text> : null}
        </View>

        <Text style={styles.listTitle}>My Friends</Text>
        {loading ? (
          <ActivityIndicator color={theme.colors.primary} style={{ marginTop: 20 }} />
        ) : (
          <FlatList
            data={friends}
            keyExtractor={(item) => item.friend_id}
            renderItem={renderFriend}
            contentContainerStyle={styles.list}
            ListEmptyComponent={() => <Text style={styles.emptyText}>No friends yet. Add someone!</Text>}
          />
        )}
      </View>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create((theme) => ({
  setHdr: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 18,
    paddingTop: 14,
    marginBottom: 8,
  },
  backBtn: {
    padding: 8,
    marginLeft: -8,
  },
  setTitle: {
    fontSize: 18,
    fontWeight: '500',
    color: theme.colors.text,
  },
  container: {
    flex: 1,
    paddingHorizontal: 18,
  },
  addCard: {
    backgroundColor: theme.colors.surfaceContainer,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    marginBottom: 24,
  },
  addTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 10,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 10,
  },
  input: {
    flex: 1,
    height: 44,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    backgroundColor: theme.colors.surface,
  },
  addBtn: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtnText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  msgText: {
    marginTop: 8,
    fontSize: 12,
    color: theme.colors.primary,
  },
  listTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  list: {
    gap: 10,
  },
  friendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    backgroundColor: theme.colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.outline,
  },
  fLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  fAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: theme.colors.lavender,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fAvatarText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: theme.colors.primary,
  },
  fName: {
    fontSize: 15,
    fontWeight: '500',
    color: theme.colors.text,
  },
  fRight: {},
  fStatus: {
    fontSize: 12,
    color: theme.colors.textMuted,
  },
  emptyText: {
    textAlign: 'center',
    color: theme.colors.textMuted,
    marginTop: 20,
    fontSize: 14,
  },
}));
