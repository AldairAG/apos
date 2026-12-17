import SucursalModuleTabs from "@/features/sucursal/presentation/components/SucursalModuleTabs";
import SucursalSwitcher from "@/features/sucursal/presentation/components/SucursalSwitcher";
import { useSucursal } from "@/features/identidad/sucursal/presentation/hooks/useSucursal";
import { MODULOS_SUCURSAL, ModuloSucursalKey } from "@/routes/routes";
import { PALETTE } from "@/types/colors";
import { Stack, useLocalSearchParams, usePathname } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, Text, View } from "react-native";

/**
 * Layout del contexto de una sucursal: app/(admin)/sucursal/[sucursalId].
 * Responsable de sincronizar el sucursalId de la URL con Redux, mostrar el
 * selector de sucursal y la navegación entre módulos, y renderizar las
 * pantallas hijas (dashboard, productos, inventario, caja, mesas, ordenes, configuracion).
 * No contiene lógica de negocio de los módulos.
 */
export default function SucursalLayout() {
  const { sucursalId } = useLocalSearchParams<{ sucursalId: string }>();
  const pathname = usePathname();
  const { sucursalActual, sucursalSeleccionadaId, cambiarSucursal, loading } = useSucursal();

  // La URL es la fuente de verdad: sincroniza Redux si no coincide (deep link, refresh, etc).
  useEffect(() => {
    if (sucursalId && Number(sucursalId) !== sucursalSeleccionadaId) {
      cambiarSucursal(Number(sucursalId));
    }
  }, [sucursalId, sucursalSeleccionadaId]);

  // El módulo activo se infiere del último segmento de la ruta (dashboard por defecto).
  const ultimoSegmento = pathname.split("/").filter(Boolean).pop();
  const moduloActual: ModuloSucursalKey = MODULOS_SUCURSAL.some((m) => m.key === ultimoSegmento)
    ? (ultimoSegmento as ModuloSucursalKey)
    : "dashboard";

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center" style={{ backgroundColor: PALETTE.surface }}>
        <ActivityIndicator size="large" color={PALETTE.primary} />
      </View>
    );
  }

  if (!sucursalActual) {
    return (
      <View className="flex-1 items-center justify-center px-6" style={{ backgroundColor: PALETTE.surface }}>
        <Text className="text-sm text-center" style={{ color: PALETTE.inkSecondary }}>
          No se encontró la sucursal seleccionada.
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-1" style={{ backgroundColor: PALETTE.surface }}>
      <View
        className="h-14 flex-row items-center justify-between px-4"
        style={{
          backgroundColor: PALETTE.surfaceCard,
          borderBottomWidth: 1,
          borderBottomColor: PALETTE.border,
        }}
      >
        <Text className="text-base font-semibold" style={{ color: PALETTE.ink }} numberOfLines={1}>
          {sucursalActual.nombre}
        </Text>
        <SucursalSwitcher moduloActual={moduloActual} />
      </View>

      <View>
        <SucursalModuleTabs sucursalId={sucursalId} moduloActual={moduloActual} />
      </View>

      <View className="flex-1">
        <Stack screenOptions={{ headerShown: false }} />
      </View>
    </View>
  );
}
