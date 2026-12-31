import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useState } from "react";
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { COLORS } from "../../src/constants/colors";
import { Fonts } from "../../src/constants/fonts";
import { register } from "../../src/services/authService";

export default function RegisterScreen({ navigation }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("Student");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [nameError, setNameError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");

  const [focusedInput, setFocusedInput] = useState(null);

  const emailRegex = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;
  const passwordRegex =
    /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,}$/;

  const validate = () => {
    let valid = true;

    setNameError("");
    setEmailError("");
    setPhoneError("");
    setPasswordError("");
    setConfirmPasswordError("");

    // Name validation
    if (!name.trim()) {
      setNameError("Please enter your name.");
      valid = false;
    }

    // Email validation
    if (!email.trim()) {
      setEmailError("Please enter your email address.");
      valid = false;
    } else if (!emailRegex.test(email)) {
      setEmailError("Please enter a valid email address.");
      valid = false;
    }

    // Phone validation
    if (!phone.trim() || phone.length < 10) {
      setPhoneError("Please enter a valid phone number.");
      valid = false;
    }

    // Password validation
    if (!password) {
      setPasswordError("Please enter your password.");
      valid = false;
    } else if (!passwordRegex.test(password)) {
      setPasswordError(
        "Password must be at least 8 characters and include a letter, number, and special character.",
      );
      valid = false;
    }

    // Confirm Password validation
    if (!confirmPassword) {
      setConfirmPasswordError("Please confirm your password.");
      valid = false;
    } else if (password !== confirmPassword) {
      setConfirmPasswordError("Passwords do not match.");
      valid = false;
    }

    return valid;
  };

  const handleRegister = async () => {
    if (!validate()) return;

    const result = await register({
      name,
      email,
      phone,
      password,
      role,
    });

    if (!result.success) {
      Alert.alert("Registration Failed", result.error.message);
      return;
    }

    Alert.alert("Registration Successful");

    router.push("/login");
  };

  return (
    <LinearGradient
      colors={["#b1e3fa", "#f5fafc"]}
      locations={[0, 0.25]}
      style={styles.container}
    >
      <KeyboardAwareScrollView
        contentContainerStyle={styles.scrollContent}
        enableOnAndroid={true}
        extraScrollHeight={30}
      >
        <Text style={styles.title}>Let's Start By Creating an Account</Text>
        <Text style={styles.subtitle}>Please Fill in Your Details</Text>

        {/* Name input field */}
        <Text style={[styles.label, { marginTop: 0 }]}>NAME *</Text>
        <View
          style={[
            styles.inputWrap,
            focusedInput === "name" && styles.focusInput,
            nameError && styles.errorInput,
          ]}
        >
          <Ionicons
            name="person-outline"
            size={18}
            color="#64748B"
            style={styles.inputIcon}
          />
          <TextInput
            placeholder="John Doe"
            placeholderTextColor="#94A3B8"
            style={styles.input}
            value={name}
            onChangeText={setName}
            onFocus={() => setFocusedInput("name")}
            onBlur={() => setFocusedInput(null)}
          />
        </View>
        {nameError ? <Text style={styles.errorText}>{nameError}</Text> : null}

        {/* Email input field */}
        <Text style={styles.label}>EMAIL *</Text>
        <View
          style={[
            styles.inputWrap,
            focusedInput === "email" && styles.focusInput,
            emailError && styles.errorInput,
          ]}
        >
          <Ionicons
            name="mail-outline"
            size={18}
            color="#64748B"
            style={styles.inputIcon}
          />
          <TextInput
            placeholder="john@email.com"
            placeholderTextColor="#94A3B8"
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            onFocus={() => setFocusedInput("email")}
            onBlur={() => setFocusedInput(null)}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>
        {emailError ? <Text style={styles.errorText}>{emailError}</Text> : null}

        {/* phone number input field */}
        <Text style={styles.label}>PHONE *</Text>
        <View
          style={[
            styles.inputWrap,
            focusedInput === "phone" && styles.focusInput,
            phoneError && styles.errorInput,
          ]}
        >
          <Ionicons
            name="call-outline"
            size={18}
            color="#64748B"
            style={styles.inputIcon}
          />
          <TextInput
            placeholder="0123456789"
            placeholderTextColor="#94A3B8"
            style={styles.input}
            value={phone}
            onChangeText={setPhone}
            onFocus={() => setFocusedInput("phone")}
            onBlur={() => setFocusedInput(null)}
            keyboardType="phone-pad"
          />
        </View>
        {phoneError ? <Text style={styles.errorText}>{phoneError}</Text> : null}

        {/* Password input field */}
        <Text style={styles.label}>PASSWORD *</Text>
        <View
          style={[
            styles.inputWrap,
            focusedInput === "password" && styles.focusInput,
            passwordError && styles.errorInput,
          ]}
        >
          <Ionicons
            name="lock-closed-outline"
            size={18}
            color="#64748B"
            style={styles.inputIcon}
          />
          <TextInput
            placeholder="Create a password"
            placeholderTextColor="#94A3B8"
            secureTextEntry={!showPassword}
            style={styles.input}
            value={password}
            onFocus={() => setFocusedInput("password")}
            onBlur={() => setFocusedInput(null)}
            onChangeText={setPassword}
          />
          <TouchableOpacity onPress={() => setShowPassword((s) => !s)}>
            <Ionicons
              name={showPassword ? "eye-off-outline" : "eye-outline"}
              size={18}
              color="#64748B"
            />
          </TouchableOpacity>
        </View>
        {passwordError ? (
          <Text style={styles.errorText}>{passwordError}</Text>
        ) : null}

        {/* Confirm Password input field */}
        <Text style={styles.label}>CONFIRM PASSWORD *</Text>
        <View
          style={[
            styles.inputWrap,
            focusedInput === "confirmPassword" && styles.focusInput,
            confirmPasswordError && styles.errorInput,
          ]}
        >
          <Ionicons
            name="lock-closed-outline"
            size={18}
            color="#64748B"
            style={{ marginRight: 8 }}
          />
          <TextInput
            placeholder="Confirm your password"
            placeholderTextColor="#94A3B8"
            secureTextEntry={!showConfirmPassword}
            style={styles.input}
            value={confirmPassword}
            onFocus={() => setFocusedInput("confirmPassword")}
            onBlur={() => setFocusedInput(null)}
            onChangeText={setConfirmPassword}
          />
          <TouchableOpacity onPress={() => setShowConfirmPassword((s) => !s)}>
            <Ionicons
              name={showConfirmPassword ? "eye-off-outline" : "eye-outline"}
              size={18}
              color="#64748B"
            />
          </TouchableOpacity>
        </View>
        {confirmPasswordError ? (
          <Text style={styles.errorText}>{confirmPasswordError}</Text>
        ) : null}

        {/* Roles Selection */}
        <Text style={styles.label}>ROLE *</Text>
        <View style={styles.segmentContainer}>
          <TouchableOpacity
            style={[
              styles.segmentButton,
              role === "Student" && styles.segmentSelected,
            ]}
            onPress={() => setRole("Student")}
          >
            <Ionicons
              name="school-outline"
              size={18}
              color={role === "Student" ? "#fff" : "#64748B"}
            />
            <Text
              style={[
                styles.segmentText,
                role === "Student" && styles.segmentTextSelected,
              ]}
            >
              Student
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.segmentButton,
              role === "Organizer" && styles.segmentSelected,
            ]}
            onPress={() => setRole("Organizer")}
          >
            <Ionicons
              name="megaphone-outline"
              size={18}
              color={role === "Organizer" ? "#fff" : "#64748B"}
            />
            <Text
              style={[
                styles.segmentText,
                role === "Organizer" && styles.segmentTextSelected,
              ]}
            >
              Organizer
            </Text>
          </TouchableOpacity>
        </View>
        {role === "Organizer" && (
          <View>
            <Text style={styles.roleDescription}>
              As an organizer, you will have the ability to create and manage
              events.
            </Text>

            <View style={styles.noteContainer}>
              <Ionicons
                name="information-circle-outline"
                size={16}
                color="#F59E0B"
              />
              <Text style={styles.noteText}>
                Your selected role cannot be changed after registration.
              </Text>
            </View>
          </View>
        )}

        {role === "Student" && (
          <View>
            <Text style={styles.roleDescription}>
              As a student, you will be able to browse and register for events.
            </Text>

            <View style={styles.noteContainer}>
              <Ionicons
                name="information-circle-outline"
                size={16}
                color="#F59E0B"
              />
              <Text style={styles.noteText}>
                Your selected role cannot be changed after registration.
              </Text>
            </View>
          </View>
        )}

        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.buttonShadowWrap}
          onPress={handleRegister}
        >
          <LinearGradient
            colors={["#38BDF8", "#6366F1"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.button}
          >
            <Text style={styles.buttonText}>Register</Text>
          </LinearGradient>
        </TouchableOpacity>

        <View style={styles.registerContainer}>
          <Text style={styles.muted}>Already have an account? </Text>
          <TouchableOpacity onPress={() => router.push("/login")}>
            <Text style={styles.link}>Login here</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAwareScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  scrollContent: {
    justifyContent: "center",
    padding: 24,
    paddingBottom: 30,
    paddingTop: 100,
  },

  title: {
    fontSize: 26,
    color: "#0595e9",
    textAlign: "left",
    fontFamily: Fonts.bold,
  },

  subtitle: {
    color: "rgb(71, 85, 105,0.75)",
    textAlign: "left",
    marginTop: 6,
    marginBottom: 28,
    fontFamily: Fonts.medium,
    fontSize: 14,
  },

  card: {
    borderRadius: 24,
    padding: 20,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#dddddf",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 4,
  },

  logo: {
    width: 120,
    height: 120,
    alignSelf: "center",
  },

  label: {
    fontSize: 11,
    letterSpacing: 0.8,
    color: "#64748B",
    marginBottom: 6,
    fontFamily: Fonts.semiBold,
    marginTop: 16,
  },

  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    paddingHorizontal: 14,
    marginBottom: 12,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#dddddf",
  },

  inputIcon: { marginRight: 8 },

  input: {
    flex: 1,
    paddingVertical: 14,
    color: "#0F172A",
    fontFamily: Fonts.medium,
  },

  buttonShadowWrap: {
    marginTop: 22,
    borderRadius: 24,
    shadowColor: "#38BDF8",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
  },

  button: {
    borderRadius: 24,
    paddingVertical: 15,
    alignItems: "center",
  },

  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontFamily: Fonts.semiBold,
  },

  focusInput: {
    borderColor: "#58A5F6",
    borderWidth: 1.5,
  },

  errorInput: {
    borderColor: COLORS.danger,
    shadowColor: COLORS.danger,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 3,
  },

  registerContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 18,
    marginBottom: 80,
  },

  muted: {
    color: "#475569",
    fontFamily: Fonts.medium,
    fontSize: 12,
  },

  link: {
    color: "#58A5F6",
    fontFamily: Fonts.bold,
    textDecorationLine: "underline",
    fontSize: 12,
  },

  errorText: {
    color: COLORS.danger,
    fontSize: 12,
    fontFamily: Fonts.semiBold,
  },

  segmentContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 8,
  },

  segmentButton: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 5,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#dddddf",
    borderRadius: 24,
  },

  segmentSelected: {
    backgroundColor: "#58A5F6",
    borderColor: "#ffffff",
    borderWidth: 3,
  },

  segmentText: {
    color: "#64748B",
    fontFamily: Fonts.medium,
    fontSize: 12,
  },

  segmentTextSelected: {
    color: "#fff",
    fontFamily: Fonts.semiBold,
  },

  roleDescription: {
    color: "#64748B",
    fontSize: 12,
    fontFamily: Fonts.medium,
  },

  noteContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginTop: 8,
  },

  noteText: {
    flex: 1,
    marginLeft: 6,
    fontSize: 11,
    color: "#F59E0B",
    fontFamily: Fonts.medium,
  },
});
