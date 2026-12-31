import { Redirect, Stack } from "expo-router";
import { useAuth } from "../../src/context/AuthContext";

export default function OrganizerLayout() {
  const { user, profile, loading } = useAuth();
  const roles = profile?.role?.toLowerCase();

  if (loading) {
    return null;
  }

  if (!user) {
    return <Redirect href="/login" />;
  }

  if (roles !== "organizer") {
    return <Redirect href="/home" />;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="create-event" options={{ href: null }} />
      <Stack.Screen name="edit-event" options={{ href: null }} />
      <Stack.Screen name="event-details" options={{ href: null }} />
      <Stack.Screen name="attendees" options={{ href: null }} />
      <Stack.Screen name="attendance-qr" options={{ href: null }} />
    </Stack>
  );
}
