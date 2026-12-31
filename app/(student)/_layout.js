import { Redirect, Stack } from "expo-router";
import { useAuth } from "../../src/context/AuthContext";
import { useRegisterPushToken } from "../../src/hooks/useRegisterPushToken";
import { useUnreadCount } from "../../src/hooks/useUnreadCount";

export default function StudentLayout() {
  const { user, profile, loading } = useAuth();
  const roles = profile?.role?.toLowerCase();
  const unread = useUnreadCount();
  useRegisterPushToken();

  if (loading) {
    return null;
  }

  if (!user) {
    return <Redirect href="/login" />;
  }

  if (roles !== "student") {
    return <Redirect href="/dashboard" />;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="event-details" />
      <Stack.Screen name="interests" />
      <Stack.Screen name="points" />
      <Stack.Screen name="scan-attendance" />
      <Stack.Screen name="recommendations" />
    </Stack>
  );
}
