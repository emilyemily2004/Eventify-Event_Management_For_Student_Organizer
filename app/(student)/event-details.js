import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { AgendaTimeline } from "../../src/components/AgendaTimeline";
import { PosterImage } from "../../src/components/PosterImage";
import { COLORS, categoryColor } from "../../src/constants/colors";
import { useAuth } from "../../src/context/AuthContext";
import {
  getEventById,
  getLiveAttendeeCount,
  isJoined,
  joinEvent,
  leaveEvent,
} from "../../src/services/studentEventService";
import { supabase } from "../../supabase";

const formatTime = (time) => {
  if (!time) return "";
  const [hour, minute] = time.split(":");
  const date = new Date();
  date.setHours(Number(hour), Number(minute));
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};

export default function StudentEventDetails() {
  const { id } = useLocalSearchParams();
  const { user } = useAuth();
  const [event, setEvent] = useState(null);
  const [joined, setJoined] = useState(false);
  const [attendeeCount, setAttendeeCount] = useState(0);
  const [busy, setBusy] = useState(false);
  const [showPoster, setShowPoster] = useState(false);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [id]),
  );

  useEffect(() => {
    if (!id) return;

    const channel = supabase
      .channel(`registrations-${id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "registrations",
          filter: `event_id=eq.${id}`,
        },
        () => {
          getLiveAttendeeCount(id).then((count) => {
            if (count !== null) setAttendeeCount(count);
          });
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [id]);

  const load = async () => {
    const [eventData, joinedStatus, count] = await Promise.all([
      getEventById(id),
      isJoined(id, user.id),
      getLiveAttendeeCount(id),
    ]);

    setEvent(eventData);
    setJoined(joinedStatus);

    if (count !== null) {
      setAttendeeCount(count);
      // console.log(count);
    }
  };

  const handleJoin = async () => {
    if (busy) return;
    setBusy(true);

    if (joined) {
      Alert.alert("Leave event", "Are you sure you want to leave this event?", [
        { text: "Cancel", style: "cancel" },
        {
          text: "Leave",
          style: "destructive",
          onPress: async () => {
            const ok = await leaveEvent(id, user.id);
            if (ok) {
              setJoined(false);
              setAttendeeCount((c) => Math.max(0, c - 1));
            }
          },
        },
      ]);
      setBusy(false);
      return;
    }

    const liveCount = await getLiveAttendeeCount(id);
    if (liveCount !== null) {
      setAttendeeCount(liveCount);
      if (event.capacity && liveCount >= event.capacity) {
        Alert.alert("Event full", "This event just reached its capacity.");
        setBusy(false);
        return;
      }
    }

    const ok = await joinEvent(id, user.id);
    if (ok) {
      setJoined(true);
      setAttendeeCount((c) => c + 1);
    } else {
      Alert.alert(
        "Couldn't join",
        "This event might be full, or you're already registered.",
      );
    }
    setBusy(false);
  };

  if (!event) return null;

  const accent = categoryColor(event.category);
  const isFull = event.capacity ? attendeeCount >= event.capacity : false;
  const filled = event.capacity
    ? Math.min(1, attendeeCount / event.capacity)
    : 0;
  const organizerName = event.profiles?.name ?? "Campus Organizer";

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 110 }}
      >
        <View style={styles.posterWrap}>
          <TouchableOpacity
            activeOpacity={0.95}
            onPress={() => setShowPoster(true)}
          >
            {event.poster_url === "" ? (
              <View style={styles.posterPlaceholder}>
                <Ionicons name="image-outline" size={34} color={COLORS.muted} />
              </View>
            ) : (
              <PosterImage uri={event.poster_url} style={styles.poster} />
            )}
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="chevron-back" size={20} color={COLORS.ink} />
          </TouchableOpacity>
        </View>

        <View style={styles.body}>
          <View style={styles.badgeRow}>
            {!!event.category && (
              <View style={[styles.badge, { backgroundColor: accent }]}>
                <Text style={styles.badgeText}>{event.category}</Text>
              </View>
            )}
            {isFull && (
              <View style={[styles.badge, styles.fullBadge]}>
                <Text style={[styles.badgeText, { color: COLORS.danger }]}>
                  Full
                </Text>
              </View>
            )}
          </View>
          <View style={styles.organizerRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {organizerName.charAt(0).toUpperCase()}
              </Text>
            </View>
            <Text style={styles.organizerName}>{organizerName}</Text>
          </View>

          <Text style={styles.title}>{event.title}</Text>

          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Ionicons
                name="location-outline"
                size={18}
                color={COLORS.primaryDark}
              />
              <Text style={styles.infoText}>{event.venue}</Text>
            </View>
            <View style={styles.infoRow}>
              <Ionicons
                name="calendar-outline"
                size={18}
                color={COLORS.primaryDark}
              />
              <Text style={styles.infoText}>
                {event.start_date === event.end_date
                  ? new Date(event.start_date).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })
                  : `${new Date(event.start_date).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })} - ${new Date(event.end_date).toLocaleDateString(
                      "en-GB",
                      {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      },
                    )}`}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Ionicons
                name="time-outline"
                size={18}
                color={COLORS.primaryDark}
              />
              <Text style={styles.infoText}>
                {formatTime(event.start_time)} – {formatTime(event.end_time)}
              </Text>
            </View>
            {event.points != 0 && (
              <View style={styles.infoRow}>
                <View style={styles.infoContainer}>
                  <Ionicons
                    name="ribbon-outline"
                    size={18}
                    color={COLORS.primaryDark}
                  />
                  {/* <Text style={styles.infoLabel}>Points</Text> */}
                </View>

                <Text style={styles.infoText}>{event.points} points</Text>
              </View>
            )}
            <View style={styles.infoRow}>
              <Ionicons
                name="people-outline"
                size={18}
                color={COLORS.primaryDark}
              />
              <View style={styles.capacityTrack}>
                <View
                  style={[
                    styles.capacityFill,
                    { width: `${filled * 100}%`, backgroundColor: accent },
                  ]}
                />
              </View>
              <Text style={styles.capacityText}>
                {attendeeCount}/{event.capacity}
              </Text>
            </View>
          </View>

          <Text style={styles.sectionLabel}>About this event</Text>
          <Text style={styles.description}>
            {event.description == ""
              ? "No description available."
              : event.description}
          </Text>

          {event.agenda && event.agenda.length > 0 && (
            <>
              <Text style={styles.sectionLabel}>Agenda</Text>
              <AgendaTimeline agenda={event.agenda} />
            </>
          )}
        </View>
      </ScrollView>

      <View style={styles.actionBar}>
        <TouchableOpacity
          style={[
            styles.joinButton,
            joined && styles.joinButtonJoined,
            !joined && isFull && styles.joinButtonDisabled,
          ]}
          onPress={handleJoin}
          disabled={busy || (!joined && isFull)}
        >
          <Text style={[styles.joinText, joined && styles.joinTextJoined]}>
            {busy
              ? "…"
              : joined
                ? "You're going"
                : isFull
                  ? "Event full"
                  : "Join event"}
          </Text>
        </TouchableOpacity>
      </View>
      <Modal
        visible={showPoster}
        transparent
        animationType="fade"
        statusBarTranslucent
      >
        <TouchableOpacity
          style={styles.modalBackground}
          activeOpacity={1}
          onPress={() => setShowPoster(false)}
        >
          <Image
            source={{ uri: event.poster_url }}
            style={styles.fullPoster}
            resizeMode="contain"
          />
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  posterWrap: {
    backgroundColor: COLORS.ink,
  },
  poster: {
    width: "100%",
    height: "100%",
  },
  posterPlaceholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.inputBackground,
  },
  backButton: {
    position: "absolute",
    top: 54,
    left: 18,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(255,255,255,0.9)",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#0F172A",
    shadowOpacity: 0.15,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  body: {
    padding: 20,
  },
  organizerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 14,
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.chip,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontWeight: "800",
    color: COLORS.primaryDark,
    fontSize: 14,
  },
  organizerName: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.ink,
  },
  badgeRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 14,
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  fullBadge: {
    backgroundColor: "#FEECEC",
  },
  badgeText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: COLORS.ink,
    marginBottom: 18,
    lineHeight: 30,
  },
  infoCard: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 22,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
  },
  infoIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  infoLabel: {
    fontSize: 11.5,
    color: COLORS.secondary,
    marginBottom: 2,
  },
  infoText: {
    fontSize: 15,
    color: COLORS.ink,
    fontWeight: "600",
  },
  capacityTrack: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.inputBackground,
    overflow: "hidden",
  },
  capacityFill: {
    height: "100%",
    borderRadius: 4,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: "800",
    color: COLORS.secondary,
    letterSpacing: 1.5,
    textTransform: "uppercase",
    marginBottom: 10,
  },
  description: {
    fontSize: 15.5,
    lineHeight: 23,
    color: COLORS.ink,
    marginBottom: 22,
  },
  actionBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    paddingBottom: 30,
    backgroundColor: COLORS.background,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  joinButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    paddingVertical: 16,
  },
  joinButtonJoined: {
    backgroundColor: COLORS.chip,
  },
  joinButtonDisabled: {
    backgroundColor: COLORS.border,
  },
  joinText: {
    fontWeight: "800",
    color: COLORS.card,
    fontSize: 15.5,
  },
  joinTextJoined: {
    color: COLORS.success,
  },
  modalBackground: {
    flex: 1,
    backgroundColor: "rgba(0,0,0)",
    justifyContent: "center",
    alignItems: "center",
  },
  fullPoster: {
    width: "100%",
    height: "100%",
  },
});
