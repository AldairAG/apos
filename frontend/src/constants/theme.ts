/**
 * Tokens de tema sincronizados con `src/global.css` y `tailwind.config.js`.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    primary: '#1E3A8A',
    primaryContainer: '#DBEAFE',
    secondary: '#0F172A',
    success: '#059669',
    warning: '#D97706',
    danger: '#DC2626',
    text: '#0F172A',
    textSecondary: '#475569',
    background: '#F8FAFC',
    backgroundElement: '#FFFFFF',
    backgroundSelected: '#F1F5F9',
    border: '#E2E8F0',
  },
  dark: {
    primary: '#60A5FA',
    primaryContainer: '#1E3A8A',
    secondary: '#E2E8F0',
    success: '#34D399',
    warning: '#FBBF24',
    danger: '#F87171',
    text: '#F8FAFC',
    textSecondary: '#CBD5E1',
    background: '#0F172A',
    backgroundElement: '#1E293B',
    backgroundSelected: '#334155',
    border: '#334155',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
