import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  Image,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { AgendaTimeline } from "../../src/components/AgendaTimeline";
import { PosterImage } from "../../src/components/PosterImage";
import {
  COLORS,
  categoryColor,
  getDisplayState,
} from "../../src/constants/colors";
import { sendAnnouncement } from "../../src/services/orgAttendeeService";
import { deleteEvent, loadEvent } from "../../src/services/orgEventService";

const formatTime = (time) => {
  if (!time) return "";
  const [hour, minute] = time.split(":");
  const date = new Date();
  date.setHours(Number(hour), Number(minute));
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};

export default function EventDetails() {
  const { id } = useLocalSearchParams();
  const [showPoster, setShowPoster] = useState(false);
  const [event, setEvent] = useState(null);
  const [stats, setStats] = useState({ total: 0, attended: 0 });
  const [announceOpen, setAnnounceOpen] = useState(false);
  const [announceTitle, setAnnounceTitle] = useState("");
  const [announceBody, setAnnounceBody] = useState("");
  const [sending, setSending] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    const fetchEvent = async () => {
      const data = await loadEvent(id);
      setEvent(data);
    };
    fetchEvent();
  }, []);

  const handleDelete = () => {
    Alert.alert("Delete event", "This can't be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deleteEvent(id);
          router.back();
        },
      },
    ]);
  };

  const handleSendAnnouncement = async () => {
    if (!announceTitle.trim()) {
      Alert.alert("Add a title", "Give the announcement a short title.");
      return;
    }
    setSending(true);
    const ok = await sendAnnouncement(id, announceTitle, announceBody);
    setSending(false);

    if (ok) {
      setAnnounceOpen(false);
      setAnnounceTitle("");
      setAnnounceBody("");
      Alert.alert("Sent", `Notified ${attendeeCount} attendee.`);
    } else {
      Alert.alert("Couldn't send", "Please try again.");
    }
  };

  if (!event) return null;

  const accent = categoryColor(event.category);
  const attendeeCount = event.attendee_count ?? 0;
  const filled = event.capacity
    ? Math.min(1, attendeeCount / event.capacity)
    : 0;
  const displayState = getDisplayState(event);

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 110 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={async () => {
              setRefreshing(true);
              const data = await loadEvent(id);
              setEvent(data);
              setRefreshing(false);
            }}
          />
        }
      >
        <View style={styles.posterWrap}>
          <TouchableOpacity
            activeOpacity={0.95}
            onPress={() => setShowPoster(true)}
          >
            {event.poster_url === "" ? (
              <View style={styles.posterPlaceholder}>
                <Ionicons name="image-outline" size={20} color={COLORS.muted} />
              </View>
            ) : (
              <PosterImage uri={event.poster_url} />
            )}
          </TouchableOpacity>
        </View>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="chevron-back" size={20} color={COLORS.ink} />
        </TouchableOpacity>

        <View style={styles.body}>
          <View style={styles.badgeRow}>
            {!!event.category && (
              <View style={[styles.badge, { backgroundColor: accent }]}>
                <Text style={styles.badgeText}>{event.category}</Text>
              </View>
            )}
            <View style={[styles.badge, styles.statusBadge]}>
              <View
                style={
                  displayState === "Upcoming"
                    ? styles.statusUpcomingDot
                    : styles.statusEndedDot
                }
              />
              <Text style={[styles.badgeText, { color: COLORS.ink }]}>
                {displayState}
              </Text>
            </View>
          </View>

          <Text style={styles.title}>{event.title}</Text>

          <View style={styles.quickActions}>
            <TouchableOpacity
              style={styles.quickActionBtn}
              onPress={() =>
                router.push({
                  pathname: "/(organizer)/attendance-qr",
                  params: { id },
                })
              }
            >
              <View style={styles.quickActionIcon}>
                <Ionicons
                  name="qr-code-outline"
                  size={18}
                  color={COLORS.primaryDark}
                />
              </View>
              <Text style={styles.quickActionText}>Attendance QR</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickActionBtn}
              onPress={() => setAnnounceOpen(true)}
            >
              <View style={styles.quickActionIcon}>
                <Ionicons
                  name="megaphone-outline"
                  size={18}
                  color={COLORS.primaryDark}
                />
              </View>
              <Text style={styles.quickActionText}>Notify attendees</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <View style={styles.infoContainer}>
                <Ionicons
                  name="location-outline"
                  size={18}
                  color={COLORS.primaryDark}
                />
                {/* <Text style={styles.infoLabel}>Venue</Text> */}
              </View>
              <Text style={styles.infoText}>{event.venue}</Text>
            </View>
            <View style={styles.infoRow}>
              <View style={styles.infoContainer}>
                <Ionicons
                  name="calendar-outline"
                  size={18}
                  color={COLORS.primaryDark}
                />
                {/* <Text style={styles.infoLabel}>Calender</Text> */}
              </View>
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
              <View style={styles.infoContainer}>
                <Ionicons
                  name="time-outline"
                  size={18}
                  color={COLORS.primaryDark}
                />
                {/* <Text style={styles.infoLabel}>Time</Text> */}
              </View>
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
          </View>

          <Text style={styles.sectionLabel}>Registrations</Text>
          <TouchableOpacity
            style={styles.capacityCard}
            activeOpacity={0.85}
            onPress={() =>
              router.push({
                pathname: "/(organizer)/attendees",
                params: { id: event.id },
              })
            }
          >
            <View style={styles.capacityHeader}>
              <Text style={styles.capacityCount}>
                {attendeeCount}
                <Text style={styles.capacityOf}> / {event.capacity}</Text>
              </Text>
              <Text style={styles.capacityHint}>spots filled</Text>
            </View>
            <View style={styles.capacityTrack}>
              <View
                style={[
                  styles.capacityFill,
                  { width: `${filled * 100}%`, backgroundColor: accent },
                ]}
              />
            </View>
          </TouchableOpacity>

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
          style={styles.editButton}
          onPress={() =>
            router.push({
              pathname: "/(organizer)/edit-event",
              params: { id: event.id },
            })
          }
        >
          <Ionicons name="create-outline" size={17} color={COLORS.background} />
          <Text style={styles.editButtonText}>Edit event</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
          <Ionicons name="trash-outline" size={18} color={COLORS.danger} />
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

      <Modal
        visible={announceOpen}
        // animationType="slide"
        transparent
        onRequestClose={() => setAnnounceOpen(false)}
        statusBarTranslucent
      >
        <TouchableOpacity
          style={styles.modalBackdrop}
          onPress={() => setAnnounceOpen(false)}
        >
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Notify attendees</Text>
            <Text style={styles.modalSubtitle}>
              Sends to all ({attendeeCount}) registered student
            </Text>

            <TextInput
              placeholder="Title"
              placeholderTextColor={COLORS.muted}
              value={announceTitle}
              onChangeText={setAnnounceTitle}
              style={styles.modalInput}
            />
            <TextInput
              placeholder="Message (optional)"
              placeholderTextColor={COLORS.muted}
              value={announceBody}
              onChangeText={setAnnounceBody}
              multiline
              style={[styles.modalInput, styles.modalTextarea]}
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setAnnounceOpen(false)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalSendBtn}
                onPress={handleSendAnnouncement}
                disabled={sending}
              >
                <Text style={styles.modalSendText}>
                  {sending ? "Sending…" : "Send"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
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
    width: "100%",
    height: "auto",
    // position: "relative",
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
    paddingTop: 10,
  },
  badgeRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 18,
    marginBottom: 14,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusBadge: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statusUpcomingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.success,
  },
  statusEndedDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.danger,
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
  quickActions: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 22,
  },
  quickActionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    padding: 12,
  },
  quickActionIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: COLORS.chip,
    alignItems: "center",
    justifyContent: "center",
  },
  quickActionText: {
    fontSize: 12.5,
    fontWeight: "700",
    color: COLORS.ink,
    flexShrink: 1,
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
  infoContainer: {
    flexDirection: "row",
    gap: 5,
    alignItems: "center",
  },
  infoLabel: {
    fontSize: 14,
    color: COLORS.primaryDark,
    marginBottom: 2,
    fontWeight: "400",
  },
  infoText: {
    fontSize: 15,
    color: COLORS.ink,
    fontWeight: "600",
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: "800",
    color: COLORS.secondary,
    letterSpacing: 1.5,
    textTransform: "uppercase",
    marginBottom: 10,
  },
  capacityCard: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 22,
  },
  capacityHeader: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  capacityCount: {
    fontSize: 20,
    fontWeight: "800",
    color: COLORS.ink,
  },
  capacityOf: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.secondary,
  },
  capacityHint: {
    fontSize: 12.5,
    color: COLORS.secondary,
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
    flexDirection: "row",
    gap: 10,
    padding: 16,
    paddingBottom: 30,
    backgroundColor: COLORS.background,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  editButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    paddingVertical: 15,
  },
  editButtonText: {
    color: COLORS.background,
    fontWeight: "800",
    fontSize: 15,
  },
  deleteButton: {
    width: 52,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FEECEC",
    borderRadius: 16,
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
    color: COLORS.card,
  },
});
