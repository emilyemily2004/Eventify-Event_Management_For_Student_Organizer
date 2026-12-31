import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import QRCode from "react-native-qrcode-svg";
import { COLORS } from "../../src/constants/colors";
import { generateAttendanceCode } from "../../src/services/attendanceService";

export default function AttendanceQR() {
  const { id } = useLocalSearchParams();
  const [code, setCode] = useState(null);
  const [loading, setLoading] = useState(true);

  const generate = async () => {
    setLoading(true);
    const newCode = await generateAttendanceCode(id);
    if (newCode) setCode(newCode);
    else Alert.alert("Couldn't generate code", "Please try again.");
    setLoading(false);
  };

  useEffect(() => {
    generate();
  }, [id]);

  const qrValue = code ? JSON.stringify({ eventId: id, code }) : "";

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
        <Ionicons name="chevron-back" size={20} color={COLORS.ink} />
      </TouchableOpacity>

      <Text style={styles.eyebrow}>CHECK-IN</Text>
      <Text style={styles.title}>Attendance QR code</Text>
      <Text style={styles.subtitle}>
        Show this at the entrance. Students scan it to mark themselves present.
      </Text>

      <View style={styles.qrCard}>
        {loading || !code ? (
          <ActivityIndicator size="large" color={COLORS.primaryDark} />
        ) : (
          <QRCode
            value={qrValue}
            size={310}
            color={COLORS.ink}
            backgroundColor="#fff"
          />
        )}
      </View>

      <TouchableOpacity
        style={styles.regenerateButton}
        onPress={generate}
        disabled={loading}
      >
        <Ionicons name="refresh" size={16} color={COLORS.ink} />
        <Text style={styles.regenerateText}>Regenerate code</Text>
      </TouchableOpacity>

      <Text style={styles.hint}>
        Regenerating invalidates the old code — do this if it's been shared or
        you suspect misuse.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: 20,
    paddingTop: 60,
    alignItems: "center",
  },
  backButton: {
    alignSelf: "flex-start",
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 22,
  },
  eyebrow: {
    color: COLORS.primaryDark,
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 2,
    alignSelf: "flex-start",
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: COLORS.ink,
    alignSelf: "flex-start",
    marginTop: 4,
  },
  subtitle: {
    fontSize: 13.5,
    color: COLORS.secondary,
    alignSelf: "flex-start",
    marginTop: 6,
    marginBottom: 28,
    lineHeight: 19,
  },
  qrCard: {
    width: 360,
    height: 360,
    borderRadius: 24,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 22,
  },
  regenerateButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 16,
  },
  regenerateText: {
    fontSize: 13.5,
    fontWeight: "700",
    color: COLORS.ink,
  },
  hint: {
    fontSize: 12,
    color: COLORS.muted,
    textAlign: "center",
    marginTop: 14,
    paddingHorizontal: 30,
  },
});
