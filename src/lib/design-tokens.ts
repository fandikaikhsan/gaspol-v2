// Gaspol Design System Tokens
// Based on DESIGN.v2.md specifications

export const spacing = {
  "2xs": "4px",
  xs: "8px",
  sm: "12px",
  md: "16px",
  lg: "24px",
  xl: "32px",
  "2xl": "48px",
  "3xl": "64px",
} as const

export const radius = {
  sm: "8px",
  md: "12px",
  lg: "16px",
  xl: "24px",
  "2xl": "32px",
  full: "9999px",
} as const

export const borderWidth = "2px"

export const shadows = {
  soft: "3px 3px 0px rgba(45, 55, 72, 0.08)",
  card: "4px 4px 0px rgba(45, 55, 72, 0.12)",
  elevated: "6px 6px 0px rgba(45, 55, 72, 0.15)",
  pressed: "2px 2px 0px rgba(45, 55, 72, 0.08)",
} as const

export const transitions = {
  fast: "100ms ease-out",
  normal: "200ms ease-out",
  smooth: "300ms cubic-bezier(0.4, 0, 0.2, 1)",
  spring: "400ms cubic-bezier(0.175, 0.885, 0.32, 1.275)",
} as const

export const colors = {
  background: {
    primary: "#FAFAF9",
    secondary: "#F5F5F4",
    elevated: "#FFFFFF",
  },
  ink: {
    primary: "#1A1A1A",
    secondary: "#4A5568",
    tertiary: "#718096",
    disabled: "#A0AEC0",
    inverse: "#FFFFFF",
  },
  border: {
    default: "#2D3748",
    subtle: "#E2E8F0",
    focus: "#4A90D9",
  },
  surface: {
    yellow: "#FEF3C7",
    lavender: "#E9D5FF",
    sky: "#DBEAFE",
    mint: "#D1FAE5",
    peach: "#FECACA",
    cream: "#FEF9EF",
  },
  primary: {
    DEFAULT: "#F97316",
    hover: "#EA580C",
    active: "#C2410C",
    subtle: "#FFF7ED",
  },
  success: {
    DEFAULT: "#22C55E",
    soft: "#DCFCE7",
    text: "#15803D",
  },
  warning: {
    DEFAULT: "#F59E0B",
    soft: "#FEF3C7",
    text: "#B45309",
  },
  error: {
    DEFAULT: "#EF4444",
    soft: "#FEE2E2",
    text: "#DC2626",
  },
  info: {
    DEFAULT: "#3B82F6",
    soft: "#DBEAFE",
    text: "#1D4ED8",
  },
  dark: {
    surface: "#1E293B",
    elevated: "#334155",
    text: "#F1F5F9",
  },
} as const

export const typography = {
  "display-lg": {
    size: "48px",
    lineHeight: "1.1",
    weight: "800",
    tracking: "-0.02em",
  },
  display: {
    size: "36px",
    lineHeight: "1.2",
    weight: "800",
    tracking: "-0.02em",
  },
  h1: {
    size: "28px",
    lineHeight: "1.25",
    weight: "700",
    tracking: "-0.01em",
  },
  h2: {
    size: "24px",
    lineHeight: "1.3",
    weight: "700",
    tracking: "-0.01em",
  },
  h3: {
    size: "20px",
    lineHeight: "1.35",
    weight: "600",
    tracking: "0",
  },
  h4: {
    size: "18px",
    lineHeight: "1.4",
    weight: "600",
    tracking: "0",
  },
  "body-lg": {
    size: "18px",
    lineHeight: "1.6",
    weight: "400",
    tracking: "0",
  },
  body: {
    size: "16px",
    lineHeight: "1.6",
    weight: "400",
    tracking: "0",
  },
  "body-sm": {
    size: "14px",
    lineHeight: "1.5",
    weight: "400",
    tracking: "0",
  },
  caption: {
    size: "12px",
    lineHeight: "1.4",
    weight: "500",
    tracking: "0.02em",
  },
  overline: {
    size: "11px",
    lineHeight: "1.3",
    weight: "600",
    tracking: "0.08em",
  },
  button: {
    size: "15px",
    lineHeight: "1",
    weight: "600",
    tracking: "0.01em",
  },
  label: {
    size: "14px",
    lineHeight: "1",
    weight: "500",
    tracking: "0",
  },
} as const

// Difficulty level points
export const DIFFICULTY_POINTS = {
  L1: 1,
  L2: 2,
  L3: 5,
} as const

export const COVERAGE_THRESHOLD = 20
export const PASS_THRESHOLD = 0.7

// Difficulty colors for points animation
export const DIFFICULTY_COLORS = {
  L1: "#3B82F6", // blue
  L2: "#8B5CF6", // purple
  L3: "#F59E0B", // gold
} as const

// Plan generation
export const TASKS_PER_CYCLE = 5
