import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { categoryColor, COLORS } from "../../src/constants/colors";
import { useAuth } from "../../src/context/AuthContext";
import { getAIRecommendations } from "../../src/services/recommendationService";

const RECS_TTL_MS = 1000 * 60 * 60 * 6;

export default function Recommendations() {
  const { user } = useAuth();
  const [recommended, setRecommended] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadCached = async () => {
    setLoading(true);
    try {
      const cached = await AsyncStorage.getItem(`ai_recs:${user.id}`);
      if (cached) {
        const { data, savedAt } = JSON.parse(cached);
        if (Date.now() - savedAt < RECS_TTL_MS) {
          setRecommended(data);
          setLoading(false);
          return;
        }
      }
    } catch {}
    await fetchFresh();
  };

  const fetchFresh = async () => {
    setRefreshing(true);
    const data = await getAIRecommendations(user.id);
    setRecommended(data);
    setLoading(false);
    setRefreshing(false);
    try {
      await AsyncStorage.setItem(
        `ai_recs:${user.id}`,
        JSON.stringify({ data, savedAt: Date.now() }),
      );
    } catch {}
  };

  useFocusEffect(
    useCallback(() => {
      loadCached();
    }, []),
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="chevron-back" size={20} color={COLORS.ink} />
        </TouchableOpacity>

        <View style={styles.titleRow}>
          <View style={{ flex: 1 }}>
            <View style={styles.eyebrowRow}>
              <Ionicons name="sparkles" size={13} color={COLORS.primaryDark} />
              <Text style={styles.eyebrow}>AI PICKS</Text>
            </View>
            <Text style={styles.title}>Recommended for you</Text>
            <Text style={styles.subtitle}>
              Matched to your interests and past events
            </Text>
          </View>

          <TouchableOpacity
            style={styles.refreshButton}
            onPress={fetchFresh}
            disabled={refreshing || loading}
          >
            {refreshing ? (
              <ActivityIndicator size="small" color={COLORS.primaryDark} />
            ) : (
              <Ionicons name="refresh" size={18} color={COLORS.primaryDark} />
            )}
          </TouchableOpacity>
        </View>
      </View>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator color={COLORS.primaryDark} />
        </View>
      ) : (
        <FlatList
          data={recommended}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons
                name="sparkles-outline"
                size={28}
                color={COLORS.muted}
              />
              <Text style={styles.emptyTitle}>No picks right now</Text>
              <Text style={styles.emptyText}>
                Set your interests in Profile, or check back once more events
                are posted.
              </Text>
            </View>
          }
          renderItem={({ item }) => {
            const accent = categoryColor(item.category);
            return (
              <TouchableOpacity
                style={styles.card}
                activeOpacity={0.9}
                onPress={() =>
                  router.push({
                    pathname: "/(student)/event-details",
                    params: { id: item.id },
                  })
                }
              >
                <View style={styles.cardHeader}>
                  <View
                    style={[styles.categoryTag, { backgroundColor: accent }]}
                  >
                    <Text style={styles.categoryTagText}>{item.category}</Text>
                  </View>
                  <Text style={styles.cardDate}>
                    {new Date(
                      item.start_date ?? item.event_date,
                    ).toLocaleDateString("en-GB", {
                      month: "short",
                      day: "numeric",
                    })}
                  </Text>
                </View>

                <Text style={styles.cardTitle}>{item.title}</Text>

                {!!item.reason && (
                  <View style={styles.reasonRow}>
                    <Ionicons
                      name="sparkles"
                      size={12}
                      color={COLORS.primaryDark}
                    />
                    <Text style={styles.reasonText}>{item.reason}</Text>
                  </View>
                )}

                <View style={styles.cardFooter}>
                  <Ionicons
                    name="location-outline"
                    size={13}
                    color={COLORS.secondary}
                  />
                  <Text style={styles.cardVenue} numberOfLines={1}>
                    {item.venue}
                  </Text>
                  <Ionicons
                    name="chevron-forward"
                    size={15}
                    color={COLORS.muted}
                  />
                </View>
              </TouchableOpacity>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 16,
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
  titleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  eyebrowRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginBottom: 4,
  },
  eyebrow: {
    color: COLORS.primaryDark,
    fontSize: 11.5,
    fontWeight: "800",
    letterSpacing: 1.5,
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    color: COLORS.ink,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.secondary,
    marginTop: 3,
  },
  refreshButton: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: COLORS.chip,
    alignItems: "center",
    justifyContent: "center",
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
  emptyTitle: {
    fontWeight: "700",
    color: COLORS.ink,
    marginTop: 4,
    fontSize: 15,
  },
  emptyText: {
    color: COLORS.secondary,
    fontSize: 13,
    textAlign: "center",
    paddingHorizontal: 30,
    lineHeight: 18,
  },
  card: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  categoryTag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  categoryTagText: {
    fontSize: 10.5,
    fontWeight: "700",
    color: "#fff",
    textTransform: "uppercase",
  },
  cardDate: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.secondary,
  },
  cardTitle: {
    fontSize: 16.5,
    fontWeight: "800",
    color: COLORS.ink,
    marginBottom: 8,
    lineHeight: 21,
  },
  reasonRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
    backgroundColor: COLORS.chip,
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
  },
  reasonText: {
    flex: 1,
    fontSize: 12.5,
    color: COLORS.ink,
    lineHeight: 17,
  },
  cardFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingTop: 4,
  },
  cardVenue: {
    flex: 1,
    fontSize: 12.5,
    color: COLORS.secondary,
  },
});
