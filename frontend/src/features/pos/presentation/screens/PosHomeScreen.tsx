import { MaterialIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { StatusBanner } from "@/components/ui";
import { EstadoCaja } from "@/features/caja/enum/Caja.Enums";
import { ROUTES } from "@/routes/routes";
import { PALETTE } from "@/types/colors";
import type {
  CobrarOrdenRequest,
  OrdenDto,
} from "../../domain/types/pos.types";
import {
  CartPanel,
  CartSummary,
  CobrarOrdenModal,
  MesaGridSelector,
  ModalCart,
  ModifierModal,
  OrdenesTab,
  OrderTypeSelector,
  ProductosSelector,
  VentasTab,
} from "../components";
import useCart from "../hook/useCart";
import { usePos } from "../hook/usePos";

type VistaPos = "tomar" | "ordenes" | "ventas";

export default function PosHomeScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= 960;

  const {
    categoriasProductos,
    mesas,
    ordenes,
    ventas,
    catalogoLoading,
    mesasLoading,
    ordenesLoading,
    ventasLoading,
    saving,
    error,
    sucursalId,
    cajasAbiertas,
    cajaAbierta,
    corteCaja,
    cuentas,
    cargarTodoPos,
    crearOrden,
    actualizarOrden,
    avanzarEstadoOrden,
    cancelarOrden,
    cobrarOrden,
    limpiarError,
  } = usePos();

  const {
    tipoOrden,
    mesaSeleccionada,
    editingOrdenId,
    seleccionarTipoOrden,
    seleccionarMesa,
    clearCarrito,
    cargarOrdenParaEditar,
    construirCreateRequest,
    construirUpdateRequest,
  } = useCart();

  const [vista, setVista] = useState<VistaPos>("tomar");
  const [refreshing, setRefreshing] = useState(false);
  const [mostrarCarritoMovil, setMostrarCarritoMovil] = useState(false);
  const [ordenACobrar, setOrdenACobrar] = useState<OrdenDto | null>(null);
  const [mensajeExito, setMensajeExito] = useState<string | null>(null);

  useEffect(() => {
    if (!sucursalId) return;
    cargarTodoPos(sucursalId);
  }, [sucursalId, cargarTodoPos]);

  const onRefresh = useCallback(async () => {
    if (!sucursalId) return;
    setRefreshing(true);
    await cargarTodoPos(sucursalId);
    setRefreshing(false);
  }, [sucursalId, cargarTodoPos]);

  const ordenesActivasCount = useMemo(
    () =>
      ordenes.filter((o) => o.estado !== "COBRADA" && o.estado !== "CANCELADA")
        .length,
    [ordenes]
  );

  const todosProductos = useMemo(
    () => categoriasProductos.flatMap((cat) => cat.productos),
    [categoriasProductos]
  );

  const cajaLista = Boolean(
    cajaAbierta &&
      cajaAbierta.estadoCaja === EstadoCaja.ABIERTA &&
      corteCaja &&
      corteCaja.fechaCierre === null
  );

  const mostrarFeedback = (msg: string) => {
    setMensajeExito(msg);
    setTimeout(() => {
      setMensajeExito((curr) => (curr === msg ? null : curr));
    }, 3500);
  };

  const handleSubmitOrden = async () => {
    if (!sucursalId) return;
    limpiarError();
    try {
      if (editingOrdenId) {
        const req = construirUpdateRequest();
        if (!req) return;
        const updated = await actualizarOrden(editingOrdenId, req);
        clearCarrito();
        setMostrarCarritoMovil(false);
        setVista("ordenes");
        mostrarFeedback(`Orden #${updated.id} actualizada correctamente.`);
      } else {
        const req = construirCreateRequest(sucursalId);
        if (!req) return;
        const created = await crearOrden(req);
        clearCarrito();
        setMostrarCarritoMovil(false);
        setVista("ordenes");
        mostrarFeedback(`Orden #${created.id} creada y descontada de inventario.`);
      }
    } catch {
      // El error se muestra en el StatusBanner desde Redux.
    }
  };

  const handleEditarOrden = (orden: OrdenDto) => {
    cargarOrdenParaEditar(orden, todosProductos, mesas);
    setVista("tomar");
  };

  const handleAbrirOrdenMesa = (ordenId: number) => {
    const orden = ordenes.find((o) => o.id === ordenId);
    if (orden) {
      handleEditarOrden(orden);
    } else {
      setVista("ordenes");
    }
  };

  const handleAvanzarEstado = async (ordenId: number) => {
    limpiarError();
    try {
      const updated = await avanzarEstadoOrden(ordenId);
      mostrarFeedback(`Orden #${updated.id} avanzada a ${updated.estado}.`);
    } catch {
      // Error gestionado por el estado global.
    }
  };

  const handleCancelarOrden = async (ordenId: number) => {
    limpiarError();
    try {
      await cancelarOrden(ordenId);
      mostrarFeedback(`Orden #${ordenId} cancelada e inventario reintegrado.`);
    } catch {
      // Error gestionado por el estado global.
    }
  };

  const handleConfirmarCobro = async (
    ordenId: number,
    request: CobrarOrdenRequest
  ) => {
    limpiarError();
    try {
      await cobrarOrden(ordenId, request);
      setOrdenACobrar(null);
      mostrarFeedback(`Orden #${ordenId} cobrada y registrada en caja.`);
    } catch {
      // Error gestionado por el estado global.
    }
  };

  if (!sucursalId) {
    return (
      <View
        className="flex-1 items-center justify-center px-6"
        style={{ backgroundColor: PALETTE.surface }}
      >
        <View
          className="h-14 w-14 items-center justify-center rounded-full"
          style={{ backgroundColor: PALETTE.primaryContainer }}
        >
          <MaterialIcons name="storefront" size={28} color={PALETTE.primary} />
        </View>
        <Text
          className="mt-4 text-base font-bold"
          style={{ color: PALETTE.ink }}
        >
          Selecciona una sucursal
        </Text>
        <Text
          className="mt-1 text-center text-sm"
          style={{ color: PALETTE.inkSecondary }}
        >
          El catálogo, mesas, inventario y caja dependen de la sucursal activa.
        </Text>
        <Pressable
          onPress={() => router.push(ROUTES.ADMIN_SUCURSAL.SELECCIONAR as any)}
          className="mt-5 rounded-full px-5 py-3 active:opacity-85"
          style={{ backgroundColor: PALETTE.primary }}
        >
          <Text
            className="text-sm font-semibold"
            style={{ color: PALETTE.onPrimary }}
          >
            Elegir sucursal
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View className="flex-1" style={{ backgroundColor: PALETTE.surface }}>
      {/* Segmented Control Material 3 */}
      <View
        className="border-b px-4 py-3"
        style={{
          backgroundColor: PALETTE.surfaceCard,
          borderBottomColor: PALETTE.border,
        }}
      >
        <View
          className="flex-row rounded-full p-1"
          style={{ backgroundColor: PALETTE.surfaceMuted }}
        >
          {(
            [
              {
                key: "tomar",
                label: editingOrdenId ? `Editando #${editingOrdenId}` : "Tomar orden",
                icon: "add-shopping-cart",
              },
              {
                key: "ordenes",
                label: `Órdenes (${ordenesActivasCount})`,
                icon: "receipt-long",
              },
              {
                key: "ventas",
                label: `Ventas (${ventas.length})`,
                icon: "payments",
              },
            ] as const
          ).map((tab) => {
            const active = vista === tab.key;
            return (
              <Pressable
                key={tab.key}
                onPress={() => setVista(tab.key)}
                className="flex-1 flex-row items-center justify-center gap-1.5 rounded-full py-2"
                style={{
                  backgroundColor: active ? PALETTE.primary : "transparent",
                }}
              >
                <MaterialIcons
                  name={tab.icon}
                  size={16}
                  color={active ? PALETTE.onPrimary : PALETTE.inkSecondary}
                />
                <Text
                  className="text-xs font-semibold"
                  style={{
                    color: active ? PALETTE.onPrimary : PALETTE.inkSecondary,
                  }}
                  numberOfLines={1}
                >
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Banners de error o éxito */}
      {error ? (
        <View className="px-4 pt-3 flex-row items-center gap-2">
          <View className="flex-1">
            <StatusBanner variant="error" message={error} />
          </View>
          <Pressable
            onPress={limpiarError}
            accessibilityLabel="Cerrar error"
            className="h-8 w-8 items-center justify-center rounded-full"
            style={{ backgroundColor: PALETTE.dangerContainer }}
          >
            <MaterialIcons name="close" size={16} color={PALETTE.onDanger} />
          </Pressable>
        </View>
      ) : null}

      {mensajeExito ? (
        <View className="px-4 pt-3 flex-row items-center gap-2">
          <View className="flex-1">
            <StatusBanner variant="success" message={mensajeExito} />
          </View>
          <Pressable
            onPress={() => setMensajeExito(null)}
            accessibilityLabel="Cerrar mensaje"
            className="h-8 w-8 items-center justify-center rounded-full"
            style={{ backgroundColor: PALETTE.successContainer }}
          >
            <MaterialIcons name="close" size={16} color={PALETTE.onSuccess} />
          </Pressable>
        </View>
      ) : null}

      {/* Contenido principal */}
      {vista === "tomar" ? (
        <View className="flex-1 flex-row">
          <View className="flex-1">
            <ScrollView
              contentContainerStyle={{ padding: 16, paddingBottom: 28, gap: 16 }}
              refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
              }
            >
              <View
                className="rounded-2xl border p-4 gap-4"
                style={{
                  backgroundColor: PALETTE.surfaceCard,
                  borderColor: PALETTE.border,
                }}
              >
                <OrderTypeSelector
                  selectedType={tipoOrden}
                  onSelectType={seleccionarTipoOrden}
                />

                {tipoOrden === "EN_MESA" ? (
                  <MesaGridSelector
                    mesas={mesas}
                    mesaSeleccionada={mesaSeleccionada}
                    onSelectMesa={seleccionarMesa}
                    onAbrirOrdenMesa={handleAbrirOrdenMesa}
                    loading={mesasLoading}
                  />
                ) : null}
              </View>

              <ProductosSelector
                categorias={categoriasProductos}
                loading={catalogoLoading}
              />
            </ScrollView>

            {!isWide ? (
              <CartSummary onOpenCart={() => setMostrarCarritoMovil(true)} />
            ) : null}
          </View>

          {/* Panel lateral fijo en tablet/desktop */}
          {isWide ? (
            <View
              className="w-[380px] border-l"
              style={{ borderLeftColor: PALETTE.border }}
            >
              <CartPanel
                saving={saving}
                onSubmitOrden={handleSubmitOrden}
              />
            </View>
          ) : null}
        </View>
      ) : vista === "ordenes" ? (
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          <OrdenesTab
            ordenes={ordenes}
            loading={ordenesLoading}
            saving={saving}
            cajaLista={cajaLista}
            onEditarOrden={handleEditarOrden}
            onAvanzarEstado={handleAvanzarEstado}
            onCancelarOrden={handleCancelarOrden}
            onAbrirCobro={setOrdenACobrar}
          />
        </ScrollView>
      ) : (
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          <VentasTab ventas={ventas} loading={ventasLoading} />
        </ScrollView>
      )}

      {/* Modales */}
      <ModifierModal />

      {!isWide ? (
        <ModalCart
          visible={mostrarCarritoMovil}
          saving={saving}
          onClose={() => setMostrarCarritoMovil(false)}
          onSubmitOrden={handleSubmitOrden}
        />
      ) : null}

      <CobrarOrdenModal
        orden={ordenACobrar}
        cajasAbiertas={cajasAbiertas}
        cuentas={cuentas}
        saving={saving}
        onClose={() => setOrdenACobrar(null)}
        onConfirm={handleConfirmarCobro}
      />
    </View>
  );
}
