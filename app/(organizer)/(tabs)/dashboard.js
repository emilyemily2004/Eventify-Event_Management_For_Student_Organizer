import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import EventCard from "../../../src/components/organizer/EventCard";
import { COLORS } from "../../../src/constants/colors";
import { useAuth } from "../../../src/context/AuthContext";
import {
  deleteEvent,
  getOrganizerEvents,
} from "../../../src/services/orgEventService";

export default function Dashboard() {
  const { user, profile } = useAuth();
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timeout = setTimeout(loadEvents, search ? 350 : 0);
    return () => clearTimeout(timeout);
  }, [search, user]);

  const loadEvents = async () => {
    if (!user) return;
    setLoading(true);
    const data = await getOrganizerEvents(user.id, { search });
    setEvents(data);
    setLoading(false);
  };

  const handleDelete = (id) => {
    Alert.alert("Delete event", "This can't be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deleteEvent(id);
          loadEvents();
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.heroBanner}>
        <Text style={styles.eyebrow}>Organizer</Text>
        <Text style={styles.title}>Hi, {profile ? profile.name : null} 👋</Text>
        <Text style={styles.subtitle}>Manage your campus events</Text>

        <TouchableOpacity
          style={styles.createButton}
          onPress={() => router.push("/(organizer)/create-event")}
        >
          <Ionicons name="add" size={22} color={COLORS.ink} />
        </TouchableOpacity>

        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={18} color={COLORS.muted} />
          <TextInput
            placeholder="Search your events"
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

      <View style={styles.listContainer}>
        <View style={styles.sectionRow}>
          <Text style={styles.section}>Your events</Text>
          <View style={styles.countBadge}>
            <Text style={styles.countBadgeText}>{events.length}</Text>
          </View>
        </View>

        <FlatList
          data={events}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 30 }}
          refreshing={loading}
          onRefresh={loadEvents}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons
                name="calendar-outline"
                size={30}
                color={COLORS.muted}
              />
              <Text style={styles.emptyTitle}>No events yet</Text>
              <Text style={styles.emptyText}>
                Tap Create event to post your first one.
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <EventCard
              event={item}
              onView={() =>
                router.push({
                  pathname: "/(organizer)/event-details",
                  params: { id: item.id },
                })
              }
              onEdit={() =>
                router.push({
                  pathname: "/(organizer)/edit-event",
                  params: { id: item.id },
                })
              }
              onDelete={handleDelete}
            />
          )}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  heroBanner: {
    backgroundColor: COLORS.ink,
    paddingHorizontal: 22,
    paddingTop: 40,
    paddingBottom: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    overflow: "hidden",
  },
  eyebrow: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 2,
    marginBottom: 8,
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    color: "#fff",
    letterSpacing: 0.2,
  },
  subtitle: {
    color: "rgba(255,255,255,0.65)",
    marginTop: 6,
    marginBottom: 12,
    fontSize: 14.5,
  },
  createButton: {
    position: "absolute",
    top: 46,
    right: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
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
    marginBottom: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: COLORS.ink,
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  sectionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1.5,
    borderBottomColor: COLORS.border,
    borderStyle: "solid",
  },
  section: {
    fontSize: 18,
    fontWeight: "800",
    color: COLORS.ink,
  },
  countBadge: {
    backgroundColor: COLORS.chip,
    borderRadius: 20,
    paddingHorizontal: 9,
    paddingVertical: 2,
  },
  countBadgeText: {
    color: COLORS.primaryDark,
    fontWeight: "800",
    fontSize: 12.5,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 50,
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
  },
});
