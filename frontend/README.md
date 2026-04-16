# GeoApp Front — Guide d'installation & démarrage

## 🚀 Installation rapide

```bash
# 1. Installer les dépendances
npm install

# 2. Lancer le projet
npx expo start
```

## 📱 Identifiants de test

| Champ    | Valeur             |
|----------|--------------------|
| Email    | test@example.com   |
| Password | 123456             |

---

## 📁 Structure du projet

```
geoAppFront/
├── App.js                        ← Entrée principale, Provider Redux + Navigation
├── app.json                      ← Config Expo (permissions localisation)
│
├── redux/
│   ├── store.js                  ← Store Redux combiné
│   ├── auth_slice.js             ← Auth (login/logout)
│   ├── friends_slice.js          ← Amis, requêtes, recherche
│   ├── location_slice.js         ← Position, partage, confidentialité
│   └── websocket_slice.js        ← Statut connexion WebSocket
│
├── services/
│   ├── mock/
│   │   ├── database.js           ← Base de données en mémoire (6 utilisateurs)
│   │   └── session.js            ← Session utilisateur courant
│   ├── api/endpoints/
│   │   ├── auth.js               ← login / register / logout
│   │   ├── friends.js            ← CRUD amis + recherche
│   │   ├── location.js           ← Position + confidentialité
│   │   └── users.js              ← Profil utilisateur
│   └── websocket/
│       └── socketService.js      ← Simulation temps réel (EventEmitter)
│
├── hooks/
│   ├── useAuth.jsx               ← Login/logout via Redux
│   ├── useFriends.js             ← Gestion amis (5 hooks)
│   ├── useLocation.js            ← Expo Location + fallback mock
│   └── useWebSocket.js           ← Connexion socket + dispatch events
│
├── screens/
│   ├── home.jsx                  ← Écran d'accueil (avant login)
│   ├── login.jsx                 ← Formulaire de connexion
│   ├── signup.jsx                ← Inscription
│   ├── dashboard.jsx             ← Tableau de bord (après login)
│   └── users/
│       ├── map.jsx               ← Carte avec marqueurs amis en temps réel
│       ├── profile.jsx           ← Profil + 3 onglets (Amis/Requêtes/Ajouter)
│       └── settings.jsx          ← Paramètres confidentialité + notifications
│
├── components/
│   ├── common/EmptyState.jsx
│   ├── friends/
│   │   ├── FriendCard.jsx
│   │   ├── FriendRequestCard.jsx
│   │   └── UserSearchResult.jsx
│   └── map/FriendMarker.jsx      ← Marqueur animé sur la carte
│
├── navigation/
│   ├── StackNavigator.jsx        ← Auth flow (home/login/signup)
│   └── DrawerNavigator.jsx       ← App principale (Dashboard/Map/Profile/Settings)
│
└── utils/
    └── dateUtils.js              ← Formatage dates + calcul distance Haversine
```

---

## 👥 Données mockées

| Utilisateur       | Rôle                          | Position            | Statut   |
|-------------------|-------------------------------|---------------------|----------|
| Alex Martin (toi) | Utilisateur connecté          | Casa centre         | En ligne |
| Sara Benali       | Ami proche — **bouge** / 10s  | ~0.5 km             | En ligne |
| Karim Idrissi     | Ami lointain — **bouge** / 15s| ~5 km               | En ligne |
| Leila Tazi        | Ami hors ligne (toggle 45s)   | Casa sud            | Hors ligne |
| Omar Chraibi      | Requête **envoyée** par toi   | —                   | —        |
| Yasmine Fassi     | Requête **reçue** de sa part  | —                   | —        |

---

## ⚡ Fonctionnalités temps réel

- **Sara** (user-002) se déplace aléatoirement toutes les **10 secondes**
- **Karim** (user-003) se déplace toutes les **15 secondes**
- **Leila** (user-004) bascule en ligne / hors ligne toutes les **45 secondes**
- Après **30 secondes** : nouvelle requête simulée de Yasmine (effet démo)

---

## 🗺️ Dépendances clés

```json
"expo-location": "~17.0.1",
"react-native-maps": "1.20.1",
"react-native-reanimated": "~4.1.1",
"react-native-gesture-handler": "~2.28.0",
"@react-navigation/drawer": "^7.9.8",
"@reduxjs/toolkit": "^2.11.2"
```

---

## ⚠️ Notes importantes

1. **react-native-maps** nécessite une clé API Google Maps sur Android (pour la prod). En dev avec Expo Go, ça fonctionne sans clé.
2. La **localisation GPS** utilise `expo-location`. Sur simulateur, la position simulée est Casablanca par défaut.
3. Tout est **100% mock** — aucun backend réel requis.
