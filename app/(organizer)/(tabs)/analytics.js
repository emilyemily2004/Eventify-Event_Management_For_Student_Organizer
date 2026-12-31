import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { LineChart, PieChart } from "react-native-chart-kit";
import { categoryColor, COLORS } from "../../../src/constants/colors";
import { useAuth } from "../../../src/context/AuthContext";
import {
  getAIInsight,
  getCategoryBreakdown,
  getOverview,
  getRegistrationsByMonth,
  getTimeSlotPerformance,
} from "../../../src/services/orgAnalyticService";

const screenWidth = Dimensions.get("window").width;

const chartConfig = {
  backgroundGradientFrom: COLORS.card,
  backgroundGradientTo: COLORS.card,
  decimalPlaces: 0,
  color: (opacity = 1) => `rgba(88, 165, 246, ${opacity})`,
  labelColor: () => COLORS.secondary,
  propsForBackgroundLines: { stroke: COLORS.border },
};

export default function Analytics() {
  const { user } = useAuth();
  const [overview, setOverview] = useState(null);
  const [monthly, setMonthly] = useState([]);
  const [categories, setCategories] = useState([]);
  const [timeSlots, setTimeSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [insight, setInsight] = useState(null);
  const [insightLoading, setInsightLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    const [ov, mo, cat, ts] = await Promise.all([
      getOverview(user.id),
      getRegistrationsByMonth(user.id),
      getCategoryBreakdown(user.id),
      getTimeSlotPerformance(user.id),
    ]);
    setOverview(ov);
    setMonthly(mo);
    setCategories(cat);
    setTimeSlots(ts);
    setLoading(false);
  };

  useFocusEffect(
    useCallback(() => {
      load();
      setInsight(null);
    }, []),
  );

  const fetchInsight = async () => {
    setInsightLoading(true);
    const result = await getAIInsight({
      overview,
      categoryBreakdown: categories,
      timeSlots,
    });
    setInsight(result);
    setInsightLoading(false);
  };

  if (loading || !overview) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color={COLORS.primaryDark} />
      </View>
    );
  }

  const hasMonthlyData = monthly.length > 0;
  const hasCategoryData = categories.some((c) => c.registrations > 0);
  const hasTimeSlotData = timeSlots.length > 0;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 40 }}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Analytics</Text>
        <Text style={styles.subtitle}>How your events are performing</Text>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{overview.total_events}</Text>
          <Text style={styles.statLabel}>Events</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{overview.total_registrations}</Text>
          <Text style={styles.statLabel}>Registrations</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statValue, { color: COLORS.success }]}>
            {overview.avg_turnout_rate}%
          </Text>
          <Text style={styles.statLabel}>Turnout</Text>
        </View>
      </View>

      <TouchableOpacity
        style={styles.insightCard}
        onPress={fetchInsight}
        disabled={insightLoading}
        activeOpacity={0.85}
      >
        <View style={styles.insightHeader}>
          <Ionicons name="sparkles" size={16} color={COLORS.primaryDark} />
          <Text style={styles.insightTitle}>AI Insight</Text>
        </View>
        {insightLoading ? (
          <ActivityIndicator
            size="small"
            color={COLORS.primaryDark}
            style={{ marginTop: 8 }}
          />
        ) : insight ? (
          <Text style={styles.insightText}>{insight}</Text>
        ) : (
          <Text style={styles.insightPrompt}>
            Click to get AI-powered recommendations from your event performance
          </Text>
        )}
      </TouchableOpacity>

      {hasMonthlyData && (
        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Registrations, last 6 months</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <LineChart
              data={{
                labels: monthly.map((m) => m.month_label),
                datasets: [
                  { data: monthly.map((m) => Number(m.registrations)) },
                ],
              }}
              width={400}
              height={180}
              chartConfig={chartConfig}
              bezier
              style={{ borderRadius: 12 }}
            />
          </ScrollView>
        </View>
      )}

      {hasCategoryData && (
        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Registrations by category</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <PieChart
              data={categories
                .filter((c) => c.registrations > 0)
                .map((c) => ({
                  name: c.category,
                  population: Number(c.registrations),
                  color: categoryColor(c.category),
                  legendFontColor: COLORS.secondary,
                  legendFontSize: 12,
                }))}
              width={400}
              height={180}
              chartConfig={chartConfig}
              accessor="population"
              backgroundColor="transparent"
            />
          </ScrollView>
        </View>
      )}

      {hasTimeSlotData && (
        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Best-performing time slots</Text>
          <Text style={styles.chartHint}>
            Average fill rate for completed events
          </Text>
          {timeSlots.slice(0, 5).map((t, i) => (
            <View
              key={`${t.day_of_week}-${t.time_bucket}`}
              style={styles.slotRow}
            >
              <Text style={styles.slotRank}>#{i + 1}</Text>
              <Text style={styles.slotLabel}>
                {t.day_of_week?.trim()} · {t.time_bucket}
              </Text>
              <Text style={styles.slotValue}>{t.avg_fill_rate ?? 0}%</Text>
            </View>
          ))}
        </View>
      )}

      {!hasMonthlyData && !hasCategoryData && !hasTimeSlotData && (
        <View style={styles.emptyState}>
          <Ionicons name="bar-chart-outline" size={28} color={COLORS.muted} />
          <Text style={styles.emptyText}>
            Create and run a few events to start seeing analytics here.
          </Text>
        </View>
      )}
    </ScrollView>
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
    backgroundColor: COLORS.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: COLORS.ink,
  },
  subtitle: {
    fontSize: 13.5,
    color: COLORS.secondary,
    marginTop: 2,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
  },
  statValue: {
    fontSize: 19,
    fontWeight: "800",
    color: COLORS.ink,
  },
  statLabel: {
    fontSize: 11,
    color: COLORS.secondary,
    marginTop: 2,
  },
  insightCard: {
    marginHorizontal: 20,
    backgroundColor: COLORS.chip,
    borderRadius: 16,
    padding: 16,
    marginBottom: 18,
  },
  insightHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  insightTitle: {
    fontSize: 13.5,
    fontWeight: "800",
    color: COLORS.ink,
  },
  insightPrompt: {
    fontSize: 12.5,
    color: COLORS.secondary,
    marginTop: 2,
  },
  insightText: {
    fontSize: 13.5,
    color: COLORS.ink,
    lineHeight: 19,
    marginTop: 4,
  },
  chartCard: {
    marginHorizontal: 20,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  chartTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.ink,
    marginBottom: 2,
  },
  chartHint: {
    fontSize: 11.5,
    color: COLORS.muted,
    marginBottom: 8,
  },
  slotRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  slotRank: {
    fontSize: 12,
    fontWeight: "800",
    color: COLORS.muted,
    width: 24,
  },
  slotLabel: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: "600",
    color: COLORS.ink,
  },
  slotValue: {
    fontSize: 13.5,
    fontWeight: "800",
    color: COLORS.success,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 60,
    gap: 10,
    paddingHorizontal: 40,
  },
  emptyText: {
    color: COLORS.secondary,
    fontSize: 13.5,
    textAlign: "center",
  },
});
