import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Swipeable } from "react-native-gesture-handler";
import { COLORS } from "../../../src/constants/colors";
import { useAuth } from "../../../src/context/AuthContext";
import {
  deleteNotification,
  getNotifications,
  markAllAsRead,
  markAsRead,
} from "../../../src/services/notificationService";

const ICONS = {
  event_update: "alert-circle-outline",
  points_awarded: "ribbon-outline",
  event_reminder: "calendar-outline",
  organizer_announcement: "megaphone-outline",
};

// const timeAgo = (dateStr) => {
//   const diffMs = Date.now() - new Date(dateStr).getTime();
//   const mins = Math.floor(diffMs / 60000);
//   if (mins < 60) return `${mins}m ago`;
//   const hours = Math.floor(mins / 60);
//   if (hours < 24) return `${hours}h ago`;
//   return `${Math.floor(hours / 24)}d ago`;
// };

function NotificationBody({ text }) {
  const [expanded, setExpanded] = useState(false);
  const [isTruncated, setIsTruncated] = useState(false);
  const [measured, setMeasured] = useState(false);

  if (!text) return null;

  return (
    <View>
      {!measured && (
        <Text
          style={[styles.rowText, styles.measureText]}
          onTextLayout={(e) => {
            setIsTruncated(e.nativeEvent.lines.length > 2);
            setMeasured(true);
          }}
        >
          {text}
        </Text>
      )}

      <Text style={styles.rowText} numberOfLines={expanded ? undefined : 2}>
        {text}
      </Text>

      {measured && isTruncated && (
        <TouchableOpacity onPress={() => setExpanded((v) => !v)} hitSlop={8}>
          <Text style={styles.showMore}>
            {expanded ? "Show less" : "Show more"}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

export default function Notifications() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const undoTimers = useRef({});

  const load = async () => {
    setLoading(true);
    const data = await getNotifications(user.id);
    setItems(data);
    setLoading(false);
  };

  useFocusEffect(
    useCallback(() => {
      load();
      return () => {
        Object.values(undoTimers.current).forEach(clearTimeout);
        undoTimers.current = {};
      };
    }, []),
  );

  const handlePress = async (item) => {
    if (!item.read) {
      setItems((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, read: true } : n)),
      );
      markAsRead(item.id);
    }
    if (item.event_id) {
      if (item.type === "points_awarded") {
        router.push({
          pathname: "/(student)/points",
          params: { id: item.event_id },
        });
      } else {
        router.push({
          pathname: "/(student)/event-details",
          params: { id: item.event_id },
        });
      }
    }
  };

  const handlePressPointsAwarded = async (item) => {
    if (!item.read) {
      setItems((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, read: true } : n)),
      );
      markAsRead(item.id);
    }
    if (item.event_id) {
      router.push({
        pathname: "/(student)/points",
        params: { id: item.event_id },
      });
    }
  };

  const handleMarkAll = async () => {
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    await markAllAsRead(user.id);
  };

  const handleSwipeDelete = (item) => {
    setItems((prev) => prev.filter((n) => n.id !== item.id));

    const timer = setTimeout(() => {
      deleteNotification(item.id);
      delete undoTimers.current[item.id];
    }, 4000);
    undoTimers.current[item.id] = timer;
    Alert.alert("Notification deleted", "", [
      {
        text: "Undo",
        onPress: () => {
          clearTimeout(undoTimers.current[item.id]);
          delete undoTimers.current[item.id];
          setItems((prev) =>
            [item, ...prev].sort(
              (a, b) => new Date(b.created_at) - new Date(a.created_at),
            ),
          );
        },
      },
      { text: "Dismiss", style: "cancel" },
    ]);
  };

  const hasUnread = items.some((n) => !n.read);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Notifications</Text>
        {hasUnread && (
          <TouchableOpacity onPress={handleMarkAll}>
            <Text style={styles.markAll}>Mark all read</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshing={loading}
        onRefresh={load}
        ListEmptyComponent={
          !loading && (
            <View style={styles.emptyState}>
              <Ionicons
                name="notifications-outline"
                size={28}
                color={COLORS.muted}
              />
              <Text style={styles.emptyText}>You're all caught up.</Text>
            </View>
          )
        }
        renderItem={({ item }) => (
          <Swipeable
            renderRightActions={() => (
              <TouchableOpacity
                style={styles.deleteAction}
                onPress={() => handleSwipeDelete(item)}
              >
                <Ionicons name="trash-outline" size={20} color="#fff" />
              </TouchableOpacity>
            )}
            onSwipeableOpen={() => handleSwipeDelete(item)}
          >
            <TouchableOpacity
              style={styles.row}
              onPress={() => handlePress(item)}
              activeOpacity={0.8}
            >
              {!item.read && <View style={styles.unreadDot} />}
              <View style={styles.iconWrap}>
                <Ionicons
                  name={ICONS[item.type] ?? "notifications-outline"}
                  size={22}
                  color={COLORS.primaryDark}
                />
              </View>
              <View style={styles.rowBody}>
                <Text
                  style={[styles.rowTitle, !item.read && styles.rowTitleUnread]}
                >
                  {item.title}
                </Text>
                <NotificationBody text={item.body} />
              </View>
              <Text style={styles.rowTime}>
                {new Date(item.created_at).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                })}
              </Text>
            </TouchableOpacity>
          </Swipeable>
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
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: COLORS.ink,
  },
  markAll: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.primaryDark,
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
    gap: 12,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
  },
  unreadDot: {
    position: "absolute",
    top: 10,
    right: 14,
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: COLORS.primary,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: COLORS.chip,
    alignItems: "center",
    justifyContent: "center",
  },
  rowBody: {
    flex: 1,
  },
  rowTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.ink,
  },
  rowTitleUnread: {
    fontWeight: "800",
  },
  rowText: {
    fontSize: 13,
    color: COLORS.secondary,
    marginTop: 3,
    lineHeight: 18,
    textAlign: "justify",
  },
  rowTime: {
    fontSize: 9,
    color: COLORS.muted,
    marginTop: 6,
  },
  showMore: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.primaryDark,
    marginTop: 4,
  },
  deleteAction: {
    backgroundColor: COLORS.danger,
    justifyContent: "center",
    alignItems: "center",
    width: 64,
    borderRadius: 16,
    marginBottom: 10,
    marginLeft: 8,
  },
  measureText: {
    position: "absolute",
    opacity: 0,
    left: 0,
    right: 0,
    zIndex: -1,
  },
});
