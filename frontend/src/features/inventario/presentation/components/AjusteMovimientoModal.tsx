import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { PALETTE } from "@/types/colors";
import type {
  AjustarExistenciaRequest,
  ConceptoMovimientoInventario,
  ExistenciaDto,
  TipoMovimientoInventario,
} from "../../domain/types/inventario.types";

interface AjusteMovimientoModalProps {
  visible: boolean;
  existencia: ExistenciaDto | null;
  saving: boolean;
  onClose: () => void;
  onSubmit: (id: number, payload: AjustarExistenciaRequest) => Promise<void>;
}

interface PresetOperacion {
  key: string;
  label: string;
  tipo: TipoMovimientoInventario;
  concepto: ConceptoMovimientoInventario;
  icon: keyof typeof MaterialIcons.glyphMap;
}

const PRESETS: PresetOperacion[] = [
  { key: "entrada_compra", label: "Compra", tipo: "ENTRADA", concepto: "COMPRA", icon: "add-shopping-cart" },
  { key: "entrada_ajuste", label: "Entrada", tipo: "ENTRADA", concepto: "AJUSTE", icon: "add-circle-outline" },
  { key: "salida_ajuste", label: "Salida", tipo: "SALIDA", concepto: "AJUSTE", icon: "remove-circle-outline" },
  { key: "salida_merma", label: "Merma", tipo: "SALIDA", concepto: "MERMA", icon: "delete-sweep" },
  { key: "salida_consumo", label: "Consumo", tipo: "SALIDA", concepto: "CONSUMO_PERSONAL", icon: "person-outline" },
];

export default function AjusteMovimientoModal({
  visible,
  existencia,
  saving,
  onClose,
  onSubmit,
}: AjusteMovimientoModalProps) {
  const [presetKey, setPresetKey] = useState<string>("entrada_ajuste");
  const [cantidad, setCantidad] = useState("");
  const [nota, setNota] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setPresetKey("entrada_ajuste");
      setCantidad("");
      setNota("");
      setLocalError(null);
    }
  }, [visible, existencia?.id]);

  if (!existencia) return null;

  const presetActual = PRESETS.find((p) => p.key === presetKey) ?? PRESETS[0];
  const cantidadNum = Number(cantidad.replace(",", "."));
  const cantidadValida = Number.isFinite(cantidadNum) && cantidadNum > 0;
  const stockActual = existencia.cantidadDisponible ?? 0;
  const stockEstimado = cantidadValida
    ? presetActual.tipo === "ENTRADA"
      ? stockActual + cantidadNum
      : stockActual - cantidadNum
    : stockActual;
  const stockInsuficiente = presetActual.tipo === "SALIDA" && cantidadValida && cantidadNum > stockActual;

  const handleConfirm = async () => {
    if (!cantidadValida) {
      setLocalError("Ingresa una cantidad mayor a cero.");
      return;
    }
    if (stockInsuficiente) {
      setLocalError("La cantidad supera el stock disponible en esta sucursal.");
      return;
    }
    setLocalError(null);
    try {
      await onSubmit(existencia.id, {
        tipoMovimiento: presetActual.tipo,
        concepto: presetActual.concepto,
        cantidad: cantidadNum,
        nota: nota.trim() || undefined,
      });
      onClose();
    } catch (e: any) {
      setLocalError(e?.message || "No se pudo registrar el movimiento.");
    }
  };

  const unidad = existencia.unidadMedida ?? "";

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 justify-end sm:justify-center sm:items-center" style={{ backgroundColor: "rgba(15, 23, 42, 0.48)" }}>
        <View
          className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-5"
          style={{ backgroundColor: PALETTE.surfaceCard }}
        >
          <View className="flex-row items-center justify-between mb-4">
            <View className="flex-1 pr-3">
              <Text className="text-lg font-semibold" style={{ color: PALETTE.ink }}>
                Registrar movimiento
              </Text>
              <Text className="text-xs mt-0.5" style={{ color: PALETTE.inkSecondary }} numberOfLines={1}>
                {existencia.materialNombre} · Actual: {stockActual.toFixed(2)} {unidad}
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              className="h-9 w-9 rounded-full items-center justify-center"
              style={{ backgroundColor: PALETTE.surfaceMuted }}
            >
              <MaterialIcons name="close" size={18} color={PALETTE.inkSecondary} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 440 }}>
            <Text className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: PALETTE.inkSecondary }}>
              Tipo de operación
            </Text>
            <View className="flex-row flex-wrap gap-2 mb-4">
              {PRESETS.map((preset) => {
                const selected = preset.key === presetKey;
                const isEntrada = preset.tipo === "ENTRADA";
                const activeBg = isEntrada ? PALETTE.successContainer : PALETTE.dangerContainer;
                const activeFg = isEntrada ? PALETTE.onSuccess : PALETTE.onDanger;
                const activeBorder = isEntrada ? PALETTE.success : PALETTE.danger;
                return (
                  <Pressable
                    key={preset.key}
                    onPress={() => {
                      setPresetKey(preset.key);
                      setLocalError(null);
                    }}
                    className="flex-row items-center gap-1.5 px-3 py-2 rounded-full"
                    style={{
                      backgroundColor: selected ? activeBg : PALETTE.surfaceMuted,
                      borderWidth: 1,
                      borderColor: selected ? activeBorder : PALETTE.border,
                    }}
                  >
                    <MaterialIcons
                      name={preset.icon}
                      size={15}
                      color={selected ? activeFg : PALETTE.inkSecondary}
                    />
                    <Text
                      className="text-xs font-semibold"
                      style={{ color: selected ? activeFg : PALETTE.inkSecondary }}
                    >
                      {preset.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text className="text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: PALETTE.inkSecondary }}>
              Cantidad ({unidad || "unidades"})
            </Text>
            <TextInput
              value={cantidad}
              onChangeText={(text) => {
                setCantidad(text);
                setLocalError(null);
              }}
              keyboardType="decimal-pad"
              placeholder="0.00"
              placeholderTextColor={PALETTE.inkMuted}
              className="rounded-xl px-3.5 py-3 text-base mb-3"
              style={{
                backgroundColor: PALETTE.surface,
                borderWidth: 1,
                borderColor: stockInsuficiente ? PALETTE.danger : PALETTE.border,
                color: PALETTE.ink,
              }}
            />

            <View
              className="rounded-xl p-3 mb-4 flex-row items-center justify-between"
              style={{
                backgroundColor: stockInsuficiente ? PALETTE.dangerContainer : PALETTE.surfaceMuted,
              }}
            >
              <Text className="text-xs font-medium" style={{ color: stockInsuficiente ? PALETTE.onDanger : PALETTE.inkSecondary }}>
                Stock resultante estimado
              </Text>
              <Text
                className="text-sm font-bold"
                style={{
                  color: stockInsuficiente
                    ? PALETTE.danger
                    : presetActual.tipo === "ENTRADA"
                    ? PALETTE.success
                    : PALETTE.ink,
                }}
              >
                {stockEstimado.toFixed(2)} {unidad}
              </Text>
            </View>

            <Text className="text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: PALETTE.inkSecondary }}>
              Nota opcional
            </Text>
            <TextInput
              value={nota}
              onChangeText={setNota}
              placeholder="Ej. Conteo físico, merma de turno, reposición..."
              placeholderTextColor={PALETTE.inkMuted}
              multiline
              numberOfLines={2}
              className="rounded-xl px-3.5 py-2.5 text-sm mb-3"
              style={{
                backgroundColor: PALETTE.surface,
                borderWidth: 1,
                borderColor: PALETTE.border,
                color: PALETTE.ink,
                minHeight: 64,
                textAlignVertical: "top",
              }}
            />

            {localError && (
              <View
                className="rounded-xl p-3 mb-3 flex-row items-center gap-2"
                style={{ backgroundColor: PALETTE.dangerContainer }}
              >
                <MaterialIcons name="error-outline" size={16} color={PALETTE.danger} />
                <Text className="text-xs flex-1" style={{ color: PALETTE.onDanger }}>
                  {localError}
                </Text>
              </View>
            )}
          </ScrollView>

          <View className="flex-row gap-2.5 mt-2">
            <Pressable
              onPress={onClose}
              disabled={saving}
              className="flex-1 py-3 rounded-full items-center justify-center"
              style={{
                backgroundColor: PALETTE.surfaceMuted,
                borderWidth: 1,
                borderColor: PALETTE.border,
              }}
            >
              <Text className="text-sm font-semibold" style={{ color: PALETTE.inkSecondary }}>
                Cancelar
              </Text>
            </Pressable>
            <Pressable
              onPress={handleConfirm}
              disabled={saving || !cantidadValida || stockInsuficiente}
              className="flex-1 py-3 rounded-full items-center justify-center flex-row gap-2"
              style={{
                backgroundColor:
                  saving || !cantidadValida || stockInsuficiente
                    ? PALETTE.borderStrong
                    : PALETTE.primary,
              }}
            >
              {saving && <ActivityIndicator size="small" color={PALETTE.onPrimary} />}
              <Text className="text-sm font-semibold" style={{ color: PALETTE.onPrimary }}>
                Guardar
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
