import { MaterialIcons } from "@expo/vector-icons";
import { Pressable, ScrollView, Text, View } from "react-native";
import {
  ESTADO_ORDEN_LABELS,
  type EstadoMesa,
  type MesaPosDto,
} from "@/features/pos/domain/types/pos.types";
import { moneda } from "@/helpers/FormatHelpers";
import { PALETTE } from "@/types/colors";

interface MesaGridSelectorProps {
  mesas: MesaPosDto[];
  mesaSeleccionada: MesaPosDto | null;
  onSelectMesa: (mesa: MesaPosDto) => void;
  onAbrirOrdenMesa?: (ordenId: number) => void;
  loading?: boolean;
}

const ESTADO_MESA_META: Record<
  EstadoMesa,
  {
    label: string;
    bg: string;
    fg: string;
    icon: keyof typeof MaterialIcons.glyphMap;
  }
> = {
  LIBRE: {
    label: "Libre",
    bg: PALETTE.successContainer,
    fg: PALETTE.onSuccess,
    icon: "check-circle",
  },
  OCUPADA: {
    label: "Ocupada",
    bg: PALETTE.dangerContainer,
    fg: PALETTE.onDanger,
    icon: "people",
  },
  RESERVADA: {
    label: "Reservada",
    bg: PALETTE.warningContainer,
    fg: PALETTE.onWarning,
    icon: "schedule",
  },
};

export default function MesaGridSelector({
  mesas,
  mesaSeleccionada,
  onSelectMesa,
  onAbrirOrdenMesa,
  loading = false,
}: MesaGridSelectorProps) {
  if (loading && mesas.length === 0) {
    return (
      <View
        className="rounded-2xl border p-4"
        style={{
          backgroundColor: PALETTE.surfaceCard,
          borderColor: PALETTE.border,
        }}
      >
        <Text className="text-xs" style={{ color: PALETTE.inkMuted }}>
          Cargando mesas...
        </Text>
      </View>
    );
  }

  if (mesas.length === 0) {
    return (
      <View
        className="flex-row items-center gap-3 rounded-2xl border p-3.5"
        style={{
          backgroundColor: PALETTE.warningContainer,
          borderColor: PALETTE.warning,
        }}
      >
        <MaterialIcons
          name="table-restaurant"
          size={20}
          color={PALETTE.onWarning}
        />
        <Text
          className="flex-1 text-xs font-medium"
          style={{ color: PALETTE.onWarning }}
        >
          No hay mesas registradas en esta sucursal. Puedes usar otro tipo de
          servicio o crear mesas en la configuración.
        </Text>
      </View>
    );
  }

  return (
    <View className="gap-2">
      <View className="flex-row items-center justify-between">
        <Text
          className="text-xs font-semibold uppercase tracking-wider"
          style={{ color: PALETTE.inkSecondary }}
        >
          Mesa
        </Text>
        <Text className="text-xs" style={{ color: PALETTE.inkMuted }}>
          {mesas.filter((m) => m.estado === "LIBRE").length} libres de{" "}
          {mesas.length}
        </Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 10, paddingVertical: 2 }}
      >
        {mesas.map((mesa) => {
          const selected = mesaSeleccionada?.id === mesa.id;
          const meta = ESTADO_MESA_META[mesa.estado] ?? ESTADO_MESA_META.LIBRE;
          const tieneOrden = Boolean(mesa.ordenActualId);

          return (
            <Pressable
              key={mesa.id}
              onPress={() => onSelectMesa(mesa)}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              className="w-40 rounded-2xl border p-3 justify-between active:opacity-85"
              style={{
                backgroundColor: selected
                  ? PALETTE.primary
                  : PALETTE.surfaceCard,
                borderColor: selected
                  ? PALETTE.primary
                  : mesa.estado === "OCUPADA"
                    ? PALETTE.borderStrong
                    : PALETTE.border,
              }}
            >
              <View className="flex-row items-start justify-between gap-2">
                <View className="flex-1">
                  <Text
                    className="text-sm font-bold"
                    style={{
                      color: selected ? PALETTE.onPrimary : PALETTE.ink,
                    }}
                    numberOfLines={1}
                  >
                    {mesa.nombre}
                  </Text>
                  <Text
                    className="text-[11px]"
                    style={{
                      color: selected
                        ? "rgba(255,255,255,0.75)"
                        : PALETTE.inkMuted,
                    }}
                  >
                    Mesa #{mesa.numero}
                  </Text>
                </View>
                {selected ? (
                  <MaterialIcons
                    name="check-circle"
                    size={18}
                    color={PALETTE.onPrimary}
                  />
                ) : null}
              </View>

              <View className="mt-2.5 flex-row items-center justify-between gap-1">
                <View
                  className="flex-row items-center gap-1 rounded-full px-2 py-0.5"
                  style={{
                    backgroundColor: selected
                      ? "rgba(255,255,255,0.18)"
                      : meta.bg,
                  }}
                >
                  <MaterialIcons
                    name={meta.icon}
                    size={11}
                    color={selected ? PALETTE.onPrimary : meta.fg}
                  />
                  <Text
                    className="text-[10px] font-semibold"
                    style={{
                      color: selected ? PALETTE.onPrimary : meta.fg,
                    }}
                  >
                    {meta.label}
                  </Text>
                </View>

                {tieneOrden && mesa.ordenActualTotal != null ? (
                  <Text
                    className="text-xs font-bold"
                    style={{
                      color: selected ? PALETTE.onPrimary : PALETTE.ink,
                    }}
                  >
                    {moneda(mesa.ordenActualTotal)}
                  </Text>
                ) : null}
              </View>

              {tieneOrden && mesa.ordenActualId && onAbrirOrdenMesa ? (
                <Pressable
                  onPress={(e) => {
                    e.stopPropagation();
                    onAbrirOrdenMesa(mesa.ordenActualId!);
                  }}
                  className="mt-2 flex-row items-center justify-between rounded-lg px-2 py-1"
                  style={{
                    backgroundColor: selected
                      ? "rgba(255,255,255,0.16)"
                      : PALETTE.surfaceMuted,
                  }}
                >
                  <Text
                    className="text-[10px] font-semibold"
                    style={{
                      color: selected
                        ? PALETTE.onPrimary
                        : PALETTE.inkSecondary,
                    }}
                    numberOfLines={1}
                  >
                    {mesa.ordenActualEstado
                      ? ESTADO_ORDEN_LABELS[mesa.ordenActualEstado]
                      : `Orden #${mesa.ordenActualId}`}
                  </Text>
                  <MaterialIcons
                    name="edit"
                    size={12}
                    color={selected ? PALETTE.onPrimary : PALETTE.primary}
                  />
                </Pressable>
              ) : null}
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}
