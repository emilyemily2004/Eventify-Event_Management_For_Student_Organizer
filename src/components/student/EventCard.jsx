import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { COLORS, categoryColor } from "../../constants/colors";
import { PosterImage } from "../PosterImage";

const formatTime = (time) => {
  if (!time) return "";
  const [hour, minute] = time.split(":");
  const date = new Date();
  date.setHours(Number(hour), Number(minute));
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};

export default function StudentEventCard({ event, joined, onView, onJoin }) {
  const accent = categoryColor(event.category);
  const organizerName = event.organizer_name ?? "Campus Organizer";

  return (
    <TouchableOpacity activeOpacity={0.9} onPress={() => onView(event)}>
      <View style={styles.card}>
        <View style={styles.header}>
          <View style={styles.organizerRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {organizerName.charAt(0).toUpperCase()}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.categoryRow}>
                <Text style={styles.organizerName} numberOfLines={1}>
                  {organizerName}
                </Text>
                <View style={styles.categoryContainer}>
                  <View style={[styles.dot, { backgroundColor: accent }]} />
                  <Text style={[styles.categoryLabel, { color: accent }]}>
                    {event.category}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        <PosterImage uri={event.poster_url} />

        <View style={styles.content}>
          <Text style={styles.title} numberOfLines={2}>
            {event.title}
          </Text>

          <View style={styles.row}>
            <Ionicons
              name="location-outline"
              size={14}
              color={COLORS.secondary}
            />
            <Text style={styles.text} numberOfLines={1}>
              {event.venue}
            </Text>
          </View>
          <View style={styles.row}>
            <Ionicons
              name="calendar-outline"
              size={14}
              color={COLORS.secondary}
            />
            <Text style={styles.text}>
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
          <View style={styles.row}>
            <Ionicons name="time-outline" size={14} color={COLORS.secondary} />
            <Text style={styles.text}>
              {formatTime(event.start_time)} – {formatTime(event.end_time)}
            </Text>
          </View>

          <TouchableOpacity
            style={[styles.joinButton, joined && styles.joinButtonJoined]}
            onPress={() => onJoin(event)}
          >
            <Text style={[styles.joinText, joined && styles.joinTextJoined]}>
              {joined ? "Joined" : "Join Event"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 22,
    marginBottom: 18,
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
    padding: 14,
    paddingBottom: 10,
  },
  organizerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  avatar: {
    width: 30,
    height: 30,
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
    fontSize: 13.5,
    fontWeight: "700",
    color: COLORS.ink,
  },
  categoryRow: {
    justifyContent: "space-between",
    flexDirection: "row",
  },
  categoryContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  categoryLabel: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.4,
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
  },
  content: {
    padding: 16,
  },
  title: {
    fontSize: 16.5,
    fontWeight: "800",
    color: COLORS.ink,
    marginBottom: 8,
    lineHeight: 21,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 3,
  },
  text: {
    color: COLORS.secondary,
    fontSize: 13,
  },
  joinButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 11,
    marginTop: 14,
  },
  joinButtonJoined: {
    backgroundColor: COLORS.chip,
  },
  joinText: {
    fontWeight: "800",
    color: COLORS.card,
    fontSize: 14,
  },
  joinTextJoined: {
    color: COLORS.success,
  },
});
