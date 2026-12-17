import { AppButton, AppInput, AuthShell, StatusBanner } from '@/components/ui';
import { ROUTES } from '@/routes/routes';
import { PALETTE } from '@/types/colors';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useRef } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, Text, TextInput, View } from 'react-native';
import { Rol } from '../../domain/types/auth.types';
import { useAuth } from '../hooks/useAuth';

interface RegisterFormValues {
  email: string;
  password: string;
  confirmPassword: string;
  rol: Rol;
}

const ROLE_OPTIONS: {
  value: Rol;
  label: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  {
    value: Rol.ADMINISTRADOR,
    label: 'Administrador',
    description: 'Gestiona empresa, sucursales y finanzas',
    icon: 'briefcase-outline',
  },
  {
    value: Rol.SIN_ROL,
    label: 'Empleado',
    description: 'Opera en caja, mesas o cocina',
    icon: 'person-outline',
  },
];

export default function RegistroScreen() {
  const passwordRef = useRef<TextInput>(null);
  const confirmRef = useRef<TextInput>(null);
  const { registro, loading, error, clearError } = useAuth();

  const {
    control,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    defaultValues: {
      email: '',
      password: '',
      confirmPassword: '',
      rol: Rol.ADMINISTRADOR,
    },
    mode: 'onSubmit',
  });

  const onSubmit = async (data: RegisterFormValues) => {
    clearError();
    const result = await registro({
      email: data.email.trim(),
      password: data.password,
      rol: data.rol,
    });

    if (result.success) {
      router.replace((result.ruta || ROUTES.ADMIN.HOME) as any);
    }
  };

  return (
    <AuthShell
      title="Crear cuenta"
      subtitle="Configura tu acceso en segundos y empieza a operar tu negocio."
      badgeText="Registro rápido en 1 paso"
      badgeIcon="sparkles-outline"
      footer={
        <Text className="text-center text-xs text-ink-muted">
          Al registrarte aceptas los Términos de uso y la Política de privacidad.
        </Text>
      }
    >
      {/* Selector de rol */}
      <View className="mb-5">
        <Text className="mb-2 text-xs font-semibold tracking-wide text-ink-secondary">
          Tipo de cuenta
        </Text>
        <Controller
          control={control}
          name="rol"
          rules={{ required: 'Selecciona un tipo de cuenta' }}
          render={({ field: { onChange, value } }) => (
            <View className="flex-row gap-2.5">
              {ROLE_OPTIONS.map((option) => {
                const isSelected = value === option.value;
                return (
                  <Pressable
                    key={option.value}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: isSelected }}
                    onPress={() => onChange(option.value)}
                    className={`flex-1 rounded-2xl border p-3.5 ${
                      isSelected
                        ? 'border-primary bg-primary-container/50'
                        : 'border-border bg-surface'
                    }`}
                  >
                    <View className="mb-1.5 flex-row items-center justify-between">
                      <Ionicons
                        name={option.icon}
                        size={18}
                        color={isSelected ? PALETTE.primary : PALETTE.inkSecondary}
                      />
                      {isSelected && (
                        <Ionicons
                          name="checkmark-circle"
                          size={16}
                          color={PALETTE.primary}
                        />
                      )}
                    </View>
                    <Text
                      className={`text-sm font-semibold ${
                        isSelected ? 'text-primary' : 'text-ink'
                      }`}
                    >
                      {option.label}
                    </Text>
                    <Text
                      numberOfLines={2}
                      className="mt-0.5 text-[11px] leading-4 text-ink-secondary"
                    >
                      {option.description}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}
        />
        {errors.rol?.message && (
          <Text className="mt-1.5 text-xs font-medium text-danger">
            {errors.rol.message}
          </Text>
        )}
      </View>

      {/* Correo */}
      <Controller
        control={control}
        name="email"
        rules={{
          required: 'El correo es obligatorio',
          pattern: {
            value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            message: 'Ingresa un correo electrónico válido',
          },
        }}
        render={({ field: { onChange, onBlur, value } }) => (
          <AppInput
            label="Correo electrónico"
            leftIcon="mail-outline"
            value={value}
            onChangeText={(text) => {
              if (error) clearError();
              onChange(text);
            }}
            onBlur={onBlur}
            placeholder="tucorreo@tuempresa.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="next"
            editable={!loading}
            onSubmitEditing={() => passwordRef.current?.focus()}
            error={errors.email?.message}
          />
        )}
      />

      {/* Contraseña */}
      <Controller
        control={control}
        name="password"
        rules={{
          required: 'La contraseña es obligatoria',
          minLength: {
            value: 6,
            message: 'Debe tener al menos 6 caracteres',
          },
        }}
        render={({ field: { onChange, onBlur, value } }) => (
          <AppInput
            ref={passwordRef}
            label="Contraseña"
            leftIcon="lock-closed-outline"
            isPassword
            value={value}
            onChangeText={(text) => {
              if (error) clearError();
              onChange(text);
            }}
            onBlur={onBlur}
            placeholder="Mínimo 6 caracteres"
            autoCapitalize="none"
            returnKeyType="next"
            editable={!loading}
            onSubmitEditing={() => confirmRef.current?.focus()}
            helperText="Usa al menos 6 caracteres para proteger tu cuenta."
            error={errors.password?.message}
          />
        )}
      />

      {/* Confirmar contraseña */}
      <Controller
        control={control}
        name="confirmPassword"
        rules={{
          required: 'Confirma tu contraseña',
          validate: (val) =>
            val === getValues('password') || 'Las contraseñas no coinciden',
        }}
        render={({ field: { onChange, onBlur, value } }) => (
          <AppInput
            ref={confirmRef}
            label="Confirmar contraseña"
            leftIcon="shield-checkmark-outline"
            isPassword
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            placeholder="Repite tu contraseña"
            autoCapitalize="none"
            returnKeyType="go"
            editable={!loading}
            onSubmitEditing={handleSubmit(onSubmit)}
            error={errors.confirmPassword?.message}
          />
        )}
      />

      {error ? (
        <StatusBanner message={error} variant="error" className="mb-4" />
      ) : null}

      <AppButton
        title={loading ? 'Creando cuenta...' : 'Registrarme'}
        onPress={handleSubmit(onSubmit)}
        loading={loading}
        rightIcon="arrow-forward"
      />

      <AppButton
        title="Ya tengo una cuenta"
        variant="outline"
        onPress={() => router.replace(ROUTES.LOGIN)}
        disabled={loading}
        className="mt-3"
      />
    </AuthShell>
  );
}
