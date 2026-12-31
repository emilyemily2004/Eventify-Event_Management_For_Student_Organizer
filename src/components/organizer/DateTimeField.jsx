import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useState } from "react";
import { Pressable, StyleSheet, Text } from "react-native";

export default function TimeField({ label, value, onChange }) {
  const [show, setShow] = useState(false);

  return (
    <>
      <Text style={styles.label}>{label}</Text>

      <Pressable style={styles.container} onPress={() => setShow(true)}>
        <Ionicons name="time-outline" size={20} color="#64748B" />

        <Text style={styles.value}>
          {value.toLocaleString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </Text>
      </Pressable>

      {show && (
        <DateTimePicker
          value={value}
          mode="dateTime"
          display="default"
          onChange={(event, selectedTime) => {
            setShow(false);

            if (selectedTime) {
              onChange(selectedTime);
            }
          }}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  label: {
    fontWeight: "600",
    marginBottom: 8,
    color: "#1E293B",
  },

  container: {
    backgroundColor: "white",
    borderRadius: 16,
    padding: 15,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 18,
  },

  value: {
    marginLeft: 10,
    fontSize: 15,
  },
});
