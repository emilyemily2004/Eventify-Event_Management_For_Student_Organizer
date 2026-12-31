import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { COLORS } from "../../../src/constants/colors";
import { useAuth } from "../../../src/context/AuthContext";
import {
  deleteAccount,
  signOut,
  updateProfile,
} from "../../../src/services/authService";
import { getInterests } from "../../../src/services/interestService";
import { getStudentPointsSummary } from "../../../src/services/pointService";

export default function Profile() {
  const { user, profile, refreshProfile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(profile?.name ?? "");
  const [phone, setPhone] = useState(profile?.phone ?? "");
  const [saving, setSaving] = useState(false);
  const [interests, setInterests] = useState([]);
  const [points, setPoints] = useState({ total: 0, byCategory: [] });
  const [muted, setMuted] = useState(profile?.notifications_muted ?? false);

  useFocusEffect(
    useCallback(() => {
      if (!user) return;
      getInterests(user.id).then(setInterests);
      getStudentPointsSummary(user.id).then(setPoints);
      setName(profile?.name ?? "");
      setPhone(profile?.phone ?? "");
      setMuted(profile?.notifications_muted ?? false);
    }, [user, profile]),
  );

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert("Name required", "Please enter your name.");
      return;
    }
    setSaving(true);
    const ok = await updateProfile(user.id, { name, phone });
    setSaving(false);

    if (ok) {
      await refreshProfile?.();
      setEditing(false);
    } else {
      Alert.alert("Couldn't save", "Please try again.");
    }
  };

  const handleSignOut = async () => {
    const ok = await signOut();

    if (!ok) {
      Alert.alert("Failed to Sign Out", "Please try again.");
      return;
    }

    router.replace("/login");
  };

  const handleDelete = () => {
    Alert.alert(
      "Delete account",
      "This permanently deletes your account, registrations, and history. This can't be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete forever",
          style: "destructive",
          onPress: () => {
            Alert.alert(
              "Are you sure?",
              "Type nothing needed — this is your final confirmation.",
              [
                { text: "Cancel", style: "cancel" },
                {
                  text: "Yes, delete my account",
                  style: "destructive",
                  onPress: async () => {
                    const ok = await deleteAccount();
                    if (ok) router.replace("/login");
                    else
                      Alert.alert(
                        "Something went wrong",
                        "Couldn't delete your account. Try again.",
                      );
                  },
                },
              ],
            );
          },
        },
      ],
    );
  };

  const handleToggleMute = async (value) => {
    setMuted(value); // optimistic
    const ok = await updateProfile(user.id, { notifications_muted: value });
    if (ok) {
      await refreshProfile?.();
    } else {
      setMuted(!value); // revert on failure
      Alert.alert("Couldn't update", "Please try again.");
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 50 }}
    >
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {(profile?.name ?? "?").charAt(0).toUpperCase()}
          </Text>
        </View>
        <Text style={styles.name}>{profile?.name}</Text>
        <View style={styles.roleBadge}>
          <Text style={styles.roleBadgeText}>{profile?.role}</Text>
        </View>
      </View>

      <View style={styles.statsRow}>
        <TouchableOpacity
          style={styles.statCard}
          onPress={() => router.push("/(student)/points")}
        >
          <Text style={styles.statValue}>{points.total}</Text>
          <Text style={styles.statLabel}>Total points</Text>
        </TouchableOpacity>

        <View style={styles.statCard}>
          <Text style={styles.statValue}>{interests.length}</Text>
          <Text style={styles.statLabel}>Interests</Text>
        </View>
      </View>

      <View style={styles.sectionHeaderRow}>
        <Text style={styles.sectionHeader}>Personal info</Text>
        <TouchableOpacity
          onPress={() => (editing ? handleSave() : setEditing(true))}
          disabled={saving}
        >
          <Text style={styles.editLink}>
            {editing ? (saving ? "Saving…" : "Save") : "Edit"}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>Name</Text>

          {editing ? (
            <TextInput
              value={name}
              onChangeText={setName}
              style={styles.input}
              placeholder="Enter your name"
              placeholderTextColor={COLORS.muted}
            />
          ) : (
            <Text style={styles.fieldValue}>{profile?.name || "Not set"}</Text>
          )}
        </View>

        <View style={styles.divider} />

        <View style={styles.field}>
          <Text style={styles.fieldLabel}>Phone</Text>

          {editing ? (
            <TextInput
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              style={styles.input}
              placeholder="Enter your phone number"
              placeholderTextColor={COLORS.muted}
            />
          ) : (
            <Text style={styles.fieldValue}>{profile?.phone || "Not set"}</Text>
          )}
        </View>

        <View style={styles.divider} />

        <View style={styles.field}>
          <Text style={styles.fieldLabel}>Email</Text>

          <View style={styles.emailRow}>
            <Text style={styles.fieldValue}>{profile?.email || "Not set"}</Text>

            <View style={styles.lockIcon}>
              <Ionicons
                name="lock-closed-outline"
                size={15}
                color={COLORS.muted}
              />
            </View>
          </View>
        </View>
      </View>

      <View style={styles.sectionHeaderRow}>
        <Text style={styles.sectionHeader}>Preferences</Text>
      </View>
      <View style={styles.card}>
        <View style={styles.preferenceRow}>
          <View style={styles.preferenceIconWrap}>
            <Ionicons
              name={
                muted ? "notifications-off-outline" : "notifications-outline"
              }
              size={16}
              color={COLORS.primaryDark}
            />
          </View>
          <View style={styles.preferenceTextWrap}>
            <Text style={styles.preferenceLabel}>Push notifications</Text>
            <Text style={styles.preferenceHint}>
              {muted
                ? "Muted — you'll still see updates in the Notification tab."
                : "You'll be notified about updates, points, and announcements."}
            </Text>
          </View>
          <Switch
            value={!muted}
            onValueChange={(v) => handleToggleMute(!v)}
            trackColor={{ false: COLORS.border, true: COLORS.primary }}
            thumbColor="#fff"
          />
        </View>
      </View>

      <View style={styles.sectionHeaderRow}>
        <Text style={styles.sectionHeader}>Interests</Text>
        <TouchableOpacity onPress={() => router.push("/(student)/interests")}>
          <Text style={styles.editLink}>Edit</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.chipRow}>
        {interests.length === 0 ? (
          <Text style={styles.emptyInterests}>No interests set yet.</Text>
        ) : (
          interests.map((i) => (
            <View key={i} style={styles.interestChip}>
              <Text style={styles.interestChipText}>{i}</Text>
            </View>
          ))
        )}
      </View>

      <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut}>
        <Text style={styles.signOutText}>Sign Out</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
        <Ionicons name="trash-outline" size={16} color={COLORS.danger} />
        <Text style={styles.deleteText}>Delete account</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    alignItems: "center",
    paddingTop: 70,
    paddingBottom: 24,
  },
  avatar: {
    width: 74,
    height: 74,
    borderRadius: 37,
    backgroundColor: COLORS.chip,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  avatarText: {
    fontSize: 28,
    fontWeight: "800",
    color: COLORS.primaryDark,
  },
  name: {
    fontSize: 19,
    fontWeight: "800",
    color: COLORS.ink,
  },
  email: {
    fontSize: 13,
    color: COLORS.secondary,
    marginTop: 2,
  },
  roleBadge: {
    marginTop: 10,
    backgroundColor: COLORS.ink,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
  },
  roleBadgeText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  statsRow: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
  },
  statValue: {
    fontSize: 22,
    fontWeight: "800",
    color: COLORS.ink,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.secondary,
    marginTop: 2,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 10,
    marginTop: 6,
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: "800",
    color: COLORS.secondary,
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },
  editLink: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.primaryDark,
  },
  card: {
    marginHorizontal: 20,
    marginBottom: 22,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    overflow: "hidden",
  },

  field: {
    paddingHorizontal: 16,
    paddingVertical: 14,
  },

  fieldLabel: {
    fontSize: 11,
    color: COLORS.secondary,
    marginBottom: 5,
    fontWeight: "500",
    letterSpacing: 0.2,
  },

  fieldValue: {
    fontSize: 15,
    color: COLORS.ink,
    fontWeight: "600",
    lineHeight: 20,
  },

  input: {
    fontSize: 15,
    color: COLORS.ink,
    fontWeight: "600",
    padding: 0,
    paddingBottom: 5,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    lineHeight: 20,
  },

  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginHorizontal: 16,
  },

  emailRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  lockIcon: {
    width: 30,
    height: 30,
    borderRadius: 13,
    backgroundColor: COLORS.background,
    alignItems: "center",
    justifyContent: "center",
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    paddingHorizontal: 20,
    marginBottom: 26,
  },
  emptyInterests: {
    color: COLORS.muted,
    fontSize: 13,
  },
  interestChip: {
    backgroundColor: COLORS.chip,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  interestChipText: {
    fontSize: 12.5,
    fontWeight: "700",
    color: COLORS.primaryDark,
  },
  signOutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginHorizontal: 20,
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    paddingVertical: 14,
    marginBottom: 12,
  },
  signOutText: {
    fontSize: 14.5,
    fontWeight: "700",
    color: COLORS.card,
  },
  deleteButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginHorizontal: 20,
    paddingVertical: 5,
  },
  deleteText: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.danger,
  },
  preferenceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
  },
  preferenceIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: COLORS.chip,
    alignItems: "center",
    justifyContent: "center",
  },
  preferenceTextWrap: {
    flex: 1,
  },
  preferenceLabel: {
    fontSize: 14.5,
    fontWeight: "700",
    color: COLORS.ink,
  },
  preferenceHint: {
    fontSize: 12,
    color: COLORS.secondary,
    marginTop: 2,
    lineHeight: 16,
  },
});
