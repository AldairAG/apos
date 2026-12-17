import { PALETTE } from '@/types/colors';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Text, View } from 'react-native';

export type StatusBannerVariant = 'error' | 'success' | 'warning' | 'info';

export interface StatusBannerProps {
  message: string;
  variant?: StatusBannerVariant;
  className?: string;
}

const STYLES: Record<
  StatusBannerVariant,
  { container: string; text: string; icon: keyof typeof Ionicons.glyphMap; color: string }
> = {
  error: {
    container: 'bg-danger-container border-danger/30',
    text: 'text-danger-foreground',
    icon: 'alert-circle',
    color: PALETTE.danger,
  },
  success: {
    container: 'bg-success-container border-success/30',
    text: 'text-success-foreground',
    icon: 'checkmark-circle',
    color: PALETTE.success,
  },
  warning: {
    container: 'bg-warning-container border-warning/30',
    text: 'text-warning-foreground',
    icon: 'warning',
    color: PALETTE.warning,
  },
  info: {
    container: 'bg-primary-container border-primary/30',
    text: 'text-primary',
    icon: 'information-circle',
    color: PALETTE.primary,
  },
};

export const StatusBanner = ({
  message,
  variant = 'error',
  className = '',
}: StatusBannerProps) => {
  const style = STYLES[variant];

  return (
    <View
      className={`flex-row items-start gap-2.5 rounded-xl border px-3.5 py-3 ${style.container} ${className}`}
    >
      <Ionicons
        name={style.icon}
        size={18}
        color={style.color}
        style={{ marginTop: 1 }}
      />
      <Text className={`flex-1 text-sm font-medium leading-5 ${style.text}`}>
        {message}
      </Text>
    </View>
  );
};
