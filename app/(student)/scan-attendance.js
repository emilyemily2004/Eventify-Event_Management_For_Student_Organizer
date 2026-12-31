import { Ionicons } from "@expo/vector-icons";
import { CameraView, useCameraPermissions } from "expo-camera";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Linking,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { COLORS } from "../../src/constants/colors";
import { useAuth } from "../../src/context/AuthContext";
import { checkInAttendance } from "../../src/services/attendanceService";

export default function ScanAttendance() {
  const { user } = useAuth();
  const [permission, requestPermission] = useCameraPermissions();
  const [result, setResult] = useState(null);
  const [checking, setChecking] = useState(false);
  const scannedRef = useRef(false);

  useEffect(() => {
    if (permission && !permission.granted && permission.canAskAgain) {
      requestPermission();
    }
  }, [permission]);

  const handleScan = async ({ data }) => {
    if (scannedRef.current || checking) return;
    scannedRef.current = true;
    setChecking(true);

    let parsed;
    try {
      parsed = JSON.parse(data);
    } catch {
      setResult({
        success: false,
        message: "That doesn't look like an attendance code.",
      });
      setChecking(false);
      return;
    }

    const response = await checkInAttendance(parsed.eventId, parsed.code);
    setResult(response);
    setChecking(false);
  };

  const scanAgain = () => {
    setResult(null);
    scannedRef.current = false;
  };

  if (!permission) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color={COLORS.primaryDark} />
      </View>
    );
  }

  if (!permission.granted && !permission.canAskAgain) {
    return (
      <View style={styles.centered}>
        <Ionicons name="camera-outline" size={40} color={COLORS.muted} />
        <Text style={styles.permissionTitle}>Camera access is off</Text>
        <Text style={styles.permissionText}>
          Turn on camera access in Settings to scan attendance codes.
        </Text>
        <TouchableOpacity
          style={styles.permissionButton}
          onPress={() => Linking.openSettings()}
        >
          <Text style={styles.permissionButtonText}>Open Settings</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.cancelLink}>Cancel</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!permission.granted) {
    // Between mount and the OS dialog resolving — camera not ready yet.
    return (
      <View style={styles.centered}>
        <ActivityIndicator color={COLORS.primaryDark} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {!result && (
        <CameraView
          style={StyleSheet.absoluteFill}
          barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
          onBarcodeScanned={handleScan}
        />
      )}

      <TouchableOpacity
        style={styles.closeButton}
        onPress={() => router.back()}
      >
        <Ionicons name="close" size={22} color="#fff" />
      </TouchableOpacity>

      {!result && (
        <View style={styles.frameOverlay} pointerEvents="none">
          <View style={styles.frame} />
          <Text style={styles.frameHint}>Point your camera at the QR code</Text>
        </View>
      )}

      {checking && (
        <View style={styles.resultOverlay}>
          <ActivityIndicator size="large" color="#fff" />
        </View>
      )}

      {result && (
        <View style={styles.resultOverlay}>
          <View
            style={[
              styles.resultIcon,
              result.success
                ? styles.resultIconSuccess
                : styles.resultIconError,
            ]}
          >
            <Ionicons
              name={result.success ? "checkmark" : "close"}
              size={36}
              color="#fff"
            />
          </View>
          <Text style={styles.resultTitle}>
            {result.success ? "You're checked in!" : "Couldn't check in"}
          </Text>
          <Text style={styles.resultMessage}>{result.message}</Text>

          <View style={styles.resultActions}>
            {!result.success && (
              <TouchableOpacity style={styles.retryButton} onPress={scanAgain}>
                <Text style={styles.retryButtonText}>Scan again</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={styles.doneButton}
              onPress={() => router.back()}
            >
              <Text style={styles.doneButtonText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 30,
    backgroundColor: COLORS.background,
    gap: 6,
  },
  permissionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: COLORS.ink,
    marginTop: 12,
  },
  permissionText: {
    fontSize: 13.5,
    color: COLORS.secondary,
    textAlign: "center",
    marginTop: 6,
    marginBottom: 20,
    lineHeight: 19,
  },
  permissionButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 13,
    borderRadius: 16,
    marginBottom: 14,
  },
  permissionButtonText: {
    color: COLORS.card,
    fontWeight: "800",
    fontSize: 14.5,
  },
  cancelLink: {
    color: COLORS.secondary,
    fontSize: 13,
    fontWeight: "600",
  },
  closeButton: {
    position: "absolute",
    top: 54,
    left: 18,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.5)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
  frameOverlay: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  frame: {
    width: 250,
    height: 250,
    borderRadius: 24,
    borderWidth: 3,
    borderColor: "rgba(255,255,255,0.85)",
  },
  frameHint: {
    color: "#fff",
    fontSize: 13.5,
    fontWeight: "600",
    marginTop: 20,
  },
  resultOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(15,23,42,0.95)",
    alignItems: "center",
    justifyContent: "center",
    padding: 30,
  },
  resultIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  resultIconSuccess: {
    backgroundColor: COLORS.success,
  },
  resultIconError: {
    backgroundColor: COLORS.danger,
  },
  resultTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#fff",
    marginBottom: 8,
  },
  resultMessage: {
    fontSize: 14,
    color: "rgba(255,255,255,0.75)",
    textAlign: "center",
    marginBottom: 30,
    lineHeight: 20,
  },
  resultActions: {
    flexDirection: "row",
    gap: 10,
  },
  retryButton: {
    backgroundColor: "rgba(255,255,255,0.15)",
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: 16,
  },
  retryButtonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
  },
  doneButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: 16,
  },
  doneButtonText: {
    color: COLORS.card,
    fontWeight: "800",
    fontSize: 14,
  },
});
