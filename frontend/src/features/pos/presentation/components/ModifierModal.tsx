import { MaterialIcons } from "@expo/vector-icons";
import {
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { moneda } from "@/helpers/FormatHelpers";
import { PALETTE } from "@/types/colors";
import useCart from "../hook/useCart";

export default function ModifierModal() {
  const {
    productoSeleccionado,
    opcionesModificador,
    setOpcionesModificador,
    notaModificador,
    setNotaModificador,
    confirmarModificadores,
    cerrarModalModificadores,
  } = useCart();

  if (!productoSeleccionado) {
    return null;
  }

  const precioBase = Number(productoSeleccionado.precio ?? 0);
  let extrasTotal = 0;
  productoSeleccionado.modificadores?.forEach((mod) =>
    mod.opciones?.forEach((op) => {
      const cant = opcionesModificador[op.id] ?? 0;
      extrasTotal += Number(op.precio ?? 0) * cant;
    })
  );
  const totalEstimado = precioBase + extrasTotal;

  const ajustarOpcion = (opcionId: number, delta: number, maximo?: number | null) => {
    setOpcionesModificador((prev) => {
      const actual = prev[opcionId] ?? 0;
      let siguiente = Math.max(0, actual + delta);
      if (maximo && maximo > 0) {
        siguiente = Math.min(siguiente, maximo);
      }
      const next = { ...prev };
      if (siguiente === 0) delete next[opcionId];
      else next[opcionId] = siguiente;
      return next;
    });
  };

  return (
    <Modal
      visible={productoSeleccionado !== null}
      transparent
      animationType="slide"
      onRequestClose={cerrarModalModificadores}
    >
      <View className="flex-1 justify-end bg-black/45">
        <View
          className="max-h-[88%] rounded-t-3xl"
          style={{ backgroundColor: PALETTE.surfaceCard }}
        >
          {/* Header */}
          <View
            className="flex-row items-center justify-between border-b px-5 py-4"
            style={{ borderBottomColor: PALETTE.border }}
          >
            <View className="flex-1 pr-3">
              <Text
                className="text-base font-bold"
                style={{ color: PALETTE.ink }}
              >
                {productoSeleccionado.nombre}
              </Text>
              <Text className="text-xs" style={{ color: PALETTE.inkSecondary }}>
                Precio base: {moneda(precioBase)}
              </Text>
            </View>
            <Pressable
              onPress={cerrarModalModificadores}
              accessibilityLabel="Cerrar modificadores"
              className="h-9 w-9 items-center justify-center rounded-full"
              style={{ backgroundColor: PALETTE.surfaceMuted }}
            >
              <MaterialIcons name="close" size={20} color={PALETTE.ink} />
            </Pressable>
          </View>

          <ScrollView className="px-5 py-4" contentContainerStyle={{ gap: 16 }}>
            {productoSeleccionado.modificadores?.map((modificador) => (
              <View key={modificador.id} className="gap-2">
                <Text
                  className="text-xs font-semibold uppercase tracking-wider"
                  style={{ color: PALETTE.inkSecondary }}
                >
                  {modificador.nombre}
                </Text>

                <View className="gap-2">
                  {modificador.opciones.map((opcion) => {
                    const cantidad = opcionesModificador[opcion.id] ?? 0;
                    const activo = cantidad > 0;
                    return (
                      <View
                        key={opcion.id}
                        className="flex-row items-center justify-between rounded-xl border px-3.5 py-2.5"
                        style={{
                          backgroundColor: activo
                            ? PALETTE.primaryContainer
                            : PALETTE.surface,
                          borderColor: activo
                            ? PALETTE.primary
                            : PALETTE.border,
                        }}
                      >
                        <View className="flex-1 pr-2">
                          <Text
                            className="text-sm font-semibold"
                            style={{
                              color: activo ? PALETTE.primary : PALETTE.ink,
                            }}
                          >
                            {opcion.nombre}
                          </Text>
                          <Text
                            className="text-xs"
                            style={{ color: PALETTE.inkSecondary }}
                          >
                            +{moneda(opcion.precio)}
                            {opcion.maximo ? ` (máx. ${opcion.maximo})` : ""}
                          </Text>
                        </View>

                        <View className="flex-row items-center gap-2">
                          <Pressable
                            onPress={() =>
                              ajustarOpcion(opcion.id, -1, opcion.maximo)
                            }
                            disabled={cantidad === 0}
                            className="h-8 w-8 items-center justify-center rounded-full border"
                            style={{
                              borderColor: PALETTE.borderStrong,
                              backgroundColor: PALETTE.surfaceCard,
                              opacity: cantidad === 0 ? 0.4 : 1,
                            }}
                          >
                            <MaterialIcons
                              name="remove"
                              size={16}
                              color={PALETTE.ink}
                            />
                          </Pressable>

                          <Text
                            className="min-w-[22px] text-center text-sm font-bold"
                            style={{ color: PALETTE.ink }}
                          >
                            {cantidad}
                          </Text>

                          <Pressable
                            onPress={() =>
                              ajustarOpcion(opcion.id, 1, opcion.maximo)
                            }
                            className="h-8 w-8 items-center justify-center rounded-full"
                            style={{ backgroundColor: PALETTE.primary }}
                          >
                            <MaterialIcons
                              name="add"
                              size={16}
                              color={PALETTE.onPrimary}
                            />
                          </Pressable>
                        </View>
                      </View>
                    );
                  })}
                </View>
              </View>
            ))}

            <View className="gap-1.5">
              <Text
                className="text-xs font-semibold uppercase tracking-wider"
                style={{ color: PALETTE.inkSecondary }}
              >
                Notas de preparación
              </Text>
              <TextInput
                value={notaModificador}
                onChangeText={setNotaModificador}
                placeholder="Ej. sin cebolla, término medio..."
                placeholderTextColor={PALETTE.inkMuted}
                className="rounded-xl border px-3.5 py-2.5 text-sm"
                style={{
                  backgroundColor: PALETTE.surface,
                  borderColor: PALETTE.border,
                  color: PALETTE.ink,
                }}
              />
            </View>
          </ScrollView>

          <View
            className="border-t px-5 py-4"
            style={{ borderTopColor: PALETTE.border }}
          >
            <Pressable
              onPress={confirmarModificadores}
              className="flex-row items-center justify-between rounded-full px-5 py-3.5 active:opacity-85"
              style={{ backgroundColor: PALETTE.primary }}
            >
              <Text
                className="text-sm font-semibold"
                style={{ color: PALETTE.onPrimary }}
              >
                Agregar al carrito
              </Text>
              <Text
                className="text-sm font-bold"
                style={{ color: PALETTE.onPrimary }}
              >
                {moneda(totalEstimado)}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
