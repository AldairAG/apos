import { MaterialIcons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { moneda } from "@/helpers/FormatHelpers";
import { PALETTE } from "@/types/colors";
import useCart from "../hook/useCart";

interface CartSummaryProps {
  onOpenCart: () => void;
}

export default function CartSummary({ onOpenCart }: CartSummaryProps) {
  const { carrito, cantidadTotal, total, editingOrdenId } = useCart();

  if (carrito.length === 0 && !editingOrdenId) {
    return null;
  }

  return (
    <View
      className="border-t px-4 py-3"
      style={{
        backgroundColor: PALETTE.surfaceCard,
        borderTopColor: PALETTE.border,
      }}
    >
      <Pressable
        onPress={onOpenCart}
        className="flex-row items-center justify-between rounded-full px-4 py-3 active:opacity-85"
        style={{ backgroundColor: PALETTE.primary }}
      >
        <View className="flex-row items-center gap-3">
          <View
            className="min-w-[26px] items-center justify-center rounded-full px-2 py-0.5"
            style={{ backgroundColor: "rgba(255,255,255,0.22)" }}
          >
            <Text
              className="text-xs font-bold"
              style={{ color: PALETTE.onPrimary }}
            >
              {cantidadTotal}
            </Text>
          </View>
          <Text
            className="text-sm font-semibold"
            style={{ color: PALETTE.onPrimary }}
          >
            {editingOrdenId
              ? `Editando orden #${editingOrdenId}`
              : "Ver orden actual"}
          </Text>
        </View>

        <View className="flex-row items-center gap-1.5">
          <Text
            className="text-sm font-bold"
            style={{ color: PALETTE.onPrimary }}
          >
            {moneda(total)}
          </Text>
          <MaterialIcons
            name="keyboard-arrow-up"
            size={20}
            color={PALETTE.onPrimary}
          />
        </View>
      </Pressable>
    </View>
  );
}
