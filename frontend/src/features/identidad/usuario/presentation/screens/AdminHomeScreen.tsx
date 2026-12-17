import PieCard from '@/components/graficas/PieCard';
import { AppButton, StatusBanner } from '@/components/ui';
import type { CuentaDto } from '@/features/cuenta/domain/types/cuenta.types';
import { useCuenta } from '@/features/cuenta/presentation/hook/useCuenta';
import { useAuth } from '@/features/identidad/auth/presentation/hooks/useAuth';
import { useEmpresa } from '@/features/identidad/empresa/presentation/hooks/useEmpresa';
import { TipoMovimiento } from '@/features/movimiento/domain/enum/TipoMovimiento';
import { useMovimientos } from '@/features/movimiento/presentation/hook/useMovimientos';
import { buildPieData, formatCurrency } from '@/helpers/FormatHelpers';
import { ROUTES } from '@/routes/routes';
import {
  CHART_PALETTE_GASTOS,
  CHART_PALETTE_INGRESOS,
  PALETTE,
} from '@/types/colors';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { useUsuario } from '../hooks/useUsuario';

const AdminHomeScreen = () => {
  const { obtenerUsuarioActual, desactivarUsuarioActual, loading, usuario } =
    useUsuario();
  const { isAuthenticated, logout } = useAuth();
  const { desactivarEmpresaActual } = useEmpresa();
  const { movimientos, error, findByDate } = useMovimientos();
  const { desactivarCuenta } = useCuenta();

  const [cuentaSeleccionada, setCuentaSeleccionada] =
    useState<CuentaDto | null>(null);
  const [selectorCuentaVisible, setSelectorCuentaVisible] = useState(false);

  useEffect(() => {
    const fetchObtenerUsuario = async () => {
      if (!isAuthenticated) {
        router.replace(ROUTES.LOGIN);
        return;
      }

      try {
        const result = await obtenerUsuarioActual();
        if (!result.empresa) {
          router.replace(ROUTES.ADMIN.EMPRESA.CREAR);
        }
      } catch {
        // El error queda reflejado en el estado del slice
      }
    };
    void fetchObtenerUsuario();
  }, [isAuthenticated, obtenerUsuarioActual]);

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    findByDate(`${today}T00:00:00`);
  }, [findByDate]);

  const confirmarDesactivacionCuenta = (cuenta: CuentaDto) => {
    Alert.alert('Desactivar cuenta', `¿Desactivar ${cuenta.nombre}?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Desactivar',
        style: 'destructive',
        onPress: () => {
          void desactivarCuenta(cuenta.id)
            .then(() => {
              if (cuentaSeleccionada?.id === cuenta.id) {
                setCuentaSeleccionada(null);
              }
            })
            .catch((cause: unknown) =>
              Alert.alert(
                'No se pudo desactivar',
                typeof cause === 'string'
                  ? cause
                  : 'Intenta nuevamente más tarde.'
              )
            );
        },
      },
    ]);
  };

  const confirmarDesactivacionUsuario = () => {
    Alert.alert(
      'Desactivar usuario',
      'Tu acceso se desactivará y tendrás que cerrar sesión.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Desactivar usuario',
          style: 'destructive',
          onPress: () => {
            void desactivarUsuarioActual()
              .then(async () => {
                await logout();
                router.replace(ROUTES.LOGIN);
              })
              .catch((cause: unknown) =>
                Alert.alert(
                  'No se pudo desactivar',
                  typeof cause === 'string'
                    ? cause
                    : 'Intenta nuevamente más tarde.'
                )
              );
          },
        },
      ]
    );
  };

  const confirmarDesactivacionEmpresa = () => {
    Alert.alert(
      'Desactivar empresa',
      'La empresa dejará de estar disponible para todos sus usuarios.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Desactivar empresa',
          style: 'destructive',
          onPress: () => {
            void desactivarEmpresaActual()
              .then(async () => {
                await logout();
                router.replace(ROUTES.LOGIN);
              })
              .catch((cause: unknown) =>
                Alert.alert(
                  'No se pudo desactivar',
                  typeof cause === 'string'
                    ? cause
                    : 'Intenta nuevamente más tarde.'
                )
              );
          },
        },
      ]
    );
  };

  const movimientosDelDia = useMemo(() => {
    return movimientos.filter(
      (m) =>
        cuentaSeleccionada === null || m.cuentaId === cuentaSeleccionada?.id
    );
  }, [cuentaSeleccionada, movimientos]);

  const gastos = useMemo(
    () => movimientosDelDia.filter((m) => m.tipo === TipoMovimiento.EGRESO),
    [movimientosDelDia]
  );
  const ingresos = useMemo(
    () => movimientosDelDia.filter((m) => m.tipo === TipoMovimiento.INGRESO),
    [movimientosDelDia]
  );

  const totalGastos = gastos.reduce((sum, m) => sum + m.monto, 0);
  const totalIngresos = ingresos.reduce((sum, m) => sum + m.monto, 0);
  const balance = totalIngresos - totalGastos;

  const dataGastos = useMemo(
    () => buildPieData(gastos, CHART_PALETTE_GASTOS),
    [gastos]
  );
  const dataIngresos = useMemo(
    () => buildPieData(ingresos, CHART_PALETTE_INGRESOS),
    [ingresos]
  );

  const cuentas = usuario?.empresa?.cuentas ?? [];

  const saldoMostrado = cuentaSeleccionada
    ? Number(cuentaSeleccionada.saldo || 0)
    : cuentas.reduce((total, cuenta) => total + Number(cuenta.saldo || 0), 0);

  if (loading && !usuario) {
    return (
      <View className="flex-1 items-center justify-center bg-surface">
        <ActivityIndicator size="large" color={PALETTE.primary} />
        <Text className="mt-3 text-sm font-medium text-ink-secondary">
          Cargando panel de operación...
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-surface">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 16, paddingBottom: 36, gap: 16 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Cabecera de identidad */}
        <View className="rounded-3xl bg-primary p-5">
          <View className="flex-row items-center justify-between">
            <View className="flex-1 pr-3">
              <Text className="text-xs font-semibold uppercase tracking-wider text-white/75">
                {usuario?.empresa?.nombre || 'Mi operación'}
              </Text>
              <Text className="mt-0.5 text-xl font-bold text-white">
                {usuario?.nombre
                  ? `Hola, ${usuario.nombre}`
                  : usuario?.email || 'Panel administrativo'}
              </Text>
            </View>
            {usuario?.rol && (
              <View className="rounded-full bg-white/15 px-3 py-1">
                <Text className="text-xs font-semibold text-white">
                  {String(usuario.rol).replace(/^ROLE_/, '')}
                </Text>
              </View>
            )}
          </View>

          {/* Selector de cuenta integrado */}
          <Pressable
            accessibilityRole="button"
            onPress={() => setSelectorCuentaVisible(true)}
            className="mt-4 flex-row items-center justify-between rounded-2xl bg-white/12 border border-white/15 px-4 py-3 active:bg-white/20"
          >
            <View className="flex-row items-center gap-2.5">
              <View className="h-9 w-9 items-center justify-center rounded-xl bg-white/15">
                <Ionicons
                  name="wallet-outline"
                  size={18}
                  color={PALETTE.onPrimary}
                />
              </View>
              <View>
                <Text className="text-xs text-white/75">Cuenta activa</Text>
                <Text className="text-sm font-semibold text-white">
                  {cuentaSeleccionada?.nombre || 'Todas las cuentas'}
                </Text>
              </View>
            </View>

            <View className="flex-row items-center gap-2">
              <View className="rounded-full bg-success-container px-2.5 py-1">
                <Text className="text-xs font-bold text-success-foreground">
                  {formatCurrency(saldoMostrado)}
                </Text>
              </View>
              <Ionicons
                name="chevron-down"
                size={18}
                color={PALETTE.onPrimary}
              />
            </View>
          </Pressable>
        </View>

        {error ? <StatusBanner message={error} variant="error" /> : null}

        {/* KPIs diarios */}
        <View className="flex-row gap-3">
          <View className="flex-1 rounded-2xl border border-success/20 bg-success-container/60 p-4">
            <View className="mb-1.5 flex-row items-center gap-1.5">
              <Ionicons
                name="arrow-up-circle"
                size={17}
                color={PALETTE.success}
              />
              <Text className="text-xs font-semibold text-success-foreground">
                Ingresos hoy
              </Text>
            </View>
            <Text className="text-xl font-bold text-ink">
              {formatCurrency(totalIngresos)}
            </Text>
          </View>

          <View className="flex-1 rounded-2xl border border-warning/25 bg-warning-container/70 p-4">
            <View className="mb-1.5 flex-row items-center gap-1.5">
              <Ionicons
                name="arrow-down-circle"
                size={17}
                color={PALETTE.warning}
              />
              <Text className="text-xs font-semibold text-warning-foreground">
                Gastos hoy
              </Text>
            </View>
            <Text className="text-xl font-bold text-ink">
              {formatCurrency(totalGastos)}
            </Text>
          </View>
        </View>

        {/* Balance neto del día */}
        <View className="flex-row items-center justify-between rounded-2xl border border-border bg-surface-card px-4 py-3.5">
          <View className="flex-row items-center gap-2">
            <Ionicons
              name="pulse-outline"
              size={18}
              color={balance >= 0 ? PALETTE.primary : PALETTE.danger}
            />
            <Text className="text-sm font-medium text-ink-secondary">
              Balance neto del día
            </Text>
          </View>
          <Text
            className={`text-base font-bold ${
              balance >= 0 ? 'text-primary' : 'text-danger'
            }`}
          >
            {balance >= 0 ? '+' : ''}
            {formatCurrency(balance)}
          </Text>
        </View>

        {/* Acciones rápidas */}
        <View className="gap-2.5">
          <View className="flex-row gap-3">
            <AppButton
              title="Ingreso"
              leftIcon="add"
              onPress={() =>
                router.push(ROUTES.ADMIN.MOVIMIENTOS.CREAR_INGRESO as any)
              }
              className="flex-1"
            />
            <Pressable
              accessibilityRole="button"
              onPress={() =>
                router.push(ROUTES.ADMIN.MOVIMIENTOS.CREAR_GASTO as any)
              }
              className="min-h-[48px] flex-1 flex-row items-center justify-center gap-2 rounded-xl border border-warning bg-warning-container/40 px-4 py-3 active:opacity-80"
            >
              <Ionicons name="remove" size={18} color={PALETTE.warning} />
              <Text className="text-sm font-semibold text-warning-foreground">
                Gasto
              </Text>
            </Pressable>
          </View>

          <View className="flex-row gap-3">
            <AppButton
              title="Finanzas y cuentas"
              variant="outline"
              leftIcon="wallet-outline"
              onPress={() => router.push(ROUTES.ADMIN.FINANZAS.PANEL as any)}
              className="flex-1"
            />
            <AppButton
              title="Comprar material"
              variant="outline"
              leftIcon="cart-outline"
              onPress={() =>
                router.push(
                  `${ROUTES.ADMIN.MOVIMIENTOS.CREAR_COMPRA}${
                    cuentaSeleccionada ? `?cuentaId=${cuentaSeleccionada.id}` : ''
                  }` as any
                )
              }
              className="flex-1"
            />
          </View>
        </View>

        {/* Gráficas */}
        <PieCard
          titulo="Gastos por categoría"
          total={totalGastos}
          data={dataGastos}
          colorTotal={PALETTE.warning}
          vacio="Aún no registras gastos hoy."
        />
        <PieCard
          titulo="Ingresos por categoría"
          total={totalIngresos}
          data={dataIngresos}
          colorTotal={PALETTE.success}
          vacio="Aún no registras ingresos hoy."
        />

        {/* Zona de administración */}
        <View className="rounded-2xl border border-danger/25 bg-surface-card p-4">
          <Text className="mb-2 text-xs font-bold uppercase tracking-wider text-danger">
            Zona de administración
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={confirmarDesactivacionUsuario}
            className="flex-row items-center justify-between rounded-xl px-2 py-3 active:bg-danger-container/40"
          >
            <View className="flex-row items-center gap-2.5">
              <Ionicons
                name="person-remove-outline"
                size={18}
                color={PALETTE.danger}
              />
              <Text className="text-sm font-medium text-danger">
                Desactivar mi usuario
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={16}
              color={PALETTE.danger}
            />
          </Pressable>

          {(usuario?.rol === 'ADMINISTRADOR' ||
            usuario?.rol === 'ROLE_ADMINISTRADOR') && (
            <Pressable
              accessibilityRole="button"
              onPress={confirmarDesactivacionEmpresa}
              className="mt-1 flex-row items-center justify-between border-t border-border px-2 pb-1 pt-3 active:bg-danger-container/40"
            >
              <View className="flex-row items-center gap-2.5">
                <Ionicons
                  name="business-outline"
                  size={18}
                  color={PALETTE.danger}
                />
                <Text className="text-sm font-medium text-danger">
                  Desactivar empresa
                </Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={16}
                color={PALETTE.danger}
              />
            </Pressable>
          )}
        </View>
      </ScrollView>

      {/* Selector de cuenta (bottom sheet modal) */}
      <Modal
        visible={selectorCuentaVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectorCuentaVisible(false)}
      >
        <Pressable
          className="flex-1 justify-end bg-secondary/50"
          onPress={() => setSelectorCuentaVisible(false)}
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            className="rounded-t-3xl bg-surface-card pb-8"
          >
            <View className="flex-row items-center justify-between border-b border-border px-5 py-4">
              <Text className="text-base font-bold text-ink">
                Seleccionar cuenta
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => setSelectorCuentaVisible(false)}
                className="h-8 w-8 items-center justify-center rounded-full active:bg-surface-muted"
              >
                <Ionicons name="close" size={20} color={PALETTE.ink} />
              </Pressable>
            </View>

            <Pressable
              onPress={() => {
                setCuentaSeleccionada(null);
                setSelectorCuentaVisible(false);
              }}
              className="flex-row items-center justify-between px-5 py-4 active:bg-surface-muted"
            >
              <View className="flex-row items-center gap-3">
                <View className="h-9 w-9 items-center justify-center rounded-xl bg-primary-container">
                  <Ionicons
                    name="wallet-outline"
                    size={18}
                    color={PALETTE.primary}
                  />
                </View>
                <Text className="text-sm font-semibold text-ink">
                  Todas las cuentas
                </Text>
              </View>
              {cuentaSeleccionada === null && (
                <Ionicons
                  name="checkmark-circle"
                  size={20}
                  color={PALETTE.primary}
                />
              )}
            </Pressable>

            {cuentas.length > 0 && <View className="mx-5 h-[1px] bg-border" />}

            {cuentas.length === 0 ? (
              <View className="items-center px-5 py-8">
                <Ionicons
                  name="wallet-outline"
                  size={32}
                  color={PALETTE.inkMuted}
                />
                <Text className="mt-2 text-center text-sm text-ink-secondary">
                  No tienes cuentas registradas todavía.
                </Text>
              </View>
            ) : (
              cuentas.map((cuenta) => (
                <View
                  key={cuenta.id}
                  className="flex-row items-center px-5 py-1"
                >
                  <Pressable
                    onPress={() => {
                      setCuentaSeleccionada(cuenta);
                      setSelectorCuentaVisible(false);
                    }}
                    className="flex-1 flex-row items-center justify-between py-3 active:opacity-70"
                  >
                    <View>
                      <Text className="text-sm font-semibold text-ink">
                        {cuenta.nombre}
                      </Text>
                      <Text className="text-xs text-ink-secondary">
                        Saldo: {formatCurrency(Number(cuenta.saldo || 0))}
                      </Text>
                    </View>
                    {cuenta.id === cuentaSeleccionada?.id && (
                      <Ionicons
                        name="checkmark-circle"
                        size={20}
                        color={PALETTE.primary}
                      />
                    )}
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Desactivar cuenta ${cuenta.nombre}`}
                    onPress={() => confirmarDesactivacionCuenta(cuenta)}
                    className="ml-2 h-9 w-9 items-center justify-center rounded-full active:bg-danger-container"
                    hitSlop={8}
                  >
                    <Ionicons
                      name="trash-outline"
                      size={18}
                      color={PALETTE.danger}
                    />
                  </Pressable>
                </View>
              ))
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
};

export default AdminHomeScreen;
