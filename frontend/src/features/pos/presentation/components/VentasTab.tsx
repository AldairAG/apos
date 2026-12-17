import { MaterialIcons } from "@expo/vector-icons";
import { useMemo } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import type { VentaDto } from "@/features/pos/domain/types/pos.types";
import { moneda } from "@/helpers/FormatHelpers";
import { PALETTE } from "@/types/colors";

interface VentasTabProps {
  ventas: VentaDto[];
  loading: boolean;
}

const formatFecha = (iso?: string | null) => {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function VentasTab({ ventas, loading }: VentasTabProps) {
  const kpis = useMemo(() => {
    const totalVendido = ventas.reduce(
      (sum, v) => sum + Number(v.total ?? 0),
      0
    );
    const cantidad = ventas.length;
    const ticketPromedio = cantidad > 0 ? totalVendido / cantidad : 0;
    return { totalVendido, cantidad, ticketPromedio };
  }, [ventas]);

  return (
    <View className="gap-4">
      {/* Tarjetas KPI Material 3 */}
      <View className="flex-row flex-wrap gap-3">
        <View
          className="min-w-[140px] flex-1 rounded-2xl border p-4"
          style={{
            backgroundColor: PALETTE.primaryContainer,
            borderColor: PALETTE.primary,
          }}
        >
          <View className="flex-row items-center gap-1.5">
            <MaterialIcons name="payments" size={16} color={PALETTE.primary} />
            <Text
              className="text-xs font-semibold"
              style={{ color: PALETTE.primary }}
            >
              Total vendido
            </Text>
          </View>
          <Text
            className="mt-2 text-xl font-bold"
            style={{ color: PALETTE.primary }}
          >
            {moneda(kpis.totalVendido)}
          </Text>
        </View>

        <View
          className="min-w-[140px] flex-1 rounded-2xl border p-4"
          style={{
            backgroundColor: PALETTE.surfaceCard,
            borderColor: PALETTE.border,
          }}
        >
          <View className="flex-row items-center gap-1.5">
            <MaterialIcons
              name="receipt-long"
              size={16}
              color={PALETTE.inkSecondary}
            />
            <Text
              className="text-xs font-semibold"
              style={{ color: PALETTE.inkSecondary }}
            >
              Ventas
            </Text>
          </View>
          <Text
            className="mt-2 text-xl font-bold"
            style={{ color: PALETTE.ink }}
          >
            {kpis.cantidad}
          </Text>
        </View>

        <View
          className="min-w-[140px] flex-1 rounded-2xl border p-4"
          style={{
            backgroundColor: PALETTE.surfaceCard,
            borderColor: PALETTE.border,
          }}
        >
          <View className="flex-row items-center gap-1.5">
            <MaterialIcons
              name="trending-up"
              size={16}
              color={PALETTE.success}
            />
            <Text
              className="text-xs font-semibold"
              style={{ color: PALETTE.inkSecondary }}
            >
              Ticket promedio
            </Text>
          </View>
          <Text
            className="mt-2 text-xl font-bold"
            style={{ color: PALETTE.ink }}
          >
            {moneda(kpis.ticketPromedio)}
          </Text>
        </View>
      </View>

      {/* Historial */}
      {loading && ventas.length === 0 ? (
        <View className="items-center py-10">
          <ActivityIndicator size="small" color={PALETTE.primary} />
          <Text className="mt-2 text-xs" style={{ color: PALETTE.inkMuted }}>
            Cargando historial de ventas...
          </Text>
        </View>
      ) : ventas.length === 0 ? (
        <View
          className="items-center rounded-2xl border p-8"
          style={{
            backgroundColor: PALETTE.surfaceCard,
            borderColor: PALETTE.border,
          }}
        >
          <MaterialIcons
            name="point-of-sale"
            size={28}
            color={PALETTE.inkMuted}
          />
          <Text
            className="mt-2 text-sm font-semibold"
            style={{ color: PALETTE.ink }}
          >
            Sin ventas registradas
          </Text>
          <Text
            className="mt-1 text-center text-xs"
            style={{ color: PALETTE.inkMuted }}
          >
            Al cobrar una orden, el registro aparecerá aquí y en el corte de
            caja activo.
          </Text>
        </View>
      ) : (
        <View className="gap-2.5">
          {ventas.map((venta) => (
            <View
              key={venta.id}
              className="flex-row items-center justify-between rounded-2xl border p-4"
              style={{
                backgroundColor: PALETTE.surfaceCard,
                borderColor: PALETTE.border,
              }}
            >
              <View className="flex-row items-center gap-3 flex-1 pr-2">
                <View
                  className="h-10 w-10 items-center justify-center rounded-full"
                  style={{ backgroundColor: PALETTE.successContainer }}
                >
                  <MaterialIcons
                    name="check-circle"
                    size={20}
                    color={PALETTE.onSuccess}
                  />
                </View>
                <View className="flex-1">
                  <Text
                    className="text-sm font-bold"
                    style={{ color: PALETTE.ink }}
                  >
                    Venta #{venta.id} · Orden #{venta.ordenId}
                  </Text>
                  <Text
                    className="text-xs"
                    style={{ color: PALETTE.inkSecondary }}
                  >
                    {formatFecha(venta.fechaVenta)} · Corte #{venta.corteCajaId}
                  </Text>
                </View>
              </View>

              <View className="items-end">
                <Text
                  className="text-sm font-bold"
                  style={{ color: PALETTE.ink }}
                >
                  {moneda(venta.total)}
                </Text>
                <View
                  className="mt-1 rounded-full px-2 py-0.5"
                  style={{ backgroundColor: PALETTE.successContainer }}
                >
                  <Text
                    className="text-[10px] font-semibold"
                    style={{ color: PALETTE.onSuccess }}
                  >
                    {venta.estadoPago}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}
