import { PALETTE } from '@/types/colors';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import {
  SucursalForm,
  type SucursalFormValues,
} from '../components/SucursalForm';
import { useSucursal } from '../hooks/useSucursal';
import { useUsuario } from '@/features/identidad/usuario/presentation/hooks/useUsuario';

const CrearSucursalScreen = () => {
  const router = useRouter();
  const { crearSucursal } = useSucursal();
  const [submitting, setSubmitting] = useState(false);
  const [errorApi, setErrorApi] = useState<string | null>(null);

  const handleSubmit = async (values: SucursalFormValues) => {
    setSubmitting(true);
    setErrorApi(null);
    try {
      
      const result = await crearSucursal({ nombre: values.nombre });
      if (!result.success) {
        setErrorApi(result.error);
        return;
      }
      router.back();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View className="flex-1 bg-surface-card">
      <View className="flex-row items-center justify-between border-b border-border px-5 py-4">
        <Text className="text-base font-bold text-ink">Nueva sucursal</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.back()}
          className="h-8 w-8 items-center justify-center rounded-full active:bg-surface-muted"
        >
          <Ionicons name="close" size={20} color={PALETTE.ink} />
        </Pressable>
      </View>

      <View className="px-5 pt-6">
        <SucursalForm
          onSubmit={handleSubmit}
          submitting={submitting}
          errorApi={errorApi}
        />
      </View>
    </View>
  );
};

export default CrearSucursalScreen;
