import PieCard from "@/components/graficas/PieCard";
import { CajaDto } from "@/features/caja/domain/Caja.types";
import { EstadoCaja } from "@/features/caja/enum/Caja.Enums";
import ModalAbrirCaja from "@/features/caja/presentation/components/modal/ModalAbrirCaja";
import ModalCorte from "@/features/caja/presentation/components/modal/ModalCorte";
import ModalCrearCaja from "@/features/caja/presentation/components/modal/ModalCrearCaja";
import useCaja from "@/features/caja/presentation/hook/useCaja";
import { TipoMovimiento } from "@/features/movimiento/domain/enum/TipoMovimiento";
import { formatMoney } from "@/helpers/FormatHelpers";
import { rutaCrearGasto, rutaCrearIngreso } from "@/helpers/RutaHelpers";
import { formatFecha, formatHora } from "@/helpers/TimeHelpers";
import { ROUTES } from "@/routes/routes";
import { AMARILLO, AZUL } from "@/types/colors";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
    Alert,
    FlatList,
    Modal,
    Pressable,
    ScrollView,
    Text,
    View,
} from "react-native";
import { useSucursal } from "../hook/useSucursal";

const PALETA_INGRESOS = ["#1857B6", "#3568C4", "#5580D1", "#7A9BDE", "#A9C1EA"];
const PALETA_GASTOS = ["#8A6D00", "#B98600", "#D9A400", "#F0BE33", "#FFD666"];

interface MovimientoCorteItem {
    id: string;
    tipo: TipoMovimiento;
    descripcion: string;
    categoria: string;
    monto: number;
    fecha: string | null;
}

function buildPieDataFromItems(items: MovimientoCorteItem[], palette: string[]) {
    const total = items.reduce((acc, item) => acc + item.monto, 0);
    const mapa = new Map<string, number>();
    items.forEach((item) => {
        const key = item.categoria || "General";
        mapa.set(key, (mapa.get(key) ?? 0) + item.monto);
    });

    return Array.from(mapa.entries())
        .sort((a, b) => b[1] - a[1])
        .map(([categoria, monto], i) => ({
            value: monto,
            color: palette[i % palette.length],
            categoria,
            monto,
            porcentaje: total > 0 ? Math.round((monto / total) * 100) : 0,
        }));
}

export default function CajaScreen() {
    const {
        cajas,
        cajaSeleccionadaId,
        corteCaja,
        historialCortes,
        ingresosCorte,
        egresosCorte,
        findCajasBySucursalId,
        handleSeleccionarCaja,
        findCorteCajaActualByCajaId,
        findHistorialCortesByCajaId,
        findMovimientosByCorteId,
        crearCaja,
        cerrarCaja,
        abrirCaja,
        desactivarCaja,
    } = useCaja();
    const { sucursalSeleccionadaId } = useSucursal();

    useEffect(() => {
        if (sucursalSeleccionadaId) {
            findCajasBySucursalId(sucursalSeleccionadaId);
        }
    }, [findCajasBySucursalId, sucursalSeleccionadaId]);

    const caja = useMemo(
        () => cajas.find((c) => c.id === cajaSeleccionadaId) ?? null,
        [cajas, cajaSeleccionadaId]
    );

    useEffect(() => {
        if (cajaSeleccionadaId) {
            findHistorialCortesByCajaId(cajaSeleccionadaId);
            if (caja?.estadoCaja === EstadoCaja.ABIERTA) {
                findCorteCajaActualByCajaId(cajaSeleccionadaId);
            }
        }
    }, [cajaSeleccionadaId, caja?.estadoCaja, findCorteCajaActualByCajaId, findHistorialCortesByCajaId]);

    const corteActivo = corteCaja ?? caja?.corteActual ?? null;

    useEffect(() => {
        if (corteActivo?.id) {
            findMovimientosByCorteId(corteActivo.id);
        }
    }, [corteActivo?.id, findMovimientosByCorteId]);

    const movimientosCorte = useMemo<MovimientoCorteItem[]>(() => {
        const ingresosItems: MovimientoCorteItem[] = ingresosCorte.map((ing) => ({
            id: `ing-${ing.id}`,
            tipo: TipoMovimiento.INGRESO,
            descripcion: ing.tipoIngreso === "VENTA" ? "Venta" : ing.tipoIngreso,
            categoria: ing.tipoIngreso,
            monto: Number(ing.monto) || 0,
            fecha: ing.createdAt ?? null,
        }));

        const egresosItems: MovimientoCorteItem[] = egresosCorte.map((eg) => ({
            id: `eg-${eg.id}`,
            tipo: TipoMovimiento.EGRESO,
            descripcion: eg.tipoEgreso === "GASTO" ? "Gasto" : eg.tipoEgreso,
            categoria: eg.tipoEgreso,
            monto: Number(eg.monto) || 0,
            fecha: eg.createdAt ?? null,
        }));

        return [...ingresosItems, ...egresosItems].sort((a, b) => {
            const ta = a.fecha ? new Date(a.fecha).getTime() : 0;
            const tb = b.fecha ? new Date(b.fecha).getTime() : 0;
            return tb - ta;
        });
    }, [ingresosCorte, egresosCorte]);

    const resumen = useMemo(() => {
        const ventas = Number(corteActivo?.ventasTotales) || 0;
        const ingresosTotales = Number(corteActivo?.ingresosTotales) || 0;
        const otrosIngresos = Math.max(0, ingresosTotales - ventas);
        const gastos = Number(corteActivo?.gastosTotales) || 0;
        const egresosTotales = Number(corteActivo?.egresosTotales) || 0;
        const otrosEgresos = Math.max(0, egresosTotales - gastos);
        const saldoInicial = Number(corteActivo?.saldoInicial) || 0;

        return {
            saldoInicial,
            ventas,
            ingresos: otrosIngresos,
            gastos,
            egresos: otrosEgresos,
        };
    }, [corteActivo]);

    const saldoEsperado =
        corteActivo?.saldoTotal !== undefined && corteActivo?.saldoTotal !== null
            ? Number(corteActivo.saldoTotal)
            : Number(caja?.saldo) || 0;

    // --- Estado de UI (modales, tabs) ---
    const [selectorCajaVisible, setSelectorCajaVisible] = useState(false);
    const [crearCajaVisible, setCrearCajaVisible] = useState(false);
    const [abrirCajaVisible, setAbrirCajaVisible] = useState(false);
    const [corteVisible, setCorteVisible] = useState(false);

    const [tabMovimientos, setTabMovimientos] = useState<TipoMovimiento>(TipoMovimiento.INGRESO);
    const [tabGrafica, setTabGrafica] = useState<TipoMovimiento>(TipoMovimiento.INGRESO);

    const gastosItems = useMemo(
        () => movimientosCorte.filter((m) => m.tipo === TipoMovimiento.EGRESO),
        [movimientosCorte]
    );
    const ingresosItems = useMemo(
        () => movimientosCorte.filter((m) => m.tipo === TipoMovimiento.INGRESO),
        [movimientosCorte]
    );

    const totalGastos = gastosItems.reduce((sum, m) => sum + m.monto, 0);
    const totalIngresos = ingresosItems.reduce((sum, m) => sum + m.monto, 0);

    const dataGastos = useMemo(() => buildPieDataFromItems(gastosItems, PALETA_GASTOS), [gastosItems]);
    const dataIngresos = useMemo(() => buildPieDataFromItems(ingresosItems, PALETA_INGRESOS), [ingresosItems]);

    const movimientosFiltrados = movimientosCorte.filter((m) => m.tipo === tabMovimientos);
    const dataGrafica = tabGrafica === TipoMovimiento.EGRESO ? dataGastos : dataIngresos;

    const handleAbrirCaja = async (saldoInicial: number) => {
        try {
            await abrirCaja(saldoInicial);
            setAbrirCajaVisible(false);
        } catch (cause: unknown) {
            Alert.alert(
                "No se pudo abrir la caja",
                typeof cause === "string" ? cause : "Intenta nuevamente más tarde."
            );
        }
    };

    const handleCrearCaja = async (nombre: string) => {
        try {
            await crearCaja(nombre);
            setCrearCajaVisible(false);
        } catch (cause: unknown) {
            Alert.alert(
                "No se pudo crear la caja",
                typeof cause === "string" ? cause : "Intenta nuevamente más tarde."
            );
        }
    };

    const handleCerrarCaja = async (efectivoContado: number) => {
        try {
            await cerrarCaja(efectivoContado);
            setCorteVisible(false);
        } catch (cause: unknown) {
            Alert.alert(
                "No se pudo cerrar la caja",
                typeof cause === "string" ? cause : "Intenta nuevamente más tarde."
            );
        }
    };

    const confirmarDesactivacion = (cajaSeleccionada: CajaDto) => {
        if (cajaSeleccionada.estadoCaja === EstadoCaja.ABIERTA) {
            Alert.alert("Caja abierta", "Cierra la caja antes de desactivarla.");
            return;
        }
        Alert.alert("Desactivar caja", `¿Desactivar ${cajaSeleccionada.nombre}?`, [
            { text: "Cancelar", style: "cancel" },
            {
                text: "Desactivar",
                style: "destructive",
                onPress: () => {
                    void desactivarCaja(cajaSeleccionada.id)
                        .then(() => setSelectorCajaVisible(false))
                        .catch((cause: unknown) =>
                            Alert.alert(
                                "No se pudo desactivar",
                                typeof cause === "string" ? cause : "Intenta nuevamente más tarde."
                            )
                        );
                },
            },
        ]);
    };

    return (
        <View className="flex-1 bg-[#FAF9FC]">
            {!caja ? (
                <View className="flex-1 items-center justify-center px-6">
                    <Ionicons name="cash-outline" size={32} color="#79747E" />
                    <Text className="text-sm text-[#79747E] mt-3 text-center">
                        Aún no hay cajas registradas.
                    </Text>
                    <Pressable
                        onPress={() => setCrearCajaVisible(true)}
                        className="flex-row items-center gap-2 bg-[#1857B6] rounded-full px-5 py-3 mt-4 active:opacity-90"
                    >
                        <Ionicons name="add" size={18} color="#FFFFFF" />
                        <Text className="text-sm font-medium text-white">Crear caja</Text>
                    </Pressable>
                </View>
            ) : (
                <ScrollView contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 32 }}>
                    {/* 1. Selector de caja */}
                    <View>
                        <Text className="text-xs font-medium text-[#79747E] mb-1">Caja</Text>
                        <Pressable
                            onPress={() => setSelectorCajaVisible(true)}
                            className="flex-row items-center justify-between bg-white border border-[#E7E0EC] rounded-2xl px-4 py-3"
                        >
                            <View>
                                <Text className="text-base font-semibold text-[#1C1B1F]">{caja.nombre}</Text>
                                <Text className="text-xs text-[#79747E] mt-0.5">
                                    Saldo actual: {formatMoney(Number(caja.saldo) || 0)}
                                </Text>
                            </View>
                            <Ionicons name="chevron-down" size={18} color="#79747E" />
                        </Pressable>
                    </View>

                    {/* 2/3. Estado de caja + saldo */}
                    <View
                        className={`rounded-2xl p-5 border ${
                            caja.estadoCaja === EstadoCaja.ABIERTA
                                ? "bg-[#E7EFFC] border-[#1857B6]"
                                : "bg-white border-[#E7E0EC]"
                        }`}
                    >
                        <View className="flex-row items-center justify-between mb-3">
                            <Text className="text-sm font-semibold text-[#1C1B1F]">{caja.nombre}</Text>
                            <View
                                className={`flex-row items-center gap-1 px-2 py-1 rounded-full ${
                                    caja.estadoCaja === EstadoCaja.ABIERTA ? "bg-[#1857B6]" : "bg-[#79747E]"
                                }`}
                            >
                                <Ionicons
                                    name={caja.estadoCaja === EstadoCaja.ABIERTA ? "lock-open" : "lock-closed"}
                                    size={12}
                                    color="#FFFFFF"
                                />
                                <Text className="text-[10px] font-bold text-white tracking-wide">
                                    {caja.estadoCaja === EstadoCaja.ABIERTA ? "ABIERTA" : "CERRADA"}
                                </Text>
                            </View>
                        </View>

                        <Text className="text-xs text-[#79747E]">
                            {caja.estadoCaja === EstadoCaja.ABIERTA ? "Saldo actual" : "Último saldo"}
                        </Text>
                        <Text className="text-3xl font-bold text-[#1C1B1F] mt-1 mb-4">
                            {formatMoney(caja.estadoCaja === EstadoCaja.ABIERTA ? saldoEsperado : Number(caja.saldo) || 0)}
                        </Text>

                        {caja.estadoCaja === EstadoCaja.CERRADA ? (
                            <Pressable
                                onPress={() => setAbrirCajaVisible(true)}
                                className="bg-[#1857B6] rounded-xl py-3 items-center active:opacity-90"
                            >
                                <Text className="text-white text-sm font-semibold">Abrir caja</Text>
                            </Pressable>
                        ) : (
                            <Pressable
                                onPress={() => setCorteVisible(true)}
                                className="bg-white border border-[#1857B6] rounded-xl py-3 items-center active:bg-[#F1EEF4]"
                            >
                                <Text className="text-[#1857B6] text-sm font-semibold">Realizar corte</Text>
                            </Pressable>
                        )}
                    </View>

                    {caja.estadoCaja === EstadoCaja.ABIERTA && (
                        <>
                            {/* 4. Resumen financiero */}
                            <View className="bg-white rounded-2xl border border-[#E7E0EC] p-4">
                                <Text className="text-xs font-medium text-[#79747E] mb-3">Resumen financiero</Text>
                                <View className="flex-row flex-wrap gap-y-3">
                                    <ResumenItem label="Inicial" value={resumen.saldoInicial} />
                                    <ResumenItem label="Ventas" value={resumen.ventas} />
                                    <ResumenItem label="Ingresos" value={resumen.ingresos} />
                                    <ResumenItem label="Gastos" value={resumen.gastos} negativo />
                                    <ResumenItem label="Egresos" value={resumen.egresos} negativo />
                                </View>
                            </View>

                            {/* 5. Acción principal: nuevo movimiento */}
                            <View className="flex-row gap-3">
                                <Pressable
                                    onPress={() => router.push(rutaCrearIngreso("caja") as any)}
                                    className="flex-1 h-12 rounded-full flex-row items-center justify-center gap-1.5"
                                    style={{ backgroundColor: AZUL }}
                                >
                                    <Ionicons name="add" size={18} color="#FFFFFF" />
                                    <Text className="text-sm font-medium text-white">Ingreso</Text>
                                </Pressable>

                                <Pressable
                                    onPress={() => router.push(rutaCrearGasto("caja") as any)}
                                    className="flex-1 h-12 rounded-full flex-row items-center justify-center gap-1.5 border-2"
                                    style={{ borderColor: AMARILLO }}
                                >
                                    <Ionicons name="add" size={18} color={AMARILLO} />
                                    <Text className="text-sm font-medium" style={{ color: AMARILLO }}>
                                        Gasto
                                    </Text>
                                </Pressable>
                            </View>

                            <Pressable
                                onPress={() =>
                                    router.push(
                                        `${ROUTES.ADMIN.MOVIMIENTOS.CREAR_COMPRA}?modulo=caja&sucursalId=${sucursalSeleccionadaId}&cajaId=${cajaSeleccionadaId}` as any
                                    )
                                }
                                className="h-12 flex-row items-center justify-center gap-2 rounded-full border-2 border-[#1857B6] bg-white"
                            >
                                <Ionicons name="cart-outline" size={18} color="#1857B6" />
                                <Text className="text-sm font-semibold text-[#1857B6]">Comprar material</Text>
                            </Pressable>

                            {/* 6. Gráfica por categoría */}
                            <View className="bg-white rounded-2xl border border-[#E7E0EC] p-4">
                                <Text className="text-xs font-medium text-[#79747E] mb-3">
                                    Distribución por categoría
                                </Text>
                                <SegmentedTabs
                                    value={tabGrafica}
                                    onChange={setTabGrafica}
                                    options={[
                                        { value: TipoMovimiento.INGRESO, label: "Ingresos" },
                                        { value: TipoMovimiento.EGRESO, label: "Egresos" },
                                    ]}
                                />
                                {dataGrafica.length === 0 ? (
                                    <Text className="text-sm text-[#79747E] text-center py-8">
                                        Sin datos para graficar.
                                    </Text>
                                ) : (
                                    <View className="mt-4">
                                        <PieCard
                                            titulo={
                                                tabGrafica === TipoMovimiento.EGRESO
                                                    ? "Gastos por categoría"
                                                    : "Ingresos por categoría"
                                            }
                                            total={tabGrafica === TipoMovimiento.EGRESO ? totalGastos : totalIngresos}
                                            data={dataGrafica}
                                            colorTotal={tabGrafica === TipoMovimiento.EGRESO ? AMARILLO : AZUL}
                                            vacio={
                                                tabGrafica === TipoMovimiento.EGRESO
                                                    ? "Aún no registras gastos hoy."
                                                    : "Aún no registras ingresos hoy."
                                            }
                                        />
                                    </View>
                                )}
                            </View>

                            {/* 7. Movimientos con tabs */}
                            <View className="bg-white rounded-2xl border border-[#E7E0EC] p-4">
                                <Text className="text-xs font-medium text-[#79747E] mb-3">Movimientos del corte</Text>
                                <SegmentedTabs
                                    value={tabMovimientos}
                                    onChange={setTabMovimientos}
                                    options={[
                                        { value: TipoMovimiento.INGRESO, label: "Ingresos" },
                                        { value: TipoMovimiento.EGRESO, label: "Egresos" },
                                    ]}
                                />
                                <View className="mt-3 gap-2">
                                    {movimientosFiltrados.length === 0 ? (
                                        <Text className="text-sm text-[#79747E] text-center py-8">
                                            {tabMovimientos === TipoMovimiento.INGRESO
                                                ? "No hay ingresos registrados en este corte."
                                                : "No hay egresos registrados en este corte."}
                                        </Text>
                                    ) : (
                                        movimientosFiltrados.map((m) => (
                                            <View
                                                key={m.id}
                                                className="flex-row items-center justify-between py-2 border-b border-[#F1EEF4]"
                                            >
                                                <View className="flex-1 pr-2">
                                                    <Text className="text-sm font-medium text-[#1C1B1F]">
                                                        {m.descripcion}
                                                    </Text>
                                                    <Text className="text-xs text-[#79747E] mt-0.5">
                                                        {m.fecha ? `${formatFecha(m.fecha)} · ${formatHora(m.fecha)} · ` : ""}
                                                        {m.categoria}
                                                    </Text>
                                                </View>
                                                <Text
                                                    className={`text-sm font-semibold ${
                                                        m.tipo === TipoMovimiento.INGRESO
                                                            ? "text-[#1C7C3F]"
                                                            : "text-[#B3261E]"
                                                    }`}
                                                >
                                                    {m.tipo === TipoMovimiento.INGRESO ? "+" : "-"}
                                                    {formatMoney(m.monto)}
                                                </Text>
                                            </View>
                                        ))
                                    )}
                                </View>
                            </View>
                        </>
                    )}

                    {/* 8. Historial de cortes */}
                    <View className="bg-white rounded-2xl border border-[#E7E0EC] p-4">
                        <Text className="text-xs font-medium text-[#79747E] mb-3">Cortes recientes</Text>
                        {historialCortes.length === 0 ? (
                            <Text className="text-sm text-[#79747E] text-center py-4">
                                Aún no hay cortes cerrados para esta caja.
                            </Text>
                        ) : (
                            <View className="gap-3">
                                {historialCortes.map((corte) => {
                                    const diff = Number(corte.diferencia) || 0;
                                    const tieneDiferencia = Math.abs(diff) >= 0.01;
                                    return (
                                        <View
                                            key={corte.id}
                                            className="flex-row items-center justify-between border-b border-[#F1EEF4] pb-2"
                                        >
                                            <View>
                                                <Text className="text-sm font-medium text-[#1C1B1F]">
                                                    {corte.fechaCierre ? formatFecha(corte.fechaCierre) : `Corte #${corte.id}`}
                                                </Text>
                                                <Text className="text-xs text-[#79747E]">
                                                    {corte.fechaCierre ? `Cerrado ${formatHora(corte.fechaCierre)}` : "Cerrado"}
                                                </Text>
                                            </View>
                                            <View className="items-end">
                                                <Text className="text-sm font-semibold text-[#1C1B1F]">
                                                    {formatMoney(Number(corte.saldoTotal) || 0)}
                                                </Text>
                                                {tieneDiferencia && (
                                                    <Text
                                                        className={`text-xs font-medium ${
                                                            diff < 0 ? "text-[#B3261E]" : "text-[#1C7C3F]"
                                                        }`}
                                                    >
                                                        Dif: {diff > 0 ? "+" : ""}
                                                        {formatMoney(diff)}
                                                    </Text>
                                                )}
                                            </View>
                                        </View>
                                    );
                                })}
                            </View>
                        )}
                    </View>
                </ScrollView>
            )}

            {/* Modal: selector de caja */}
            <Modal
                visible={selectorCajaVisible}
                transparent
                animationType="slide"
                onRequestClose={() => setSelectorCajaVisible(false)}
            >
                <Pressable
                    className="flex-1 justify-end bg-black/40"
                    onPress={() => setSelectorCajaVisible(false)}
                >
                    <View className="bg-white rounded-t-3xl p-4">
                        <Text className="text-base font-semibold text-[#1C1B1F] mb-3">Seleccionar caja</Text>
                        <FlatList
                            data={cajas}
                            keyExtractor={(item) => String(item.id)}
                            renderItem={({ item }) => (
                                <View
                                    className={`flex-row items-center py-1 px-2 rounded-xl ${
                                        item.id === cajaSeleccionadaId ? "bg-[#F1EEF4]" : ""
                                    }`}
                                >
                                    <Pressable
                                        onPress={() => {
                                            handleSeleccionarCaja(item.id);
                                            setSelectorCajaVisible(false);
                                        }}
                                        className="flex-1 flex-row items-center justify-between py-2"
                                    >
                                        <View>
                                            <Text className="text-sm font-medium text-[#1C1B1F]">{item.nombre}</Text>
                                            <Text className="text-xs text-[#79747E] mt-0.5">
                                                {item.estadoCaja === EstadoCaja.ABIERTA ? "Abierta" : "Cerrada"} ·{" "}
                                                {formatMoney(Number(item.saldo) || 0)}
                                            </Text>
                                        </View>
                                        {item.id === cajaSeleccionadaId && (
                                            <Ionicons name="checkmark" size={18} color="#1857B6" />
                                        )}
                                    </Pressable>
                                    <Pressable
                                        accessibilityRole="button"
                                        accessibilityLabel={`Desactivar caja ${item.nombre}`}
                                        onPress={() => confirmarDesactivacion(item)}
                                        disabled={item.estadoCaja === EstadoCaja.ABIERTA}
                                        className="ml-2 h-9 w-9 items-center justify-center disabled:opacity-30"
                                        hitSlop={8}
                                    >
                                        <Ionicons name="trash-outline" size={17} color="#B3261E" />
                                    </Pressable>
                                </View>
                            )}
                        />
                        <Pressable
                            onPress={() => {
                                setSelectorCajaVisible(false);
                                setCrearCajaVisible(true);
                            }}
                            className="flex-row items-center justify-center gap-2 border border-dashed border-[#1857B6] rounded-xl py-3 mt-2 active:bg-[#F1EEF4]"
                        >
                            <Ionicons name="add-circle-outline" size={18} color="#1857B6" />
                            <Text className="text-sm font-medium text-[#1857B6]">Crear nueva caja</Text>
                        </Pressable>
                    </View>
                </Pressable>
            </Modal>

            {/* Modal: crear caja */}
            <ModalCrearCaja
                visible={crearCajaVisible}
                onClose={() => setCrearCajaVisible(false)}
                onCrear={handleCrearCaja}
            />

            {/* Modal: abrir caja */}
            <ModalAbrirCaja
                visible={abrirCajaVisible}
                onClose={() => setAbrirCajaVisible(false)}
                onAbrir={handleAbrirCaja}
                saldoInicial={Number(caja?.saldoAnterior) || 0}
            />

            {/* Modal: corte de caja */}
            {caja && (
                <ModalCorte
                    visible={corteVisible}
                    onClose={() => setCorteVisible(false)}
                    saldoInicial={resumen.saldoInicial}
                    ventas={resumen.ventas}
                    ingresos={resumen.ingresos}
                    gastos={resumen.gastos}
                    egresos={resumen.egresos}
                    saldoEsperado={saldoEsperado}
                    onCerrarCaja={handleCerrarCaja}
                />
            )}
        </View>
    );
}

function ResumenItem({
    label,
    value,
    negativo = false,
}: {
    label: string;
    value: number;
    negativo?: boolean;
}) {
    return (
        <View className="w-1/2 pr-2">
            <Text className="text-xs text-[#79747E]">{label}</Text>
            <Text className={`text-sm font-semibold ${negativo ? "text-[#B3261E]" : "text-[#1C1B1F]"}`}>
                {negativo ? "-" : ""}
                {formatMoney(value)}
            </Text>
        </View>
    );
}

function SegmentedTabs<T extends string>({
    value,
    onChange,
    options,
}: {
    value: T;
    onChange: (v: T) => void;
    options: { value: T; label: string }[];
}) {
    return (
        <View className="flex-row bg-[#F1EEF4] rounded-xl p-1">
            {options.map((opt) => {
                const activo = opt.value === value;
                return (
                    <Pressable
                        key={opt.value}
                        onPress={() => onChange(opt.value)}
                        className={`flex-1 items-center py-2 rounded-lg ${activo ? "bg-white" : ""}`}
                    >
                        <Text
                            className={`text-sm font-medium ${activo ? "text-[#1857B6]" : "text-[#79747E]"}`}
                        >
                            {opt.label}
                        </Text>
                    </Pressable>
                );
            })}
        </View>
    );
}
