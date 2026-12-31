import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  LayoutAnimation,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import DateField from "../../src/components/organizer/DateField";
import {
  CategoryDropdown,
  PointsCategoryDropdown,
  StateDropdown,
  VenueDropdown,
} from "../../src/components/organizer/Dropdown";
import TimeField from "../../src/components/organizer/TimeField";
import { COLORS } from "../../src/constants/colors";
import { validateEventForm } from "../../src/constants/validations";
import {
  generateEventAgenda,
  generateEventDescription,
} from "../../src/services/contentGenerationService";
import { loadEvent, updateEvent } from "../../src/services/orgEventService";

const TITLE_LIMIT = 80;
const DESCRIPTION_LIMIT = 600;
const CAPACITY_PRESETS = [30, 50, 100, 200];

function FormField({ label, helper, error, style, children }) {
  return (
    <View style={[styles.fieldGroup, style]}>
      <Text style={styles.fieldLabel}>{label}</Text>
      {children}
      {error ? (
        <Text style={styles.fieldError}>{error}</Text>
      ) : (
        !!helper && <Text style={styles.fieldHelper}>{helper}</Text>
      )}
    </View>
  );
}

function SectionHeader({ label }) {
  return (
    <View style={styles.sectionHeaderRow}>
      <View style={styles.sectionRule} />
      <Text style={styles.sectionHeader}>{label}</Text>
      <View style={styles.sectionRule} />
    </View>
  );
}

export default function EditEvent() {
  const { id } = useLocalSearchParams();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [venue, setVenue] = useState(null);
  const [category, setCategory] = useState(null);
  const [start_date, setStartDate] = useState(new Date());
  const [end_date, setEndDate] = useState(new Date());
  const [start_time, setStartTime] = useState(new Date());
  const [end_time, setEndTime] = useState(new Date());
  const [capacity, setCapacity] = useState("");
  const [image, setImage] = useState(null);
  const [state, setState] = useState(null);

  const [awardPoints, setAwardPoints] = useState(false);
  const [points, setPoints] = useState("");
  const [pointComponent, setPointComponent] = useState("");

  const [focusedField, setFocusedField] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingEvent, setLoadingEvent] = useState(true);
  const [errors, setErrors] = useState({});

  const [descGenerating, setDescGenerating] = useState(false);
  const [agenda, setAgenda] = useState([]);
  const [agendaGenerating, setAgendaGenerating] = useState(false);
  const [agendaErrors, setAgendaErrors] = useState({});

  const togglePoints = (val) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setAwardPoints(val);
    if (!val) {
      setPoints("");
      setPointComponent("");
    }
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });
    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const fetchEvent = async () => {
    const data = await loadEvent(id);

    if (!data) return;

    setTitle(data.title);
    setDescription(data.description);
    setVenue(data.venue);
    setCategory(data.category);
    setCapacity(String(data.capacity));
    setState(data.state);
    setAgenda(data.agenda ?? []);

    setStartDate(new Date(data.start_date));
    setEndDate(new Date(data.end_date));

    const start = new Date();
    const [sh, sm] = data.start_time.split(":");
    start.setHours(Number(sh), Number(sm), 0, 0);
    setStartTime(start);

    const end = new Date();
    const [eh, em] = data.end_time.split(":");
    end.setHours(Number(eh), Number(em), 0, 0);
    setEndTime(end);

    setImage(data.poster_url);

    if (data.points > 0) {
      setAwardPoints(true);
      setPoints(String(data.points));
      setPointComponent(data.point_component);
    }

    setLoadingEvent(false);
  };

  const formatTime = (date) => date.toTimeString().slice(0, 8);

  useEffect(() => {
    fetchEvent();
  }, [id]);

  const handleGenerateDescription = async () => {
    if (!title.trim()) {
      Alert.alert(
        "Add a title first",
        "The AI needs a title to write a relevant description.",
      );
      return;
    }
    const generate = async () => {
      setDescGenerating(true);
      const result = await generateEventDescription({ title, category, venue });
      setDescGenerating(false);
      if (result) setDescription(result.slice(0, DESCRIPTION_LIMIT));
      else Alert.alert("Couldn't generate", "Please try again.");
    };

    if (description.trim()) {
      Alert.alert(
        "Replace description?",
        "This will overwrite what you've written.",
        [
          { text: "Cancel", style: "cancel" },
          { text: "Replace", onPress: generate },
        ],
      );
    } else {
      generate();
    }
  };

  const handleGenerateAgenda = async () => {
    if (!title.trim()) {
      Alert.alert(
        "Add a title first",
        "The AI needs a title to build a relevant agenda.",
      );
      return;
    }
    setAgendaGenerating(true);
    const result = await generateEventAgenda({
      title,
      category,
      start_date,
      end_date,
      start_time,
      end_time,
    });
    setAgendaGenerating(false);
    if (result.length > 0) setAgenda(result);
    else Alert.alert("Couldn't generate", "Please try again.");
  };

  const updateAgendaItem = (index, field, value) => {
    setAgenda((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)),
    );
  };

  const removeAgendaItem = (index) => {
    setAgenda((prev) => prev.filter((_, i) => i !== index));
  };

  const addAgendaItem = () => {
    setAgenda((prev) => {
      const lastDay = prev.length > 0 ? (prev[prev.length - 1].day ?? 1) : 1;

      return [
        ...prev,
        {
          day: lastDay,
          time: "",
          activity: "",
        },
      ];
    });
  };

  const validateAgenda = () => {
    const errors = {};

    agenda.forEach((item, index) => {
      const itemErrors = {};

      if (!item.time?.trim()) {
        itemErrors.time = "Please enter a time.";
      }

      if (!item.activity?.trim()) {
        itemErrors.activity = "Please enter an activity.";
      }

      if (Object.keys(itemErrors).length > 0) {
        errors[index] = itemErrors;
      }
    });

    setAgendaErrors(errors);

    return Object.keys(errors).length === 0;
  };

  const handleUpdateEvent = async () => {
    const isAgendaValid = validateAgenda();

    const { errors: validationErrors, isValid } = validateEventForm({
      title,
      category,
      venue,
      capacity,
      start_date,
      end_date,
      start_time,
      end_time,
      awardPoints,
      points,
      pointComponent,
      agenda,
      isEdit: true,
    });

    setErrors(validationErrors);

    if (!isValid && !isAgendaValid) {
      Alert.alert(
        "Check the form",
        "Make sure all fields are filled out correctly.",
      );
      return;
    }

    setLoading(true);

    const event = {
      title: title.trim(),
      description,
      venue,
      category,
      start_date,
      end_date,
      start_time: formatTime(start_time),
      end_time: formatTime(end_time),
      capacity: parseInt(capacity),
      state,
      agenda: agenda.length > 0 ? agenda : null,
    };

    if (awardPoints) {
      event.points = parseInt(points);
      event.point_component = pointComponent;
    }

    const success = await updateEvent(id, event);

    setLoading(false);

    if (success) {
      Alert.alert("Success", "Event updated successfully.");
      router.back();
    } else {
      Alert.alert("Error", "Couldn't update the event. Please try again.");
    }
  };
  return (
    <KeyboardAwareScrollView
      contentContainerStyle={styles.scrollContent}
      enableOnAndroid={true}
      extraScrollHeight={30}
    >
      <View style={styles.container}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="chevron-back" size={20} color={COLORS.ink} />
        </TouchableOpacity>
        <Text style={styles.eyebrow}>EVENT</Text>
        <Text style={styles.title}>Edit event</Text>
        <Text style={styles.subtitle}>
          Edit the details below to update the event.
        </Text>

        <TouchableOpacity
          style={styles.poster}
          onPress={pickImage}
          activeOpacity={0.85}
        >
          {image ? (
            <>
              <Image source={{ uri: image }} style={styles.image} />
              <View style={styles.posterOverlay}>
                <Ionicons name="camera-outline" size={14} color="#fff" />
                <Text style={styles.posterOverlayText}>Change poster</Text>
              </View>
            </>
          ) : (
            <>
              <Ionicons name="image-outline" size={26} color={COLORS.muted} />
              <Text style={styles.posterHint}>Upload poster</Text>
            </>
          )}
        </TouchableOpacity>

        <SectionHeader label="Details" />

        <FormField label="Event title" error={errors.title}>
          <TextInput
            placeholder="e.g. Spring Tech Fair"
            placeholderTextColor={COLORS.muted}
            value={title}
            onChangeText={(t) => setTitle(t.slice(0, TITLE_LIMIT))}
            onFocus={() => setFocusedField("title")}
            onBlur={() => setFocusedField(null)}
            style={[
              styles.input,
              focusedField === "title" && styles.inputFocused,
              errors.title && styles.inputError,
            ]}
          />
        </FormField>

        <View style={styles.fieldLabelRow}>
          <Text style={styles.fieldLabel}>Description</Text>
          <TouchableOpacity
            style={styles.aiButton}
            onPress={handleGenerateDescription}
            disabled={descGenerating}
          >
            {descGenerating ? (
              <ActivityIndicator size="small" color={COLORS.primaryDark} />
            ) : (
              <>
                <Ionicons
                  name="sparkles"
                  size={12}
                  color={COLORS.primaryDark}
                />
                <Text style={styles.aiButtonText}>Generate with AI</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
        <TextInput
          placeholder="What's this event about?"
          placeholderTextColor={COLORS.muted}
          value={description}
          onChangeText={(t) => setDescription(t.slice(0, DESCRIPTION_LIMIT))}
          onFocus={() => setFocusedField("description")}
          onBlur={() => setFocusedField(null)}
          multiline
          style={[
            styles.input,
            styles.description,
            focusedField === "description" && styles.inputFocused,
          ]}
        />
        <Text style={styles.counter}>
          {description.length}/{DESCRIPTION_LIMIT}
        </Text>

        <FormField
          label="Category"
          helper="Helps students filter and find this event."
          error={errors.category}
        >
          <CategoryDropdown
            value={category}
            onChange={(v) => {
              setCategory(v);
              if (errors.category) setErrors((p) => ({ ...p, category: null }));
            }}
            style={errors.category && styles.inputError}
          />
        </FormField>

        <FormField label="Status" helper="Set the current status of the event.">
          <StateDropdown value={state} onChange={setState} />
        </FormField>

        <SectionHeader label="Schedule" />

        <FormField label="Start date" error={errors.start_date}>
          <DateField
            value={start_date}
            onChange={(v) => {
              setStartDate(v);
              if (errors.start_date)
                setErrors((p) => ({ ...p, start_date: null }));
            }}
          />
        </FormField>

        <FormField label="End date" error={errors.end_date}>
          <DateField
            value={end_date}
            onChange={(v) => {
              setEndDate(v);
              if (errors.end_date) setErrors((p) => ({ ...p, end_date: null }));
            }}
          />
        </FormField>

        <View style={styles.row}>
          <FormField
            label="Start time"
            style={styles.half}
            error={errors.start_time}
          >
            <TimeField
              value={start_time}
              onChange={(v) => {
                setStartTime(v);
                if (errors.start_time)
                  setErrors((p) => ({ ...p, start_time: null }));
              }}
            />
          </FormField>
          <FormField
            label="End time"
            style={styles.half}
            error={errors.end_time}
          >
            <TimeField
              value={end_time}
              onChange={(v) => {
                setEndTime(v);
                if (errors.end_time)
                  setErrors((p) => ({ ...p, end_time: null }));
              }}
              style={errors.end_time && styles.inputError}
            />
          </FormField>
        </View>

        <SectionHeader label="Venue & capacity" />

        <FormField label="Venue" error={errors.venue}>
          <VenueDropdown
            value={venue}
            onChange={(v) => {
              setVenue(v);
              if (errors.venue) setErrors((p) => ({ ...p, venue: null }));
            }}
            style={errors.venue && styles.inputError}
          />
        </FormField>

        <FormField
          label="Capacity"
          helper="Maximum number of attendees."
          error={errors.capacity}
        >
          <TextInput
            placeholder="0"
            placeholderTextColor={COLORS.muted}
            value={capacity}
            onChangeText={setCapacity}
            onFocus={() => setFocusedField("capacity")}
            onBlur={() => setFocusedField(null)}
            keyboardType="numeric"
            style={[
              styles.input,
              focusedField === "capacity" && styles.inputFocused,
              errors.capacity && styles.inputError,
            ]}
          />
          <View style={styles.presetRow}>
            {CAPACITY_PRESETS.map((preset) => (
              <TouchableOpacity
                key={preset}
                style={[
                  styles.presetChip,
                  capacity === String(preset) && styles.presetChipActive,
                ]}
                onPress={() => setCapacity(String(preset))}
              >
                <Text
                  style={[
                    styles.presetChipText,
                    capacity === String(preset) && styles.presetChipTextActive,
                  ]}
                >
                  {preset}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </FormField>

        <SectionHeader label="Points" />

        <View style={styles.pointsToggleRow}>
          <View style={styles.pointsToggleText}>
            <Text style={styles.pointsToggleTitle}>Award points</Text>
            <Text style={styles.pointsToggleSubtitle}>
              Give attendees co-curricular points for this event.
            </Text>
          </View>
          <Switch
            value={awardPoints}
            onValueChange={togglePoints}
            trackColor={{ false: COLORS.border, true: COLORS.primary }}
            thumbColor="#fff"
            ios_backgroundColor={COLORS.border}
          />
        </View>

        {awardPoints && (
          <View style={styles.pointsCard}>
            <FormField label="Points awarded" error={errors.points}>
              <TextInput
                placeholder="e.g. 2"
                placeholderTextColor={COLORS.muted}
                value={points}
                onChangeText={setPoints}
                onFocus={() => setFocusedField("points")}
                onBlur={() => setFocusedField(null)}
                keyboardType="numeric"
                style={[
                  styles.input,
                  focusedField === "points" && styles.inputFocused,
                  errors.points && styles.inputError,
                ]}
              />
            </FormField>

            <FormField
              label="Point component"
              helper="Which co-curricular component these points count toward."
              error={errors.pointComponent}
            >
              <PointsCategoryDropdown
                value={pointComponent}
                onChange={(v) => {
                  setPointComponent(v);
                  if (errors.pointComponent)
                    setErrors((p) => ({ ...p, pointComponent: null }));
                }}
                style={errors.pointComponent && styles.inputError}
              />
            </FormField>
          </View>
        )}

        <SectionHeader label="Agenda (optional)" />

        {agenda.length === 0 && (
          <TouchableOpacity
            style={styles.agendaPrompt}
            onPress={handleGenerateAgenda}
            disabled={agendaGenerating}
          >
            {agendaGenerating ? (
              <ActivityIndicator color={COLORS.primaryDark} />
            ) : (
              <>
                <Ionicons
                  name="sparkles"
                  size={18}
                  color={COLORS.primaryDark}
                />
                <Text style={styles.agendaPromptText}>
                  Generate with AI, or add items manually below
                </Text>
              </>
            )}
          </TouchableOpacity>
        )}

        {agenda.length > 0 && (
          <View style={styles.agendaCard}>
            {agenda.map((item, i) => {
              const currentDay = item.day ?? 1;
              const previousDay = i > 0 ? (agenda[i - 1].day ?? 1) : null;

              const showDayLabel = i === 0 || currentDay !== previousDay;

              return (
                <View key={i}>
                  {showDayLabel && (
                    <Text style={styles.agendaDayLabel}>Day {currentDay}</Text>
                  )}

                  <View style={styles.agendaEditRow}>
                    <TextInput
                      value={item.time}
                      onChangeText={(t) => updateAgendaItem(i, "time", t)}
                      placeholder="9:00 AM"
                      placeholderTextColor={COLORS.muted}
                      style={styles.agendaTimeInput}
                    />

                    <TextInput
                      value={item.activity}
                      onChangeText={(t) => updateAgendaItem(i, "activity", t)}
                      placeholder="Activity"
                      placeholderTextColor={COLORS.muted}
                      style={styles.agendaActivityInput}
                    />

                    <TouchableOpacity
                      onPress={() => removeAgendaItem(i)}
                      hitSlop={8}
                    >
                      <Ionicons
                        name="close-circle"
                        size={18}
                        color={COLORS.muted}
                      />
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        <View style={styles.agendaActionsRow}>
          <TouchableOpacity style={styles.agendaAddBtn} onPress={addAgendaItem}>
            <Ionicons name="add" size={16} color={COLORS.primaryDark} />
            <Text style={styles.agendaAddText}>Add item</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.agendaAddBtn}
            onPress={handleGenerateAgenda}
            disabled={agendaGenerating}
          >
            {agendaGenerating ? (
              <ActivityIndicator size="small" color={COLORS.primaryDark} />
            ) : (
              <>
                <Ionicons
                  name="sparkles"
                  size={14}
                  color={COLORS.primaryDark}
                />
                <Text style={styles.agendaAddText}>
                  {agenda.length > 0 ? "Regenerate" : "Generate with AI"}
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.button}
          onPress={handleUpdateEvent}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? "Saving…" : "Update event"}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAwareScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    justifyContent: "center",
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 80,
  },
  backButton: {
    alignSelf: "flex-start",
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 22,
  },
  eyebrow: {
    color: COLORS.primaryDark,
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 2,
    marginBottom: 6,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    color: COLORS.ink,
  },
  subtitle: {
    color: COLORS.secondary,
    marginTop: 4,
    marginBottom: 22,
    fontSize: 14,
  },
  poster: {
    height: 190,
    backgroundColor: COLORS.card,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderStyle: "dashed",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 26,
    overflow: "hidden",
    gap: 4,
  },
  posterHint: {
    color: COLORS.secondary,
    fontSize: 13.5,
    fontWeight: "700",
  },
  posterSubHint: {
    color: COLORS.muted,
    fontSize: 11.5,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  posterOverlay: {
    position: "absolute",
    bottom: 12,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(15,23,42,0.75)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  posterOverlayText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 16,
    marginTop: 4,
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: "800",
    color: COLORS.secondary,
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },
  sectionRule: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.border,
  },
  fieldGroup: {
    marginBottom: 16,
  },
  fieldLabel: {
    fontSize: 12.5,
    fontWeight: "700",
    color: COLORS.secondary,
    marginBottom: 6,
    marginLeft: 2,
  },
  fieldHelper: {
    fontSize: 11.5,
    color: COLORS.muted,
    marginTop: 6,
    marginLeft: 2,
  },
  counter: {
    fontSize: 11,
    color: COLORS.muted,
    textAlign: "right",
    marginTop: 4,
  },
  row: {
    flexDirection: "row",
    gap: 12,
  },
  half: {
    flex: 1,
  },
  input: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    fontSize: 15,
    color: COLORS.ink,
  },
  inputFocused: {
    borderColor: COLORS.primary,
    borderWidth: 1.5,
  },
  description: {
    height: 110,
    textAlignVertical: "top",
  },
  fieldLabelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
    marginLeft: 2,
  },
  aiButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: COLORS.chip,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  aiButtonText: {
    fontSize: 11,
    fontWeight: "700",
    color: COLORS.primaryDark,
  },
  presetRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 10,
  },
  presetChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: COLORS.inputBackground,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  presetChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  presetChipText: {
    fontSize: 12.5,
    fontWeight: "700",
    color: COLORS.secondary,
  },
  presetChipTextActive: {
    color: COLORS.card,
  },
  pointsToggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    padding: 16,
    marginBottom: 4,
  },
  pointsToggleText: {
    flex: 1,
    marginRight: 12,
  },
  pointsToggleTitle: {
    fontSize: 14.5,
    fontWeight: "700",
    color: COLORS.ink,
  },
  pointsToggleSubtitle: {
    fontSize: 12,
    color: COLORS.secondary,
    marginTop: 2,
  },
  pointsCard: {
    backgroundColor: COLORS.chip,
    borderRadius: 16,
    padding: 16,
    paddingBottom: 2,
    marginTop: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  button: {
    backgroundColor: COLORS.primary,
    padding: 17,
    borderRadius: 18,
    alignItems: "center",
    marginTop: 12,
  },
  buttonText: {
    color: COLORS.card,
    fontWeight: "800",
    fontSize: 16,
  },
  agendaPrompt: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: COLORS.card,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderStyle: "dashed",
    borderRadius: 16,
    paddingVertical: 18,
    marginBottom: 16,
  },
  agendaPromptText: {
    fontSize: 13.5,
    fontWeight: "700",
    color: COLORS.ink,
    flexShrink: 1,
  },
  agendaCard: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    padding: 14,
    marginBottom: 16,
  },
  agendaDayLabel: {
    fontSize: 14,
    fontWeight: "800",
    color: COLORS.primaryDark,
    letterSpacing: 0.8,
    textTransform: "uppercase",
    padding: 4,
    paddingTop: 12,
  },
  agendaEditRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  agendaTimeInput: {
    width: 76,
    fontSize: 12.5,
    fontWeight: "700",
    color: COLORS.primaryDark,
    padding: 4,
  },
  agendaActivityInput: {
    flex: 1,
    fontSize: 14,
    color: COLORS.ink,
    padding: 4,
  },
  agendaActionsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 6,
  },
  agendaAddBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.chip,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  agendaAddText: {
    fontSize: 12.5,
    fontWeight: "700",
    color: COLORS.primaryDark,
  },
  fieldError: {
    fontSize: 11.5,
    color: COLORS.danger,
    marginTop: 6,
    marginLeft: 2,
    fontWeight: "600",
  },
  inputError: {
    borderColor: COLORS.danger,
    borderWidth: 1.5,
  },
});
