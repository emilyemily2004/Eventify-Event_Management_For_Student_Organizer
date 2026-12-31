import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { useState } from "react";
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
  VenueDropdown,
} from "../../src/components/organizer/Dropdown";
import TimeField from "../../src/components/organizer/TimeField";
import { COLORS } from "../../src/constants/colors";
import { validateEventForm } from "../../src/constants/validations";
import { useAuth } from "../../src/context/AuthContext";
import {
  generateEventAgenda,
  generateEventDescription,
} from "../../src/services/contentGenerationService";
import { createEvent, uploadPoster } from "../../src/services/orgEventService";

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

export default function CreateEvent() {
  const { user } = useAuth();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [venue, setVenue] = useState("");
  const [category, setCategory] = useState("");
  const [start_date, setStartDate] = useState(new Date());
  const [end_date, setEndDate] = useState(new Date());
  const [start_time, setStartTime] = useState(new Date());
  const [end_time, setEndTime] = useState(new Date());
  const [capacity, setCapacity] = useState("");
  const [image, setImage] = useState(null);

  const [awardPoints, setAwardPoints] = useState(false);
  const [points, setPoints] = useState("");
  const [pointComponent, setPointComponent] = useState("");
  const [errors, setErrors] = useState({});
  const [focusedField, setFocusedField] = useState(null);
  const [loading, setLoading] = useState(false);

  const [descGenerating, setDescGenerating] = useState(false);
  const [agenda, setAgenda] = useState([]);
  const [agendaGenerating, setAgendaGenerating] = useState(false);
  const isMultiDay = dayNumbers.length > 1;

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

  const handleCreate = async () => {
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
      isEdit: false,
    });

    setErrors(validationErrors);

    if (!isValid) {
      Alert.alert(
        "Check the form",
        "Some fields need attention before you can create this event.",
      );
      return;
    }

    setLoading(true);

    let posterURL = null;
    if (image) {
      posterURL = await uploadPoster(image);
    }

    const formatedstartDate = start_date.toISOString().split("T")[0];
    const formatedEndDate = end_date.toISOString().split("T")[0];
    const formatedStartTime = start_time.toTimeString().split(" ")[0];
    const formatedEndTime = end_time.toTimeString().split(" ")[0];

    const event = {
      organizer_id: user.id,
      title: title.trim(),
      description,
      venue,
      category,
      start_date: formatedstartDate,
      end_date: formatedEndDate,
      start_time: formatedStartTime,
      end_time: formatedEndTime,
      capacity: parseInt(capacity),
      poster_url: posterURL,
      state: "Upcoming",
      points: awardPoints ? parseInt(points) : 0,
      point_component: awardPoints ? pointComponent : null,
      agenda: agenda.length > 0 ? agenda : null,
    };

    const result = await createEvent(event);
    setLoading(false);

    if (result) {
      Alert.alert("Success", "Event created.");
      router.back();
    } else {
      Alert.alert("Error", "Couldn't create the event. Please try again.");
    }
  };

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
      const result = await generateEventDescription({
        title,
        category,
        venue,
      });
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
    setAgenda((prev) => [...prev, { day: 1, time: "", activity: "" }]);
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
        <Text style={styles.eyebrow}>NEW EVENT</Text>
        <Text style={styles.title}>Create event</Text>
        <Text style={styles.subtitle}>
          Fill in the details below to post it to campus.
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
                <View style={{ flexShrink: 0, paddingTop: 3 }}>
                  <Ionicons
                    name="sparkles"
                    size={18}
                    color={COLORS.primaryDark}
                  />
                </View>
                <Text style={styles.agendaPromptText}>
                  Generate with AI, or add items manually below
                </Text>
              </>
            )}
          </TouchableOpacity>
        )}

        {agenda.length > 0 && (
          <View style={styles.agendaCard}>
            {agenda.map((item, index) => {
              const currentDay = item.day ?? 1;
              const previousDay =
                index > 0 ? (agenda[index - 1].day ?? 1) : null;
              const showDayLabel = index === 0 || currentDay !== previousDay;

              return (
                <View key={index}>
                  {showDayLabel && (
                    <Text style={styles.agendaDayLabel}>Day {currentDay}</Text>
                  )}

                  <View style={styles.agendaEditRow}>
                    <TextInput
                      value={item.time}
                      onChangeText={(t) => updateAgendaItem(index, "time", t)}
                      placeholder="9:00 AM"
                      placeholderTextColor={COLORS.muted}
                      style={styles.agendaTimeInput}
                    />

                    <TextInput
                      value={item.activity}
                      onChangeText={(t) =>
                        updateAgendaItem(index, "activity", t)
                      }
                      placeholder="Activity"
                      placeholderTextColor={COLORS.muted}
                      style={styles.agendaActivityInput}
                    />

                    <TouchableOpacity
                      onPress={() => removeAgendaItem(index)}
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
          onPress={handleCreate}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? "Creating…" : "Create event"}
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
    marginBottom: 8,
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
  agendaPrompt: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "center",
    gap: 8,
    backgroundColor: COLORS.card,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderStyle: "dashed",
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  agendaPromptText: {
    fontSize: 13.5,
    fontWeight: "700",
    color: COLORS.ink,
    flexShrink: 1,
    textAlign: "left",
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
