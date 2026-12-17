import { AppButton, AppInput, StatusBanner } from '@/components/ui';
import { ROUTES } from '@/routes/routes';
import { PALETTE } from '@/types/colors';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { useEmpresa } from '../hooks/useEmpresa';

type OnboardingStep = 1 | 2;
type OnboardingMode = 'crear' | 'unirse';

interface EmpresaFormValues {
  nombre: string;
}

interface UnirseFormValues {
  codigo: string;
}

export default function CrearEmpresaScreen() {
  const { crearEmpresa, unirseEmpresa } = useEmpresa();
  const [mode, setMode] = useState<OnboardingMode>('crear');
  const [step, setStep] = useState<OnboardingStep>(1);
  const [empresaNombre, setEmpresaNombre] = useState('');
  const [empresaCodigo, setEmpresaCodigo] = useState<string | null>(null);
  const [logoUri, setLogoUri] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorApi, setErrorApi] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<EmpresaFormValues>({
    defaultValues: { nombre: '' },
    mode: 'onSubmit',
  });

  const {
    control: unirseControl,
    handleSubmit: handleUnirseSubmit,
    formState: { errors: unirseErrors },
  } = useForm<UnirseFormValues>({
    defaultValues: { codigo: '' },
    mode: 'onSubmit',
  });

  const cambiarModo = (nuevoModo: OnboardingMode) => {
    if (submitting) return;
    setErrorApi(null);
    setMode(nuevoModo);
  };

  const onSubmitNombre = async (values: EmpresaFormValues) => {
    setErrorApi(null);
    setSubmitting(true);
    try {
      const nombreLimpio = values.nombre.trim();
      const result = await crearEmpresa({ nombre: nombreLimpio });

      if (result.success) {
        setEmpresaNombre(result.data.nombre || nombreLimpio);
        setEmpresaCodigo(result.data.codigo ?? null);
        setStep(2);
      } else {
        setErrorApi(result.error);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const onSubmitUnirse = async (values: UnirseFormValues) => {
    setErrorApi(null);
    setSubmitting(true);
    try {
      const codigoLimpio = values.codigo.trim().toUpperCase();
      const result = await unirseEmpresa({ codigo: codigoLimpio });

      if (result.success) {
        router.replace(ROUTES.ADMIN.HOME);
      } else {
        setErrorApi(result.error);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const seleccionarLogo = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setErrorApi('Necesitamos permiso para acceder a tu galería de imágenes.');
      return;
    }

    const picked = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!picked.canceled && picked.assets[0]?.uri) {
      setErrorApi(null);
      setLogoUri(picked.assets[0].uri);
    }
  };

  const finalizar = () => {
    router.replace(ROUTES.ADMIN.HOME);
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-surface"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Top Bar */}
      <View className="flex-row items-center justify-between border-b border-border bg-surface-card px-4 py-3.5">
        <View className="flex-row items-center gap-2">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Volver"
            onPress={() => (step === 2 ? setStep(1) : router.back())}
            className="h-10 w-10 items-center justify-center rounded-full active:bg-surface-muted"
          >
            <Ionicons name="arrow-back" size={20} color={PALETTE.ink} />
          </Pressable>
          <View>
            <Text className="text-base font-bold text-ink">
              Configurar empresa
            </Text>
            <Text className="text-xs text-ink-secondary">
              {mode === 'unirse'
                ? 'Unirse con código'
                : `Paso ${step} de 2 · ${step === 1 ? 'Identidad' : 'Confirmación'}`}
            </Text>
          </View>
        </View>

        {mode === 'crear' ? (
          <View className="rounded-full bg-primary-container px-3 py-1">
            <Text className="text-xs font-semibold text-primary">
              {step}/2
            </Text>
          </View>
        ) : null}
      </View>

      {/* Stepper visual */}
      {mode === 'crear' ? (
        <View className="flex-row items-center justify-center gap-2 bg-surface-card px-6 pb-4 pt-2">
          <View className="h-1.5 flex-1 rounded-full bg-primary" />
          <View
            className={`h-1.5 flex-1 rounded-full ${
              step >= 2 ? 'bg-primary' : 'bg-border'
            }`}
          />
        </View>
      ) : null}

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ flexGrow: 1, padding: 20 }}
        keyboardShouldPersistTaps="handled"
      >
        <View className="mx-auto w-full max-w-md">
          {errorApi ? (
            <StatusBanner message={errorApi} variant="error" className="mb-4" />
          ) : null}

          {step === 1 ? (
            <>
              {/* Selector de modo */}
              <View className="mb-4 flex-row rounded-2xl border border-border bg-surface-card p-1">
                <Pressable
                  accessibilityRole="button"
                  onPress={() => cambiarModo('crear')}
                  className={`flex-1 items-center rounded-xl py-2.5 ${
                    mode === 'crear' ? 'bg-primary' : 'bg-transparent'
                  }`}
                >
                  <Text
                    className={`text-sm font-semibold ${
                      mode === 'crear' ? 'text-white' : 'text-ink-secondary'
                    }`}
                  >
                    Crear empresa
                  </Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => cambiarModo('unirse')}
                  className={`flex-1 items-center rounded-xl py-2.5 ${
                    mode === 'unirse' ? 'bg-primary' : 'bg-transparent'
                  }`}
                >
                  <Text
                    className={`text-sm font-semibold ${
                      mode === 'unirse' ? 'text-white' : 'text-ink-secondary'
                    }`}
                  >
                    Unirme con código
                  </Text>
                </Pressable>
              </View>

              {mode === 'crear' ? (
                <View className="rounded-3xl border border-border bg-surface-card p-6">
                  <View className="mb-5 items-center">
                    <View className="mb-3 h-16 w-16 items-center justify-center rounded-2xl bg-primary-container">
                      <Ionicons
                        name="business-outline"
                        size={30}
                        color={PALETTE.primary}
                      />
                    </View>
                    <Text className="text-xl font-bold text-ink text-center">
                      ¿Cómo se llama tu negocio?
                    </Text>
                    <Text className="mt-1 text-center text-sm text-ink-secondary">
                      Este nombre aparecerá en tus sucursales, reportes y panel
                      de control.
                    </Text>
                  </View>

                  <Controller
                    control={control}
                    name="nombre"
                    rules={{
                      required: 'Ingresa el nombre de la empresa.',
                      minLength: {
                        value: 2,
                        message: 'Debe tener al menos 2 caracteres.',
                      },
                    }}
                    render={({ field: { onChange, onBlur, value } }) => (
                      <AppInput
                        label="Nombre de la empresa"
                        leftIcon="storefront-outline"
                        value={value}
                        onChangeText={onChange}
                        onBlur={onBlur}
                        placeholder="Ej. Cafetería Central"
                        editable={!submitting}
                        returnKeyType="done"
                        onSubmitEditing={handleSubmit(onSubmitNombre)}
                        error={errors.nombre?.message}
                      />
                    )}
                  />

                  <AppButton
                    title={submitting ? 'Registrando empresa...' : 'Continuar'}
                    onPress={handleSubmit(onSubmitNombre)}
                    loading={submitting}
                    rightIcon="arrow-forward"
                    className="mt-2"
                  />
                </View>
              ) : (
                <View className="rounded-3xl border border-border bg-surface-card p-6">
                  <View className="mb-5 items-center">
                    <View className="mb-3 h-16 w-16 items-center justify-center rounded-2xl bg-primary-container">
                      <Ionicons
                        name="key-outline"
                        size={30}
                        color={PALETTE.primary}
                      />
                    </View>
                    <Text className="text-xl font-bold text-ink text-center">
                      Únete a una empresa
                    </Text>
                    <Text className="mt-1 text-center text-sm text-ink-secondary">
                      Ingresa el código de invitación que te compartió el
                      administrador de la empresa.
                    </Text>
                  </View>

                  <Controller
                    control={unirseControl}
                    name="codigo"
                    rules={{
                      required: 'Ingresa el código de la empresa.',
                      minLength: {
                        value: 4,
                        message: 'El código es demasiado corto.',
                      },
                    }}
                    render={({ field: { onChange, onBlur, value } }) => (
                      <AppInput
                        label="Código de empresa"
                        leftIcon="barcode-outline"
                        value={value}
                        onChangeText={(text) => onChange(text.toUpperCase())}
                        onBlur={onBlur}
                        placeholder="Ej. A7K9M2PX"
                        autoCapitalize="characters"
                        autoCorrect={false}
                        editable={!submitting}
                        returnKeyType="done"
                        onSubmitEditing={handleUnirseSubmit(onSubmitUnirse)}
                        error={unirseErrors.codigo?.message}
                      />
                    )}
                  />

                  <AppButton
                    title={submitting ? 'Uniéndose...' : 'Unirme a la empresa'}
                    onPress={handleUnirseSubmit(onSubmitUnirse)}
                    loading={submitting}
                    rightIcon="arrow-forward"
                    className="mt-2"
                  />
                </View>
              )}
            </>
          ) : (
            <View className="rounded-3xl border border-border bg-surface-card p-6">
              <View className="mb-5 flex-row items-center gap-3 rounded-2xl bg-success-container p-4">
                <Ionicons
                  name="checkmark-circle"
                  size={24}
                  color={PALETTE.success}
                />
                <View className="flex-1">
                  <Text className="text-xs font-semibold uppercase tracking-wide text-success-foreground">
                    Empresa registrada
                  </Text>
                  <Text className="text-base font-bold text-ink">
                    {empresaNombre}
                  </Text>
                </View>
              </View>

              {empresaCodigo ? (
                <View className="mb-5 rounded-2xl border border-border bg-surface p-4">
                  <Text className="text-xs font-semibold uppercase tracking-wide text-ink-secondary">
                    Código de invitación
                  </Text>
                  <Text className="mt-1 text-2xl font-bold tracking-widest text-primary">
                    {empresaCodigo}
                  </Text>
                  <Text className="mt-1 text-xs text-ink-secondary">
                    Comparte este código fijo para que otros usuarios se unan a
                    tu empresa.
                  </Text>
                </View>
              ) : null}

              <Text className="mb-1 text-sm font-semibold text-ink">
                Logo de marca (opcional)
              </Text>
              <Text className="mb-4 text-xs text-ink-secondary">
                Puedes previsualizar una imagen ahora o continuar directamente
                al panel principal.
              </Text>

              {logoUri ? (
                <View className="mb-5 flex-row items-center gap-3 rounded-2xl border border-border bg-surface p-3">
                  <Image
                    source={{ uri: logoUri }}
                    className="h-16 w-16 rounded-xl bg-surface-muted"
                    resizeMode="cover"
                  />
                  <View className="flex-1">
                    <Text className="text-sm font-semibold text-ink">
                      Logo seleccionado
                    </Text>
                    <Text className="text-xs text-ink-secondary">
                      Listo para tu identidad visual
                    </Text>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => setLogoUri(null)}
                    className="rounded-full bg-danger-container px-3 py-1.5"
                  >
                    <Text className="text-xs font-semibold text-danger">
                      Quitar
                    </Text>
                  </Pressable>
                </View>
              ) : (
                <Pressable
                  accessibilityRole="button"
                  onPress={seleccionarLogo}
                  className="mb-5 items-center rounded-2xl border-2 border-dashed border-border-strong bg-surface px-5 py-7 active:bg-surface-muted"
                >
                  <View className="mb-2.5 h-12 w-12 items-center justify-center rounded-full bg-primary-container">
                    <Ionicons
                      name="image-outline"
                      size={22}
                      color={PALETTE.primary}
                    />
                  </View>
                  <Text className="text-sm font-semibold text-ink">
                    Seleccionar imagen desde galería
                  </Text>
                  <Text className="mt-1 text-xs text-ink-muted">
                    PNG o JPG · Formato cuadrado recomendado
                  </Text>
                </Pressable>
              )}

              <AppButton
                title="Ir al panel principal"
                onPress={finalizar}
                rightIcon="arrow-forward"
              />
            </View>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
