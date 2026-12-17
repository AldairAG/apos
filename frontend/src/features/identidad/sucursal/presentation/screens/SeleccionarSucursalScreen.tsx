import { AppButton, StatusBanner } from '@/components/ui';
import { rutaSucursal } from '@/routes/routes';
import { PALETTE } from '@/types/colors';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  Pressable,
  Text,
  View,
} from 'react-native';
import {
  SucursalForm,
  type SucursalFormValues,
} from '../components/SucursalForm';
import { useSucursal } from '../hooks/useSucursal';

const SeleccionarSucursalScreen = () => {
  const router = useRouter();
  const {
    sucursales,
    sucursalSeleccionadaId,
    findSucursalesByEmpresa,
    cambiarSucursal,
    loading,
    error,
    crearSucursal,
    desactivarSucursal,
  } = useSucursal();

  const [modalCrearVisible, setModalCrearVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    findSucursalesByEmpresa();
  }, [findSucursalesByEmpresa]);

  const seleccionar = (id: number) => {
    cambiarSucursal(id);
    router.push(rutaSucursal(id) as any);
  };

  const abrirModalCrear = () => {
    setFormError(null);
    setModalCrearVisible(true);
  };

  const cerrarModalCrear = () => {
    if (!submitting) {
      setModalCrearVisible(false);
    }
  };

  const confirmarDesactivacion = (id: number, nombre: string) => {
    Alert.alert('Desactivar sucursal', `¿Desactivar "${nombre}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Desactivar',
        style: 'destructive',
        onPress: () => {
          void desactivarSucursal(id);
        },
      },
    ]);
  };

  const handleCrearSucursal = async (values: SucursalFormValues) => {
    setSubmitting(true);
    setFormError(null);
    try {
      const result = await crearSucursal({ nombre: values.nombre });
      if (result.success) {
        setModalCrearVisible(false);
      } else {
        setFormError(result.error);
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && sucursales.length === 0) {
    return (
      <View className="flex-1 items-center justify-center bg-surface">
        <ActivityIndicator size="large" color={PALETTE.primary} />
        <Text className="mt-3 text-sm font-medium text-ink-secondary">
          Cargando sucursales...
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-surface">
      {/* Encabezado */}
      <View className="border-b border-border bg-surface-card px-5 py-4">
        <Text className="text-xl font-bold text-ink">Sucursales</Text>
        <Text className="mt-0.5 text-sm text-ink-secondary">
          Elige una sucursal para operar caja, inventario, mesas y órdenes.
        </Text>
      </View>

      {error ? (
        <View className="px-4 pt-3">
          <StatusBanner message={error} variant="error" />
        </View>
      ) : null}

      {sucursales.length === 0 ? (
        <View className="flex-1 items-center justify-center px-6">
          <View className="mb-4 h-16 w-16 items-center justify-center rounded-2xl bg-primary-container">
            <Ionicons
              name="storefront-outline"
              size={30}
              color={PALETTE.primary}
            />
          </View>
          <Text className="text-lg font-bold text-ink text-center">
            Sin sucursales registradas
          </Text>
          <Text className="mt-1.5 max-w-xs text-center text-sm text-ink-secondary">
            Crea tu primera sucursal para comenzar a gestionar mesas, cajas e
            inventario.
          </Text>
          <AppButton
            title="Crear primera sucursal"
            leftIcon="add"
            onPress={abrirModalCrear}
            className="mt-5"
          />
        </View>
      ) : (
        <FlatList
          data={sucursales}
          keyExtractor={(item, idx) => item.id?.toString() ?? String(idx)}
          contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 96 }}
          ListHeaderComponent={
            <Pressable
              accessibilityRole="button"
              onPress={abrirModalCrear}
              className="mb-1 flex-row items-center justify-center gap-2 rounded-2xl border border-dashed border-primary bg-primary-container/35 p-4 active:bg-primary-container/60"
            >
              <Ionicons
                name="add-circle-outline"
                size={20}
                color={PALETTE.primary}
              />
              <Text className="text-sm font-semibold text-primary">
                Agregar nueva sucursal
              </Text>
            </Pressable>
          }
          renderItem={({ item }) => {
            const isSelected = item.id === sucursalSeleccionadaId;
            return (
              <View
                className={`flex-row items-center rounded-2xl border bg-surface-card p-4 ${
                  isSelected ? 'border-primary' : 'border-border'
                }`}
              >
                <Pressable
                  accessibilityRole="button"
                  onPress={() => item.id && seleccionar(item.id)}
                  className="flex-1 flex-row items-center gap-3 active:opacity-75"
                >
                  <View
                    className={`h-11 w-11 items-center justify-center rounded-xl ${
                      isSelected ? 'bg-primary' : 'bg-primary-container'
                    }`}
                  >
                    <Ionicons
                      name="storefront-outline"
                      size={20}
                      color={isSelected ? PALETTE.onPrimary : PALETTE.primary}
                    />
                  </View>

                  <View className="flex-1">
                    <Text className="text-base font-semibold text-ink">
                      {item.nombre}
                    </Text>
                    <Text className="mt-0.5 text-xs text-ink-secondary">
                      {isSelected
                        ? 'Sucursal activa'
                        : 'Toca para abrir el panel operativo'}
                    </Text>
                  </View>

                  <Ionicons
                    name="chevron-forward"
                    size={18}
                    color={PALETTE.inkMuted}
                  />
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Desactivar ${item.nombre}`}
                  onPress={() =>
                    item.id && confirmarDesactivacion(item.id, item.nombre)
                  }
                  className="ml-2 h-9 w-9 items-center justify-center rounded-full active:bg-danger-container"
                  hitSlop={8}
                >
                  <Ionicons
                    name="trash-outline"
                    size={18}
                    color={PALETTE.danger}
                  />
                </Pressable>
              </View>
            );
          }}
        />
      )}

      {/* FAB */}
      {sucursales.length > 0 && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Nueva sucursal"
          onPress={abrirModalCrear}
          className="absolute bottom-6 right-6 h-14 w-14 items-center justify-center rounded-full bg-primary active:bg-primary-hover"
          style={{
            shadowColor: '#0F172A',
            shadowOpacity: 0.2,
            shadowRadius: 10,
            shadowOffset: { width: 0, height: 4 },
            elevation: 6,
          }}
        >
          <Ionicons name="add" size={26} color={PALETTE.onPrimary} />
        </Pressable>
      )}

      {/* Modal crear sucursal */}
      <Modal
        visible={modalCrearVisible}
        transparent
        animationType="slide"
        onRequestClose={cerrarModalCrear}
      >
        <Pressable
          className="flex-1 justify-end bg-secondary/50"
          onPress={cerrarModalCrear}
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            className="rounded-t-3xl bg-surface-card"
          >
            <View className="flex-row items-center justify-between border-b border-border px-5 py-4">
              <Text className="text-base font-bold text-ink">
                Nueva sucursal
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={cerrarModalCrear}
                className="h-8 w-8 items-center justify-center rounded-full active:bg-surface-muted"
              >
                <Ionicons name="close" size={20} color={PALETTE.ink} />
              </Pressable>
            </View>

            <View className="px-5 pb-8 pt-5">
              <SucursalForm
                onSubmit={handleCrearSucursal}
                submitting={submitting}
                errorApi={formError}
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
};

export default SeleccionarSucursalScreen;
