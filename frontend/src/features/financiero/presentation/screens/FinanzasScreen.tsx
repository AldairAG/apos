import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { StatusBanner } from '@/components/ui';
import { formatCurrency } from '@/helpers/FormatHelpers';
import { PALETTE } from '@/types/colors';
import {
  TipoCuenta,
  type CuentaDto,
  type FiltroFeedFinanciero,
  type MovimientoFinancieroItem,
  type RegistrarEgresoRequest,
  type RegistrarIngresoRequest,
  type RegistrarTransferenciaRequest,
  type SaveCuentaRequest,
  type TipoMovimientoRapido,
} from '../../domain/types/financiero.types';
import { useFinanzas } from '../hooks/useFinanzas';
import CuentaFormModal from '../components/CuentaFormModal';
import RegistroRapidoModal from '../components/RegistroRapidoModal';

const FILTROS: { key: FiltroFeedFinanciero; label: string }[] = [
  { key: 'TODOS', label: 'Todos' },
  { key: 'INGRESOS', label: 'Ingresos' },
  { key: 'GASTOS', label: 'Gastos' },
  { key: 'TRANSFERENCIAS', label: 'Transf.' },
];

const TIPO_ICON: Record<TipoCuenta, keyof typeof MaterialIcons.glyphMap> = {
  [TipoCuenta.FISICA]: 'payments',
  [TipoCuenta.DIGITAL]: 'account-balance',
  [TipoCuenta.DEUDA]: 'credit-card',
};

const TIPO_LABEL: Record<TipoCuenta, string> = {
  [TipoCuenta.FISICA]: 'Física',
  [TipoCuenta.DIGITAL]: 'Digital',
  [TipoCuenta.DEUDA]: 'Deuda',
};

const CARD_ELEVATION = {
  elevation: 2,
  shadowColor: '#0F172A',
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.06,
  shadowRadius: 4,
};

function formatFechaCorta(iso?: string | null): string {
  if (!iso) return 'Reciente';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Reciente';
  return date.toLocaleDateString('es-MX', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function FinanzasScreen() {
  const {
    cuentas,
    cuentaActivaId,
    cuentaActiva,
    empresaId,
    resumenSaldos,
    movimientosUnificados,
    loadingCuentas,
    loadingMovimientos,
    submitting,
    error,
    cargarCuentas,
    cargarMovimientos,
    seleccionarCuenta,
    crearCuenta,
    actualizarCuenta,
    eliminarCuenta,
    registrarEgreso,
    registrarIngreso,
    registrarTransferencia,
  } = useFinanzas();

  const [filtro, setFiltro] = useState<FiltroFeedFinanciero>('TODOS');
  const [refreshing, setRefreshing] = useState(false);

  const [registroVisible, setRegistroVisible] = useState(false);
  const [registroTab, setRegistroTab] = useState<TipoMovimientoRapido>('GASTO');
  const [cuentaModalVisible, setCuentaModalVisible] = useState(false);
  const [cuentaEditando, setCuentaEditando] = useState<CuentaDto | null>(null);

  const recargarTodo = useCallback(async () => {
    if (!empresaId) return;
    const lista = await cargarCuentas(empresaId);
    const ids = lista.map((c) => c.id);
    await cargarMovimientos(cuentaActivaId, ids);
  }, [empresaId, cargarCuentas, cargarMovimientos, cuentaActivaId]);

  useEffect(() => {
    if (!empresaId) return;
    void cargarCuentas(empresaId).then((lista) => {
      const ids = lista.map((c) => c.id);
      return cargarMovimientos(cuentaActivaId, ids);
    });
  }, [empresaId]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSelectCuenta = (id: number | null) => {
    seleccionarCuenta(id);
    void cargarMovimientos(
      id,
      cuentas.map((c) => c.id)
    );
  };

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await recargarTodo();
    } finally {
      setRefreshing(false);
    }
  };

  const abrirRegistroRapido = (tab: TipoMovimientoRapido) => {
    setRegistroTab(tab);
    setRegistroVisible(true);
  };

  const abrirNuevaCuenta = () => {
    setCuentaEditando(null);
    setCuentaModalVisible(true);
  };

  const abrirEditarCuenta = (cuenta: CuentaDto) => {
    setCuentaEditando(cuenta);
    setCuentaModalVisible(true);
  };

  const handleGuardarCuenta = async (
    payload: SaveCuentaRequest,
    editId?: number
  ) => {
    if (editId) {
      await actualizarCuenta(editId, payload);
    } else {
      await crearCuenta(payload);
    }
  };

  const handleRegistrarEgreso = async (request: RegistrarEgresoRequest) => {
    await registrarEgreso(request);
  };

  const handleRegistrarIngreso = async (request: RegistrarIngresoRequest) => {
    await registrarIngreso(request);
  };

  const handleRegistrarTransferencia = async (
    request: RegistrarTransferenciaRequest
  ) => {
    await registrarTransferencia(request);
  };

  const cuentasPorId = useMemo(() => {
    const map = new Map<number, CuentaDto>();
    cuentas.forEach((c) => map.set(c.id, c));
    return map;
  }, [cuentas]);

  const movimientosFiltrados = useMemo(() => {
    if (filtro === 'TODOS') return movimientosUnificados;
    if (filtro === 'INGRESOS') {
      return movimientosUnificados.filter((m) => m.clase === 'INGRESO');
    }
    if (filtro === 'GASTOS') {
      return movimientosUnificados.filter((m) => m.clase === 'GASTO');
    }
    return movimientosUnificados.filter((m) => m.clase === 'TRANSFERENCIA');
  }, [filtro, movimientosUnificados]);

  const renderMovimiento = (
    item: MovimientoFinancieroItem,
    index: number,
    total: number
  ) => {
    const esIngreso = item.clase === 'INGRESO';
    const esGasto = item.clase === 'GASTO';

    const iconName: keyof typeof MaterialIcons.glyphMap = esIngreso
      ? 'south-west'
      : esGasto
        ? 'north-east'
        : 'swap-horiz';

    const iconColor = esIngreso
      ? PALETTE.success
      : esGasto
        ? PALETTE.warning
        : PALETTE.primary;

    const avatarBg = esIngreso
      ? 'bg-success-container'
      : esGasto
        ? 'bg-warning-container'
        : 'bg-primary-container';

    const montoColor = esIngreso
      ? 'text-success'
      : esGasto
        ? 'text-warning'
        : 'text-primary';

    const prefijo = esIngreso ? '+' : esGasto ? '-' : '';

    let detalleCuenta = '';
    if (item.clase === 'TRANSFERENCIA') {
      const origen = item.cuentaOrigenId
        ? cuentasPorId.get(item.cuentaOrigenId)?.nombre ??
          `Cuenta #${item.cuentaOrigenId}`
        : 'Caja';
      const destino =
        cuentasPorId.get(item.cuentaDestinoId ?? 0)?.nombre ??
        `Cuenta #${item.cuentaDestinoId}`;
      detalleCuenta = `${origen} → ${destino}`;
    } else if (item.cuentaId) {
      detalleCuenta =
        cuentasPorId.get(item.cuentaId)?.nombre ?? `Cuenta #${item.cuentaId}`;
    } else {
      detalleCuenta = 'Caja';
    }

    return (
      <View key={item.key}>
        {/* M3 Two-line List Item */}
        <View className="min-h-[68px] flex-row items-center justify-between px-4 py-3">
          <View className="flex-1 flex-row items-center gap-3.5 pr-3">
            <View
              className={`h-10 w-10 items-center justify-center rounded-full ${avatarBg}`}
            >
              <MaterialIcons name={iconName} size={20} color={iconColor} />
            </View>
            <View className="flex-1">
              <Text className="text-[15px] font-medium text-ink" numberOfLines={1}>
                {item.subtipo}
              </Text>
              <Text
                className="mt-0.5 text-xs text-ink-secondary"
                numberOfLines={1}
              >
                {detalleCuenta} · {formatFechaCorta(item.createdAt)}
              </Text>
            </View>
          </View>

          <Text className={`text-[15px] font-semibold ${montoColor}`}>
            {prefijo}
            {formatCurrency(item.monto)}
          </Text>
        </View>
        {/* M3 Inset Divider */}
        {index < total - 1 ? (
          <View className="ml-[68px] h-[1px] bg-border" />
        ) : null}
      </View>
    );
  };

  return (
    <View className="flex-1 bg-surface">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 16, paddingBottom: 96, gap: 20 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={PALETTE.primary}
          />
        }
      >
        {/* M3 Elevated Hero Card — Balance Consolidado */}
        <View
          className="rounded-[28px] bg-primary p-5"
          style={{
            elevation: 3,
            shadowColor: PALETTE.primary,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.18,
            shadowRadius: 10,
          }}
        >
          <View className="flex-row items-start justify-between">
            <View className="flex-1 pr-3">
              <Text className="text-xs font-medium tracking-wider text-white/75">
                BALANCE CONSOLIDADO
              </Text>
              <Text className="mt-1 text-3xl font-bold tracking-tight text-white">
                {formatCurrency(resumenSaldos.total)}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={abrirNuevaCuenta}
              className="flex-row items-center gap-1 rounded-full bg-white/15 px-3.5 py-2 active:bg-white/25"
            >
              <MaterialIcons name="add" size={18} color="#FFFFFF" />
              <Text className="text-xs font-semibold text-white">Cuenta</Text>
            </Pressable>
          </View>

          {/* M3 Tonal Stat Pills */}
          <View className="mt-5 flex-row gap-2">
            <View className="flex-1 rounded-2xl bg-white/12 px-3 py-2.5">
              <View className="flex-row items-center gap-1">
                <MaterialIcons name="payments" size={13} color="#FFFFFF" />
                <Text className="text-[11px] font-medium text-white/80">
                  Físicas
                </Text>
              </View>
              <Text
                className="mt-1 text-sm font-semibold text-white"
                numberOfLines={1}
              >
                {formatCurrency(resumenSaldos.fisica)}
              </Text>
            </View>

            <View className="flex-1 rounded-2xl bg-white/12 px-3 py-2.5">
              <View className="flex-row items-center gap-1">
                <MaterialIcons name="account-balance" size={13} color="#FFFFFF" />
                <Text className="text-[11px] font-medium text-white/80">
                  Digitales
                </Text>
              </View>
              <Text
                className="mt-1 text-sm font-semibold text-white"
                numberOfLines={1}
              >
                {formatCurrency(resumenSaldos.digital)}
              </Text>
            </View>

            <View className="flex-1 rounded-2xl bg-white/12 px-3 py-2.5">
              <View className="flex-row items-center gap-1">
                <MaterialIcons name="credit-card" size={13} color="#FFFFFF" />
                <Text className="text-[11px] font-medium text-white/80">
                  Deudas
                </Text>
              </View>
              <Text
                className="mt-1 text-sm font-semibold text-white"
                numberOfLines={1}
              >
                {formatCurrency(resumenSaldos.deuda)}
              </Text>
            </View>
          </View>
        </View>

        {error ? <StatusBanner message={error} variant="error" /> : null}

        {/* M3 Tonal Quick Action Buttons */}
        <View className="flex-row gap-2.5">
          <Pressable
            accessibilityRole="button"
            onPress={() => abrirRegistroRapido('GASTO')}
            className="flex-1 flex-row items-center justify-center gap-1.5 rounded-full bg-warning-container py-3 active:opacity-80"
          >
            <MaterialIcons name="north-east" size={18} color={PALETTE.onWarning} />
            <Text className="text-sm font-semibold text-warning-foreground">
              Gasto
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={() => abrirRegistroRapido('INGRESO')}
            className="flex-1 flex-row items-center justify-center gap-1.5 rounded-full bg-success-container py-3 active:opacity-80"
          >
            <MaterialIcons name="south-west" size={18} color={PALETTE.onSuccess} />
            <Text className="text-sm font-semibold text-success-foreground">
              Ingreso
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={() => abrirRegistroRapido('TRANSFERENCIA')}
            className="flex-1 flex-row items-center justify-center gap-1.5 rounded-full bg-primary-container py-3 active:opacity-80"
          >
            <MaterialIcons name="swap-horiz" size={18} color={PALETTE.primary} />
            <Text className="text-sm font-semibold text-primary">Transferir</Text>
          </Pressable>
        </View>

        {/* Sección Cuentas — M3 Elevated Cards Carousel */}
        <View>
          <View className="mb-3 flex-row items-center justify-between px-0.5">
            <Text className="text-base font-semibold text-ink">
              Cuentas ({cuentas.length})
            </Text>
            {cuentaActiva ? (
              <Pressable
                onPress={() => handleSelectCuenta(null)}
                className="rounded-full px-2.5 py-1 active:bg-primary-container/50"
              >
                <Text className="text-xs font-semibold text-primary">
                  Mostrar todas
                </Text>
              </Pressable>
            ) : null}
          </View>

          {loadingCuentas && cuentas.length === 0 ? (
            <View className="items-center py-6">
              <ActivityIndicator color={PALETTE.primary} />
            </View>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 12, paddingVertical: 2 }}
            >
              {/* Card Todas */}
              <Pressable
                onPress={() => handleSelectCuenta(null)}
                style={CARD_ELEVATION}
                className={`w-36 justify-between rounded-2xl p-4 ${
                  cuentaActivaId === null
                    ? 'border-[1.5px] border-primary bg-primary-container/55'
                    : 'border border-border bg-surface-card'
                }`}
              >
                <View className="flex-row items-center justify-between">
                  <View className="h-9 w-9 items-center justify-center rounded-full bg-primary/10">
                    <MaterialIcons
                      name="account-balance-wallet"
                      size={18}
                      color={PALETTE.primary}
                    />
                  </View>
                  {cuentaActivaId === null ? (
                    <MaterialIcons
                      name="check-circle"
                      size={18}
                      color={PALETTE.primary}
                    />
                  ) : null}
                </View>
                <View className="mt-4">
                  <Text className="text-xs font-medium text-ink-secondary">
                    Todas
                  </Text>
                  <Text
                    className="mt-0.5 text-base font-bold text-ink"
                    numberOfLines={1}
                  >
                    {formatCurrency(resumenSaldos.total)}
                  </Text>
                </View>
              </Pressable>

              {/* Cards por cuenta */}
              {cuentas.map((cuenta) => {
                const selected = cuentaActivaId === cuenta.id;
                return (
                  <Pressable
                    key={cuenta.id}
                    onPress={() => handleSelectCuenta(cuenta.id)}
                    style={CARD_ELEVATION}
                    className={`w-48 justify-between rounded-2xl p-4 ${
                      selected
                        ? 'border-[1.5px] border-primary bg-primary-container/55'
                        : 'border border-border bg-surface-card'
                    }`}
                  >
                    <View className="flex-row items-center justify-between">
                      <View className="flex-row items-center gap-1 rounded-lg bg-surface-muted px-2 py-1">
                        <MaterialIcons
                          name={TIPO_ICON[cuenta.tipo]}
                          size={13}
                          color={PALETTE.inkSecondary}
                        />
                        <Text className="text-[11px] font-medium text-ink-secondary">
                          {TIPO_LABEL[cuenta.tipo]}
                        </Text>
                      </View>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`Editar cuenta ${cuenta.nombre}`}
                        onPress={() => abrirEditarCuenta(cuenta)}
                        hitSlop={8}
                        className="h-8 w-8 items-center justify-center rounded-full active:bg-surface-muted"
                      >
                        <MaterialIcons
                          name="edit"
                          size={16}
                          color={PALETTE.inkSecondary}
                        />
                      </Pressable>
                    </View>

                    <View className="mt-4">
                      <View className="flex-row items-center gap-1">
                        <Text
                          className="flex-1 text-sm font-semibold text-ink"
                          numberOfLines={1}
                        >
                          {cuenta.nombre}
                        </Text>
                        {cuenta.cuentaDestino ? (
                          <MaterialIcons
                            name="star"
                            size={14}
                            color={PALETTE.warning}
                          />
                        ) : null}
                      </View>
                      <Text
                        className="mt-0.5 text-base font-bold text-primary"
                        numberOfLines={1}
                      >
                        {formatCurrency(Number(cuenta.saldo ?? 0))}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}

              {/* Outlined Card Nueva Cuenta */}
              <Pressable
                onPress={abrirNuevaCuenta}
                className="w-36 items-center justify-center rounded-2xl border border-dashed border-border-strong bg-surface-card p-4 active:bg-surface-muted"
              >
                <View className="h-10 w-10 items-center justify-center rounded-full bg-primary-container">
                  <MaterialIcons name="add" size={22} color={PALETTE.primary} />
                </View>
                <Text className="mt-2 text-xs font-semibold text-primary">
                  Nueva cuenta
                </Text>
              </Pressable>
            </ScrollView>
          )}
        </View>

        {/* Feed de Movimientos — M3 Segmented Filter + Grouped List Card */}
        <View className="gap-3">
          <View className="flex-row items-center justify-between px-0.5">
            <Text className="text-base font-semibold text-ink">
              Movimientos{' '}
              {cuentaActiva ? `· ${cuentaActiva.nombre}` : ''}
            </Text>
            <Text className="text-xs font-medium text-ink-secondary">
              {movimientosFiltrados.length} registros
            </Text>
          </View>

          {/* M3 Segmented Button para filtros */}
          <View className="flex-row overflow-hidden rounded-full border border-border-strong bg-surface-card">
            {FILTROS.map((item, idx) => {
              const active = filtro === item.key;
              return (
                <Pressable
                  key={item.key}
                  onPress={() => setFiltro(item.key)}
                  className={`flex-1 flex-row items-center justify-center gap-1 py-2 ${
                    idx > 0 ? 'border-l border-border-strong' : ''
                  } ${
                    active
                      ? 'bg-primary-container'
                      : 'bg-surface-card active:bg-surface-muted'
                  }`}
                >
                  {active ? (
                    <MaterialIcons
                      name="check"
                      size={14}
                      color={PALETTE.primary}
                    />
                  ) : null}
                  <Text
                    className={`text-xs font-semibold ${
                      active ? 'text-primary' : 'text-ink-secondary'
                    }`}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {loadingMovimientos ? (
            <View className="items-center py-8">
              <ActivityIndicator color={PALETTE.primary} />
              <Text className="mt-2 text-xs text-ink-secondary">
                Cargando movimientos...
              </Text>
            </View>
          ) : movimientosFiltrados.length === 0 ? (
            <View
              style={CARD_ELEVATION}
              className="items-center rounded-2xl border border-border bg-surface-card px-6 py-10"
            >
              <View className="h-12 w-12 items-center justify-center rounded-full bg-surface-muted">
                <MaterialIcons
                  name="receipt-long"
                  size={24}
                  color={PALETTE.inkMuted}
                />
              </View>
              <Text className="mt-3 text-sm font-semibold text-ink">
                Sin movimientos registrados
              </Text>
              <Text className="mt-1 text-center text-xs text-ink-secondary">
                Registra un gasto, ingreso o transferencia desde los accesos
                rápidos o el botón flotante.
              </Text>
            </View>
          ) : (
            <View
              style={CARD_ELEVATION}
              className="overflow-hidden rounded-2xl border border-border bg-surface-card"
            >
              {movimientosFiltrados.map((item, idx) =>
                renderMovimiento(item, idx, movimientosFiltrados.length)
              )}
            </View>
          )}
        </View>
      </ScrollView>

      {/* M3 Extended FAB */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Registrar movimiento rápido"
        onPress={() => abrirRegistroRapido('GASTO')}
        className="absolute bottom-5 right-5 flex-row items-center gap-2 rounded-2xl bg-primary px-5 py-3.5 active:bg-primary-hover"
        style={{
          elevation: 6,
          shadowColor: PALETTE.primary,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 8,
        }}
      >
        <MaterialIcons name="add" size={22} color="#FFFFFF" />
        <Text className="text-sm font-semibold tracking-wide text-white">
          Movimiento
        </Text>
      </Pressable>

      {/* Modales Material 3 */}
      <RegistroRapidoModal
        visible={registroVisible}
        initialTab={registroTab}
        cuentas={cuentas}
        cuentaPreseleccionadaId={cuentaActivaId}
        submitting={submitting}
        onClose={() => setRegistroVisible(false)}
        onRegistrarEgreso={handleRegistrarEgreso}
        onRegistrarIngreso={handleRegistrarIngreso}
        onRegistrarTransferencia={handleRegistrarTransferencia}
      />

      {empresaId ? (
        <CuentaFormModal
          visible={cuentaModalVisible}
          cuenta={cuentaEditando}
          empresaId={empresaId}
          submitting={submitting}
          onClose={() => setCuentaModalVisible(false)}
          onSubmit={handleGuardarCuenta}
          onDelete={async (id) => {
            await eliminarCuenta(id);
          }}
        />
      ) : null}
    </View>
  );
}
