import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { useEffect } from "react";
import { Platform } from "react-native";
import { supabase } from "../../supabase";
import { useAuth } from "../context/AuthContext";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export function useRegisterPushToken() {
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;

    (async () => {
      if (!Device.isDevice) return; // simulators can't receive push

      const { status: existing } = await Notifications.getPermissionsAsync();
      let finalStatus = existing;
      if (existing !== "granted") {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      if (finalStatus !== "granted") return;

      const projectId =
        Constants?.expoConfig?.extra?.eas?.projectId ??
        Constants?.easConfig?.projectId;

      if (!projectId) {
        console.error("EAS projectId not found");
        return;
      }

      const { data: token } = await Notifications.getExpoPushTokenAsync({
        projectId,
      });

      await supabase.from("push_tokens").upsert(
        {
          user_id: user.id,
          expo_push_token: token,
          device_type: Platform.OS,
        },
        { onConflict: "user_id,expo_push_token" },
      );

      if (Platform.OS === "android") {
        Notifications.setNotificationChannelAsync("default", {
          name: "default",
          importance: Notifications.AndroidImportance.DEFAULT,
        });
      }
    })();
  }, [user]);
}
