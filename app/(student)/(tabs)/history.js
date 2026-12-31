import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { COLORS, categoryColor } from "../../../src/constants/colors";
import { useAuth } from "../../../src/context/AuthContext";
import {
  cancelRegistration,
  getMyRegistrations,
} from "../../../src/services/studentEventService";

export default function EventHistory() {
  const { user } = useAuth();
  const [tab, setTab] = useState("upcoming");
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const data = await getMyRegistrations(user.id);
    setRegistrations(data);
    setLoading(false);
  };

  useFocusEffect(
    useCallback(() => {
      load();
    }, []),
  );

  const now = new Date();
  const upcoming = registrations.filter((r) => {
    const startDate = r.events?.start_date;
    return startDate && new Date(startDate) >= now;
  });

  const past = registrations.filter((r) => {
    const endDate = r.events?.end_date;
    return endDate && new Date(endDate) < now;
  });
  const list = tab === "upcoming" ? upcoming : past;

  const totalPoints = registrations
    .filter((r) => r.attended === true)
    .reduce((sum, r) => sum + Number(r.events?.points ?? 0), 0);

  const handleCancel = (registration) => {
    Alert.alert(
      "Cancel registration",
      `Leave "${registration.events.title}"?`,
      [
        { text: "Keep my spot", style: "cancel" },
        {
          text: "Leave Anyways",
          style: "destructive",
          onPress: async () => {
            const ok = await cancelRegistration(registration.id);
            if (ok) load();
          },
        },
      ],
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Your events</Text>

        <TouchableOpacity onPress={() => router.push("/(student)/points")}>
          <View style={styles.pointsCard}>
            <Ionicons name="ribbon" size={22} color={COLORS.primaryDark} />
            <View style={styles.pointsContainer}>
              <Text style={styles.pointsValue}>{totalPoints}</Text>
              <Text style={styles.pointsLabel}>points earned so far</Text>
            </View>
          </View>
        </TouchableOpacity>

        <View style={styles.segment}>
          <TouchableOpacity
            style={[
              styles.segmentBtn,
              tab === "upcoming" && styles.segmentBtnActive,
            ]}
            onPress={() => setTab("upcoming")}
          >
            <Text
              style={[
                styles.segmentText,
                tab === "upcoming" && styles.segmentTextActive,
              ]}
            >
              Upcoming ({upcoming.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.segmentBtn,
              tab === "past" && styles.segmentBtnActive,
            ]}
            onPress={() => setTab("past")}
          >
            <Text
              style={[
                styles.segmentText,
                tab === "past" && styles.segmentTextActive,
              ]}
            >
              Past ({past.length})
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={list}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshing={loading}
        onRefresh={load}
        ListEmptyComponent={
          !loading && (
            <View style={styles.emptyState}>
              <Ionicons
                name="calendar-outline"
                size={28}
                color={COLORS.muted}
              />
              <Text style={styles.emptyText}>
                {tab === "upcoming"
                  ? "No upcoming events yet."
                  : "No past events yet."}
              </Text>
            </View>
          )
        }
        renderItem={({ item }) => {
          const accent = categoryColor(item.events.category);
          return (
            <TouchableOpacity
              style={styles.card}
              onPress={() =>
                router.push({
                  pathname: "/(student)/event-details",
                  params: { id: item.events.id },
                })
              }
            >
              <View style={[styles.spine, { backgroundColor: accent }]} />
              <View style={styles.cardBody}>
                <Text style={styles.eventTitle} numberOfLines={1}>
                  {item.events.title}
                </Text>
                <Text style={styles.eventMeta}>
                  {new Date(item.events.end_date).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                  {"  ·  "}
                  {item.events.venue}
                </Text>

                {tab === "past" ? (
                  <View
                    style={[
                      styles.statusPill,
                      item.attended ? styles.attendedPill : styles.missedPill,
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusPillText,
                        {
                          color: item.attended ? COLORS.success : COLORS.danger,
                        },
                      ]}
                    >
                      {item.attended
                        ? `Attended${item.events.points ? ` · +${item.events.points} pts` : ""}`
                        : "Absent"}
                    </Text>
                  </View>
                ) : (
                  <TouchableOpacity onPress={() => handleCancel(item)}>
                    <Text style={styles.cancelText}>Cancel registration</Text>
                  </TouchableOpacity>
                )}
              </View>
            </TouchableOpacity>
          );
        }}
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
    paddingBottom: 6,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: COLORS.ink,
    marginBottom: 16,
  },
  pointsCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: COLORS.chip,
    borderRadius: 16,
    padding: 14,
    marginBottom: 18,
    height: 65,
  },
  pointsContainer: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  pointsValue: {
    fontSize: 20,
    fontWeight: "800",
    color: COLORS.ink,
    paddingRight: 10,
  },
  pointsLabel: {
    fontSize: 12.5,
    color: COLORS.secondary,
  },
  segment: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 6,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 14,
    alignItems: "center",
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  segmentBtnActive: {
    backgroundColor: COLORS.ink,
    borderColor: COLORS.ink,
  },
  segmentText: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.secondary,
  },
  segmentTextActive: {
    color: "#fff",
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 14,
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
  card: {
    flexDirection: "row",
    backgroundColor: COLORS.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12,
    overflow: "hidden",
  },
  spine: {
    width: 5,
  },
  cardBody: {
    flex: 1,
    padding: 14,
  },
  eventTitle: {
    fontSize: 15.5,
    fontWeight: "700",
    color: COLORS.ink,
    marginBottom: 4,
  },
  eventMeta: {
    fontSize: 12.5,
    color: COLORS.secondary,
    marginBottom: 8,
  },
  statusPill: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  attendedPill: {
    backgroundColor: "#EAF7EE",
  },
  missedPill: {
    backgroundColor: "#FEECEC",
  },
  statusPillText: {
    fontSize: 11.5,
    fontWeight: "700",
  },
  cancelText: {
    fontSize: 12.5,
    fontWeight: "700",
    color: COLORS.danger,
  },
});
