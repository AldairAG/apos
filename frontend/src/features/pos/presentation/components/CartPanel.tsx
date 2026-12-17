import { MaterialIcons } from "@expo/vector-icons";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { TIPO_ORDEN_LABELS } from "@/features/pos/domain/types/pos.types";
import { moneda } from "@/helpers/FormatHelpers";
import { PALETTE } from "@/types/colors";
import useCart, { calcularSubtotalLinea } from "../hook/useCart";

interface CartPanelProps {
  saving: boolean;
  onSubmitOrden: () => Promise<void>;
  onClose?: () => void;
}

export default function CartPanel({
  saving,
  onSubmitOrden,
  onClose,
}: CartPanelProps) {
  const {
    carrito,
    tipoOrden,
    mesaSeleccionada,
    descuento,
    editingOrdenId,
    subtotal,
    total,
    cantidadTotal,
    ordenValida,
    setDescuento,
    cambiarCantidad,
    cambiarCantidadOpcion,
    agregarNota,
    clearCarrito,
  } = useCart();

  const puedeEnviar = ordenValida && carrito.length > 0 && !saving;

  return (
    <View
      className="flex-1"
      style={{ backgroundColor: PALETTE.surfaceCard }}
    >
      {/* Cabecera */}
      <View
        className="flex-row items-center justify-between border-b px-4 py-3.5"
        style={{ borderBottomColor: PALETTE.border }}
      >
        <View className="flex-1 pr-2">
          <View className="flex-row items-center gap-2">
            <MaterialIcons
              name={editingOrdenId ? "edit-note" : "shopping-cart"}
              size={19}
              color={PALETTE.primary}
            />
            <Text
              className="text-base font-bold"
              style={{ color: PALETTE.ink }}
            >
              {editingOrdenId
                ? `Editando orden #${editingOrdenId}`
                : `Orden actual (${cantidadTotal})`}
            </Text>
          </View>
          <Text
            className="mt-0.5 text-xs"
            style={{ color: PALETTE.inkSecondary }}
          >
            {TIPO_ORDEN_LABELS[tipoOrden]}
            {tipoOrden === "EN_MESA"
              ? mesaSeleccionada
                ? ` · ${mesaSeleccionada.nombre}`
                : " · Sin mesa seleccionada"
              : ""}
          </Text>
        </View>

        <View className="flex-row items-center gap-2">
          {carrito.length > 0 || editingOrdenId ? (
            <Pressable
              onPress={clearCarrito}
              accessibilityLabel="Limpiar carrito"
              className="rounded-full px-2.5 py-1.5"
              style={{ backgroundColor: PALETTE.dangerContainer }}
            >
              <Text
                className="text-xs font-semibold"
                style={{ color: PALETTE.onDanger }}
              >
                {editingOrdenId ? "Cancelar edición" : "Vaciar"}
              </Text>
            </Pressable>
          ) : null}
          {onClose ? (
            <Pressable
              onPress={onClose}
              accessibilityLabel="Cerrar carrito"
              className="h-9 w-9 items-center justify-center rounded-full"
              style={{ backgroundColor: PALETTE.surfaceMuted }}
            >
              <MaterialIcons name="close" size={20} color={PALETTE.ink} />
            </Pressable>
          ) : null}
        </View>
      </View>

      {/* Banner modo edición */}
      {editingOrdenId ? (
        <View
          className="flex-row items-center gap-2 border-b px-4 py-2.5"
          style={{
            backgroundColor: PALETTE.warningContainer,
            borderBottomColor: PALETTE.border,
          }}
        >
          <MaterialIcons name="info" size={16} color={PALETTE.onWarning} />
          <Text
            className="flex-1 text-xs font-medium"
            style={{ color: PALETTE.onWarning }}
          >
            Al guardar cambios, el inventario se ajustará automáticamente según
            la diferencia.
          </Text>
        </View>
      ) : null}

      {/* Lista de ítems */}
      {carrito.length === 0 ? (
        <View className="flex-1 items-center justify-center px-6 py-12">
          <View
            className="h-14 w-14 items-center justify-center rounded-full"
            style={{ backgroundColor: PALETTE.surfaceMuted }}
          >
            <MaterialIcons
              name="add-shopping-cart"
              size={26}
              color={PALETTE.inkMuted}
            />
          </View>
          <Text
            className="mt-3 text-sm font-semibold"
            style={{ color: PALETTE.ink }}
          >
            Carrito vacío
          </Text>
          <Text
            className="mt-1 text-center text-xs"
            style={{ color: PALETTE.inkMuted }}
          >
            Selecciona productos del catálogo para armar la orden.
          </Text>
        </View>
      ) : (
        <ScrollView
          className="flex-1 px-4"
          contentContainerStyle={{ paddingVertical: 12, gap: 10 }}
        >
          {carrito.map((linea) => {
            const subLinea = calcularSubtotalLinea(linea);
            return (
              <View
                key={linea.itemId}
                className="rounded-2xl border p-3"
                style={{
                  backgroundColor: PALETTE.surface,
                  borderColor: PALETTE.border,
                }}
              >
                <View className="flex-row items-start justify-between gap-2">
                  <View className="flex-1">
                    <Text
                      className="text-sm font-semibold"
                      style={{ color: PALETTE.ink }}
                    >
                      {linea.producto.nombre}
                    </Text>
                    <Text
                      className="text-xs"
                      style={{ color: PALETTE.inkSecondary }}
                    >
                      {moneda(linea.producto.precio)} c/u · Subtotal{" "}
                      {moneda(subLinea)}
                    </Text>
                  </View>

                  <View className="flex-row items-center gap-1.5">
                    <Pressable
                      onPress={() => cambiarCantidad(linea.itemId, -1)}
                      className="h-7 w-7 items-center justify-center rounded-full border"
                      style={{
                        borderColor: PALETTE.borderStrong,
                        backgroundColor: PALETTE.surfaceCard,
                      }}
                    >
                      <MaterialIcons
                        name={linea.cantidad === 1 ? "delete-outline" : "remove"}
                        size={15}
                        color={
                          linea.cantidad === 1 ? PALETTE.danger : PALETTE.ink
                        }
                      />
                    </Pressable>
                    <Text
                      className="min-w-[20px] text-center text-sm font-bold"
                      style={{ color: PALETTE.ink }}
                    >
                      {linea.cantidad}
                    </Text>
                    <Pressable
                      onPress={() => cambiarCantidad(linea.itemId, 1)}
                      className="h-7 w-7 items-center justify-center rounded-full"
                      style={{ backgroundColor: PALETTE.primary }}
                    >
                      <MaterialIcons
                        name="add"
                        size={15}
                        color={PALETTE.onPrimary}
                      />
                    </Pressable>
                  </View>
                </View>

                {/* Modificadores */}
                {linea.producto.modificadores?.map((mod) =>
                  mod.opciones.length > 0 ? (
                    <View key={mod.id} className="mt-2.5 gap-1">
                      <Text
                        className="text-[11px] font-medium"
                        style={{ color: PALETTE.inkMuted }}
                      >
                        {mod.nombre}
                      </Text>
                      <View className="flex-row flex-wrap gap-1.5">
                        {mod.opciones.map((op) => {
                          const cantOp = linea.opcionesCantidad[op.id] ?? 0;
                          const active = cantOp > 0;
                          return (
                            <View
                              key={op.id}
                              className="flex-row items-center gap-1 rounded-full border px-2 py-1"
                              style={{
                                backgroundColor: active
                                  ? PALETTE.primaryContainer
                                  : PALETTE.surfaceCard,
                                borderColor: active
                                  ? PALETTE.primary
                                  : PALETTE.border,
                              }}
                            >
                              <Text
                                className="text-[11px] font-medium"
                                style={{
                                  color: active
                                    ? PALETTE.primary
                                    : PALETTE.inkSecondary,
                                }}
                              >
                                {op.nombre} +{moneda(op.precio)}
                              </Text>
                              <Pressable
                                onPress={() =>
                                  cambiarCantidadOpcion(linea.itemId, op.id, -1)
                                }
                                disabled={cantOp === 0}
                              >
                                <MaterialIcons
                                  name="remove-circle-outline"
                                  size={16}
                                  color={
                                    cantOp > 0
                                      ? PALETTE.primary
                                      : PALETTE.inkMuted
                                  }
                                />
                              </Pressable>
                              <Text
                                className="min-w-[12px] text-center text-[11px] font-bold"
                                style={{ color: PALETTE.ink }}
                              >
                                {cantOp}
                              </Text>
                              <Pressable
                                onPress={() =>
                                  cambiarCantidadOpcion(linea.itemId, op.id, 1)
                                }
                              >
                                <MaterialIcons
                                  name="add-circle-outline"
                                  size={16}
                                  color={PALETTE.primary}
                                />
                              </Pressable>
                            </View>
                          );
                        })}
                      </View>
                    </View>
                  ) : null
                )}

                {/* Nota */}
                <TextInput
                  value={linea.notas}
                  onChangeText={(text) => agregarNota(linea.itemId, text)}
                  placeholder="Agregar nota de preparación..."
                  placeholderTextColor={PALETTE.inkMuted}
                  className="mt-2.5 rounded-xl border px-3 py-1.5 text-xs"
                  style={{
                    backgroundColor: PALETTE.surfaceCard,
                    borderColor: PALETTE.border,
                    color: PALETTE.ink,
                  }}
                />
              </View>
            );
          })}
        </ScrollView>
      )}

      {/* Resumen y CTA */}
      <View
        className="border-t px-4 py-3.5 gap-2.5"
        style={{
          borderTopColor: PALETTE.border,
          backgroundColor: PALETTE.surfaceCard,
        }}
      >
        {/* Descuento opcional */}
        <View className="flex-row items-center justify-between gap-3">
          <Text className="text-xs font-medium" style={{ color: PALETTE.inkSecondary }}>
            Descuento
          </Text>
          <View
            className="w-28 flex-row items-center rounded-xl border px-2.5 py-1"
            style={{
              backgroundColor: PALETTE.surface,
              borderColor: PALETTE.border,
            }}
          >
            <Text className="mr-1 text-xs" style={{ color: PALETTE.inkMuted }}>
              $
            </Text>
            <TextInput
              value={descuento > 0 ? String(descuento) : ""}
              onChangeText={(text) => {
                const parsed = parseFloat(text.replace(",", "."));
                setDescuento(Number.isNaN(parsed) ? 0 : parsed);
              }}
              keyboardType="decimal-pad"
              placeholder="0.00"
              placeholderTextColor={PALETTE.inkMuted}
              className="flex-1 text-right text-xs font-semibold"
              style={{ color: PALETTE.ink }}
            />
          </View>
        </View>

        <View className="gap-1">
          <View className="flex-row justify-between">
            <Text className="text-xs" style={{ color: PALETTE.inkSecondary }}>
              Subtotal
            </Text>
            <Text className="text-xs font-medium" style={{ color: PALETTE.ink }}>
              {moneda(subtotal)}
            </Text>
          </View>
          {descuento > 0 ? (
            <View className="flex-row justify-between">
              <Text className="text-xs" style={{ color: PALETTE.inkSecondary }}>
                Descuento
              </Text>
              <Text
                className="text-xs font-medium"
                style={{ color: PALETTE.success }}
              >
                -{moneda(descuento)}
              </Text>
            </View>
          ) : null}
          <View className="mt-1 flex-row items-center justify-between">
            <Text
              className="text-sm font-bold"
              style={{ color: PALETTE.ink }}
            >
              Total
            </Text>
            <Text
              className="text-lg font-bold"
              style={{ color: PALETTE.primary }}
            >
              {moneda(total)}
            </Text>
          </View>
        </View>

        {!ordenValida && carrito.length > 0 ? (
          <Text className="text-xs" style={{ color: PALETTE.danger }}>
            Selecciona una mesa para continuar con una orden en mesa.
          </Text>
        ) : null}

        <Pressable
          disabled={!puedeEnviar}
          onPress={onSubmitOrden}
          className="flex-row items-center justify-center gap-2 rounded-full py-3.5 active:opacity-85"
          style={{
            backgroundColor: puedeEnviar ? PALETTE.primary : PALETTE.borderStrong,
          }}
        >
          {saving ? (
            <ActivityIndicator size="small" color={PALETTE.onPrimary} />
          ) : (
            <MaterialIcons
              name={editingOrdenId ? "save" : "check-circle"}
              size={18}
              color={PALETTE.onPrimary}
            />
          )}
          <Text
            className="text-sm font-semibold"
            style={{ color: PALETTE.onPrimary }}
          >
            {saving
              ? "Guardando..."
              : editingOrdenId
                ? "Guardar cambios"
                : "Crear orden"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
