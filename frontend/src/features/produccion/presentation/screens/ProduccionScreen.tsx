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
import { StatusBanner } from "@/components/ui";
import { formatCurrency } from "@/helpers/FormatHelpers";
import { useSucursal } from "@/features/identidad/sucursal/presentation/hooks/useSucursal";
import { PALETTE } from "@/types/colors";
import type { RecetaProducibleDto } from "../../domain/types/produccion.types";
import { useProduccion } from "../hooks/useProduccion";
import EjecutarProduccionModal from "../components/EjecutarProduccionModal";

type VistaProduccion = "recetas" | "historial";
type FiltroDisponibilidad = "TODAS" | "LISTAS" | "BLOQUEADAS";

const CARD_ELEVATION = {
  elevation: 2,
  shadowColor: "#0F172A",
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.06,
  shadowRadius: 4,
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

export default function ProduccionScreen() {
  const { sucursalActual } = useSucursal();
  const sucursalId = sucursalActual?.id;

  const {
    recetas,
    historial,
    loadingRecetas,
    loadingHistorial,
    submitting,
    error,
    cargarRecetas,
    cargarHistorial,
    ejecutarProduccion,
    limpiarError,
  } = useProduccion();

  const [vista, setVista] = useState<VistaProduccion>("recetas");
  const [busqueda, setBusqueda] = useState("");
  const [filtro, setFiltro] = useState<FiltroDisponibilidad>("TODAS");
  const [refreshing, setRefreshing] = useState(false);
  const [recetaSeleccionada, setRecetaSeleccionada] = useState<RecetaProducibleDto | null>(null);
  const [mensajeExito, setMensajeExito] = useState<string | null>(null);

  const cargarTodo = useCallback(async () => {
    if (!sucursalId) return;
    await Promise.all([cargarRecetas(sucursalId), cargarHistorial(sucursalId)]);
  }, [sucursalId, cargarRecetas, cargarHistorial]);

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

  const kpis = useMemo(() => {
    const listas = recetas.filter((r) => r.maximoElaborable > 0 && r.ingredientes.length > 0).length;
    const bloqueadas = recetas.length - listas;
    return {
      totalRecetas: recetas.length,
      listas,
      bloqueadas,
      lotesHistorial: historial.length,
    };
  }, [recetas, historial]);

  const recetasFiltradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return recetas
      .filter((r) => {
        const lista = r.maximoElaborable > 0 && r.ingredientes.length > 0;
        if (filtro === "LISTAS") return lista;
        if (filtro === "BLOQUEADAS") return !lista;
        return true;
      })
      .filter(
        (r) =>
          !q ||
          r.recetaNombre.toLowerCase().includes(q) ||
          r.materialProducidoNombre.toLowerCase().includes(q)
      );
  }, [recetas, filtro, busqueda]);

  if (!sucursalId) {
    return (
      <View className="flex-1 items-center justify-center px-6" style={{ backgroundColor: PALETTE.surface }}>
        <MaterialIcons name="precision-manufacturing" size={40} color={PALETTE.inkMuted} />
        <Text className="text-sm mt-2 text-center" style={{ color: PALETTE.inkSecondary }}>
          Selecciona una sucursal para gestionar la producción de recetas.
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
        {/* Encabezado */}
        <View className="mb-4">
          <Text className="text-xl font-bold" style={{ color: PALETTE.ink }}>
            Producción de materiales
          </Text>
          <Text className="text-xs mt-0.5" style={{ color: PALETTE.inkSecondary }}>
            Elabora materiales derivados de recetas descontando automáticamente los insumos del inventario de la sucursal.
          </Text>
        </View>

        {error && (
          <View className="mb-3">
            <StatusBanner variant="error" message={error} />
          </View>
        )}

        {mensajeExito && (
          <View className="mb-3">
            <StatusBanner variant="success" message={mensajeExito} />
          </View>
        )}

        {/* KPIs Material 3 */}
        <View className="flex-row flex-wrap gap-2.5 mb-4">
          <View
            className="flex-1 min-w-[140px] rounded-2xl p-3.5"
            style={[{ backgroundColor: PALETTE.surfaceCard, borderWidth: 1, borderColor: PALETTE.border }, CARD_ELEVATION]}
          >
            <View className="flex-row items-center justify-between mb-1.5">
              <Text className="text-xs font-medium" style={{ color: PALETTE.inkSecondary }}>
                Listas para producir
              </Text>
              <View className="h-7 w-7 rounded-full items-center justify-center" style={{ backgroundColor: PALETTE.successContainer }}>
                <MaterialIcons name="check-circle" size={15} color={PALETTE.success} />
              </View>
            </View>
            <Text className="text-2xl font-bold" style={{ color: PALETTE.success }}>
              {kpis.listas}
            </Text>
          </View>

          <View
            className="flex-1 min-w-[140px] rounded-2xl p-3.5"
            style={[{ backgroundColor: PALETTE.surfaceCard, borderWidth: 1, borderColor: PALETTE.border }, CARD_ELEVATION]}
          >
            <View className="flex-row items-center justify-between mb-1.5">
              <Text className="text-xs font-medium" style={{ color: PALETTE.inkSecondary }}>
                Sin insumos
              </Text>
              <View className="h-7 w-7 rounded-full items-center justify-center" style={{ backgroundColor: PALETTE.warningContainer }}>
                <MaterialIcons name="warning-amber" size={15} color={PALETTE.warning} />
              </View>
            </View>
            <Text className="text-2xl font-bold" style={{ color: PALETTE.warning }}>
              {kpis.bloqueadas}
            </Text>
          </View>

          <View
            className="flex-1 min-w-[140px] rounded-2xl p-3.5"
            style={[{ backgroundColor: PALETTE.surfaceCard, borderWidth: 1, borderColor: PALETTE.border }, CARD_ELEVATION]}
          >
            <View className="flex-row items-center justify-between mb-1.5">
              <Text className="text-xs font-medium" style={{ color: PALETTE.inkSecondary }}>
                Lotes registrados
              </Text>
              <View className="h-7 w-7 rounded-full items-center justify-center" style={{ backgroundColor: PALETTE.primaryContainer }}>
                <MaterialIcons name="precision-manufacturing" size={15} color={PALETTE.primary} />
              </View>
            </View>
            <Text className="text-2xl font-bold" style={{ color: PALETTE.primary }}>
              {kpis.lotesHistorial}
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
              { key: "recetas", label: `Recetas producibles (${recetas.length})`, icon: "menu-book" },
              { key: "historial", label: `Historial (${historial.length})`, icon: "history" },
            ] as const
          ).map((tab) => {
            const active = vista === tab.key;
            return (
              <Pressable
                key={tab.key}
                onPress={() => setVista(tab.key)}
                className="flex-1 flex-row items-center justify-center gap-1.5 py-2.5 rounded-full"
                style={{
                  backgroundColor: active ? PALETTE.surfaceCard : "transparent",
                  ...(active ? CARD_ELEVATION : {}),
                }}
              >
                <MaterialIcons
                  name={tab.icon}
                  size={16}
                  color={active ? PALETTE.primary : PALETTE.inkSecondary}
                />
                <Text
                  className="text-xs font-semibold"
                  style={{ color: active ? PALETTE.primary : PALETTE.inkSecondary }}
                >
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {vista === "recetas" ? (
          <>
            {/* Búsqueda y filtros */}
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
                  placeholder="Buscar receta o material resultante..."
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
                    { key: "TODAS", label: "Todas" },
                    { key: "LISTAS", label: "Listas para producir" },
                    { key: "BLOQUEADAS", label: "Insumos insuficientes" },
                  ] as const
                ).map((chip) => {
                  const selected = filtro === chip.key;
                  return (
                    <Pressable
                      key={chip.key}
                      onPress={() => setFiltro(chip.key)}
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

            {/* Tarjetas de recetas producibles */}
            {loadingRecetas && recetas.length === 0 ? (
              <View className="py-12 items-center">
                <ActivityIndicator size="large" color={PALETTE.primary} />
              </View>
            ) : recetasFiltradas.length === 0 ? (
              <View
                className="rounded-2xl p-8 items-center"
                style={{ backgroundColor: PALETTE.surfaceCard, borderWidth: 1, borderColor: PALETTE.border }}
              >
                <MaterialIcons name="menu-book" size={36} color={PALETTE.inkMuted} />
                <Text className="text-sm font-semibold mt-2" style={{ color: PALETTE.ink }}>
                  No hay recetas producibles para mostrar
                </Text>
                <Text className="text-xs mt-1 text-center" style={{ color: PALETTE.inkSecondary }}>
                  Asigna un material producido y sus ingredientes en el módulo de Recetas para elaborarlos desde aquí.
                </Text>
              </View>
            ) : (
              <View className="gap-3">
                {recetasFiltradas.map((receta) => {
                  const puedeProducir =
                    receta.maximoElaborable > 0 && receta.ingredientes.length > 0;
                  const unidad = receta.unidadMedida ?? "";

                  return (
                    <View
                      key={receta.recetaId}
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
                      <View className="flex-row items-start justify-between gap-3 mb-3">
                        <View className="flex-1">
                          <View className="flex-row items-center flex-wrap gap-2">
                            <Text className="text-base font-semibold" style={{ color: PALETTE.ink }}>
                              {receta.recetaNombre}
                            </Text>
                            <View
                              className="flex-row items-center gap-1 px-2.5 py-0.5 rounded-full"
                              style={{
                                backgroundColor: puedeProducir
                                  ? PALETTE.successContainer
                                  : PALETTE.dangerContainer,
                              }}
                            >
                              <MaterialIcons
                                name={puedeProducir ? "check-circle" : "block"}
                                size={12}
                                color={puedeProducir ? PALETTE.onSuccess : PALETTE.onDanger}
                              />
                              <Text
                                className="text-[11px] font-semibold"
                                style={{
                                  color: puedeProducir ? PALETTE.onSuccess : PALETTE.onDanger,
                                }}
                              >
                                {puedeProducir
                                  ? `Máx. ${receta.maximoElaborable.toFixed(2)} ${unidad}`
                                  : "Insumos insuficientes"}
                              </Text>
                            </View>
                          </View>

                          <Text className="text-xs mt-1" style={{ color: PALETTE.inkSecondary }}>
                            Material resultante: {receta.materialProducidoNombre} · Stock actual:{" "}
                            {receta.stockActualProducido.toFixed(2)} {unidad}
                          </Text>
                        </View>

                        <Pressable
                          disabled={!puedeProducir}
                          onPress={() => setRecetaSeleccionada(receta)}
                          className="flex-row items-center gap-1.5 px-4 py-2 rounded-full"
                          style={{
                            backgroundColor: puedeProducir
                              ? PALETTE.primary
                              : PALETTE.surfaceMuted,
                          }}
                        >
                          <MaterialIcons
                            name="play-arrow"
                            size={16}
                            color={puedeProducir ? PALETTE.onPrimary : PALETTE.inkMuted}
                          />
                          <Text
                            className="text-xs font-semibold"
                            style={{
                              color: puedeProducir ? PALETTE.onPrimary : PALETTE.inkMuted,
                            }}
                          >
                            Producir
                          </Text>
                        </Pressable>
                      </View>

                      {/* Desglose de ingredientes */}
                      <View
                        className="rounded-xl p-3 gap-1.5"
                        style={{ backgroundColor: PALETTE.surface }}
                      >
                        <Text
                          className="text-[11px] font-semibold uppercase tracking-wide mb-0.5"
                          style={{ color: PALETTE.inkSecondary }}
                        >
                          Ingredientes por lote
                        </Text>
                        {receta.ingredientes.length === 0 ? (
                          <Text className="text-xs" style={{ color: PALETTE.inkMuted }}>
                            Esta receta no tiene ingredientes configurados.
                          </Text>
                        ) : (
                          receta.ingredientes.map((ing) => {
                            const u = ing.unidadMedida ?? "";
                            return (
                              <View
                                key={ing.materialId}
                                className="flex-row items-center justify-between"
                              >
                                <View className="flex-row items-center gap-1.5 flex-1 pr-2">
                                  <MaterialIcons
                                    name={ing.suficiente ? "check-circle-outline" : "error-outline"}
                                    size={14}
                                    color={ing.suficiente ? PALETTE.success : PALETTE.danger}
                                  />
                                  <Text
                                    className="text-xs font-medium"
                                    style={{ color: PALETTE.ink }}
                                    numberOfLines={1}
                                  >
                                    {ing.materialNombre}
                                  </Text>
                                </View>
                                <Text
                                  className="text-xs font-semibold"
                                  style={{
                                    color: ing.suficiente ? PALETTE.inkSecondary : PALETTE.danger,
                                  }}
                                >
                                  Req. {ing.cantidadRequerida.toFixed(2)} / Disp.{" "}
                                  {ing.stockDisponible.toFixed(2)} {u}
                                </Text>
                              </View>
                            );
                          })
                        )}
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
          </>
        ) : (
          /* Historial de producción */
          <View className="gap-2.5">
            {loadingHistorial && historial.length === 0 ? (
              <View className="py-12 items-center">
                <ActivityIndicator size="large" color={PALETTE.primary} />
              </View>
            ) : historial.length === 0 ? (
              <View
                className="rounded-2xl p-8 items-center"
                style={{ backgroundColor: PALETTE.surfaceCard, borderWidth: 1, borderColor: PALETTE.border }}
              >
                <MaterialIcons name="history" size={36} color={PALETTE.inkMuted} />
                <Text className="text-sm font-semibold mt-2" style={{ color: PALETTE.ink }}>
                  Sin lotes producidos todavía
                </Text>
                <Text className="text-xs mt-1 text-center" style={{ color: PALETTE.inkSecondary }}>
                  Cada producción ejecutada en esta sucursal quedará registrada aquí con su costo estimado.
                </Text>
              </View>
            ) : (
              historial.map((reg) => {
                const unidad = reg.unidadMedida ?? "";
                return (
                  <View
                    key={reg.id}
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
                      style={{ backgroundColor: PALETTE.primaryContainer }}
                    >
                      <MaterialIcons name="precision-manufacturing" size={18} color={PALETTE.primary} />
                    </View>

                    <View className="flex-1">
                      <Text className="text-sm font-semibold" style={{ color: PALETTE.ink }}>
                        {reg.recetaNombre}
                      </Text>
                      <Text className="text-xs mt-0.5" style={{ color: PALETTE.inkSecondary }}>
                        Material: {reg.materialProducidoNombre}
                        {reg.costoEstimado != null
                          ? ` · Costo est. ${formatCurrency(Number(reg.costoEstimado))}`
                          : ""}
                      </Text>
                      {reg.nota ? (
                        <Text className="text-xs mt-0.5" style={{ color: PALETTE.inkMuted }} numberOfLines={2}>
                          {reg.nota}
                        </Text>
                      ) : null}
                    </View>

                    <View className="items-end">
                      <Text className="text-sm font-bold" style={{ color: PALETTE.success }}>
                        +{reg.cantidadLotes.toFixed(2)} {unidad}
                      </Text>
                      <Text className="text-[11px] mt-0.5" style={{ color: PALETTE.inkMuted }}>
                        {formatFechaCorta(reg.fecha)}
                      </Text>
                    </View>
                  </View>
                );
              })
            )}
          </View>
        )}
      </ScrollView>

      <EjecutarProduccionModal
        visible={recetaSeleccionada !== null}
        receta={recetaSeleccionada}
        submitting={submitting}
        onClose={() => setRecetaSeleccionada(null)}
        onSubmit={async (recetaId, payload) => {
          const res = await ejecutarProduccion(sucursalId, recetaId, payload);
          setMensajeExito(
            `Producción registrada: +${res.cantidadLotes.toFixed(2)} ${res.unidadMedida ?? ""} de ${res.materialProducidoNombre}.`
          );
        }}
      />
    </View>
  );
}
