import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { COLORS, categoryColor, getDisplayState } from "../../constants/colors";
import { PosterImage } from "../PosterImage";

const formatTime = (time) => {
  if (!time) return "";
  const [hour, minute] = time.split(":");
  const date = new Date();
  date.setHours(Number(hour), Number(minute));
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};

export default function EventCard({ event, onView, onEdit, onDelete }) {
  const accent = categoryColor(event.category);
  const attendeeCount = event.attendee_count ?? 0;
  const filled = event.capacity
    ? Math.min(1, attendeeCount / event.capacity)
    : 0;
  const displayState = getDisplayState(event);
  // console.log(event);

  return (
    <TouchableOpacity activeOpacity={0.9} onPress={() => onView(event)}>
      <View style={styles.card}>
        <View style={styles.header}>
          <View style={styles.headerText}>
            {!!event.category && (
              <View style={styles.categoryRow}>
                <View style={[styles.dot, { backgroundColor: accent }]} />
                <Text style={[styles.categoryLabel, { color: accent }]}>
                  {event.category}
                </Text>
              </View>
            )}
            <Text style={styles.title} numberOfLines={2}>
              {event.title}
            </Text>
          </View>

          <View style={styles.statusBadge}>
            <View
              style={
                displayState === "Upcoming"
                  ? styles.statusUpcomingDot
                  : styles.statusEndedDot
              }
            />
            <Text style={[styles.statusText, { color: COLORS.ink }]}>
              {displayState}
            </Text>
          </View>
        </View>

        <PosterImage uri={event.poster_url} />

        <View style={styles.content}>
          <View style={styles.infoRow}>
            <Ionicons
              name="location-outline"
              size={14}
              color={COLORS.secondary}
            />
            <Text style={styles.infoText} numberOfLines={1}>
              {event.venue}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Ionicons
              name="calendar-outline"
              size={14}
              color={COLORS.secondary}
              style={{ marginTop: 2 }}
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
                  })} - ${new Date(event.end_date).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}`}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Ionicons
              name="time-outline"
              size={14}
              color={COLORS.secondary}
              style={{ marginTop: 3 }}
            />
            <Text style={styles.infoText}>
              {formatTime(event.start_time)} – {formatTime(event.end_time)}
            </Text>
          </View>

          <View style={styles.capacityRow}>
            <View style={styles.capacityTrack}>
              <View
                style={[
                  styles.capacityFill,
                  { width: `${filled * 100}%`, backgroundColor: accent },
                ]}
              />
            </View>
            <Text style={styles.capacityText}>
              {attendeeCount} / {event.capacity}
            </Text>
          </View>

          <View style={styles.actions}>
            <TouchableOpacity
              style={[styles.actionChip, { backgroundColor: COLORS.chip }]}
              onPress={() => onEdit(event)}
            >
              <Ionicons
                name="create-outline"
                size={15}
                color={COLORS.primaryDark}
              />
              <Text style={[styles.actionText, { color: COLORS.primaryDark }]}>
                Edit
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionChip, { backgroundColor: "#FEECEC" }]}
              onPress={() => onDelete(event.id)}
            >
              <Ionicons name="trash-outline" size={15} color={COLORS.danger} />
              <Text style={[styles.actionText, { color: COLORS.danger }]}>
                Delete
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 22,
    marginVertical: 12,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: "#0F172A",
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 10,
    padding: 16,
    paddingBottom: 12,
  },
  headerText: {
    flex: 1,
  },
  categoryRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  categoryLabel: {
    fontSize: 11.5,
    fontWeight: "800",
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  title: {
    fontSize: 17,
    fontWeight: "800",
    color: COLORS.ink,
    lineHeight: 22,
  },
  statusBadge: {
    flexDirection: "row",
    gap: 5,
    alignItems: "center",
    backgroundColor: COLORS.inputBackground,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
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
  statusText: {
    fontSize: 11,
    fontWeight: "700",
    color: COLORS.secondary,
  },
  posterWrap: {
    width: "100%",
    backgroundColor: COLORS.inputBackground,
  },
  posterImage: {
    width: "100%",
    height: "100%",
  },
  posterPlaceholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  placeholderText: {
    color: COLORS.muted,
    fontSize: 12,
  },
  perforationRow: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 16,
    marginRight: -16,
  },
  notchLeft: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: COLORS.background,
    marginLeft: -20,
  },
  notchRight: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: COLORS.background,
  },
  dashTrack: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 6,
  },
  dash: {
    width: 4,
    height: 1.5,
    backgroundColor: COLORS.border,
  },
  content: {
    padding: 18,
    paddingTop: 14,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 3,
  },
  infoText: {
    color: COLORS.secondary,
    fontSize: 13.5,
  },
  capacityRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 14,
  },
  capacityTrack: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.inputBackground,
    overflow: "hidden",
  },
  capacityFill: {
    height: "100%",
    borderRadius: 3,
  },
  capacityText: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.secondary,
  },
  actions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 16,
  },
  actionChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },
  actionText: {
    fontSize: 13,
    fontWeight: "700",
  },
});
