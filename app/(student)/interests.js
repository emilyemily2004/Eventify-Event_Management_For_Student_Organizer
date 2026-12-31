import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { EVENT_CATEGORIES } from "../../src/constants/categories";
import { COLORS } from "../../src/constants/colors";
import { useAuth } from "../../src/context/AuthContext";
import {
  saveInterests
} from "../../src/services/interestService";

export default function InterestsOnboarding() {
  const { user } = useAuth();
  const [selected, setSelected] = useState([]);
  const [saving, setSaving] = useState(false);

  const toggle = (value) => {
    setSelected((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value],
    );
  };

  const finish = async (skip = false) => {
    setSaving(true);
    const ok = await saveInterests(user.id, skip ? [] : selected);
    setSaving(false);

    if (!ok) {
      Alert.alert(
        "Something went wrong",
        "Couldn't save your interests. Try again.",
      );
      return;
    }
    router.replace("/(student)/home");
  };

  return (
    <View style={styles.container}>
      <View style={styles.iconWrap}>
        <Ionicons
          name="sparkles-outline"
          size={26}
          color={COLORS.primaryDark}
        />
      </View>

      <Text style={styles.title}>What are you into?</Text>
      <Text style={styles.subtitle}>
        Pick a few categories — we'll use these to recommend events that worth
        your time.
      </Text>

      <View style={styles.grid}>
        {EVENT_CATEGORIES.map((cat) => {
          const active = selected.includes(cat.value);
          return (
            <TouchableOpacity
              key={cat.value}
              style={[styles.chip, active && styles.chipActive]}
              onPress={() => toggle(cat.value)}
              activeOpacity={0.8}
            >
              {active && (
                <Ionicons
                  name="checkmark"
                  size={15}
                  color={COLORS.card}
                  style={{ marginRight: 5 }}
                />
              )}
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {cat.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <TouchableOpacity
        style={[styles.button, selected.length === 0 && styles.buttonDisabled]}
        onPress={() => finish(false)}
        disabled={saving || selected.length === 0}
      >
        <Text style={styles.buttonText}>
          {saving
            ? "Saving…"
            : `Continue${selected.length ? ` (${selected.length})` : ""}`}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => finish(true)} disabled={saving}>
        <Text style={styles.skip}>Skip for now</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: 24,
    paddingTop: 90,
  },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: COLORS.chip,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    color: COLORS.ink,
  },
  subtitle: {
    color: COLORS.secondary,
    marginTop: 6,
    marginBottom: 28,
    fontSize: 14.5,
    lineHeight: 20,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 34,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 22,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipText: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.secondary,
  },
  chipTextActive: {
    color: COLORS.card,
  },
  button: {
    backgroundColor: COLORS.primary,
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: "center",
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: COLORS.card,
    fontWeight: "800",
    fontSize: 16,
  },
  skip: {
    textAlign: "center",
    color: COLORS.secondary,
    fontSize: 13,
    marginTop: 16,
    fontWeight: "600",
  },
});
