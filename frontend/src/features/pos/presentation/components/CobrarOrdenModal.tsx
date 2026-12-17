import { MaterialIcons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import type { CajaDto } from "@/features/caja/domain/Caja.types";
import type { CuentaDto } from "@/features/financiero/domain/types/financiero.types";
import type {
  CobrarOrdenRequest,
  OrdenDto,
} from "@/features/pos/domain/types/pos.types";
import { moneda } from "@/helpers/FormatHelpers";
import { PALETTE } from "@/types/colors";

interface CobrarOrdenModalProps {
  orden: OrdenDto | null;
  cajasAbiertas: CajaDto[];
  cuentas: CuentaDto[];
  saving: boolean;
  onClose: () => void;
  onConfirm: (ordenId: number, request: CobrarOrdenRequest) => Promise<void>;
}

export default function CobrarOrdenModal({
  orden,
  cajasAbiertas,
  cuentas,
  saving,
  onClose,
  onConfirm,
}: CobrarOrdenModalProps) {
  const [cajaId, setCajaId] = useState<number | null>(null);
  const [cuentaId, setCuentaId] = useState<number | null>(null);
  const [descuentoText, setDescuentoText] = useState("");
  const [impuestosText, setImpuestosText] = useState("");
  const [efectivoRecibidoText, setEfectivoRecibidoText] = useState("");

  useEffect(() => {
    if (!orden) return;
    setCajaId(cajasAbiertas[0]?.id ?? null);
    setCuentaId(null);
    setDescuentoText(
      orden.descuento && Number(orden.descuento) > 0
        ? String(orden.descuento)
        : ""
    );
    setImpuestosText("");
    setEfectivoRecibidoText("");
  }, [orden, cajasAbiertas]);

  if (!orden) return null;

  const subtotal = Number(orden.subtotal ?? 0);
  const descuento = Math.max(0, parseFloat(descuentoText.replace(",", ".")) || 0);
  const impuestos = Math.max(0, parseFloat(impuestosText.replace(",", ".")) || 0);
  const descuentoValido = descuento <= subtotal;
  const totalFinal = Math.max(0, subtotal - descuento + impuestos);

  const efectivoRecibido =
    parseFloat(efectivoRecibidoText.replace(",", ".")) || 0;
  const cambio =
    efectivoRecibido > 0 ? Math.max(0, efectivoRecibido - totalFinal) : 0;

  const puedeCobrar = Boolean(cajaId) && descuentoValido && !saving;

  const handleConfirm = async () => {
    if (!cajaId || !descuentoValido) return;
    await onConfirm(orden.id, {
      cajaId,
      cuentaId: cuentaId ?? undefined,
      descuento,
      impuestos,
    });
  };

  return (
    <Modal
      visible={orden !== null}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View className="flex-1 justify-end bg-black/45">
        <View
          className="max-h-[90%] rounded-t-3xl"
          style={{ backgroundColor: PALETTE.surfaceCard }}
        >
          {/* Header */}
          <View
            className="flex-row items-center justify-between border-b px-5 py-4"
            style={{ borderBottomColor: PALETTE.border }}
          >
            <View>
              <Text
                className="text-base font-bold"
                style={{ color: PALETTE.ink }}
              >
                Cobrar orden #{orden.id}
              </Text>
              <Text className="text-xs" style={{ color: PALETTE.inkSecondary }}>
                {orden.mesaNombre ? orden.mesaNombre : "Sin mesa asignada"}
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              accessibilityLabel="Cerrar cobro"
              className="h-9 w-9 items-center justify-center rounded-full"
              style={{ backgroundColor: PALETTE.surfaceMuted }}
            >
              <MaterialIcons name="close" size={20} color={PALETTE.ink} />
            </Pressable>
          </View>

          <ScrollView
            className="px-5 py-4"
            contentContainerStyle={{ gap: 16, paddingBottom: 16 }}
          >
            {/* Resumen de total */}
            <View
              className="rounded-2xl border p-4"
              style={{
                backgroundColor: PALETTE.primaryContainer,
                borderColor: PALETTE.primary,
              }}
            >
              <Text
                className="text-xs font-semibold uppercase tracking-wider"
                style={{ color: PALETTE.primary }}
              >
                Total a cobrar
              </Text>
              <Text
                className="mt-1 text-3xl font-bold"
                style={{ color: PALETTE.primary }}
              >
                {moneda(totalFinal)}
              </Text>
              <Text className="mt-1 text-xs" style={{ color: PALETTE.inkSecondary }}>
                Subtotal {moneda(subtotal)}
                {descuento > 0 ? ` · Descuento -${moneda(descuento)}` : ""}
                {impuestos > 0 ? ` · Impuestos +${moneda(impuestos)}` : ""}
              </Text>
            </View>

            {/* Selector de caja abierta */}
            <View className="gap-2">
              <Text
                className="text-xs font-semibold uppercase tracking-wider"
                style={{ color: PALETTE.inkSecondary }}
              >
                Caja receptora (obligatoria)
              </Text>
              {cajasAbiertas.length === 0 ? (
                <View
                  className="flex-row items-center gap-2 rounded-xl border p-3"
                  style={{
                    backgroundColor: PALETTE.dangerContainer,
                    borderColor: PALETTE.danger,
                  }}
                >
                  <MaterialIcons
                    name="error-outline"
                    size={18}
                    color={PALETTE.onDanger}
                  />
                  <Text
                    className="flex-1 text-xs font-medium"
                    style={{ color: PALETTE.onDanger }}
                  >
                    No hay cajas abiertas en esta sucursal. Abre una caja antes
                    de cobrar.
                  </Text>
                </View>
              ) : (
                <View className="flex-row flex-wrap gap-2">
                  {cajasAbiertas.map((caja) => {
                    const active = cajaId === caja.id;
                    return (
                      <Pressable
                        key={caja.id}
                        onPress={() => setCajaId(caja.id)}
                        className="flex-row items-center gap-2 rounded-full border px-3.5 py-2"
                        style={{
                          backgroundColor: active
                            ? PALETTE.primary
                            : PALETTE.surface,
                          borderColor: active ? PALETTE.primary : PALETTE.border,
                        }}
                      >
                        <MaterialIcons
                          name="point-of-sale"
                          size={15}
                          color={active ? PALETTE.onPrimary : PALETTE.inkSecondary}
                        />
                        <Text
                          className="text-xs font-semibold"
                          style={{
                            color: active ? PALETTE.onPrimary : PALETTE.ink,
                          }}
                        >
                          {caja.nombre}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              )}
            </View>

            {/* Cuenta opcional (para tarjeta / transferencia) */}
            {cuentas.length > 0 ? (
              <View className="gap-2">
                <Text
                  className="text-xs font-semibold uppercase tracking-wider"
                  style={{ color: PALETTE.inkSecondary }}
                >
                  Acreditar también a cuenta (opcional)
                </Text>
                <View className="flex-row flex-wrap gap-2">
                  <Pressable
                    onPress={() => setCuentaId(null)}
                    className="rounded-full border px-3 py-1.5"
                    style={{
                      backgroundColor:
                        cuentaId === null
                          ? PALETTE.secondaryContainer
                          : PALETTE.surface,
                      borderColor:
                        cuentaId === null ? PALETTE.secondary : PALETTE.border,
                    }}
                  >
                    <Text
                      className="text-xs font-semibold"
                      style={{ color: PALETTE.ink }}
                    >
                      Solo caja (efectivo)
                    </Text>
                  </Pressable>
                  {cuentas.map((cuenta) => {
                    const active = cuentaId === cuenta.id;
                    return (
                      <Pressable
                        key={cuenta.id}
                        onPress={() => setCuentaId(cuenta.id)}
                        className="rounded-full border px-3 py-1.5"
                        style={{
                          backgroundColor: active
                            ? PALETTE.primaryContainer
                            : PALETTE.surface,
                          borderColor: active ? PALETTE.primary : PALETTE.border,
                        }}
                      >
                        <Text
                          className="text-xs font-semibold"
                          style={{
                            color: active ? PALETTE.primary : PALETTE.inkSecondary,
                          }}
                        >
                          {cuenta.nombre}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ) : null}

            {/* Ajustes de cobro */}
            <View className="flex-row gap-3">
              <View className="flex-1 gap-1">
                <Text
                  className="text-xs font-medium"
                  style={{ color: PALETTE.inkSecondary }}
                >
                  Descuento ($)
                </Text>
                <TextInput
                  value={descuentoText}
                  onChangeText={setDescuentoText}
                  keyboardType="decimal-pad"
                  placeholder="0.00"
                  placeholderTextColor={PALETTE.inkMuted}
                  className="rounded-xl border px-3 py-2 text-sm"
                  style={{
                    backgroundColor: PALETTE.surface,
                    borderColor: descuentoValido
                      ? PALETTE.border
                      : PALETTE.danger,
                    color: PALETTE.ink,
                  }}
                />
              </View>
              <View className="flex-1 gap-1">
                <Text
                  className="text-xs font-medium"
                  style={{ color: PALETTE.inkSecondary }}
                >
                  Impuestos ($)
                </Text>
                <TextInput
                  value={impuestosText}
                  onChangeText={setImpuestosText}
                  keyboardType="decimal-pad"
                  placeholder="0.00"
                  placeholderTextColor={PALETTE.inkMuted}
                  className="rounded-xl border px-3 py-2 text-sm"
                  style={{
                    backgroundColor: PALETTE.surface,
                    borderColor: PALETTE.border,
                    color: PALETTE.ink,
                  }}
                />
              </View>
            </View>

            {/* Calculadora de cambio */}
            <View className="gap-1.5">
              <Text
                className="text-xs font-medium"
                style={{ color: PALETTE.inkSecondary }}
              >
                Efectivo recibido (cálculo de cambio)
              </Text>
              <View className="flex-row items-center gap-3">
                <TextInput
                  value={efectivoRecibidoText}
                  onChangeText={setEfectivoRecibidoText}
                  keyboardType="decimal-pad"
                  placeholder="0.00"
                  placeholderTextColor={PALETTE.inkMuted}
                  className="flex-1 rounded-xl border px-3 py-2 text-sm"
                  style={{
                    backgroundColor: PALETTE.surface,
                    borderColor: PALETTE.border,
                    color: PALETTE.ink,
                  }}
                />
                <View
                  className="rounded-xl px-3.5 py-2"
                  style={{ backgroundColor: PALETTE.successContainer }}
                >
                  <Text
                    className="text-[10px] font-medium"
                    style={{ color: PALETTE.onSuccess }}
                  >
                    Cambio
                  </Text>
                  <Text
                    className="text-sm font-bold"
                    style={{ color: PALETTE.onSuccess }}
                  >
                    {moneda(cambio)}
                  </Text>
                </View>
              </View>
            </View>
          </ScrollView>

          <View
            className="border-t px-5 py-4"
            style={{ borderTopColor: PALETTE.border }}
          >
            <Pressable
              disabled={!puedeCobrar}
              onPress={handleConfirm}
              className="flex-row items-center justify-center gap-2 rounded-full py-3.5 active:opacity-85"
              style={{
                backgroundColor: puedeCobrar
                  ? PALETTE.success
                  : PALETTE.borderStrong,
              }}
            >
              {saving ? (
                <ActivityIndicator size="small" color={PALETTE.onPrimary} />
              ) : (
                <MaterialIcons
                  name="payments"
                  size={18}
                  color={PALETTE.onPrimary}
                />
              )}
              <Text
                className="text-sm font-semibold"
                style={{ color: PALETTE.onPrimary }}
              >
                {saving
                  ? "Procesando cobro..."
                  : `Confirmar cobro (${moneda(totalFinal)})`}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
