/**
 * @file profile.jsx
 * @description Profile screen with 3 tabs: Friends / Requests / Add Friends.
 */

import React, { useState, useCallback } from "react";
import {
  View, Text, StyleSheet, TouchableOpacity, FlatList,
  TextInput, ScrollView, RefreshControl,
} from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useSelector } from "react-redux";

import FriendCard from "../../components/friends/FriendCard";
import FriendRequestCard from "../../components/friends/FriendRequestCard";
import UserSearchResult from "../../components/friends/UserSearchResult";
import EmptyState from "../../components/common/EmptyState";
import {
  useFriendsList,
  usePendingRequests,
  useSearchUsers,
  useSendRequest,
  useRespondRequest,
} from "../../hooks/useFriends";

const TABS = ["Friends", "Requests", "Add"];

export default function Profile() {
  const navigation = useNavigation();
  const [activeTab, setActiveTab] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");

  const { friends, loading: friendsLoading, refresh: refreshFriends } = useFriendsList();
  const { requests, pendingCount, refresh: refreshRequests } = usePendingRequests();
  const { results: searchResults, loading: searchLoading } = useSearchUsers(searchQuery);
  const { send } = useSendRequest();
  const { accept, reject, remove } = useRespondRequest();

  // User info from Redux auth slice (set at login/register)
  const user = useSelector((s) => s.auth.user);

  useFocusEffect(useCallback(() => {
    refreshFriends();
    refreshRequests();
  }, []));

  const handleViewOnMap = (friend) => {
    navigation.navigate("Map");
  };

  const tabContent = () => {
    switch (activeTab) {
      case 0: // Friends
        if (friendsLoading) return <Text style={styles.loading}>Loading friends...</Text>;
        if (!friends.length)
          return (
            <EmptyState
              icon="👥"
              title="No friends yet"
              subtitle="Search for people you know and send them a friend request."
              actionLabel="Find Friends"
              onAction={() => setActiveTab(2)}
            />
          );
        return (
          <FlatList
            data={friends}
            keyExtractor={(f) => f.id}
            renderItem={({ item }) => (
              <FriendCard
                friend={item}
                onViewMap={handleViewOnMap}
                onRemove={async (id) => { await remove(id); refreshFriends(); }}
              />
            )}
            contentContainerStyle={styles.listPad}
            showsVerticalScrollIndicator={false}
          />
        );

      case 1: // Requests
        if (!requests.length)
          return (
            <EmptyState
              icon="📬"
              title="No pending requests"
              subtitle="When someone sends you a friend request, it will appear here."
            />
          );
        return (
          <FlatList
            data={requests}
            keyExtractor={(r) => r.requestId}
            renderItem={({ item }) => (
              <FriendRequestCard
                request={item}
                onAccept={async (id) => { await accept(id); refreshRequests(); refreshFriends(); }}
                onReject={async (id) => { await reject(id); refreshRequests(); }}
              />
            )}
            contentContainerStyle={styles.listPad}
            showsVerticalScrollIndicator={false}
          />
        );

      case 2: // Add
        return (
          <View style={styles.searchContainer}>
            <View style={styles.searchBar}>
              <Text style={styles.searchIcon}>🔍</Text>
              <TextInput
                style={styles.searchInput}
                placeholder="Search by name or email..."
                placeholderTextColor="#9ca3af"
                value={searchQuery}
                onChangeText={setSearchQuery}
                autoCorrect={false}
                autoCapitalize="none"
              />
              {searchQuery ? (
                <TouchableOpacity onPress={() => setSearchQuery("")}>
                  <Text style={styles.clearIcon}>✕</Text>
                </TouchableOpacity>
              ) : null}
            </View>

            {searchLoading && <Text style={styles.loading}>Searching...</Text>}

            {!searchLoading && searchQuery.length >= 2 && !searchResults.length && (
              <EmptyState icon="🤷" title="No results" subtitle={`No users found for "${searchQuery}"`} />
            )}

            {!searchQuery && (
              <EmptyState
                icon="👋"
                title="Find your friends"
                subtitle="Type a name or email to search for people you know."
              />
            )}

            <FlatList
              data={searchResults}
              keyExtractor={(u) => u.id}
              renderItem={({ item }) => (
                <UserSearchResult
                  user={item}
                  onAdd={async (uid, email) => { await send(uid, email); }}
                />
              )}
              contentContainerStyle={styles.listPad}
            />
          </View>
        );
    }
  };

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').toUpperCase()
    : 'ME';

  return (
    <View style={styles.container}>
      {/* User header */}
      <View style={styles.header}>
        <View style={[styles.avatar, { backgroundColor: "#38bdf8" }]}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <View style={styles.headerInfo}>
          <Text style={styles.headerName}>{user?.name || "You"}</Text>
          <Text style={styles.headerEmail}>{user?.email || ""}</Text>
        </View>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statNum}>{friends.length}</Text>
            <Text style={styles.statLabel}>Friends</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNum}>{pendingCount}</Text>
            <Text style={styles.statLabel}>Requests</Text>
          </View>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        {TABS.map((tab, i) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === i && styles.tabActive]}
            onPress={() => setActiveTab(i)}
          >
            <Text style={[styles.tabText, activeTab === i && styles.tabTextActive]}>
              {tab}
              {tab === "Requests" && pendingCount > 0 ? (
                <Text style={styles.badge}> {pendingCount}</Text>
              ) : null}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Tab content */}
      <View style={styles.content}>{tabContent()}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f3f4f6" },
  header: {
    backgroundColor: "white",
    padding: 20,
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  avatarText: { color: "white", fontWeight: "700", fontSize: 26 },
  headerInfo: { alignItems: "center", marginBottom: 14 },
  headerName: { fontSize: 20, fontWeight: "700", color: "#1f2937" },
  headerEmail: { fontSize: 14, color: "#9ca3af", marginTop: 2 },
  statsRow: { flexDirection: "row", gap: 32 },
  statItem: { alignItems: "center" },
  statNum: { fontSize: 20, fontWeight: "700", color: "#38bdf8" },
  statLabel: { fontSize: 12, color: "#6b7280" },

  tabs: {
    flexDirection: "row",
    backgroundColor: "white",
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  tab: {
    flex: 1,
    paddingVertical: 14,
    alignItems: "center",
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  tabActive: { borderBottomColor: "#38bdf8" },
  tabText: { fontSize: 14, fontWeight: "500", color: "#6b7280" },
  tabTextActive: { color: "#38bdf8", fontWeight: "700" },
  badge: { color: "#ef4444", fontWeight: "700" },

  content: { flex: 1 },
  listPad: { padding: 16 },
  loading: { textAlign: "center", padding: 24, color: "#9ca3af" },

  searchContainer: { flex: 1 },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    margin: 16,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  searchIcon: { fontSize: 16, marginRight: 8 },
  searchInput: { flex: 1, fontSize: 15, color: "#1f2937" },
  clearIcon: { color: "#9ca3af", fontSize: 14, padding: 4 },
});
