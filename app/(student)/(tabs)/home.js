import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import StudentEventCard from "../../../src/components/student/EventCard";
import { EVENT_CATEGORIES } from "../../../src/constants/categories";
import { COLORS } from "../../../src/constants/colors";
import { useAuth } from "../../../src/context/AuthContext";
import {
  getEvents,
  isJoined,
  joinEvent,
  leaveEvent,
} from "../../../src/services/studentEventService";

const RECS_TTL_MS = 1000 * 60 * 60 * 6;

export default function StudentHome() {
  const { user, profile } = useAuth();
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState(null);
  const [events, setEvents] = useState([]);
  const [joinedMap, setJoinedMap] = useState({});
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const data = await getEvents({ search, category: activeCategory });
    setEvents(data);

    const joinedEntries = await Promise.all(
      data.map(async (e) => [e.id, await isJoined(e.id, user.id)]),
    );
    setJoinedMap(Object.fromEntries(joinedEntries));
    setLoading(false);
  };

  useEffect(() => {
    const timeout = setTimeout(load, search ? 350 : 0);
    return () => clearTimeout(timeout);
  }, [search, activeCategory]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [profile]),
  );

  const handleJoin = async (event) => {
    const alreadyJoined = joinedMap[event.id];

    if (alreadyJoined) {
      Alert.alert(
        "Leave event",
        "You'll need to rejoin if you change your mind.",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Leave",
            style: "destructive",
            onPress: async () => {
              const ok = await leaveEvent(event.id, user.id);
              if (ok) setJoinedMap((prev) => ({ ...prev, [event.id]: false }));
            },
          },
        ],
      );
      return;
    }

    const ok = await joinEvent(event.id, user.id);
    if (ok) {
      setJoinedMap((prev) => ({ ...prev, [event.id]: true }));
    } else {
      Alert.alert(
        "Couldn't join",
        "This event might be full, or you're already registered.",
      );
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.heroBanner}>
        <View style={styles.header}>
          <Text style={styles.greeting}>
            Hi, {profile?.name?.split(" ")[0] ?? "there"} 👋
          </Text>
          <Text style={styles.subtitle}>
            Discover what's happening on campus
          </Text>

          <TouchableOpacity
            style={styles.scanButton}
            onPress={() => router.push("/(student)/scan-attendance")}
          >
            <Ionicons name="qr-code-outline" size={20} color={COLORS.ink} />
          </TouchableOpacity>

          <View style={styles.searchBar}>
            <Ionicons name="search-outline" size={18} color={COLORS.muted} />
            <TextInput
              placeholder="Search events"
              placeholderTextColor={COLORS.muted}
              value={search}
              onChangeText={setSearch}
              style={styles.searchInput}
            />
            {search.length > 0 && (
              <TouchableOpacity onPress={() => setSearch("")}>
                <Ionicons name="close-circle" size={18} color={COLORS.muted} />
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>

      {/* <Text style={styles.browseLabel}>Browse all events</Text> */}
      <View style={{ flex: 0, paddingVertical: 14 }}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={[
            ...(profile?.ai_recommendations_enabled !== false
              ? [{ label: "AI picks", value: "__ai__" }]
              : []),
            { label: "All", value: null },
            ...EVENT_CATEGORIES,
          ]}
          keyExtractor={(item) => item.label}
          contentContainerStyle={styles.filterRow}
          renderItem={({ item }) => {
            if (item.value === "__ai__") {
              return (
                <TouchableOpacity
                  style={styles.recsPillChip}
                  onPress={() => router.push("/(student)/recommendations")}
                >
                  <Ionicons
                    name="sparkles"
                    size={13}
                    color={COLORS.primaryDark}
                  />
                  <Text style={styles.recsPillChipText}>{item.label}</Text>
                </TouchableOpacity>
              );
            }

            const active = activeCategory === item.value;
            return (
              <TouchableOpacity
                style={[styles.filterChip, active && styles.filterChipActive]}
                onPress={() => setActiveCategory(item.value)}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    active && styles.filterChipTextActive,
                  ]}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          }}
        />
      </View>

      <FlatList
        data={events}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        refreshing={loading}
        onRefresh={load}
        ListEmptyComponent={
          !loading && (
            <View style={styles.emptyState}>
              <Ionicons
                name="calendar-outline"
                size={30}
                color={COLORS.muted}
              />
              <Text style={styles.emptyTitle}>No events found</Text>
              <Text style={styles.emptyText}>
                {search || activeCategory
                  ? "Try a different search or filter."
                  : "Check back soon for new events."}
              </Text>
            </View>
          )
        }
        renderItem={({ item }) => (
          <StudentEventCard
            event={item}
            joined={!!joinedMap[item.id]}
            onView={() =>
              router.push({
                pathname: "/(student)/event-details",
                params: { id: item.id },
              })
            }
            onJoin={handleJoin}
          />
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
  heroBanner: {
    backgroundColor: COLORS.primarySecondary,
    paddingBottom: 14,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    overflow: "hidden",
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 14,
  },
  greeting: {
    fontSize: 24,
    fontWeight: "800",
    color: COLORS.card,
  },
  subtitle: {
    color: COLORS.card,
    marginTop: 4,
    marginBottom: 16,
    fontSize: 14,
  },
  scanButton: {
    position: "absolute",
    top: 55,
    right: 20,
    width: 38,
    height: 38,
    borderRadius: 30,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    paddingHorizontal: 14,
    height: 48,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: COLORS.ink,
  },
  browseLabel: {
    fontSize: 12,
    fontWeight: "800",
    color: COLORS.secondary,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 0,
  },
  filterRow: {
    paddingHorizontal: 20,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterChipActive: {
    backgroundColor: COLORS.primarySecondary,
    borderColor: COLORS.primarySecondary,
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.secondary,
  },
  filterChipTextActive: {
    color: COLORS.card,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 60,
    gap: 6,
  },
  emptyTitle: {
    fontWeight: "700",
    color: COLORS.ink,
    marginTop: 8,
    fontSize: 15.5,
  },
  emptyText: {
    color: COLORS.secondary,
    fontSize: 13.5,
    textAlign: "center",
    paddingHorizontal: 30,
  },
  recsPillChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.chip,
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  recsPillChipText: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.primaryDark,
  },
});
