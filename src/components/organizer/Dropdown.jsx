import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { Dropdown } from "react-native-element-dropdown";
import { EVENT_CATEGORIES } from "../../constants/categories";
import { COLORS } from "../../constants/colors";
import { getPointCategories } from "../../services/pointService";

const venues = [
  { label: "Multipurpose Hall (MPH)", value: "Multipurpose Hall (MPH)" },
  { label: "KA506", value: "KA506" },
  { label: "KA522", value: "KA522" },
  { label: "KB100", value: "KB100" },
  { label: "KB104", value: "KB104" },
  { label: "KB106", value: "KB106" },
];

const state = [
  { label: "Upcoming", value: "Upcoming" },
  { label: "Ended", value: "Ended" },
];

export function CategoryDropdown({ value, onChange, style }) {
  return (
    <Dropdown
      style={[styles.dropdown, style]}
      containerStyle={styles.menu}
      placeholderStyle={styles.placeholder}
      selectedTextStyle={styles.selectedText}
      itemTextStyle={styles.itemText}
      activeColor={COLORS.chip}
      data={EVENT_CATEGORIES}
      labelField="label"
      valueField="value"
      placeholder="Select category"
      value={value}
      onChange={(item) => onChange(item.value)}
      renderLeftIcon={() => (
        <Ionicons
          name="pricetag-outline"
          size={18}
          color={COLORS.secondary}
          style={styles.icon}
        />
      )}
      renderRightIcon={() => (
        <Ionicons name="chevron-down" size={18} color={COLORS.muted} />
      )}
    />
  );
}

export function VenueDropdown({ value, onChange, style }) {
  return (
    <Dropdown
      style={[styles.dropdown, style]}
      containerStyle={styles.menu}
      placeholderStyle={styles.placeholder}
      selectedTextStyle={styles.selectedText}
      itemTextStyle={styles.itemText}
      activeColor={COLORS.chip}
      data={venues}
      labelField="label"
      valueField="value"
      placeholder="Select venue"
      value={value}
      onChange={(item) => onChange(item.value)}
      renderLeftIcon={() => (
        <Ionicons
          name="location-outline"
          size={18}
          color={COLORS.secondary}
          style={styles.icon}
        />
      )}
      renderRightIcon={() => (
        <Ionicons name="chevron-down" size={18} color={COLORS.muted} />
      )}
    />
  );
}

export function PointsCategoryDropdown({ value, onChange, style }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    getPointCategories().then((data) => {
      if (!cancelled) {
        setItems(
          data.map((c) => ({ label: c.component_name, value: c.component_id })),
        );
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <View style={[styles.dropdown, styles.loadingRow]}>
        <ActivityIndicator size="small" color={COLORS.secondary} />
        <Text style={styles.loadingText}>Loading categories…</Text>
      </View>
    );
  }

  if (items.length === 0) {
    return (
      <View style={[styles.dropdown, styles.loadingRow]}>
        <Ionicons name="alert-circle-outline" size={16} color={COLORS.muted} />
        <Text style={styles.loadingText}>No point categories set up yet</Text>
      </View>
    );
  }

  return (
    <Dropdown
      style={[styles.dropdown, style]}
      containerStyle={styles.menu}
      placeholderStyle={styles.placeholder}
      selectedTextStyle={styles.selectedText}
      selectedTextProps={{
        numberOfLines: 1,
        ellipsizeMode: "tail",
      }}
      itemTextStyle={styles.itemText}
      activeColor={COLORS.chip}
      data={items}
      labelField="label"
      valueField="value"
      placeholder="Select point category"
      value={value}
      onChange={(item) => onChange(item.value)}
      renderLeftIcon={() => (
        <Ionicons
          name="ribbon-outline"
          size={18}
          color={COLORS.secondary}
          style={styles.icon}
        />
      )}
      renderRightIcon={() => (
        <Ionicons name="chevron-down" size={18} color={COLORS.muted} />
      )}
    />
  );
}

export function StateDropdown({ value, onChange }) {
  return (
    <Dropdown
      style={styles.dropdown}
      containerStyle={styles.menu}
      placeholderStyle={styles.placeholder}
      selectedTextStyle={styles.selectedText}
      itemTextStyle={styles.itemText}
      activeColor={COLORS.chip}
      data={state}
      labelField="label"
      valueField="value"
      placeholder="Select state"
      value={value}
      onChange={(item) => onChange(item.value)}
      renderLeftIcon={() => (
        <Ionicons
          name="alert-circle-outline"
          size={18}
          color={COLORS.secondary}
          style={styles.icon}
        />
      )}
      renderRightIcon={() => (
        <Ionicons name="chevron-down" size={18} color={COLORS.muted} />
      )}
    />
  );
}

const styles = StyleSheet.create({
  dropdown: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    height: 52,
  },
  menu: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: "hidden",
  },
  icon: {
    marginRight: 8,
  },
  placeholder: {
    fontSize: 15,
    color: COLORS.muted,
  },
  selectedText: {
    fontSize: 15,
    color: COLORS.ink,
    fontWeight: "600",
  },
  itemText: {
    fontSize: 14.5,
    color: COLORS.ink,
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  loadingText: {
    fontSize: 13.5,
    color: COLORS.muted,
  },
});
