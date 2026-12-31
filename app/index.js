import {
  Montserrat_400Regular,
  Montserrat_500Medium,
  Montserrat_600SemiBold,
  Montserrat_700Bold,
  useFonts,
} from "@expo-google-fonts/montserrat";

import { Redirect } from "expo-router";
import { useAuth } from "../src/context/AuthContext";

export default function App() {
  const [fontsLoaded] = useFonts({
    Montserrat_400Regular,
    Montserrat_500Medium,
    Montserrat_600SemiBold,
    Montserrat_700Bold,
  });

  const { user, profile, loading } = useAuth();
  const roles = profile?.role?.toLowerCase();

  if (!fontsLoaded || loading) {
    return null;
  }

  if (!user) {
    return <Redirect href="/login" />;
  }

  if (roles === "student") {
    if (profile.onboarding_completed) {
      return <Redirect href="/(student)/home" />;
    } else {
      return <Redirect href="/(student)/interests" />;
    }
  }
  if (roles === "organizer") {
    return <Redirect href="/dashboard" />;
  }

  return <Redirect href="/login" />;
}
