import { PALETTE } from '@/types/colors';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import React, { type ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
} from 'react-native';

export interface AuthShellProps {
  title: string;
  subtitle: string;
  badgeText?: string;
  badgeIcon?: keyof typeof Ionicons.glyphMap;
  children: ReactNode;
  footer?: ReactNode;
}

export const AuthShell = ({
  title,
  subtitle,
  badgeText,
  badgeIcon = 'shield-checkmark-outline',
  children,
  footer,
}: AuthShellProps) => {
  return (
    <View className="flex-1 bg-surface">
      <StatusBar style="light" />
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Cabecera con identidad APOS */}
          <View className="bg-primary px-6 pb-14 pt-12 rounded-b-[32px]">
            <View className="mx-auto w-full max-w-md">
              <View className="mb-5 flex-row items-center gap-3">
                <View className="h-11 w-11 items-center justify-center rounded-2xl bg-white/15 border border-white/20">
                  <Ionicons name="storefront-outline" size={22} color={PALETTE.onPrimary} />
                </View>
                <View>
                  <Text className="text-xs font-bold uppercase tracking-widest text-white/75">
                    APOS
                  </Text>
                  <Text className="text-xs text-white/80">
                    Punto de Venta y Gestión
                  </Text>
                </View>
              </View>

              <Text className="text-3xl font-bold tracking-tight text-white">
                {title}
              </Text>
              <Text className="mt-1.5 text-sm leading-5 text-white/85">
                {subtitle}
              </Text>

              {badgeText && (
                <View className="mt-4 self-start flex-row items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5">
                  <Ionicons name={badgeIcon} size={14} color={PALETTE.onPrimary} />
                  <Text className="text-xs font-semibold text-white">
                    {badgeText}
                  </Text>
                </View>
              )}
            </View>
          </View>

          {/* Tarjeta principal centrada */}
          <View className="flex-1 px-5 -mt-8 pb-10">
            <View className="mx-auto w-full max-w-md">
              <View
                className="rounded-3xl border border-border bg-surface-card p-6"
                style={{
                  shadowColor: '#0F172A',
                  shadowOpacity: 0.08,
                  shadowRadius: 16,
                  shadowOffset: { width: 0, height: 6 },
                  elevation: 4,
                }}
              >
                {children}
              </View>

              {footer && <View className="mt-5">{footer}</View>}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};
