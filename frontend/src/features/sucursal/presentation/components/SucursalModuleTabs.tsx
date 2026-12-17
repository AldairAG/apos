import { MODULOS_SUCURSAL, ModuloSucursalKey, rutaSucursal } from "@/routes/routes";
import { PALETTE } from "@/types/colors";
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";

interface SucursalModuleTabsProps {
  sucursalId: string;
  moduloActual: ModuloSucursalKey;
}

const MODULO_ICONS: Record<ModuloSucursalKey, keyof typeof MaterialIcons.glyphMap> = {
  dashboard: "dashboard",
  inventario: "inventory-2",
  produccion: "precision-manufacturing",
  caja: "point-of-sale",
  mesas: "table-restaurant",
  ordenes: "receipt-long",
};

export default function SucursalModuleTabs({ sucursalId, moduloActual }: SucursalModuleTabsProps) {
  const router = useRouter();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 12, gap: 6 }}
      style={{
        backgroundColor: PALETTE.surfaceCard,
        borderBottomWidth: 1,
        borderBottomColor: PALETTE.border,
      }}
    >
      {MODULOS_SUCURSAL.map((modulo) => {
        const activo = modulo.key === moduloActual;
        return (
          <Pressable
            key={modulo.key}
            onPress={() => router.push(rutaSucursal(sucursalId, modulo.key) as any)}
            style={{
              paddingHorizontal: 14,
              paddingVertical: 11,
              borderBottomWidth: 2.5,
              borderBottomColor: activo ? PALETTE.primary : "transparent",
            }}
          >
            <View className="flex-row items-center gap-1.5">
              <MaterialIcons
                name={MODULO_ICONS[modulo.key]}
                size={16}
                color={activo ? PALETTE.primary : PALETTE.inkSecondary}
              />
              <Text
                className="text-sm"
                style={{
                  color: activo ? PALETTE.primary : PALETTE.inkSecondary,
                  fontWeight: activo ? "600" : "500",
                }}
              >
                {modulo.label}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
