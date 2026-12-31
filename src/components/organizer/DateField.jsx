import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { COLORS } from "../../constants/colors";

export default function DateField({ label, value, onChange }) {
  const [show, setShow] = useState(false);

  // Convert database date string to JavaScript Date
  const dateValue = value instanceof Date ? value : new Date(value);

  return (
    <View>
      {!!label && <Text style={styles.label}>{label}</Text>}

      <Pressable
        style={({ pressed }) => [styles.container, pressed && styles.pressed]}
        onPress={() => setShow(true)}
      >
        <Ionicons name="calendar-outline" size={18} color={COLORS.secondary} />

        <Text style={styles.value}>
          {dateValue.toLocaleDateString(undefined, {
            month: "short",
            day: "numeric",
            year: "numeric",
          })}
        </Text>

        <Ionicons name="chevron-down" size={16} color={COLORS.muted} />
      </Pressable>

      {show && (
        <DateTimePicker
          value={dateValue}
          mode="date"
          display="default"
          minimumDate={new Date()}
          onChange={(event, selectedDate) => {
            setShow(false);

            if (selectedDate) {
              onChange(selectedDate);
            }
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    fontSize: 12.5,
    fontWeight: "700",
    color: COLORS.secondary,
    marginBottom: 6,
    marginLeft: 2,
  },
  container: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 14,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  pressed: {
    backgroundColor: COLORS.inputBackground,
  },
  value: {
    flex: 1,
    fontSize: 15,
    color: COLORS.ink,
    fontWeight: "500",
  },
});
