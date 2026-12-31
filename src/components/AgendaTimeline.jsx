import { StyleSheet, Text, View } from "react-native";
import { COLORS } from "../constants/colors";

export function AgendaTimeline({ agenda, endTime }) {
  if (!agenda || agenda.length === 0) return null;

  const days = {};
  agenda.forEach((item) => {
    const key = item.day ?? 1;
    if (!days[key]) days[key] = [];
    days[key].push(item);
  });
  const dayNumbers = Object.keys(days)
    .map(Number)
    .sort((a, b) => a - b);
  const isMultiDay = dayNumbers.length > 1;

  return (
    <View style={styles.container}>
      {dayNumbers.map((dayNum) => {
        const items = days[dayNum];
        return (
          <View key={dayNum} style={styles.dayBlock}>
            {isMultiDay && <Text style={styles.dayLabel}>Day {dayNum}</Text>}
            {items.map((item, i) => (
              <View key={i} style={styles.row}>
                <View style={styles.timeCol}>
                  <Text style={styles.time}>{item.time}</Text>
                  <View style={styles.connector} />
                </View>
                <View style={styles.dot} />
                <Text style={styles.activity}>{item.activity}</Text>
              </View>
            ))}
            {endTime && (
              <View style={styles.row}>
                <View style={styles.timeCol}>
                  <Text style={styles.time}>{endTime}</Text>
                </View>
                <View style={[styles.dot, styles.dotEnd]} />
                <Text style={[styles.activity, styles.activityEnd]}>
                  Event ends
                </Text>
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    padding: 16,
  },
  dayBlock: {
    marginBottom: 4,
  },
  dayLabel: {
    fontSize: 12,
    fontWeight: "800",
    color: COLORS.primaryDark,
    letterSpacing: 0.8,
    textTransform: "uppercase",
    marginBottom: 10,
    marginTop: 6,
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  timeCol: {
    width: 75,
    alignItems: "flex-start",
  },
  time: {
    fontSize: 11.5,
    fontWeight: "700",
    color: COLORS.secondary,
    paddingTop: 2,
  },
  connector: {
    width: 1,
    flex: 1,
    minHeight: 14,
    backgroundColor: COLORS.border,
    marginTop: 4,
    marginLeft: 4,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.primary,
    marginTop: 6,
  },
  activity: {
    flex: 1,
    fontSize: 14,
    color: COLORS.ink,
    paddingBottom: 14,
    lineHeight: 19,
  },
  dotEnd: {
    backgroundColor: COLORS.muted,
  },
  activityEnd: {
    color: COLORS.secondary,
    fontStyle: "italic",
  },
});
