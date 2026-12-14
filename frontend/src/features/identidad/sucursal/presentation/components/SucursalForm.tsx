import { AppButton, AppInput, StatusBanner } from '@/components/ui';
import React from 'react';
import { Controller, useForm } from 'react-hook-form';
import { View } from 'react-native';

export interface SucursalFormValues {
  nombre: string;
}

export interface SucursalFormProps {
  onSubmit: (values: SucursalFormValues) => Promise<void>;
  submitting?: boolean;
  errorApi?: string | null;
  submitLabel?: string;
}

export const SucursalForm = ({
  onSubmit,
  submitting = false,
  errorApi,
  submitLabel = 'Crear sucursal',
}: SucursalFormProps) => {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SucursalFormValues>({
    defaultValues: { nombre: '' },
    mode: 'onSubmit',
  });

  const handleFormSubmit = async (values: SucursalFormValues) => {
    await onSubmit({ nombre: values.nombre.trim() });
    reset();
  };

  return (
    <View>
      <Controller
        control={control}
        name="nombre"
        rules={{
          required: 'El nombre de la sucursal es obligatorio',
          minLength: {
            value: 3,
            message: 'El nombre debe tener al menos 3 caracteres',
          },
          maxLength: {
            value: 80,
            message: 'El nombre no puede superar los 80 caracteres',
          },
        }}
        render={({ field: { onChange, onBlur, value } }) => (
          <AppInput
            label="Nombre de la sucursal"
            leftIcon="storefront-outline"
            placeholder="Ej. Sucursal Centro"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            editable={!submitting}
            autoFocus
            returnKeyType="done"
            onSubmitEditing={handleSubmit(handleFormSubmit)}
            error={errors.nombre?.message}
          />
        )}
      />

      {errorApi ? (
        <StatusBanner message={errorApi} variant="error" className="mb-4" />
      ) : null}

      <AppButton
        title={submitting ? 'Guardando...' : submitLabel}
        onPress={handleSubmit(handleFormSubmit)}
        loading={submitting}
        leftIcon="add-circle-outline"
      />
    </View>
  );
};
