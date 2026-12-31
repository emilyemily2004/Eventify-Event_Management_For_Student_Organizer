// export const COLORS = {
//   primary: "#3B82F6",

//   background: "#e8eff1",

//   card: "#FFFFFF",

//   text: "#0F172A",

//   secondary: "#64748B",

//   border: "#E2E8F0",

//   success: "#22C55E",

//   warning: "#F59E0B",

//   danger: "#EF4444",
// };

// export const COLORS = {
//   background: "#f5fafc",
//   card: "#F8FAFC",
//   ink: "#283c62",
//   text: "#1C1B29",
//   secondary: "#726F7E",
//   muted: "#ACA9B3",
//   primary: "#0595e9",
//   primaryDark: "#D68F1F",
//   teal: "#137A73",
//   success: "#3E8E5A",
//   danger: "#E1523F",
//   border: "#E7E2D8",
//   chip: "#FBEAD2",
// };

// export const CATEGORY_PALETTE = [
//   "#F2A93B",
//   "#137A73",
//   "#6C5CE7",
//   "#E1523F",
//   "#3E8E5A",
//   "#3B82C4",
// ];

// export function categoryColor(category) {
//   if (!category) return CATEGORY_PALETTE[0];
//   let hash = 0;
//   for (let i = 0; i < category.length; i++) {
//     hash = category.charCodeAt(i) + ((hash << 5) - hash);
//   }
//   return CATEGORY_PALETTE[Math.abs(hash) % CATEGORY_PALETTE.length];
// }

export const COLORS = {
  // Backgrounds
  background: "#F5FAFC",
  gradientStart: "#B1E3FA",
  gradientEnd: "#F5FAFC",
  card: "#FFFFFF",
  inputBackground: "#F8FAFC",

  // Text
  ink: "#0F172A",
  text: "#0F172A",
  secondary: "#64748B",
  muted: "#94A3B8",

  // Brand / accent
  primary: "#58A5F6",
  primarySecondary: "#2d81da",
  primaryDark: "#0595E9",
  gradientButtonStart: "#38BDF8",
  gradientButtonEnd: "#6366F1",
  teal: "#0EA5E9",

  // Status
  success: "#22C55E",
  warning: "#F59E0B",
  danger: "#EF4444",

  // Surfaces
  border: "#DDDDDF",
  chip: "#e8f2ff",
  // chip: "#EFF6FF",
};

export const CATEGORY_PALETTE = [
  "#38BDF8",
  "#22C55E",
  "#6366F1",
  "#F59E0B",
  "#f4f44f",
  "#f687ef",
];

export function categoryColor(category) {
  if (!category) return CATEGORY_PALETTE[0];
  let hash = 0;
  for (let i = 0; i < category.length; i++) {
    hash = category.charCodeAt(i) + ((hash << 5) - hash);
  }
  return CATEGORY_PALETTE[Math.abs(hash) % CATEGORY_PALETTE.length];
}

export const GRADES = [
  { name: "Platinum", min: 151, color: "#6366F1" },
  { name: "Distinction", min: 126, color: "#8B5CF6" },
  { name: "Merit", min: 101, color: "#0EA5E9" },
  { name: "Pass", min: 100, color: "#22C55E" },
];

export function getGrade(total) {
  return GRADES.find((g) => total >= g.min) ?? null;
}

export function getNextGrade(total) {
  const ascending = [...GRADES].reverse();
  return ascending.find((g) => total < g.min) ?? null;
}

export function getDisplayState(event) {
  if (event.state === "Cancelled") return "Cancelled";
  if (
    event.end_date &&
    new Date(event.end_date) < new Date().setHours(0, 0, 0, 0)
  ) {
    return "Ended";
  }
  return event.state;
}
