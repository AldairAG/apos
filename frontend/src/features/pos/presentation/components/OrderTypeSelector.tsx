import { MaterialIcons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import {
  TIPO_ORDEN_LABELS,
  type TipoOrden,
} from "@/features/pos/domain/types/pos.types";
import { PALETTE } from "@/types/colors";

interface OrderTypeSelectorProps {
  selectedType: TipoOrden;
  onSelectType: (type: TipoOrden) => void;
}

const ORDER_TYPES: {
  type: TipoOrden;
  icon: keyof typeof MaterialIcons.glyphMap;
}[] = [
  { type: "EN_MESA", icon: "restaurant" },
  { type: "PARA_LLEVAR", icon: "shopping-bag" },
  { type: "RECOGER", icon: "storefront" },
  { type: "DELIVERY", icon: "delivery-dining" },
];

export default function OrderTypeSelector({
  selectedType,
  onSelectType,
}: OrderTypeSelectorProps) {
  return (
    <View className="gap-2">
      <Text
        className="text-xs font-semibold uppercase tracking-wider"
        style={{ color: PALETTE.inkSecondary }}
      >
        Tipo de servicio
      </Text>
      <View className="flex-row flex-wrap gap-2">
        {ORDER_TYPES.map(({ type, icon }) => {
          const active = selectedType === type;
          return (
            <Pressable
              key={type}
              onPress={() => onSelectType(type)}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              className="flex-row items-center gap-2 rounded-full border px-3.5 py-2 active:opacity-80"
              style={{
                backgroundColor: active
                  ? PALETTE.primaryContainer
                  : PALETTE.surfaceCard,
                borderColor: active ? PALETTE.primary : PALETTE.border,
              }}
            >
              <MaterialIcons
                name={icon}
                size={16}
                color={active ? PALETTE.primary : PALETTE.inkSecondary}
              />
              <Text
                className="text-xs font-semibold"
                style={{
                  color: active ? PALETTE.primary : PALETTE.inkSecondary,
                }}
              >
                {TIPO_ORDEN_LABELS[type]}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
