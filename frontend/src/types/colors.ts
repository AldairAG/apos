/**
 * Tokens de color sincronizados con `src/global.css` y `tailwind.config.js`.
 * Usar estas constantes solo en props nativas que no aceptan className
 * (ej. Ionicons, ActivityIndicator, placeholderTextColor, gráficas).
 */
export const PALETTE = {
  primary: "#1E3A8A",
  primaryHover: "#2563EB",
  primaryContainer: "#DBEAFE",
  onPrimary: "#FFFFFF",

  secondary: "#0F172A",
  secondaryContainer: "#E2E8F0",
  onSecondary: "#FFFFFF",

  success: "#059669",
  successContainer: "#D1FAE5",
  onSuccess: "#064E3B",

  warning: "#D97706",
  warningContainer: "#FEF3C7",
  onWarning: "#78350F",

  danger: "#DC2626",
  dangerContainer: "#FEE2E2",
  onDanger: "#7F1D1D",

  surface: "#F8FAFC",
  surfaceCard: "#FFFFFF",
  surfaceMuted: "#F1F5F9",
  border: "#E2E8F0",
  borderStrong: "#CBD5E1",

  ink: "#0F172A",
  inkSecondary: "#475569",
  inkMuted: "#94A3B8",
} as const;

export const CHART_PALETTE_INGRESOS = [
  "#059669",
  "#10B981",
  "#34D399",
  "#6EE7B7",
  "#A7F3D0",
];

export const CHART_PALETTE_GASTOS = [
  "#B45309",
  "#D97706",
  "#F59E0B",
  "#FBBF24",
  "#FDE68A",
];

// Alias heredados para mantener compatibilidad con pantallas aún no migradas
export const AZUL = PALETTE.primary;
export const AZUL_CONTAINER = PALETTE.primaryContainer;
export const AMARILLO = PALETTE.warning;
export const AMARILLO_CONTAINER = PALETTE.warningContainer;
export const SURFACE = PALETTE.surface;
export const ROJO = PALETTE.danger;
