import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import {
  categoryColor,
  COLORS,
  getGrade,
  getNextGrade,
  GRADES,
} from "../../src/constants/colors";
import { useAuth } from "../../src/context/AuthContext";
import { getStudentPointsSummary } from "../../src/services/pointService";

export default function PointsScreen() {
  const { user } = useAuth();
  const [summary, setSummary] = useState({ total: 0, byCategory: [] });
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      getStudentPointsSummary(user.id).then((data) => {
        setSummary(data);
        // console.log(data);
        setLoading(false);
      });
    }, [user]),
  );

  const grade = getGrade(summary.total);
  const nextGrade = getNextGrade(summary.total);
  const pointsToNext = nextGrade ? nextGrade.min - summary.total : 0;

  const bandFloor = grade?.min ?? 0;
  const bandCeiling = nextGrade?.min ?? bandFloor + 50;
  const progress = Math.min(
    1,
    (summary.total - bandFloor) / Math.max(1, bandCeiling - bandFloor),
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="chevron-back" size={20} color={COLORS.ink} />
        </TouchableOpacity>
        <Text style={styles.eyebrow}>CO-CURRICULAR</Text>
        <Text style={styles.title}>
          {grade ? "Congrats! 🎉" : "Your points"}
        </Text>
        {grade && (
          <Text style={styles.subtitleCongrats}>
            You've reached {grade.name} grade
          </Text>
        )}
      </View>

      <View style={styles.gradeCard}>
        <View
          style={[
            styles.gradeBadge,
            { backgroundColor: grade?.color ?? COLORS.border },
          ]}
        >
          <Text style={styles.gradeBadgeText}>{grade?.name ?? "Not yet"}</Text>
        </View>
        <Text style={styles.totalValue}>{summary.total}</Text>
        <Text style={styles.totalLabel}>total points collected</Text>

        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${progress * 100}%`,
                backgroundColor: grade?.color ?? COLORS.primary,
              },
            ]}
          />
        </View>
        <Text style={styles.progressHint}>
          {nextGrade
            ? `${pointsToNext} point${pointsToNext === 1 ? "" : "s"} to reach ${nextGrade.name}`
            : "You've reached the highest grade"}
        </Text>
      </View>

      <Text style={styles.sectionLabel}>Points breakdown</Text>

      <View style={styles.breakdownCard}>
        {summary.byCategory.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="ribbon-outline" size={26} color={COLORS.muted} />
            <Text style={styles.emptyText}>
              No points yet — attend an event to start earning them.
            </Text>
          </View>
        ) : (
          summary.byCategory.map((item, i) => {
            const accent = categoryColor(item.name);
            return (
              <View key={item.name}>
                <View style={styles.breakdownRow}>
                  <View style={styles.breakdownLabelRow}>
                    <View
                      style={[styles.breakdownDot, { backgroundColor: accent }]}
                    />
                    <Text style={styles.breakdownLabel}>{item.name}</Text>
                  </View>
                  <Text style={styles.breakdownPoints}>{item.points}</Text>
                </View>
                {i < summary.byCategory.length - 1 && (
                  <View style={styles.breakdownDivider} />
                )}
              </View>
            );
          })
        )}
      </View>

      <View style={styles.legendCard}>
        <Text style={styles.legendTitle}>Grading scale</Text>
        {[...GRADES].reverse().map((g, i) => {
          const upperBound = GRADES[GRADES.length - 2 - i]?.min;
          return (
            <View key={g.name} style={styles.legendRow}>
              <View style={[styles.legendDot, { backgroundColor: g.color }]} />
              <Text style={styles.legendGrade}>{g.name}</Text>
              <Text style={styles.legendRange}>
                {g.name == "Pass"
                  ? "100"
                  : upperBound
                    ? `${g.min}–${upperBound - 1}`
                    : `${g.min} & above`}
              </Text>
            </View>
          );
        })}
      </View>
    </ScrollView>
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
    paddingBottom: 10,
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
  eyebrow: {
    color: COLORS.primaryDark,
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 2,
    marginBottom: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: COLORS.ink,
  },
  gradeCard: {
    marginHorizontal: 20,
    marginTop: 10,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 20,
    padding: 22,
    alignItems: "center",
    marginBottom: 24,
  },
  gradeBadge: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 14,
  },
  gradeBadgeText: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 13,
    letterSpacing: 0.5,
  },
  totalValue: {
    fontSize: 40,
    fontWeight: "800",
    color: COLORS.ink,
  },
  totalLabel: {
    fontSize: 13,
    color: COLORS.secondary,
    marginBottom: 16,
  },
  progressTrack: {
    width: "100%",
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.inputBackground,
    overflow: "hidden",
    marginBottom: 8,
  },
  progressFill: {
    height: "100%",
    borderRadius: 4,
  },
  progressHint: {
    fontSize: 12.5,
    color: COLORS.secondary,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: "800",
    color: COLORS.secondary,
    letterSpacing: 1.5,
    textTransform: "uppercase",
    marginHorizontal: 20,
    marginBottom: 12,
  },
  listContent: {
    paddingHorizontal: 20,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 30,
    gap: 8,
  },
  emptyText: {
    color: COLORS.secondary,
    fontSize: 13.5,
    textAlign: "center",
  },
  categoryRow: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
  },
  categoryHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  categoryLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.ink,
  },
  categoryPoints: {
    fontSize: 13.5,
    fontWeight: "700",
    color: COLORS.secondary,
  },
  categoryTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.inputBackground,
    overflow: "hidden",
  },
  categoryFill: {
    height: "100%",
    borderRadius: 3,
  },
  legendCard: {
    marginHorizontal: 20,
    marginTop: 10,
    marginBottom: 30,
    backgroundColor: COLORS.chip,
    borderRadius: 16,
    padding: 16,
  },
  legendTitle: {
    fontSize: 12,
    fontWeight: "800",
    color: COLORS.secondary,
    letterSpacing: 1,
    marginBottom: 10,
    textTransform: "uppercase",
  },
  legendRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 4,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendGrade: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: "700",
    color: COLORS.ink,
  },
  legendRange: {
    fontSize: 13,
    color: COLORS.secondary,
  },
  subtitleCongrats: {
    fontSize: 13.5,
    color: COLORS.secondary,
    marginTop: 2,
  },
  breakdownCard: {
    marginHorizontal: 20,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  breakdownRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    gap: 12,
    paddingHorizontal: 8,
  },
  breakdownLabelRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  breakdownDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    flexShrink: 0,
  },
  breakdownLabel: {
    flex: 1,
    fontSize: 14.5,
    fontWeight: "600",
    color: COLORS.ink,
  },
  breakdownPoints: {
    fontSize: 15,
    fontWeight: "800",
    color: COLORS.ink,
    minWidth: 32,
    textAlign: "right",
  },
  breakdownDivider: {
    height: 1,
    backgroundColor: COLORS.border,
  },
});
