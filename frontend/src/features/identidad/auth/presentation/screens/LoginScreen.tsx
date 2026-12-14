import { AppButton, AppInput, AuthShell, StatusBanner } from '@/components/ui';
import { ROUTES } from '@/routes/routes';
import { Link, router } from 'expo-router';
import React, { useRef } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, Text, TextInput, View } from 'react-native';
import { useAuth } from '../hooks/useAuth';

interface LoginFormValues {
  email: string;
  password: string;
}

export default function LoginScreen() {
  const passwordRef = useRef<TextInput>(null);
  const { loading, error, login, clearError } = useAuth();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    defaultValues: {
      email: '',
      password: '',
    },
    mode: 'onSubmit',
  });

  const onSubmit = async (data: LoginFormValues) => {
    clearError();
    const result = await login({
      email: data.email.trim(),
      password: data.password,
    });

    if (result.success) {
      router.replace((result.ruta || ROUTES.INDEX) as any);
    }
  };

  return (
    <AuthShell
      title="Inicia sesión"
      subtitle="Controla pedidos, cocina, inventario y caja desde un solo lugar."
      badgeText="Conexión segura y verificada"
      footer={
        <Text className="text-center text-xs text-ink-muted">
          Tus credenciales se usan únicamente para autenticarte en tu operación.
        </Text>
      }
    >
      <View className="mb-5">
        <Text className="text-lg font-bold text-ink">Bienvenido de vuelta</Text>
        <Text className="mt-0.5 text-sm text-ink-secondary">
          Ingresa con tu correo registrado para continuar.
        </Text>
      </View>

      <Controller
        control={control}
        name="email"
        rules={{
          required: 'El correo electrónico es obligatorio',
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
            placeholder="correo@tuempresa.com"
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

      <Controller
        control={control}
        name="password"
        rules={{
          required: 'La contraseña es obligatoria',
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
            placeholder="••••••••"
            autoCapitalize="none"
            returnKeyType="go"
            editable={!loading}
            onSubmitEditing={handleSubmit(onSubmit)}
            error={errors.password?.message}
          />
        )}
      />

      {error ? (
        <StatusBanner message={error} variant="error" className="mb-4" />
      ) : null}

      <AppButton
        title={loading ? 'Verificando acceso...' : 'Entrar al sistema'}
        onPress={handleSubmit(onSubmit)}
        loading={loading}
        rightIcon="arrow-forward"
        className="mt-1"
      />

      <View className="mt-6 flex-row items-center justify-center gap-1.5 border-t border-border pt-5">
        <Text className="text-sm text-ink-secondary">
          ¿Aún no tienes cuenta?
        </Text>
        <Link href={ROUTES.REGISTER} asChild>
          <Pressable
            accessibilityRole="link"
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Text className="text-sm font-semibold text-primary">
              Crear cuenta
            </Text>
          </Pressable>
        </Link>
      </View>
    </AuthShell>
  );
}
