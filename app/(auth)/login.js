import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useState } from "react";
import {
  Alert,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { Fonts } from "../../src/constants/fonts";
import { login } from "../../src/services/authService";

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [focusedInput, setFocusedInput] = useState(null);

  const emailRegex = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;
  const passwordRegex =
    /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,}$/;

  const validate = () => {
    let valid = true;

    setEmailError("");
    setPasswordError("");

    // Email validation
    if (!email.trim()) {
      setEmailError("Please enter your email address.");
      valid = false;
    } else if (!emailRegex.test(email)) {
      setEmailError("Please enter a valid email address.");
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

    return valid;
  };

  const handleLogin = async () => {
    if (!validate()) {
      return;
    }

    const result = await login(email, password);

    if (!result.success) {
      Alert.alert("Login Failed", result.error.message);

      return;
    }

    router.replace("/");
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
        <Image
          source={require("../../assets/images/eventify_logo.png")}
          style={styles.logo}
        />
        <Text style={styles.title}>Welcome to Eventify</Text>
        <Text style={styles.subtitle}>Enter your details to login</Text>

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
            style={{ marginRight: 8 }}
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

        <Text style={[styles.label, { marginTop: 18 }]}>PASSWORD *</Text>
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
            style={{ marginRight: 8 }}
          />
          <TextInput
            placeholder="Enter your password"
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

        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.buttonShadowWrap}
          onPress={handleLogin}
        >
          <LinearGradient
            colors={["#38BDF8", "#6366F1"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.button}
          >
            <Text style={styles.buttonText}>Login</Text>
          </LinearGradient>
        </TouchableOpacity>

        <View style={styles.registerContainer}>
          <Text style={styles.muted}>First time user? </Text>
          <TouchableOpacity onPress={() => router.push("/register")}>
            <Text style={styles.link}>Create account here</Text>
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
    paddingTop: 100,
  },

  title: {
    fontSize: 26,
    color: "#0595e9",
    textAlign: "center",
    fontFamily: Fonts.bold,
  },

  subtitle: {
    color: "rgb(71, 85, 105,0.75)",
    textAlign: "center",
    marginTop: 6,
    marginBottom: 28,
    fontFamily: Fonts.medium,
    fontSize: 14,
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
    borderColor: "#EF4444",
    shadowColor: "#EF4444",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 3,
  },

  registerContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 18,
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
    color: "#EF4444",
    fontSize: 12,
    fontFamily: Fonts.semiBold,
  },
});
