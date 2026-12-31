import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { COLORS } from "../../constants/colors";

export default function TimeField({ label, value, onChange, style }) {
  const [show, setShow] = useState(false);

  return (
    <View>
      {!!label && <Text style={styles.label}>{label}</Text>}

      <Pressable
        style={({ pressed }) => [
          styles.container,
          pressed && styles.pressed,
          style,
        ]}
        onPress={() => setShow(true)}
      >
        <Ionicons name="time-outline" size={18} color={COLORS.secondary} />
        <Text style={styles.value}>
          {value.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </Text>
      </Pressable>

      {show && (
        <DateTimePicker
          value={value}
          mode="time"
          display="default"
          onChange={(event, selectedTime) => {
            setShow(false);
            if (selectedTime) onChange(selectedTime);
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
    fontSize: 15,
    color: COLORS.ink,
    fontWeight: "500",
  },
});
