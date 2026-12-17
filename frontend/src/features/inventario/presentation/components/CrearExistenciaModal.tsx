import React, { useEffect, useMemo, useState } from "react";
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
  CreateExistenciaRequest,
  MaterialCatalogoDto,
} from "../../domain/types/inventario.types";

interface CrearExistenciaModalProps {
  visible: boolean;
  sucursalId: number;
  materialesDisponibles: MaterialCatalogoDto[];
  saving: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateExistenciaRequest) => Promise<void>;
}

export default function CrearExistenciaModal({
  visible,
  sucursalId,
  materialesDisponibles,
  saving,
  onClose,
  onSubmit,
}: CrearExistenciaModalProps) {
  const [busqueda, setBusqueda] = useState("");
  const [materialId, setMaterialId] = useState<number | null>(null);
  const [cantidadInicial, setCantidadInicial] = useState("0");
  const [minimo, setMinimo] = useState("0");
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setBusqueda("");
      setMaterialId(null);
      setCantidadInicial("0");
      setMinimo("0");
      setLocalError(null);
    }
  }, [visible]);

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return materialesDisponibles
      .filter((m) => !q || m.nombre.toLowerCase().includes(q) || (m.marca ?? "").toLowerCase().includes(q))
      .sort((a, b) => a.nombre.localeCompare(b.nombre));
  }, [materialesDisponibles, busqueda]);

  const cantNum = Number(cantidadInicial.replace(",", "."));
  const minNum = Number(minimo.replace(",", "."));
  const formValido =
    materialId !== null &&
    Number.isFinite(cantNum) &&
    cantNum >= 0 &&
    Number.isFinite(minNum) &&
    minNum >= 0;

  const handleConfirm = async () => {
    if (!formValido || materialId === null) {
      setLocalError("Selecciona un material y valores numéricos válidos.");
      return;
    }
    setLocalError(null);
    try {
      await onSubmit({
        sucursalId,
        materialId,
        cantidadDisponible: cantNum,
        existenciaMinima: minNum,
      });
      onClose();
    } catch (e: any) {
      setLocalError(e?.message || "No se pudo agregar el material a la sucursal.");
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
                Agregar material a sucursal
              </Text>
              <Text className="text-xs mt-0.5" style={{ color: PALETTE.inkSecondary }}>
                Inicializa el control de existencias para un material del catálogo.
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

          {materialesDisponibles.length === 0 ? (
            <View
              className="rounded-2xl p-4 mb-4 items-center"
              style={{ backgroundColor: PALETTE.surfaceMuted }}
            >
              <MaterialIcons name="check-circle-outline" size={28} color={PALETTE.success} />
              <Text className="text-sm font-medium mt-2 text-center" style={{ color: PALETTE.ink }}>
                Todos los materiales del catálogo ya tienen existencia en esta sucursal.
              </Text>
            </View>
          ) : (
            <>
              <View
                className="flex-row items-center rounded-xl px-3 mb-2.5"
                style={{
                  backgroundColor: PALETTE.surface,
                  borderWidth: 1,
                  borderColor: PALETTE.border,
                }}
              >
                <MaterialIcons name="search" size={18} color={PALETTE.inkMuted} />
                <TextInput
                  value={busqueda}
                  onChangeText={setBusqueda}
                  placeholder="Buscar material..."
                  placeholderTextColor={PALETTE.inkMuted}
                  className="flex-1 py-2.5 px-2 text-sm"
                  style={{ color: PALETTE.ink }}
                />
              </View>

              <ScrollView
                style={{ maxHeight: 180 }}
                className="mb-4 rounded-xl"
                contentContainerStyle={{ gap: 6 }}
              >
                {filtrados.map((mat) => {
                  const selected = mat.id === materialId;
                  return (
                    <Pressable
                      key={mat.id}
                      onPress={() => {
                        setMaterialId(mat.id);
                        setLocalError(null);
                      }}
                      className="flex-row items-center justify-between px-3 py-2.5 rounded-xl"
                      style={{
                        backgroundColor: selected ? PALETTE.primaryContainer : PALETTE.surface,
                        borderWidth: 1,
                        borderColor: selected ? PALETTE.primary : PALETTE.border,
                      }}
                    >
                      <View className="flex-1 pr-2">
                        <Text
                          className="text-sm font-medium"
                          style={{ color: selected ? PALETTE.primary : PALETTE.ink }}
                          numberOfLines={1}
                        >
                          {mat.nombre}
                        </Text>
                        <Text className="text-xs" style={{ color: PALETTE.inkSecondary }}>
                          {[mat.marca, mat.unidadMedida].filter(Boolean).join(" · ") || "Sin unidad"}
                        </Text>
                      </View>
                      {selected && <MaterialIcons name="check-circle" size={18} color={PALETTE.primary} />}
                    </Pressable>
                  );
                })}
              </ScrollView>

              <View className="flex-row gap-3 mb-4">
                <View className="flex-1">
                  <Text className="text-xs font-semibold uppercase tracking-wide mb-1" style={{ color: PALETTE.inkSecondary }}>
                    Stock inicial
                  </Text>
                  <TextInput
                    value={cantidadInicial}
                    onChangeText={setCantidadInicial}
                    keyboardType="decimal-pad"
                    className="rounded-xl px-3 py-2.5 text-sm"
                    style={{
                      backgroundColor: PALETTE.surface,
                      borderWidth: 1,
                      borderColor: PALETTE.border,
                      color: PALETTE.ink,
                    }}
                  />
                </View>
                <View className="flex-1">
                  <Text className="text-xs font-semibold uppercase tracking-wide mb-1" style={{ color: PALETTE.inkSecondary }}>
                    Stock mínimo
                  </Text>
                  <TextInput
                    value={minimo}
                    onChangeText={setMinimo}
                    keyboardType="decimal-pad"
                    className="rounded-xl px-3 py-2.5 text-sm"
                    style={{
                      backgroundColor: PALETTE.surface,
                      borderWidth: 1,
                      borderColor: PALETTE.border,
                      color: PALETTE.ink,
                    }}
                  />
                </View>
              </View>
            </>
          )}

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
            {materialesDisponibles.length > 0 && (
              <Pressable
                onPress={handleConfirm}
                disabled={saving || !formValido}
                className="flex-1 py-3 rounded-full items-center justify-center flex-row gap-2"
                style={{
                  backgroundColor: saving || !formValido ? PALETTE.borderStrong : PALETTE.primary,
                }}
              >
                {saving && <ActivityIndicator size="small" color={PALETTE.onPrimary} />}
                <Text className="text-sm font-semibold" style={{ color: PALETTE.onPrimary }}>
                  Agregar
                </Text>
              </Pressable>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}
