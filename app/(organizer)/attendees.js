import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useRef, useState } from "react";
import {
  FlatList,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { COLORS } from "../../src/constants/colors";
import {
  getAttendees,
  setAttendance,
} from "../../src/services/orgAttendeeService";
import { supabase } from "../../supabase";

export default function Attendees() {
  const { id } = useLocalSearchParams();
  const [event, setEvent] = useState(null);
  const [attendees, setAttendees] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const pendingWrites = useRef({});
  const queuedValues = useRef({});

  const load = async () => {
    setLoading(true);
    const [{ data: eventData }, attendeeData] = await Promise.all([
      supabase.from("events").select("title, capacity").eq("id", id).single(),
      getAttendees(id),
    ]);
    setEvent(eventData);
    setAttendees(attendeeData);
    setLoading(false);
  };
  // console.log(attendees);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [id]),
  );

  const commitAttendance = async (registrationId, value) => {
    pendingWrites.current[registrationId] = true;

    const ok = await setAttendance(registrationId, value);

    if (!ok) {
      setAttendees((prev) =>
        prev.map((a) =>
          a.registration_id === registrationId ? { ...a, attended: !value } : a,
        ),
      );
    }

    delete pendingWrites.current[registrationId];

    const queued = queuedValues.current[registrationId];
    if (queued !== undefined && queued !== value) {
      delete queuedValues.current[registrationId];
      commitAttendance(registrationId, queued);
    } else {
      delete queuedValues.current[registrationId];
    }
  };

  const toggleAttendance = (registration) => {
    const id = registration.registration_id;
    const next = !registration.attended;

    setAttendees((prev) =>
      prev.map((a) =>
        a.registration_id === id ? { ...a, attended: next } : a,
      ),
    );

    if (pendingWrites.current[id]) {
      queuedValues.current[id] = next;
      return;
    }

    commitAttendance(id, next);
  };

  const filtered = attendees.filter((a) =>
    a.student_name?.toLowerCase().includes(search.toLowerCase()),
  );
  const attendedCount = attendees.filter((a) => a.attended).length;
  const attendanceRate = attendees.length
    ? attendedCount / attendees.length
    : 0;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="chevron-back" size={20} color={COLORS.ink} />
        </TouchableOpacity>

        <Text style={styles.eyebrow}>ATTENDEES</Text>
        <Text style={styles.title}>{event?.title ?? "Loading…"}</Text>

        <View style={styles.summaryRow}>
          <View style={styles.summaryChip}>
            <Ionicons
              name="people-outline"
              size={14}
              color={COLORS.primaryDark}
            />
            <Text style={styles.summaryText}>
              {attendees.length} registered
            </Text>
          </View>
          <View style={styles.summaryChip}>
            <Ionicons
              name="checkmark-circle-outline"
              size={14}
              color={COLORS.success}
            />
            <Text style={styles.summaryText}>{attendedCount} attended</Text>
          </View>
        </View>

        {/* <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{attendees.length}</Text>
            <Text style={styles.statLabel}>Registered</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: COLORS.success }]}>
              {attendedCount}
            </Text>
            <Text style={styles.statLabel}>Attended</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>
              {Math.round(attendanceRate * 100)}%
            </Text>
            <Text style={styles.statLabel}>Turnout</Text>
          </View>
        </View>

        <View style={styles.rateTrack}>
          <View
            style={[
              styles.rateFill,
              {
                width: `${attendanceRate * 100}%`,
                backgroundColor: COLORS.success,
              },
            ]}
          />
        </View> */}

        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={17} color={COLORS.muted} />
          <TextInput
            placeholder="Search by name"
            placeholderTextColor={COLORS.muted}
            value={search}
            onChangeText={setSearch}
            style={styles.searchInput}
          />
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.student_id}
        contentContainerStyle={styles.listContent}
        refreshing={loading}
        onRefresh={load}
        ListEmptyComponent={
          !loading && (
            <View style={styles.emptyState}>
              <Ionicons name="person-outline" size={26} color={COLORS.muted} />
              <Text style={styles.emptyText}>No one has registered yet.</Text>
            </View>
          )
        }
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {(item.student_name ?? "?").charAt(0).toUpperCase()}
              </Text>
            </View>
            <View style={styles.rowInfo}>
              <Text style={styles.rowName} numberOfLines={1}>
                {item.student_name}
              </Text>
              <Text style={styles.rowEmail} numberOfLines={1}>
                {item.student_email}
              </Text>
            </View>
            <View style={styles.attendedToggle}>
              <Text style={styles.toggleLabel}>
                {item.attended ? "Present" : "Absent"}
              </Text>
              <Switch
                value={item.attended}
                onValueChange={() => toggleAttendance(item)}
                trackColor={{ false: COLORS.border, true: COLORS.success }}
                thumbColor="#fff"
              />
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 14,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },
  headerActions: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 14,
  },
  headerActionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.chip,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
  },
  headerActionText: {
    fontSize: 12.5,
    fontWeight: "700",
    color: COLORS.primaryDark,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(15,23,42,0.5)",
    justifyContent: "flex-end",
  },
  modalCard: {
    backgroundColor: COLORS.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 22,
    paddingBottom: 34,
  },
  modalTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: COLORS.ink,
  },
  modalSubtitle: {
    fontSize: 13,
    color: COLORS.secondary,
    marginTop: 4,
    marginBottom: 18,
  },
  modalInput: {
    backgroundColor: COLORS.inputBackground,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    padding: 14,
    fontSize: 15,
    color: COLORS.ink,
    marginBottom: 12,
  },
  modalTextarea: {
    height: 90,
    textAlignVertical: "top",
  },
  modalActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 6,
  },
  modalCancelBtn: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: COLORS.inputBackground,
  },
  modalCancelText: {
    fontWeight: "700",
    color: COLORS.secondary,
  },
  modalSendBtn: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
  },
  modalSendText: {
    fontWeight: "800",
    color: COLORS.ink,
  },
  eyebrow: {
    color: COLORS.primaryDark,
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 2,
    marginBottom: 4,
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    color: COLORS.ink,
    marginBottom: 12,
  },
  summaryRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 14,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: "center",
  },
  summaryChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  summaryText: {
    fontSize: 12.5,
    fontWeight: "600",
    color: COLORS.ink,
  },
  statValue: {
    fontSize: 18,
    fontWeight: "800",
    color: COLORS.ink,
  },
  statLabel: {
    fontSize: 11,
    color: COLORS.secondary,
    marginTop: 2,
  },
  rateTrack: {
    height: 5,
    borderRadius: 3,
    backgroundColor: COLORS.primaryDark,
    overflow: "hidden",
    marginBottom: 18,
  },
  rateFill: {
    height: "100%",
    borderRadius: 3,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 46,
  },
  searchInput: {
    flex: 1,
    fontSize: 14.5,
    color: COLORS.ink,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 60,
    gap: 8,
  },
  emptyText: {
    color: COLORS.secondary,
    fontSize: 14,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: COLORS.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    marginBottom: 10,
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.chip,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontWeight: "800",
    color: COLORS.primaryDark,
    fontSize: 15,
  },
  rowInfo: {
    flex: 1,
  },
  rowName: {
    fontSize: 14.5,
    fontWeight: "700",
    color: COLORS.ink,
  },
  rowEmail: {
    fontSize: 12,
    color: COLORS.secondary,
    marginTop: 1,
  },
  attendedToggle: {
    alignItems: "center",
  },
  toggleLabel: {
    fontSize: 10.5,
    fontWeight: "700",
    color: COLORS.secondary,
    marginBottom: 2,
  },
});
