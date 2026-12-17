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
  EjecutarProduccionRequest,
  RecetaProducibleDto,
} from "../../domain/types/produccion.types";

interface EjecutarProduccionModalProps {
  visible: boolean;
  receta: RecetaProducibleDto | null;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (recetaId: number, payload: EjecutarProduccionRequest) => Promise<void>;
}

export default function EjecutarProduccionModal({
  visible,
  receta,
  submitting,
  onClose,
  onSubmit,
}: EjecutarProduccionModalProps) {
  const [lotes, setLotes] = useState("1");
  const [nota, setNota] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (visible && receta) {
      const inicial = receta.maximoElaborable >= 1 ? "1" : String(receta.maximoElaborable || "");
      setLotes(inicial);
      setNota("");
      setLocalError(null);
    }
  }, [visible, receta]);

  if (!receta) return null;

  const lotesNum = Number(lotes.replace(",", "."));
  const lotesValidos = Number.isFinite(lotesNum) && lotesNum > 0;
  const excedeMaximo = lotesValidos && lotesNum > receta.maximoElaborable;
  const unidadProducida = receta.unidadMedida ?? "unid.";
  const stockResultante = lotesValidos
    ? receta.stockActualProducido + lotesNum
    : receta.stockActualProducido;

  const handleConfirm = async () => {
    if (!lotesValidos) {
      setLocalError("Ingresa una cantidad de lotes mayor a 0.");
      return;
    }
    if (excedeMaximo) {
      setLocalError(
        `Stock insuficiente. El máximo elaborable actual es ${receta.maximoElaborable.toFixed(2)}.`
      );
      return;
    }
    setLocalError(null);
    try {
      await onSubmit(receta.recetaId, {
        cantidadLotes: lotesNum,
        nota: nota.trim() || undefined,
      });
      onClose();
    } catch (e: any) {
      setLocalError(e?.message || "No se pudo ejecutar la producción.");
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View
        className="flex-1 justify-end sm:justify-center sm:items-center"
        style={{ backgroundColor: "rgba(15, 23, 42, 0.48)" }}
      >
        <View
          className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl p-5"
          style={{ backgroundColor: PALETTE.surfaceCard }}
        >
          <View className="flex-row items-center justify-between mb-4">
            <View className="flex-1 pr-3">
              <Text className="text-lg font-semibold" style={{ color: PALETTE.ink }}>
                Ejecutar producción
              </Text>
              <Text className="text-xs mt-0.5" style={{ color: PALETTE.inkSecondary }} numberOfLines={1}>
                {receta.recetaNombre} · Produce {receta.materialProducidoNombre}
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

          <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 460 }}>
            {/* Cantidad de lotes y atajos */}
            <View className="flex-row items-center justify-between mb-1.5">
              <Text
                className="text-xs font-semibold uppercase tracking-wide"
                style={{ color: PALETTE.inkSecondary }}
              >
                Cantidad a producir ({unidadProducida})
              </Text>
              <Text className="text-xs font-medium" style={{ color: PALETTE.primary }}>
                Máx: {receta.maximoElaborable.toFixed(2)}
              </Text>
            </View>

            <View className="flex-row items-center gap-2 mb-3">
              <TextInput
                value={lotes}
                onChangeText={(t) => {
                  setLotes(t);
                  setLocalError(null);
                }}
                keyboardType="decimal-pad"
                placeholder="1"
                placeholderTextColor={PALETTE.inkMuted}
                className="flex-1 rounded-xl px-3.5 py-3 text-base"
                style={{
                  backgroundColor: PALETTE.surface,
                  borderWidth: 1,
                  borderColor: excedeMaximo ? PALETTE.danger : PALETTE.border,
                  color: PALETTE.ink,
                }}
              />
              <Pressable
                onPress={() => {
                  setLotes("1");
                  setLocalError(null);
                }}
                className="px-3.5 py-3 rounded-xl"
                style={{
                  backgroundColor: PALETTE.surfaceMuted,
                  borderWidth: 1,
                  borderColor: PALETTE.border,
                }}
              >
                <Text className="text-xs font-semibold" style={{ color: PALETTE.inkSecondary }}>
                  1
                </Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  setLotes(String(receta.maximoElaborable));
                  setLocalError(null);
                }}
                className="px-3.5 py-3 rounded-xl"
                style={{ backgroundColor: PALETTE.primaryContainer }}
              >
                <Text className="text-xs font-semibold" style={{ color: PALETTE.primary }}>
                  Máximo
                </Text>
              </Pressable>
            </View>

            {/* Resumen del resultado */}
            <View
              className="rounded-2xl p-3.5 mb-4 flex-row items-center justify-between"
              style={{ backgroundColor: PALETTE.successContainer }}
            >
              <View className="flex-row items-center gap-2 flex-1 pr-2">
                <MaterialIcons name="add-box" size={18} color={PALETTE.onSuccess} />
                <Text className="text-xs font-medium" style={{ color: PALETTE.onSuccess }}>
                  Stock final de {receta.materialProducidoNombre}
                </Text>
              </View>
              <Text className="text-sm font-bold" style={{ color: PALETTE.onSuccess }}>
                {stockResultante.toFixed(2)} {unidadProducida}
              </Text>
            </View>

            {/* Vista previa de insumos a descontar */}
            <Text
              className="text-xs font-semibold uppercase tracking-wide mb-2"
              style={{ color: PALETTE.inkSecondary }}
            >
              Insumos a descontar
            </Text>
            <View
              className="rounded-2xl p-3 mb-4 gap-2"
              style={{
                backgroundColor: PALETTE.surface,
                borderWidth: 1,
                borderColor: PALETTE.border,
              }}
            >
              {receta.ingredientes.map((ing) => {
                const consumo = lotesValidos ? ing.cantidadRequerida * lotesNum : 0;
                const falta = consumo > ing.stockDisponible;
                const u = ing.unidadMedida ?? "";
                return (
                  <View
                    key={ing.materialId}
                    className="flex-row items-center justify-between py-1"
                  >
                    <View className="flex-1 pr-2">
                      <Text className="text-xs font-semibold" style={{ color: PALETTE.ink }}>
                        {ing.materialNombre}
                      </Text>
                      <Text className="text-[11px]" style={{ color: PALETTE.inkSecondary }}>
                        Disponible: {ing.stockDisponible.toFixed(2)} {u}
                      </Text>
                    </View>
                    <Text
                      className="text-xs font-bold"
                      style={{ color: falta ? PALETTE.danger : PALETTE.ink }}
                    >
                      -{consumo.toFixed(2)} {u}
                    </Text>
                  </View>
                );
              })}
            </View>

            <Text
              className="text-xs font-semibold uppercase tracking-wide mb-1.5"
              style={{ color: PALETTE.inkSecondary }}
            >
              Nota opcional
            </Text>
            <TextInput
              value={nota}
              onChangeText={setNota}
              placeholder="Ej. Lote turno matutino..."
              placeholderTextColor={PALETTE.inkMuted}
              multiline
              numberOfLines={2}
              className="rounded-xl px-3.5 py-2.5 text-sm mb-3"
              style={{
                backgroundColor: PALETTE.surface,
                borderWidth: 1,
                borderColor: PALETTE.border,
                color: PALETTE.ink,
                minHeight: 60,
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
              disabled={submitting}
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
              disabled={submitting || !lotesValidos || excedeMaximo}
              className="flex-1 py-3 rounded-full items-center justify-center flex-row gap-2"
              style={{
                backgroundColor:
                  submitting || !lotesValidos || excedeMaximo
                    ? PALETTE.borderStrong
                    : PALETTE.primary,
              }}
            >
              {submitting && <ActivityIndicator size="small" color={PALETTE.onPrimary} />}
              <Text className="text-sm font-semibold" style={{ color: PALETTE.onPrimary }}>
                Confirmar producción
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
