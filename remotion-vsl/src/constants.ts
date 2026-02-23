// ── Video config ─────────────────────────────────────────────
export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;

// VSL durations in frames (Script A — "The $47K You Can't See", 2:00)
export const HOOK_DURATION = 12 * FPS;           // 0:00–0:12 = 360f
export const DASHBOARD_DURATION = 18 * FPS;      // 0:12–0:30 = 540f
export const MONEY_LIST_DURATION = 30 * FPS;     // 0:30–1:00 = 900f
export const REBOOKING_DURATION = 20 * FPS;      // 1:00–1:20 = 600f
export const PROOF_DURATION = 20 * FPS;          // 1:20–1:40 = 600f
export const CTA_DURATION = 20 * FPS;            // 1:40–2:00 = 600f

export const TOTAL_FRAMES =
  HOOK_DURATION +
  DASHBOARD_DURATION +
  MONEY_LIST_DURATION +
  REBOOKING_DURATION +
  PROOF_DURATION +
  CTA_DURATION; // 3600f = 2:00

// ── Colors ───────────────────────────────────────────────────
export const COLORS = {
  // Problem space (Acts 1-2)
  darkBg: "#0A0A0F",
  navyBg: "#0D1117",
  redAlert: "#E53E3E",
  orangeWarn: "#ED8936",
  leakRed: "#FC4040",

  // Solution space (Acts 3-4)
  teal: "#38B2AC",
  tealLight: "#4FD1C5",
  tealDark: "#2C7A7B",
  warmNeutral: "#F7F3EE",
  warmBg: "#1A1A2E",

  // Dashboard UI
  dashBg: "#111827",
  dashCard: "#1F2937",
  dashBorder: "#374151",
  dashText: "#F9FAFB",
  dashMuted: "#9CA3AF",
  dashGreen: "#10B981",
  dashAmber: "#F59E0B",
  dashRed: "#EF4444",
  dashGray: "#6B7280",

  // Typography
  white: "#FFFFFF",
  offWhite: "#F0EDE8",
  gold: "#D4AF37",
  goldGlow: "#F6D860",

  // CTA
  ctaBg: "#0F1923",
  ctaButton: "#38B2AC",
  ctaButtonText: "#FFFFFF",
} as const;

// ── Typography ────────────────────────────────────────────────
export const FONT = {
  family: "'Inter', 'Helvetica Neue', Arial, sans-serif",
  bold: 700,
  semiBold: 600,
  medium: 500,
  regular: 400,
} as const;

// ── Easing helpers ────────────────────────────────────────────
export const EASE_OUT = [0, 0, 0.2, 1] as const;
export const EASE_IN_OUT = [0.4, 0, 0.2, 1] as const;
