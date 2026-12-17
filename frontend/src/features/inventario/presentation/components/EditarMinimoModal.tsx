import React, { useEffect, useState } from "react";
import { ActivityIndicator, Modal, Pressable, Text, TextInput, View } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { PALETTE } from "@/types/colors";
import type { ExistenciaDto } from "../../domain/types/inventario.types";

interface EditarMinimoModalProps {
  visible: boolean;
  existencia: ExistenciaDto | null;
  saving: boolean;
  onClose: () => void;
  onSubmit: (id: number, existenciaMinima: number) => Promise<void>;
}

export default function EditarMinimoModal({
  visible,
  existencia,
  saving,
  onClose,
  onSubmit,
}: EditarMinimoModalProps) {
  const [valor, setValor] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (visible && existencia) {
      setValor(String(existencia.existenciaMinima ?? 0));
      setLocalError(null);
    }
  }, [visible, existencia]);

  if (!existencia) return null;

  const numero = Number(valor.replace(",", "."));
  const valido = Number.isFinite(numero) && numero >= 0;

  const handleConfirm = async () => {
    if (!valido) {
      setLocalError("Ingresa un valor numérico mayor o igual a 0.");
      return;
    }
    setLocalError(null);
    try {
      await onSubmit(existencia.id, numero);
      onClose();
    } catch (e: any) {
      setLocalError(e?.message || "No se pudo actualizar el stock mínimo.");
    }
  };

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
                Existencia mínima
              </Text>
              <Text className="text-xs mt-0.5" style={{ color: PALETTE.inkSecondary }} numberOfLines={1}>
                {existencia.materialNombre}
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

          <Text className="text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: PALETTE.inkSecondary }}>
            Umbral de alerta ({existencia.unidadMedida || "unidades"})
          </Text>
          <TextInput
            value={valor}
            onChangeText={(t) => {
              setValor(t);
              setLocalError(null);
            }}
            keyboardType="decimal-pad"
            placeholder="0.00"
            placeholderTextColor={PALETTE.inkMuted}
            className="rounded-xl px-3.5 py-3 text-base mb-3"
            style={{
              backgroundColor: PALETTE.surface,
              borderWidth: 1,
              borderColor: PALETTE.border,
              color: PALETTE.ink,
            }}
          />

          <Text className="text-xs mb-4" style={{ color: PALETTE.inkSecondary }}>
            Cuando el stock disponible sea menor o igual a este valor, el material se marcará como Stock bajo.
          </Text>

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

          <View className="flex-row gap-2.5">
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
              disabled={saving || !valido}
              className="flex-1 py-3 rounded-full items-center justify-center flex-row gap-2"
              style={{
                backgroundColor: saving || !valido ? PALETTE.borderStrong : PALETTE.primary,
              }}
            >
              {saving && <ActivityIndicator size="small" color={PALETTE.onPrimary} />}
              <Text className="text-sm font-semibold" style={{ color: PALETTE.onPrimary }}>
                Actualizar
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
