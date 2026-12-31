// Campus Pulse — design tokens
// A calm, trustworthy blue paired with a brighter "sky" accent for
// interactive moments (the pulse animation, active states).

export const colors = {
  primary: "#2557D6", // royal blue — buttons, links, active states
  primaryDark: "#14296B", // deep navy — used sparingly for emphasis
  primaryLight: "#EAF1FF", // tint for soft backgrounds/badges
  accent: "#38BDF8", // sky blue — the pulse ring, highlights

  background: "#F4F8FF", // app background, very light blue-white
  surface: "#FFFFFF", // cards / form panels
  border: "#D7E3FC", // hairline borders, input outlines

  textPrimary: "#0F172A",
  textSecondary: "#64748B",
  placeholder: "#94A3B8",

  error: "#DC2626",
  success: "#16A34A",
  white: "#FFFFFF",
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
};

export const typography = {
  display: { fontSize: 26, fontWeight: "800", letterSpacing: 0.2 },
  title: { fontSize: 20, fontWeight: "700" },
  label: { fontSize: 12, fontWeight: "700", letterSpacing: 0.8 },
  body: { fontSize: 15, fontWeight: "400" },
  button: { fontSize: 16, fontWeight: "700", letterSpacing: 0.3 },
};
