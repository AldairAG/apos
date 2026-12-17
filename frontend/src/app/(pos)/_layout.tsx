import { MaterialIcons } from "@expo/vector-icons";
import { router, Stack } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CartProvider } from "@/features/pos/presentation/context/CartContext";
import { usePos } from "@/features/pos/presentation/hook/usePos";
import { useSucursal } from "@/features/identidad/sucursal/presentation/hooks/useSucursal";
import { ROUTES, rutaSucursal } from "@/routes/routes";
import { PALETTE } from "@/types/colors";

function PosTopAppBar() {
  const { sucursalActual } = useSucursal();
  const { cajaAbierta, corteCaja, cajaLoading } = usePos();

  const cajaLista = Boolean(
    cajaAbierta && corteCaja && corteCaja.fechaCierre === null
  );

  const handleBack = () => {
    if (sucursalActual?.id) {
      router.replace(rutaSucursal(sucursalActual.id, "dashboard") as any);
      return;
    }
    router.replace(ROUTES.ADMIN_SUCURSAL.SELECCIONAR as any);
  };

  return (
    <View
      className="flex-row items-center justify-between border-b px-4 py-3"
      style={{
        backgroundColor: PALETTE.surfaceCard,
        borderBottomColor: PALETTE.border,
      }}
    >
      <View className="flex-row items-center gap-3 flex-1 pr-2">
        <Pressable
          onPress={handleBack}
          accessibilityLabel="Volver al panel de sucursal"
          className="h-10 w-10 items-center justify-center rounded-full active:opacity-75"
          style={{ backgroundColor: PALETTE.surfaceMuted }}
        >
          <MaterialIcons name="arrow-back" size={20} color={PALETTE.ink} />
        </Pressable>

        <View className="flex-1">
          <Text
            className="text-xs font-medium uppercase tracking-wider"
            style={{ color: PALETTE.inkMuted }}
          >
            Punto de venta
          </Text>
          <Text
            className="text-base font-bold"
            style={{ color: PALETTE.ink }}
            numberOfLines={1}
          >
            {sucursalActual?.nombre ?? "Sin sucursal activa"}
          </Text>
        </View>
      </View>

      <View
        className="flex-row items-center gap-1.5 rounded-full px-3 py-1.5"
        style={{
          backgroundColor: cajaLoading
            ? PALETTE.surfaceMuted
            : cajaLista
              ? PALETTE.successContainer
              : PALETTE.dangerContainer,
        }}
      >
        <MaterialIcons
          name="point-of-sale"
          size={15}
          color={
            cajaLoading
              ? PALETTE.inkSecondary
              : cajaLista
                ? PALETTE.onSuccess
                : PALETTE.onDanger
          }
        />
        <Text
          className="text-xs font-semibold"
          style={{
            color: cajaLoading
              ? PALETTE.inkSecondary
              : cajaLista
                ? PALETTE.onSuccess
                : PALETTE.onDanger,
          }}
        >
          {cajaLoading
            ? "Verificando caja"
            : cajaLista
              ? cajaAbierta?.nombre ?? "Caja abierta"
              : "Caja cerrada"}
        </Text>
      </View>
    </View>
  );
}

export default function PosLayout() {
  return (
    <CartProvider>
      <SafeAreaView
        edges={["top"]}
        className="flex-1"
        style={{ backgroundColor: PALETTE.surface }}
      >
        <PosTopAppBar />
        <View className="flex-1">
          <Stack screenOptions={{ headerShown: false }} />
        </View>
      </SafeAreaView>
    </CartProvider>
  );
}
