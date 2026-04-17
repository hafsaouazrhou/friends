import { useEffect } from "react";
import { Platform } from "react-native";
import Constants from "expo-constants";
import { useSelector } from "react-redux";
import { registerPushToken } from "../services/api/endpoints/notifications";

export default function usePushNotifications() {
  const isLoggedIn = useSelector((s) => s.auth.isLoggedIn);

  useEffect(() => {
    if (!isLoggedIn) return;

    const register = async () => {
      // Expo Go cannot receive remote (push) notifications since SDK 53.
      // Important: avoid even importing expo-notifications in Expo Go to prevent warnings/errors.
      const isExpoGo =
        Constants.appOwnership === "expo" || Constants.executionEnvironment === "storeClient";
      if (isExpoGo) return;

      const Device = await import("expo-device");
      if (!Device.isDevice) return; // Push doesn't work on emulators reliably

      const Notifications = await import("expo-notifications");

      Notifications.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowAlert: true,
          shouldPlaySound: true,
          shouldSetBadge: false,
        }),
      });

      // Android requires a channel for notifications
      if (Platform.OS === "android") {
        await Notifications.setNotificationChannelAsync("default", {
          name: "default",
          importance: Notifications.AndroidImportance.MAX,
        });
      }

      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      if (existingStatus !== "granted") {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      if (finalStatus !== "granted") return;

      const token = (await Notifications.getExpoPushTokenAsync()).data;
      if (token) {
        await registerPushToken(token);
      }
    };

    register().catch(() => {});
  }, [isLoggedIn]);
}

