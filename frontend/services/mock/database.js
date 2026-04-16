/**
 * @file database.js
 * @description In-memory mock database. Single source of truth for all mock data.
 * Simulates a backend with users, friendships, and location history.
 */

// ─── Users ───────────────────────────────────────────────────────────────────

/** @type {Object.<string, User>} */
export const USERS = {
  "user-001": {
    id: "user-001",
    name: "Alex Martin",
    email: "test@example.com",
    password: "123456",
    avatar: null,
    initials: "AM",
    avatarColor: "#38bdf8",
    bio: "Exploring the world one step at a time 🗺️",
    memberSince: "2024-01-15",
  },
  "user-002": {
    id: "user-002",
    name: "Sara Benali",
    email: "sara@example.com",
    password: "password",
    avatar: null,
    initials: "SB",
    avatarColor: "#a78bfa",
    bio: "Adventure seeker 🏔️",
    memberSince: "2024-02-20",
  },
  "user-003": {
    id: "user-003",
    name: "Karim Idrissi",
    email: "karim@example.com",
    password: "password",
    avatar: null,
    initials: "KI",
    avatarColor: "#34d399",
    bio: "Coffee & code ☕",
    memberSince: "2024-03-10",
  },
  "user-004": {
    id: "user-004",
    name: "Leila Tazi",
    email: "leila@example.com",
    password: "password",
    avatar: null,
    initials: "LT",
    avatarColor: "#f472b6",
    bio: "Urban explorer 🏙️",
    memberSince: "2024-04-05",
  },
  "user-005": {
    id: "user-005",
    name: "Omar Chraibi",
    email: "omar@example.com",
    password: "password",
    avatar: null,
    initials: "OC",
    avatarColor: "#fb923c",
    bio: "Night owl 🦉",
    memberSince: "2024-05-18",
  },
  "user-006": {
    id: "user-006",
    name: "Yasmine Fassi",
    email: "yasmine@example.com",
    password: "password",
    avatar: null,
    initials: "YF",
    avatarColor: "#facc15",
    bio: "Photographer & hiker 📷",
    memberSince: "2024-06-01",
  },
};

// ─── Casablanca coordinates ───────────────────────────────────────────────────
// user-001 = current user (Casa center)
// user-002 = nearby online friend (~0.5 km)
// user-003 = online friend far (~5 km)
// user-004 = offline friend (last seen 2h ago)

/** @type {Object.<string, LocationEntry>} */
export const LOCATIONS = {
  "user-001": {
    userId: "user-001",
    latitude: 33.5731,
    longitude: -7.5898,
    isSharing: true,
    isOnline: true,
    lastUpdated: new Date().toISOString(),
    lastSeen: new Date().toISOString(),
  },
  "user-002": {
    userId: "user-002",
    latitude: 33.5776,      // ~0.5 km north
    longitude: -7.5910,
    isSharing: true,
    isOnline: true,
    lastUpdated: new Date().toISOString(),
    lastSeen: new Date().toISOString(),
  },
  "user-003": {
    userId: "user-003",
    latitude: 33.6200,      // ~5 km north
    longitude: -7.6100,
    isSharing: true,
    isOnline: true,
    lastUpdated: new Date().toISOString(),
    lastSeen: new Date().toISOString(),
  },
  "user-004": {
    userId: "user-004",
    latitude: 33.5500,
    longitude: -7.6200,
    isSharing: false,
    isOnline: false,
    lastUpdated: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2h ago
    lastSeen: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  "user-005": {
    userId: "user-005",
    latitude: 33.5900,
    longitude: -7.5500,
    isSharing: false,
    isOnline: false,
    lastUpdated: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    lastSeen: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
  },
  "user-006": {
    userId: "user-006",
    latitude: 33.5600,
    longitude: -7.5700,
    isSharing: true,
    isOnline: false,
    lastUpdated: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
    lastSeen: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
  },
};

// ─── Friendships ─────────────────────────────────────────────────────────────
// user-001 (me) friends: user-002, user-003, user-004
// user-001 sent request to: user-005
// user-001 received request from: user-006

/** @type {FriendRelation[]} */
export const FRIENDSHIPS = [
  {
    id: "fr-001",
    requesterId: "user-001",
    receiverId: "user-002",
    status: "accepted",
    createdAt: "2024-02-25T10:00:00Z",
    updatedAt: "2024-02-26T09:00:00Z",
  },
  {
    id: "fr-002",
    requesterId: "user-003",
    receiverId: "user-001",
    status: "accepted",
    createdAt: "2024-03-15T14:00:00Z",
    updatedAt: "2024-03-16T08:00:00Z",
  },
  {
    id: "fr-003",
    requesterId: "user-001",
    receiverId: "user-004",
    status: "accepted",
    createdAt: "2024-04-10T11:00:00Z",
    updatedAt: "2024-04-11T10:00:00Z",
  },
  {
    id: "fr-004",
    requesterId: "user-001",
    receiverId: "user-005",
    status: "pending",
    createdAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
  },
  {
    id: "fr-005",
    requesterId: "user-006",
    receiverId: "user-001",
    status: "pending",
    createdAt: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
  },
];

// ─── Activity Feed ────────────────────────────────────────────────────────────

/** @type {Activity[]} */
export const ACTIVITY = [
  {
    id: "act-001",
    type: "friend_accepted",
    actorId: "user-002",
    message: "Sara Benali accepted your friend request",
    createdAt: "2024-02-26T09:00:00Z",
    read: false,
  },
  {
    id: "act-002",
    type: "friend_nearby",
    actorId: "user-003",
    message: "Karim Idrissi is nearby",
    createdAt: new Date(Date.now() - 3 * 60 * 1000).toISOString(),
    read: false,
  },
  {
    id: "act-003",
    type: "friend_accepted",
    actorId: "user-004",
    message: "Leila Tazi accepted your friend request",
    createdAt: "2024-04-11T10:00:00Z",
    read: true,
  },
];

// ─── Privacy Settings ─────────────────────────────────────────────────────────

export const PRIVACY_SETTINGS = {
  "user-001": {
    sharingMode: "all_friends", // 'all_friends' | 'specific' | 'ghost'
    specificFriends: [],
    notifyNewRequests: true,
    notifyProximity: true,
  },
};

// ─── Runtime State (mutated in memory) ───────────────────────────────────────

let _friendships = [...FRIENDSHIPS];
let _locations = { ...LOCATIONS };
let _activity = [...ACTIVITY];
let _privacySettings = { ...PRIVACY_SETTINGS };
let _nextFriendshipId = 6;

// ─── Database API ─────────────────────────────────────────────────────────────

export const db = {
  // Users
  getUserById: (id) => USERS[id] || null,
  getUserByEmail: (email) =>
    Object.values(USERS).find((u) => u.email === email) || null,
  getAllUsers: () => Object.values(USERS),
  searchUsers: (query) => {
    const q = query.toLowerCase();
    return Object.values(USERS).filter(
      (u) =>
        u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    );
  },

  // Friendships
  getFriendships: () => [..._friendships],
  getFriendshipsForUser: (userId) =>
    _friendships.filter(
      (f) => f.requesterId === userId || f.receiverId === userId
    ),
  getAcceptedFriends: (userId) => {
    const relations = _friendships.filter(
      (f) =>
        (f.requesterId === userId || f.receiverId === userId) &&
        f.status === "accepted"
    );
    return relations.map((f) => {
      const friendId =
        f.requesterId === userId ? f.receiverId : f.requesterId;
      return { ...USERS[friendId], friendshipId: f.id };
    });
  },
  getPendingReceived: (userId) => {
    return _friendships.filter(
      (f) => f.receiverId === userId && f.status === "pending"
    );
  },
  getPendingSent: (userId) => {
    return _friendships.filter(
      (f) => f.requesterId === userId && f.status === "pending"
    );
  },
  addFriendship: (requesterId, receiverId) => {
    const id = `fr-00${_nextFriendshipId++}`;
    const now = new Date().toISOString();
    const relation = {
      id,
      requesterId,
      receiverId,
      status: "pending",
      createdAt: now,
      updatedAt: now,
    };
    _friendships.push(relation);
    return relation;
  },
  updateFriendship: (id, status) => {
    const idx = _friendships.findIndex((f) => f.id === id);
    if (idx !== -1) {
      _friendships[idx] = {
        ..._friendships[idx],
        status,
        updatedAt: new Date().toISOString(),
      };
      return _friendships[idx];
    }
    return null;
  },
  removeFriendship: (friendshipId) => {
    _friendships = _friendships.filter((f) => f.id !== friendshipId);
  },
  getFriendshipBetween: (userA, userB) => {
    return (
      _friendships.find(
        (f) =>
          (f.requesterId === userA && f.receiverId === userB) ||
          (f.requesterId === userB && f.receiverId === userA)
      ) || null
    );
  },

  // Locations
  getLocation: (userId) => _locations[userId] || null,
  updateLocation: (userId, lat, lng) => {
    const now = new Date().toISOString();
    _locations[userId] = {
      ..._locations[userId],
      latitude: lat,
      longitude: lng,
      lastUpdated: now,
      lastSeen: now,
    };
    return _locations[userId];
  },
  toggleSharing: (userId, isSharing) => {
    if (_locations[userId]) {
      _locations[userId] = { ..._locations[userId], isSharing };
    }
  },
  setOnlineStatus: (userId, isOnline) => {
    if (_locations[userId]) {
      const now = new Date().toISOString();
      _locations[userId] = {
        ..._locations[userId],
        isOnline,
        lastSeen: isOnline ? now : _locations[userId].lastSeen,
      };
    }
  },
  getFriendLocations: (userId) => {
    const friends = db.getAcceptedFriends(userId);
    return friends
      .map((f) => _locations[f.id])
      .filter(Boolean)
      .filter((loc) => loc.isSharing);
  },

  // Activity
  getActivity: (userId) => [..._activity],
  addActivity: (activity) => {
    _activity.unshift({ ...activity, id: `act-${Date.now()}` });
  },

  // Privacy
  getPrivacySettings: (userId) =>
    _privacySettings[userId] || PRIVACY_SETTINGS["user-001"],
  updatePrivacySettings: (userId, settings) => {
    _privacySettings[userId] = { ..._privacySettings[userId], ...settings };
    return _privacySettings[userId];
  },
};

export default db;
