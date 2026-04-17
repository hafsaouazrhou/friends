/**
 * @file dashboard.jsx
 * @description Post-login dashboard with stats, sharing toggle, and quick actions.
 * All data comes from Redux (backend-connected). No mock imports.
 */

import React, { useEffect, useMemo } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, Switch,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { selectFriends, fetchFriends } from '../redux/friends_slice';
import {
  selectCurrentPosition,
  selectIsSharing,
  selectFriendLocations,
  toggleLocationSharing,
  fetchFriendLocations,
} from '../redux/location_slice';

const haversineKm = (lat1, lon1, lat2, lon2) => {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

export default function Dashboard({ navigation }) {
  const dispatch = useDispatch();
  const friends = useSelector(selectFriends);
  const currentPosition = useSelector(selectCurrentPosition);
  const isSharing = useSelector(selectIsSharing);

  // User info comes from the auth Redux slice (set at login)
  const user = useSelector((s) => s.auth.user);

  useEffect(() => {
    dispatch(fetchFriends());
    dispatch(fetchFriendLocations());
  }, [dispatch]);

  const friendLocations = useSelector(selectFriendLocations);

  const nearbyFriends = useMemo(() => {
    if (!currentPosition) return [];
    return friends.filter((f) => {
      if (String(f.id) === String(user?.id)) return false;
      if (!f.isOnline) return false;
      const loc = friendLocations.find(l => String(l.userId) === String(f.id));
      if (!loc || loc.latitude == null || loc.longitude == null) return false;
      const d = haversineKm(
        parseFloat(currentPosition.latitude), parseFloat(currentPosition.longitude),
        parseFloat(loc.latitude), parseFloat(loc.longitude)
      );
      return d <= 1;
    });
  }, [friends, friendLocations, currentPosition, user]);

  // Derive initials from the user's name
  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').toUpperCase()
    : '??';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scroll}>
      {/* Welcome */}
      <View style={styles.welcomeCard}>
        <View>
          <Text style={styles.welcomeLabel}>Welcome back 👋</Text>
          <Text style={styles.welcomeName}>{user?.name || 'User'}</Text>
        </View>
        <View style={[styles.avatarSmall, { backgroundColor: '#38bdf8' }]}>
          <Text style={styles.avatarSmallText}>{initials}</Text>
        </View>
      </View>

      {/* Stats row */}
      <View style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: '#e0f2fe' }]}>
          <Text style={styles.statEmoji}>👥</Text>
          <Text style={styles.statBig}>{nearbyFriends.length}</Text>
          <Text style={styles.statLabel}>Nearby{'\n'}Friends</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: '#dcfce7' }]}>
          <Text style={styles.statEmoji}>📍</Text>
          <Text style={styles.statBig}>{friends.filter((f) => f.isOnline && String(f.id) !== String(user?.id)).length}</Text>
          <Text style={styles.statLabel}>Online{'\n'}Now</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: '#fef9c3' }]}>
          <Text style={styles.statEmoji}>🤝</Text>
          <Text style={styles.statBig}>{friends.filter((f) => String(f.id) !== String(user?.id)).length}</Text>
          <Text style={styles.statLabel}>Total{'\n'}Friends</Text>
        </View>
      </View>

      {/* Location sharing card */}
      <View style={styles.sharingCard}>
        <View style={styles.sharingLeft}>
          <Text style={styles.sharingIcon}>{isSharing ? '📡' : '🙈'}</Text>
          <View>
            <Text style={styles.sharingTitle}>Location Sharing</Text>
            <Text style={[styles.sharingStatus, { color: isSharing ? '#22c55e' : '#ef4444' }]}>
              {isSharing ? 'Friends can see your location' : 'You are invisible'}
            </Text>
          </View>
        </View>
        <Switch
          value={isSharing}
          onValueChange={(v) => dispatch(toggleLocationSharing(v))}
          trackColor={{ false: '#d1d5db', true: '#38bdf8' }}
          thumbColor="white"
        />
      </View>

      {/* Quick actions */}
      <Text style={styles.sectionTitle}>Quick Actions</Text>
      <View style={styles.actionsRow}>
        <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('Map')}>
          <Text style={styles.actionIcon}>🗺️</Text>
          <Text style={styles.actionLabel}>Open Map</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => navigation.navigate('Profile', { initialTab: 2 })}
        >
          <Text style={styles.actionIcon}>🔍</Text>
          <Text style={styles.actionLabel}>Find Friends</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('Settings')}>
          <Text style={styles.actionIcon}>⚙️</Text>
          <Text style={styles.actionLabel}>Settings</Text>
        </TouchableOpacity>
      </View>

      {/* Friends list preview */}
      <Text style={styles.sectionTitle}>Your Friends</Text>
      <View style={styles.activityList}>
        {friends.filter(f => String(f.id) !== String(user?.id)).slice(0, 5).map((f) => (
          <View key={f.id} style={styles.activityRow}>
            <View style={[styles.activityDot, { backgroundColor: f.isOnline ? '#22c55e' : '#d1d5db' }]} />
            <Text style={styles.activityText}>
              {f.name}{f.isOnline ? ' • Online' : ''}
            </Text>
          </View>
        ))}
        {friends.filter(f => String(f.id) !== String(user?.id)).length === 0 && (
          <Text style={styles.emptyActivity}>No friends yet — go find some!</Text>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3f4f6' },
  scroll: { padding: 16, paddingBottom: 40 },
  welcomeCard: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: '#0f172a', borderRadius: 20, padding: 20, marginBottom: 16,
  },
  welcomeLabel: { fontSize: 13, color: '#94a3b8', marginBottom: 4 },
  welcomeName: { fontSize: 22, fontWeight: '800', color: 'white' },
  avatarSmall: {
    width: 48, height: 48, borderRadius: 24,
    justifyContent: 'center', alignItems: 'center',
  },
  avatarSmallText: { color: 'white', fontWeight: '700', fontSize: 18 },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  statCard: { flex: 1, borderRadius: 16, padding: 14, alignItems: 'center' },
  statEmoji: { fontSize: 22, marginBottom: 4 },
  statBig: { fontSize: 26, fontWeight: '800', color: '#0f172a' },
  statLabel: { fontSize: 11, color: '#6b7280', textAlign: 'center', marginTop: 2, lineHeight: 15 },
  sharingCard: {
    backgroundColor: 'white', borderRadius: 16, padding: 18,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginBottom: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 3, elevation: 2,
  },
  sharingLeft: { flexDirection: 'row', alignItems: 'center', gap: 14, flex: 1 },
  sharingIcon: { fontSize: 28 },
  sharingTitle: { fontSize: 16, fontWeight: '700', color: '#1f2937' },
  sharingStatus: { fontSize: 13, marginTop: 2 },
  sectionTitle: {
    fontSize: 14, fontWeight: '700', color: '#6b7280',
    textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 10,
  },
  actionsRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  actionBtn: {
    flex: 1, backgroundColor: 'white', borderRadius: 16,
    paddingVertical: 16, alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 3, elevation: 2,
  },
  actionIcon: { fontSize: 26, marginBottom: 6 },
  actionLabel: { fontSize: 12, fontWeight: '600', color: '#374151', textAlign: 'center' },
  activityList: {
    backgroundColor: 'white', borderRadius: 16, padding: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 3, elevation: 2,
  },
  activityRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 12 },
  activityDot: { width: 8, height: 8, borderRadius: 4, marginTop: 5 },
  activityText: { flex: 1, fontSize: 14, color: '#374151', lineHeight: 20 },
  emptyActivity: { fontSize: 14, color: '#9ca3af', textAlign: 'center', paddingVertical: 8 },
});
