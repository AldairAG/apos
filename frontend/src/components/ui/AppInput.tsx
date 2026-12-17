import { PALETTE } from '@/types/colors';
import { Ionicons } from '@expo/vector-icons';
import React, { forwardRef, useState } from 'react';
import {
  Pressable,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';

export interface AppInputProps extends TextInputProps {
  label: string;
  error?: string;
  helperText?: string;
  leftIcon?: keyof typeof Ionicons.glyphMap;
  isPassword?: boolean;
  containerClassName?: string;
}

export const AppInput = forwardRef<TextInput, AppInputProps>(
  (
    {
      label,
      error,
      helperText,
      leftIcon,
      isPassword = false,
      containerClassName = '',
      onFocus,
      onBlur,
      editable = true,
      ...rest
    },
    ref
  ) => {
    const [focused, setFocused] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const hasError = Boolean(error);

    const borderStyle = hasError
      ? 'border-danger bg-danger-container/25'
      : focused
        ? 'border-primary bg-surface-card'
        : 'border-border bg-surface';

    const iconColor = hasError
      ? PALETTE.danger
      : focused
        ? PALETTE.primary
        : PALETTE.inkMuted;

    return (
      <View className={`mb-4 ${containerClassName}`}>
        <Text
          className={`mb-1.5 text-xs font-semibold tracking-wide ${
            hasError
              ? 'text-danger'
              : focused
                ? 'text-primary'
                : 'text-ink-secondary'
          }`}
        >
          {label}
        </Text>

        <View
          className={`min-h-[50px] flex-row items-center rounded-xl border px-3.5 ${
            focused || hasError ? 'border-[1.5px]' : 'border'
          } ${borderStyle} ${!editable ? 'opacity-60' : ''}`}
        >
          {leftIcon && (
            <Ionicons
              name={leftIcon}
              size={18}
              color={iconColor}
              style={{ marginRight: 10 }}
            />
          )}

          <TextInput
            ref={ref}
            editable={editable}
            secureTextEntry={isPassword && !showPassword}
            placeholderTextColor={PALETTE.inkMuted}
            onFocus={(e) => {
              setFocused(true);
              onFocus?.(e);
            }}
            onBlur={(e) => {
              setFocused(false);
              onBlur?.(e);
            }}
            className="flex-1 py-3 text-base text-ink"
            {...rest}
          />

          {isPassword && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'
              }
              onPress={() => setShowPassword((prev) => !prev)}
              hitSlop={10}
              className="ml-2 p-1"
            >
              <Ionicons
                name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                size={19}
                color={PALETTE.inkSecondary}
              />
            </Pressable>
          )}
        </View>

        {hasError ? (
          <View className="mt-1.5 flex-row items-center gap-1">
            <Ionicons name="alert-circle" size={14} color={PALETTE.danger} />
            <Text className="flex-1 text-xs font-medium text-danger">
              {error}
            </Text>
          </View>
        ) : helperText ? (
          <Text className="mt-1.5 text-xs text-ink-muted">{helperText}</Text>
        ) : null}
      </View>
    );
  }
);

AppInput.displayName = 'AppInput';
