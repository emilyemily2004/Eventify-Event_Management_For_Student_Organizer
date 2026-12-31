import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { getUnreadCount } from "../services/notificationService";

export function useUnreadCount() {
  const { user } = useAuth();
  const [count, setCount] = useState(0);

  useFocusEffect(
    useCallback(() => {
      if (!user) return;
      getUnreadCount(user.id).then(setCount);
    }, [user]),
  );

  return count;
}
