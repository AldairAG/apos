import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBanner } from "@/components/ui";
import { useSucursal } from "@/features/identidad/sucursal/presentation/hooks/useSucursal";
import { useInventario } from "@/features/inventario/presentation/hook/useInventario";
import AjusteMovimientoModal from "@/features/inventario/presentation/components/AjusteMovimientoModal";
import EditarMinimoModal from "@/features/inventario/presentation/components/EditarMinimoModal";
import CrearExistenciaModal from "@/features/inventario/presentation/components/CrearExistenciaModal";
import type {
  ConceptoMovimientoInventario,
  EstadoStock,
  ExistenciaDto,
} from "@/features/inventario/domain/types/inventario.types";
import { ROUTES, rutaSucursal } from "@/routes/routes";
import { PALETTE } from "@/types/colors";

type VistaInventario = "existencias" | "movimientos";
type FiltroEstado = "TODOS" | EstadoStock;

const CARD_ELEVATION = {
  elevation: 2,
  shadowColor: "#0F172A",
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.06,
  shadowRadius: 4,
};

const ESTADO_META: Record<
  EstadoStock,
  { label: string; bg: string; fg: string; bar: string; icon: keyof typeof MaterialIcons.glyphMap }
> = {
  STOCK_COMPLETO: {
    label: "Disponible",
    bg: PALETTE.successContainer,
    fg: PALETTE.onSuccess,
    bar: PALETTE.success,
    icon: "check-circle",
  },
  STOCK_BAJO: {
    label: "Stock bajo",
    bg: PALETTE.warningContainer,
    fg: PALETTE.onWarning,
    bar: PALETTE.warning,
    icon: "warning-amber",
  },
  SIN_STOCK: {
    label: "Sin stock",
    bg: PALETTE.dangerContainer,
    fg: PALETTE.onDanger,
    bar: PALETTE.danger,
    icon: "error-outline",
  },
};

const CONCEPTO_LABELS: Record<ConceptoMovimientoInventario, string> = {
  COMPRA: "Compra",
  VENTA: "Venta",
  AJUSTE: "Ajuste",
  MERMA: "Merma",
  CONSUMO_PERSONAL: "Consumo personal",
  PRODUCCION: "Producción",
};

function formatFechaCorta(iso?: string | null): string {
  if (!iso) return "Reciente";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Reciente";
  return date.toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function InventarioScreen() {
  const router = useRouter();
  const { sucursalActual } = useSucursal();
  const sucursalId = sucursalActual?.id;
  const empresaId = sucursalActual?.empresaId;

  const {
    existencias,
    movimientos,
    materialesCatalogo,
    loading,
    loadingMovimientos,
    saving,
    error,
    cargarInventario,
    cargarMovimientos,
    cargarCatalogoMateriales,
    crearExistencia,
    ajustarExistencia,
    actualizarExistenciaMinima,
    limpiarError,
  } = useInventario();

  const [vista, setVista] = useState<VistaInventario>("existencias");
  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState<FiltroEstado>("TODOS");
  const [refreshing, setRefreshing] = useState(false);

  const [existenciaMovimiento, setExistenciaMovimiento] = useState<ExistenciaDto | null>(null);
  const [existenciaMinimo, setExistenciaMinimo] = useState<ExistenciaDto | null>(null);
  const [crearModalVisible, setCrearModalVisible] = useState(false);

  const cargarTodo = useCallback(async () => {
    if (!sucursalId) return;
    await Promise.all([
      cargarInventario(sucursalId),
      cargarMovimientos(sucursalId),
      empresaId ? cargarCatalogoMateriales(empresaId) : Promise.resolve(),
    ]);
  }, [sucursalId, empresaId, cargarInventario, cargarMovimientos, cargarCatalogoMateriales]);

  useEffect(() => {
    cargarTodo();
  }, [cargarTodo]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await cargarTodo();
    } finally {
      setRefreshing(false);
    }
  }, [cargarTodo]);

  const resumen = useMemo(() => {
    let disponibles = 0;
    let stockBajo = 0;
    let sinStock = 0;
    for (const ex of existencias) {
      if (ex.estadoStock === "STOCK_COMPLETO") disponibles += 1;
      else if (ex.estadoStock === "STOCK_BAJO") stockBajo += 1;
      else sinStock += 1;
    }
    return {
      total: existencias.length,
      disponibles,
      stockBajo,
      sinStock,
    };
  }, [existencias]);

  const existenciasFiltradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return existencias
      .filter((ex) => (filtroEstado === "TODOS" ? true : ex.estadoStock === filtroEstado))
      .filter(
        (ex) =>
          !q ||
          ex.materialNombre.toLowerCase().includes(q) ||
          (ex.materialMarca ?? "").toLowerCase().includes(q) ||
          (ex.tipoMaterial ?? "").toLowerCase().includes(q)
      )
      .sort((a, b) => a.materialNombre.localeCompare(b.materialNombre));
  }, [existencias, filtroEstado, busqueda]);

  const materialesSinExistencia = useMemo(() => {
    const existentes = new Set(existencias.map((e) => e.materialId));
    return materialesCatalogo.filter((m) => !existentes.has(m.id));
  }, [existencias, materialesCatalogo]);

  if (!sucursalId) {
    return (
      <View className="flex-1 items-center justify-center px-6" style={{ backgroundColor: PALETTE.surface }}>
        <MaterialIcons name="store-mall-directory" size={40} color={PALETTE.inkMuted} />
        <Text className="text-sm mt-2 text-center" style={{ color: PALETTE.inkSecondary }}>
          Selecciona una sucursal para gestionar su inventario.
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-1" style={{ backgroundColor: PALETTE.surface }}>
      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: 40, maxWidth: 1040, width: "100%", alignSelf: "center" }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={PALETTE.primary} />
        }
      >
        {/* Encabezado y acciones principales */}
        <View className="flex-row flex-wrap items-center justify-between gap-3 mb-4">
          <View className="flex-1 min-w-[200px]">
            <Text className="text-xl font-bold" style={{ color: PALETTE.ink }}>
              Inventario de sucursal
            </Text>
            <Text className="text-xs mt-0.5" style={{ color: PALETTE.inkSecondary }}>
              Control de existencias, alertas de stock mínimo y trazabilidad de movimientos.
            </Text>
          </View>

          <View className="flex-row items-center gap-2">
            <Pressable
              onPress={() =>
                router.push(rutaSucursal(sucursalId, ROUTES.SUCURSAL.PRODUCCION) as any)
              }
              className="flex-row items-center gap-1.5 px-3.5 py-2.5 rounded-full"
              style={{
                backgroundColor: PALETTE.primaryContainer,
              }}
            >
              <MaterialIcons name="precision-manufacturing" size={16} color={PALETTE.primary} />
              <Text className="text-xs font-semibold" style={{ color: PALETTE.primary }}>
                Producción
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setCrearModalVisible(true)}
              className="flex-row items-center gap-1.5 px-4 py-2.5 rounded-full"
              style={{ backgroundColor: PALETTE.primary }}
            >
              <MaterialIcons name="add" size={18} color={PALETTE.onPrimary} />
              <Text className="text-xs font-semibold" style={{ color: PALETTE.onPrimary }}>
                Agregar material
              </Text>
            </Pressable>
          </View>
        </View>

        {error && (
          <View className="mb-3">
            <StatusBanner variant="error" message={error} />
          </View>
        )}

        {/* Tarjetas KPI Material 3 */}
        <View className="flex-row flex-wrap gap-2.5 mb-4">
          <View
            className="flex-1 min-w-[140px] rounded-2xl p-3.5"
            style={[{ backgroundColor: PALETTE.surfaceCard, borderWidth: 1, borderColor: PALETTE.border }, CARD_ELEVATION]}
          >
            <View className="flex-row items-center justify-between mb-1.5">
              <Text className="text-xs font-medium" style={{ color: PALETTE.inkSecondary }}>
                Total materiales
              </Text>
              <View className="h-7 w-7 rounded-full items-center justify-center" style={{ backgroundColor: PALETTE.primaryContainer }}>
                <MaterialIcons name="inventory-2" size={15} color={PALETTE.primary} />
              </View>
            </View>
            <Text className="text-2xl font-bold" style={{ color: PALETTE.ink }}>
              {resumen.total}
            </Text>
          </View>

          <View
            className="flex-1 min-w-[140px] rounded-2xl p-3.5"
            style={[{ backgroundColor: PALETTE.surfaceCard, borderWidth: 1, borderColor: PALETTE.border }, CARD_ELEVATION]}
          >
            <View className="flex-row items-center justify-between mb-1.5">
              <Text className="text-xs font-medium" style={{ color: PALETTE.inkSecondary }}>
                Disponibles
              </Text>
              <View className="h-7 w-7 rounded-full items-center justify-center" style={{ backgroundColor: PALETTE.successContainer }}>
                <MaterialIcons name="check-circle" size={15} color={PALETTE.success} />
              </View>
            </View>
            <Text className="text-2xl font-bold" style={{ color: PALETTE.success }}>
              {resumen.disponibles}
            </Text>
          </View>

          <View
            className="flex-1 min-w-[140px] rounded-2xl p-3.5"
            style={[{ backgroundColor: PALETTE.surfaceCard, borderWidth: 1, borderColor: PALETTE.border }, CARD_ELEVATION]}
          >
            <View className="flex-row items-center justify-between mb-1.5">
              <Text className="text-xs font-medium" style={{ color: PALETTE.inkSecondary }}>
                Stock bajo
              </Text>
              <View className="h-7 w-7 rounded-full items-center justify-center" style={{ backgroundColor: PALETTE.warningContainer }}>
                <MaterialIcons name="warning-amber" size={15} color={PALETTE.warning} />
              </View>
            </View>
            <Text className="text-2xl font-bold" style={{ color: PALETTE.warning }}>
              {resumen.stockBajo}
            </Text>
          </View>

          <View
            className="flex-1 min-w-[140px] rounded-2xl p-3.5"
            style={[{ backgroundColor: PALETTE.surfaceCard, borderWidth: 1, borderColor: PALETTE.border }, CARD_ELEVATION]}
          >
            <View className="flex-row items-center justify-between mb-1.5">
              <Text className="text-xs font-medium" style={{ color: PALETTE.inkSecondary }}>
                Sin stock
              </Text>
              <View className="h-7 w-7 rounded-full items-center justify-center" style={{ backgroundColor: PALETTE.dangerContainer }}>
                <MaterialIcons name="error-outline" size={15} color={PALETTE.danger} />
              </View>
            </View>
            <Text className="text-2xl font-bold" style={{ color: PALETTE.danger }}>
              {resumen.sinStock}
            </Text>
          </View>
        </View>

        {/* Segmented Buttons Material 3 */}
        <View
          className="flex-row rounded-full p-1 mb-4"
          style={{ backgroundColor: PALETTE.surfaceMuted, borderWidth: 1, borderColor: PALETTE.border }}
        >
          {(
            [
              { key: "existencias", label: `Existencias (${existencias.length})`, icon: "inventory" },
              { key: "movimientos", label: `Movimientos (${movimientos.length})`, icon: "history" },
            ] as const
          ).map((item) => {
            const active = vista === item.key;
            return (
              <Pressable
                key={item.key}
                onPress={() => setVista(item.key)}
                className="flex-1 flex-row items-center justify-center gap-1.5 py-2.5 rounded-full"
                style={{
                  backgroundColor: active ? PALETTE.surfaceCard : "transparent",
                  ...(active ? CARD_ELEVATION : {}),
                }}
              >
                <MaterialIcons
                  name={item.icon}
                  size={16}
                  color={active ? PALETTE.primary : PALETTE.inkSecondary}
                />
                <Text
                  className="text-xs font-semibold"
                  style={{ color: active ? PALETTE.primary : PALETTE.inkSecondary }}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {vista === "existencias" ? (
          <>
            {/* Búsqueda y Filter Chips MD3 */}
            <View className="mb-4 gap-2.5">
              <View
                className="flex-row items-center rounded-2xl px-3.5"
                style={{
                  backgroundColor: PALETTE.surfaceCard,
                  borderWidth: 1,
                  borderColor: PALETTE.border,
                }}
              >
                <MaterialIcons name="search" size={18} color={PALETTE.inkMuted} />
                <TextInput
                  value={busqueda}
                  onChangeText={setBusqueda}
                  placeholder="Buscar por nombre, marca o tipo..."
                  placeholderTextColor={PALETTE.inkMuted}
                  className="flex-1 py-3 px-2 text-sm"
                  style={{ color: PALETTE.ink }}
                />
                {busqueda.length > 0 && (
                  <Pressable onPress={() => setBusqueda("")}>
                    <MaterialIcons name="close" size={18} color={PALETTE.inkMuted} />
                  </Pressable>
                )}
              </View>

              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                {(
                  [
                    { key: "TODOS", label: "Todos" },
                    { key: "STOCK_COMPLETO", label: "Disponible" },
                    { key: "STOCK_BAJO", label: "Stock bajo" },
                    { key: "SIN_STOCK", label: "Sin stock" },
                  ] as const
                ).map((chip) => {
                  const selected = filtroEstado === chip.key;
                  return (
                    <Pressable
                      key={chip.key}
                      onPress={() => setFiltroEstado(chip.key)}
                      className="flex-row items-center gap-1.5 px-3.5 py-2 rounded-full"
                      style={{
                        backgroundColor: selected ? PALETTE.primaryContainer : PALETTE.surfaceCard,
                        borderWidth: 1,
                        borderColor: selected ? PALETTE.primary : PALETTE.border,
                      }}
                    >
                      {selected && <MaterialIcons name="check" size={14} color={PALETTE.primary} />}
                      <Text
                        className="text-xs font-semibold"
                        style={{ color: selected ? PALETTE.primary : PALETTE.inkSecondary }}
                      >
                        {chip.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            {/* Lista de Existencias */}
            {loading && existencias.length === 0 ? (
              <View className="py-12 items-center">
                <ActivityIndicator size="large" color={PALETTE.primary} />
              </View>
            ) : existenciasFiltradas.length === 0 ? (
              <View
                className="rounded-2xl p-8 items-center"
                style={{ backgroundColor: PALETTE.surfaceCard, borderWidth: 1, borderColor: PALETTE.border }}
              >
                <MaterialIcons name="inventory-2" size={36} color={PALETTE.inkMuted} />
                <Text className="text-sm font-semibold mt-2" style={{ color: PALETTE.ink }}>
                  Sin existencias para mostrar
                </Text>
                <Text className="text-xs mt-1 text-center" style={{ color: PALETTE.inkSecondary }}>
                  Agrega materiales del catálogo o ajusta los filtros de búsqueda.
                </Text>
              </View>
            ) : (
              <View className="gap-3">
                {existenciasFiltradas.map((ex) => {
                  const meta = ESTADO_META[ex.estadoStock] ?? ESTADO_META.SIN_STOCK;
                  const unidad = ex.unidadMedida ?? "";
                  const min = ex.existenciaMinima ?? 0;
                  const ratio =
                    min > 0
                      ? Math.min(1, ex.cantidadDisponible / (min * 2))
                      : ex.cantidadDisponible > 0
                      ? 1
                      : 0;

                  return (
                    <View
                      key={ex.id}
                      className="rounded-2xl p-4"
                      style={[
                        {
                          backgroundColor: PALETTE.surfaceCard,
                          borderWidth: 1,
                          borderColor: PALETTE.border,
                        },
                        CARD_ELEVATION,
                      ]}
                    >
                      <View className="flex-row items-start justify-between gap-3">
                        <View className="flex-1">
                          <View className="flex-row items-center flex-wrap gap-2">
                            <Text className="text-base font-semibold" style={{ color: PALETTE.ink }}>
                              {ex.materialNombre}
                            </Text>
                            <View
                              className="flex-row items-center gap-1 px-2.5 py-0.5 rounded-full"
                              style={{ backgroundColor: meta.bg }}
                            >
                              <MaterialIcons name={meta.icon} size={12} color={meta.fg} />
                              <Text className="text-[11px] font-semibold" style={{ color: meta.fg }}>
                                {meta.label}
                              </Text>
                            </View>
                          </View>

                          <Text className="text-xs mt-1" style={{ color: PALETTE.inkSecondary }}>
                            {[ex.materialMarca, ex.tipoMaterial, `Mínimo: ${min.toFixed(2)} ${unidad}`]
                              .filter(Boolean)
                              .join(" · ")}
                          </Text>
                        </View>

                        <View className="items-end">
                          <Text className="text-xl font-bold" style={{ color: PALETTE.ink }}>
                            {ex.cantidadDisponible.toFixed(2)}
                          </Text>
                          <Text className="text-[11px] font-medium" style={{ color: PALETTE.inkSecondary }}>
                            {unidad || "unidades"}
                          </Text>
                        </View>
                      </View>

                      {/* Barra de nivel visual */}
                      <View
                        className="h-1.5 rounded-full overflow-hidden mt-3 mb-3"
                        style={{ backgroundColor: PALETTE.surfaceMuted }}
                      >
                        <View
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.max(ratio * 100, ex.cantidadDisponible > 0 ? 6 : 0)}%`,
                            backgroundColor: meta.bar,
                          }}
                        />
                      </View>

                      {/* Acciones rápidas */}
                      <View className="flex-row items-center justify-between">
                        <Text className="text-[11px]" style={{ color: PALETTE.inkMuted }}>
                          Actualizado: {formatFechaCorta(ex.updatedAt)}
                        </Text>

                        <View className="flex-row items-center gap-2">
                          <Pressable
                            onPress={() => setExistenciaMinimo(ex)}
                            className="flex-row items-center gap-1 px-3 py-1.5 rounded-full"
                            style={{
                              backgroundColor: PALETTE.surfaceMuted,
                              borderWidth: 1,
                              borderColor: PALETTE.border,
                            }}
                          >
                            <MaterialIcons name="flag" size={14} color={PALETTE.inkSecondary} />
                            <Text className="text-xs font-medium" style={{ color: PALETTE.inkSecondary }}>
                              Mínimo
                            </Text>
                          </Pressable>

                          <Pressable
                            onPress={() => setExistenciaMovimiento(ex)}
                            className="flex-row items-center gap-1 px-3.5 py-1.5 rounded-full"
                            style={{ backgroundColor: PALETTE.primaryContainer }}
                          >
                            <MaterialIcons name="tune" size={14} color={PALETTE.primary} />
                            <Text className="text-xs font-semibold" style={{ color: PALETTE.primary }}>
                              Movimiento
                            </Text>
                          </Pressable>
                        </View>
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
          </>
        ) : (
          /* Feed de Movimientos */
          <View className="gap-2.5">
            {loadingMovimientos && movimientos.length === 0 ? (
              <View className="py-12 items-center">
                <ActivityIndicator size="large" color={PALETTE.primary} />
              </View>
            ) : movimientos.length === 0 ? (
              <View
                className="rounded-2xl p-8 items-center"
                style={{ backgroundColor: PALETTE.surfaceCard, borderWidth: 1, borderColor: PALETTE.border }}
              >
                <MaterialIcons name="history" size={36} color={PALETTE.inkMuted} />
                <Text className="text-sm font-semibold mt-2" style={{ color: PALETTE.ink }}>
                  Aún no hay movimientos registrados
                </Text>
                <Text className="text-xs mt-1 text-center" style={{ color: PALETTE.inkSecondary }}>
                  Las entradas, salidas, mermas y producciones aparecerán aquí cronológicamente.
                </Text>
              </View>
            ) : (
              movimientos.map((mov) => {
                const isEntrada = mov.tipoMovimiento === "ENTRADA";
                const badgeBg = isEntrada ? PALETTE.successContainer : PALETTE.dangerContainer;
                const badgeFg = isEntrada ? PALETTE.onSuccess : PALETTE.onDanger;
                const unidad = mov.unidadMedida ?? "";

                return (
                  <View
                    key={mov.id}
                    className="rounded-2xl p-3.5 flex-row items-center gap-3"
                    style={[
                      {
                        backgroundColor: PALETTE.surfaceCard,
                        borderWidth: 1,
                        borderColor: PALETTE.border,
                      },
                      CARD_ELEVATION,
                    ]}
                  >
                    <View
                      className="h-10 w-10 rounded-full items-center justify-center"
                      style={{ backgroundColor: badgeBg }}
                    >
                      <MaterialIcons
                        name={isEntrada ? "south-west" : "north-east"}
                        size={18}
                        color={badgeFg}
                      />
                    </View>

                    <View className="flex-1">
                      <View className="flex-row items-center gap-2 flex-wrap">
                        <Text className="text-sm font-semibold" style={{ color: PALETTE.ink }}>
                          {mov.materialNombre}
                        </Text>
                        <View className="px-2 py-0.5 rounded-full" style={{ backgroundColor: PALETTE.surfaceMuted }}>
                          <Text className="text-[11px] font-medium" style={{ color: PALETTE.inkSecondary }}>
                            {CONCEPTO_LABELS[mov.concepto] ?? mov.concepto}
                          </Text>
                        </View>
                      </View>

                      <Text className="text-xs mt-0.5" style={{ color: PALETTE.inkSecondary }}>
                        Stock: {mov.stockAnterior.toFixed(2)} a {mov.stockResultante.toFixed(2)} {unidad}
                      </Text>

                      {mov.nota ? (
                        <Text className="text-xs mt-0.5" style={{ color: PALETTE.inkMuted }} numberOfLines={2}>
                          {mov.nota}
                        </Text>
                      ) : null}
                    </View>

                    <View className="items-end">
                      <Text
                        className="text-sm font-bold"
                        style={{ color: isEntrada ? PALETTE.success : PALETTE.danger }}
                      >
                        {isEntrada ? "+" : "-"}
                        {mov.cantidad.toFixed(2)} {unidad}
                      </Text>
                      <Text className="text-[11px] mt-0.5" style={{ color: PALETTE.inkMuted }}>
                        {formatFechaCorta(mov.fecha)}
                      </Text>
                    </View>
                  </View>
                );
              })
            )}
          </View>
        )}
      </ScrollView>

      <AjusteMovimientoModal
        visible={existenciaMovimiento !== null}
        existencia={existenciaMovimiento}
        saving={saving}
        onClose={() => setExistenciaMovimiento(null)}
        onSubmit={async (id, payload) => {
          await ajustarExistencia(id, sucursalId, payload);
        }}
      />

      <EditarMinimoModal
        visible={existenciaMinimo !== null}
        existencia={existenciaMinimo}
        saving={saving}
        onClose={() => setExistenciaMinimo(null)}
        onSubmit={async (id, minimo) => {
          await actualizarExistenciaMinima(id, { existenciaMinima: minimo });
        }}
      />

      <CrearExistenciaModal
        visible={crearModalVisible}
        sucursalId={sucursalId}
        materialesDisponibles={materialesSinExistencia}
        saving={saving}
        onClose={() => setCrearModalVisible(false)}
        onSubmit={async (payload) => {
          await crearExistencia(payload);
        }}
      />
    </View>
  );
}
