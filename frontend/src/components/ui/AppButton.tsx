import { PALETTE } from '@/types/colors';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { ActivityIndicator, Pressable, Text } from 'react-native';

export type AppButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'danger';

export interface AppButtonProps {
  title: string;
  onPress?: () => void;
  variant?: AppButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  leftIcon?: keyof typeof Ionicons.glyphMap;
  rightIcon?: keyof typeof Ionicons.glyphMap;
  className?: string;
  accessibilityLabel?: string;
}

const VARIANT_CONTAINER: Record<AppButtonVariant, string> = {
  primary: 'bg-primary active:bg-primary-hover',
  secondary: 'bg-secondary active:opacity-90',
  outline:
    'border border-primary bg-surface-card active:bg-primary-container/50',
  ghost: 'bg-transparent active:bg-surface-muted',
  danger: 'bg-danger active:opacity-90',
};

const VARIANT_TEXT: Record<AppButtonVariant, string> = {
  primary: 'text-primary-foreground',
  secondary: 'text-secondary-foreground',
  outline: 'text-primary',
  ghost: 'text-primary',
  danger: 'text-white',
};

const VARIANT_ICON_COLOR: Record<AppButtonVariant, string> = {
  primary: PALETTE.onPrimary,
  secondary: PALETTE.onSecondary,
  outline: PALETTE.primary,
  ghost: PALETTE.primary,
  danger: '#FFFFFF',
};

export const AppButton = ({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  className = '',
  accessibilityLabel,
}: AppButtonProps) => {
  const isDisabled = disabled || loading;
  const iconColor = VARIANT_ICON_COLOR[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      onPress={onPress}
      disabled={isDisabled}
      className={`min-h-[48px] flex-row items-center justify-center gap-2 rounded-xl px-5 py-3.5 ${
        VARIANT_CONTAINER[variant]
      } ${isDisabled ? 'opacity-60' : ''} ${className}`}
    >
      {loading ? (
        <ActivityIndicator size="small" color={iconColor} />
      ) : (
        leftIcon && <Ionicons name={leftIcon} size={18} color={iconColor} />
      )}
      <Text className={`text-sm font-semibold tracking-wide ${VARIANT_TEXT[variant]}`}>
        {title}
      </Text>
      {!loading && rightIcon && (
        <Ionicons name={rightIcon} size={18} color={iconColor} />
      )}
    </Pressable>
  );
};
