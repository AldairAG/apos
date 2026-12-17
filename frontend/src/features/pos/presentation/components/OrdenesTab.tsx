import { MaterialIcons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import {
  ESTADO_ORDEN_LABELS,
  TIPO_ORDEN_LABELS,
  type EstadoOrden,
  type OrdenDto,
} from "@/features/pos/domain/types/pos.types";
import { moneda } from "@/helpers/FormatHelpers";
import { PALETTE } from "@/types/colors";

type FiltroOrdenes = "ACTIVAS" | EstadoOrden;

interface OrdenesTabProps {
  ordenes: OrdenDto[];
  loading: boolean;
  saving: boolean;
  cajaLista: boolean;
  onEditarOrden: (orden: OrdenDto) => void;
  onAvanzarEstado: (ordenId: number) => Promise<void>;
  onCancelarOrden: (ordenId: number) => Promise<void>;
  onAbrirCobro: (orden: OrdenDto) => void;
}

const ESTADO_META: Record<
  EstadoOrden,
  {
    bg: string;
    fg: string;
    icon: keyof typeof MaterialIcons.glyphMap;
  }
> = {
  PENDIENTE: {
    bg: PALETTE.warningContainer,
    fg: PALETTE.onWarning,
    icon: "schedule",
  },
  EN_PREPARACION: {
    bg: PALETTE.primaryContainer,
    fg: PALETTE.primary,
    icon: "local-fire-department",
  },
  LISTA: {
    bg: PALETTE.successContainer,
    fg: PALETTE.onSuccess,
    icon: "room-service",
  },
  ENTREGADA: {
    bg: PALETTE.successContainer,
    fg: PALETTE.onSuccess,
    icon: "check-circle",
  },
  COBRADA: {
    bg: PALETTE.secondaryContainer,
    fg: PALETTE.secondary,
    icon: "receipt-long",
  },
  CANCELADA: {
    bg: PALETTE.dangerContainer,
    fg: PALETTE.onDanger,
    icon: "cancel",
  },
};

const FILTROS: { key: FiltroOrdenes; label: string }[] = [
  { key: "ACTIVAS", label: "Activas" },
  { key: "PENDIENTE", label: "Pendiente" },
  { key: "EN_PREPARACION", label: "En preparación" },
  { key: "LISTA", label: "Lista" },
  { key: "ENTREGADA", label: "Entregada" },
  { key: "COBRADA", label: "Cobradas" },
  { key: "CANCELADA", label: "Canceladas" },
];

const formatHora = (iso?: string | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" });
};

export default function OrdenesTab({
  ordenes,
  loading,
  saving,
  cajaLista,
  onEditarOrden,
  onAvanzarEstado,
  onCancelarOrden,
  onAbrirCobro,
}: OrdenesTabProps) {
  const [filtro, setFiltro] = useState<FiltroOrdenes>("ACTIVAS");
  const [ordenPorCancelar, setOrdenPorCancelar] = useState<OrdenDto | null>(null);

  const ordenesFiltradas = useMemo(() => {
    if (filtro === "ACTIVAS") {
      return ordenes.filter(
        (o) => o.estado !== "COBRADA" && o.estado !== "CANCELADA"
      );
    }
    return ordenes.filter((o) => o.estado === filtro);
  }, [ordenes, filtro]);

  const confirmarCancelacion = async () => {
    if (!ordenPorCancelar) return;
    const id = ordenPorCancelar.id;
    setOrdenPorCancelar(null);
    await onCancelarOrden(id);
  };

  return (
    <View className="gap-4">
      {/* FilterChips M3 */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 8 }}
      >
        {FILTROS.map((item) => {
          const active = filtro === item.key;
          const count =
            item.key === "ACTIVAS"
              ? ordenes.filter(
                  (o) => o.estado !== "COBRADA" && o.estado !== "CANCELADA"
                ).length
              : ordenes.filter((o) => o.estado === item.key).length;

          return (
            <Pressable
              key={item.key}
              onPress={() => setFiltro(item.key)}
              className="rounded-full border px-3.5 py-1.5"
              style={{
                backgroundColor: active ? PALETTE.primary : PALETTE.surfaceCard,
                borderColor: active ? PALETTE.primary : PALETTE.border,
              }}
            >
              <Text
                className="text-xs font-semibold"
                style={{
                  color: active ? PALETTE.onPrimary : PALETTE.inkSecondary,
                }}
              >
                {item.label} ({count})
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {loading && ordenes.length === 0 ? (
        <View className="items-center py-10">
          <ActivityIndicator size="small" color={PALETTE.primary} />
          <Text className="mt-2 text-xs" style={{ color: PALETTE.inkMuted }}>
            Cargando órdenes...
          </Text>
        </View>
      ) : ordenesFiltradas.length === 0 ? (
        <View
          className="items-center rounded-2xl border p-8"
          style={{
            backgroundColor: PALETTE.surfaceCard,
            borderColor: PALETTE.border,
          }}
        >
          <MaterialIcons name="receipt-long" size={28} color={PALETTE.inkMuted} />
          <Text
            className="mt-2 text-sm font-semibold"
            style={{ color: PALETTE.ink }}
          >
            Sin órdenes en esta vista
          </Text>
          <Text
            className="mt-1 text-center text-xs"
            style={{ color: PALETTE.inkMuted }}
          >
            Las nuevas órdenes creadas aparecerán aquí automáticamente.
          </Text>
        </View>
      ) : (
        <View className="gap-3">
          {ordenesFiltradas.map((orden) => {
            const meta = ESTADO_META[orden.estado] ?? ESTADO_META.PENDIENTE;
            const esActiva =
              orden.estado !== "COBRADA" && orden.estado !== "CANCELADA";
            const puedeAvanzar =
              orden.estado === "PENDIENTE" ||
              orden.estado === "EN_PREPARACION" ||
              orden.estado === "LISTA";
            const siguienteLabel =
              orden.estado === "PENDIENTE"
                ? "Preparar"
                : orden.estado === "EN_PREPARACION"
                  ? "Marcar lista"
                  : "Entregar";

            return (
              <View
                key={orden.id}
                className="rounded-2xl border p-4"
                style={{
                  backgroundColor: PALETTE.surfaceCard,
                  borderColor: PALETTE.border,
                }}
              >
                {/* Cabecera */}
                <View className="flex-row items-start justify-between gap-2">
                  <View className="flex-1">
                    <View className="flex-row items-center gap-2 flex-wrap">
                      <Text
                        className="text-base font-bold"
                        style={{ color: PALETTE.ink }}
                      >
                        Orden #{orden.id}
                      </Text>
                      <View
                        className="flex-row items-center gap-1 rounded-full px-2.5 py-0.5"
                        style={{ backgroundColor: meta.bg }}
                      >
                        <MaterialIcons
                          name={meta.icon}
                          size={12}
                          color={meta.fg}
                        />
                        <Text
                          className="text-[11px] font-semibold"
                          style={{ color: meta.fg }}
                        >
                          {ESTADO_ORDEN_LABELS[orden.estado]}
                        </Text>
                      </View>
                    </View>

                    <Text
                      className="mt-1 text-xs"
                      style={{ color: PALETTE.inkSecondary }}
                    >
                      {TIPO_ORDEN_LABELS[orden.tipo]}
                      {orden.mesaNombre ? ` · ${orden.mesaNombre}` : ""}
                      {orden.createdAt ? ` · ${formatHora(orden.createdAt)}` : ""}
                    </Text>
                  </View>

                  <Text
                    className="text-base font-bold"
                    style={{ color: PALETTE.ink }}
                  >
                    {moneda(orden.total)}
                  </Text>
                </View>

                {/* Detalles */}
                <View
                  className="mt-3 gap-1.5 border-t pt-3"
                  style={{ borderTopColor: PALETTE.border }}
                >
                  {orden.detalles.map((det) => (
                    <View key={det.id} className="gap-0.5">
                      <View className="flex-row justify-between gap-2">
                        <Text
                          className="flex-1 text-xs font-medium"
                          style={{ color: PALETTE.ink }}
                        >
                          {det.cantidad}x {det.productoNombre}
                        </Text>
                        <Text
                          className="text-xs font-medium"
                          style={{ color: PALETTE.inkSecondary }}
                        >
                          {moneda(det.subtotal)}
                        </Text>
                      </View>
                      {det.extras && det.extras.length > 0 ? (
                        <Text
                          className="pl-4 text-[11px]"
                          style={{ color: PALETTE.inkMuted }}
                        >
                          Extras:{" "}
                          {det.extras
                            .map((ex) => `${ex.cantidad}x ${ex.opcionNombre}`)
                            .join(", ")}
                        </Text>
                      ) : null}
                      {det.notas ? (
                        <Text
                          className="pl-4 text-[11px]"
                          style={{ color: PALETTE.inkSecondary }}
                        >
                          Nota: {det.notas}
                        </Text>
                      ) : null}
                    </View>
                  ))}
                </View>

                {/* Acciones */}
                {esActiva ? (
                  <View
                    className="mt-3.5 flex-row flex-wrap items-center justify-end gap-2 border-t pt-3"
                    style={{ borderTopColor: PALETTE.border }}
                  >
                    <Pressable
                      disabled={saving}
                      onPress={() => setOrdenPorCancelar(orden)}
                      className="flex-row items-center gap-1 rounded-full border px-3 py-1.5 active:opacity-80"
                      style={{
                        borderColor: PALETTE.danger,
                        backgroundColor: PALETTE.surfaceCard,
                      }}
                    >
                      <MaterialIcons
                        name="close"
                        size={14}
                        color={PALETTE.danger}
                      />
                      <Text
                        className="text-xs font-semibold"
                        style={{ color: PALETTE.danger }}
                      >
                        Cancelar
                      </Text>
                    </Pressable>

                    <Pressable
                      disabled={saving}
                      onPress={() => onEditarOrden(orden)}
                      className="flex-row items-center gap-1 rounded-full border px-3 py-1.5 active:opacity-80"
                      style={{
                        borderColor: PALETTE.borderStrong,
                        backgroundColor: PALETTE.surfaceMuted,
                      }}
                    >
                      <MaterialIcons
                        name="edit"
                        size={14}
                        color={PALETTE.ink}
                      />
                      <Text
                        className="text-xs font-semibold"
                        style={{ color: PALETTE.ink }}
                      >
                        Editar
                      </Text>
                    </Pressable>

                    {puedeAvanzar ? (
                      <Pressable
                        disabled={saving}
                        onPress={() => onAvanzarEstado(orden.id)}
                        className="flex-row items-center gap-1 rounded-full px-3.5 py-1.5 active:opacity-85"
                        style={{ backgroundColor: PALETTE.primaryContainer }}
                      >
                        <MaterialIcons
                          name="arrow-forward"
                          size={14}
                          color={PALETTE.primary}
                        />
                        <Text
                          className="text-xs font-semibold"
                          style={{ color: PALETTE.primary }}
                        >
                          {siguienteLabel}
                        </Text>
                      </Pressable>
                    ) : null}

                    <Pressable
                      disabled={saving || !cajaLista}
                      onPress={() => onAbrirCobro(orden)}
                      className="flex-row items-center gap-1 rounded-full px-3.5 py-1.5 active:opacity-85"
                      style={{
                        backgroundColor: cajaLista
                          ? PALETTE.success
                          : PALETTE.borderStrong,
                      }}
                    >
                      <MaterialIcons
                        name="payments"
                        size={14}
                        color={PALETTE.onPrimary}
                      />
                      <Text
                        className="text-xs font-semibold"
                        style={{ color: PALETTE.onPrimary }}
                      >
                        {cajaLista ? "Cobrar" : "Caja cerrada"}
                      </Text>
                    </Pressable>
                  </View>
                ) : null}
              </View>
            );
          })}
        </View>
      )}

      {/* Diálogo de confirmación de cancelación M3 */}
      <Modal
        visible={ordenPorCancelar !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setOrdenPorCancelar(null)}
      >
        <View className="flex-1 items-center justify-center bg-black/45 px-6">
          <View
            className="w-full max-w-sm rounded-3xl p-6"
            style={{ backgroundColor: PALETTE.surfaceCard }}
          >
            <View
              className="h-11 w-11 items-center justify-center rounded-full"
              style={{ backgroundColor: PALETTE.dangerContainer }}
            >
              <MaterialIcons
                name="warning-amber"
                size={22}
                color={PALETTE.onDanger}
              />
            </View>
            <Text
              className="mt-3 text-base font-bold"
              style={{ color: PALETTE.ink }}
            >
              Cancelar orden #{ordenPorCancelar?.id}
            </Text>
            <Text
              className="mt-1.5 text-xs leading-5"
              style={{ color: PALETTE.inkSecondary }}
            >
              Esta acción marcará la orden como cancelada, liberará la mesa si
              corresponde y reintegrará al inventario todos los materiales
              descontados.
            </Text>

            <View className="mt-5 flex-row justify-end gap-2">
              <Pressable
                onPress={() => setOrdenPorCancelar(null)}
                className="rounded-full px-4 py-2"
                style={{ backgroundColor: PALETTE.surfaceMuted }}
              >
                <Text
                  className="text-xs font-semibold"
                  style={{ color: PALETTE.ink }}
                >
                  Volver
                </Text>
              </Pressable>
              <Pressable
                onPress={confirmarCancelacion}
                className="rounded-full px-4 py-2"
                style={{ backgroundColor: PALETTE.danger }}
              >
                <Text
                  className="text-xs font-semibold"
                  style={{ color: PALETTE.onPrimary }}
                >
                  Confirmar cancelación
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
