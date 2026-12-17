import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { StatusBanner } from '@/components/ui';
import { formatCurrency } from '@/helpers/FormatHelpers';
import { PALETTE } from '@/types/colors';
import {
  TIPO_EGRESO_LABELS,
  TIPO_INGRESO_LABELS,
  TipoEgreso,
  TipoIngreso,
  type CuentaDto,
  type RegistrarEgresoRequest,
  type RegistrarIngresoRequest,
  type RegistrarTransferenciaRequest,
  type TipoMovimientoRapido,
} from '../../domain/types/financiero.types';

interface RegistroRapidoModalProps {
  visible: boolean;
  initialTab?: TipoMovimientoRapido;
  cuentas: CuentaDto[];
  cuentaPreseleccionadaId?: number | null;
  submitting: boolean;
  onClose: () => void;
  onRegistrarEgreso: (request: RegistrarEgresoRequest) => Promise<void>;
  onRegistrarIngreso: (request: RegistrarIngresoRequest) => Promise<void>;
  onRegistrarTransferencia: (
    request: RegistrarTransferenciaRequest
  ) => Promise<void>;
}

const TABS: {
  key: TipoMovimientoRapido;
  label: string;
  icon: keyof typeof MaterialIcons.glyphMap;
}[] = [
  { key: 'GASTO', label: 'Gasto', icon: 'north-east' },
  { key: 'INGRESO', label: 'Ingreso', icon: 'south-west' },
  { key: 'TRANSFERENCIA', label: 'Transferir', icon: 'swap-horiz' },
];

const EGRESO_SUBTIPOS: TipoEgreso[] = [
  TipoEgreso.GASTO,
  TipoEgreso.COMPRA,
  TipoEgreso.SALIDA,
];

const INGRESO_SUBTIPOS: TipoIngreso[] = [
  TipoIngreso.ENTRADA,
  TipoIngreso.VENTA,
];

const QUICK_AMOUNTS = [50, 100, 200, 500];

export default function RegistroRapidoModal({
  visible,
  initialTab = 'GASTO',
  cuentas,
  cuentaPreseleccionadaId,
  submitting,
  onClose,
  onRegistrarEgreso,
  onRegistrarIngreso,
  onRegistrarTransferencia,
}: RegistroRapidoModalProps) {
  const [tab, setTab] = useState<TipoMovimientoRapido>(initialTab);
  const [monto, setMonto] = useState('');
  const [tipoEgreso, setTipoEgreso] = useState<TipoEgreso>(TipoEgreso.GASTO);
  const [tipoIngreso, setTipoIngreso] = useState<TipoIngreso>(
    TipoIngreso.ENTRADA
  );
  const [cuentaId, setCuentaId] = useState<number | null>(null);
  const [cuentaDestinoId, setCuentaDestinoId] = useState<number | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  const defaultCuentaId = useMemo(() => {
    if (
      cuentaPreseleccionadaId &&
      cuentas.some((c) => c.id === cuentaPreseleccionadaId)
    ) {
      return cuentaPreseleccionadaId;
    }
    return cuentas[0]?.id ?? null;
  }, [cuentaPreseleccionadaId, cuentas]);

  useEffect(() => {
    if (visible) {
      setTab(initialTab);
      setMonto('');
      setTipoEgreso(TipoEgreso.GASTO);
      setTipoIngreso(TipoIngreso.ENTRADA);
      setLocalError(null);
      setCuentaId(defaultCuentaId);

      const otraCuenta =
        cuentas.find((c) => c.id !== defaultCuentaId && c.cuentaDestino) ??
        cuentas.find((c) => c.id !== defaultCuentaId) ??
        null;
      setCuentaDestinoId(otraCuenta?.id ?? null);
    }
  }, [visible, initialTab, defaultCuentaId, cuentas]);

  const handleSumarMonto = (delta: number) => {
    const actual = Number(monto.replace(',', '.')) || 0;
    setMonto(String(actual + delta));
  };

  const handleSwapCuentas = () => {
    setCuentaId(cuentaDestinoId);
    setCuentaDestinoId(cuentaId);
  };

  const handleSubmit = async () => {
    setLocalError(null);
    const montoNum = Number(monto.replace(',', '.'));
    if (Number.isNaN(montoNum) || montoNum <= 0) {
      setLocalError('Ingresa un monto mayor a 0.');
      return;
    }

    try {
      if (tab === 'GASTO') {
        if (!cuentaId) {
          setLocalError('Selecciona una cuenta para el gasto.');
          return;
        }
        await onRegistrarEgreso({
          tipoEgreso,
          monto: montoNum,
          cuentaId,
        });
      } else if (tab === 'INGRESO') {
        if (!cuentaId) {
          setLocalError('Selecciona una cuenta para el ingreso.');
          return;
        }
        await onRegistrarIngreso({
          tipoIngreso,
          monto: montoNum,
          cuentaId,
        });
      } else {
        if (!cuentaId || !cuentaDestinoId) {
          setLocalError('Selecciona cuenta de origen y destino.');
          return;
        }
        if (cuentaId === cuentaDestinoId) {
          setLocalError('La cuenta de origen y destino deben ser diferentes.');
          return;
        }
        await onRegistrarTransferencia({
          monto: montoNum,
          cuentaOrigenId: cuentaId,
          cuentaDestinoId,
        });
      }

      onClose();
    } catch (cause: unknown) {
      setLocalError(
        typeof cause === 'string'
          ? cause
          : cause instanceof Error
            ? cause.message
            : 'No se pudo registrar el movimiento.'
      );
    }
  };

  const tonalSurface =
    tab === 'INGRESO'
      ? 'bg-success-container/45 border-success/25'
      : tab === 'GASTO'
        ? 'bg-warning-container/45 border-warning/25'
        : 'bg-primary-container/45 border-primary/25';

  const filledBtnBg =
    tab === 'INGRESO'
      ? 'bg-success'
      : tab === 'GASTO'
        ? 'bg-warning'
        : 'bg-primary';

  const submitLabel =
    tab === 'INGRESO'
      ? 'Registrar ingreso'
      : tab === 'GASTO'
        ? 'Registrar gasto'
        : 'Confirmar transferencia';

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1 justify-end bg-secondary/50"
      >
        <Pressable className="flex-1" onPress={onClose} />

        {/* Material 3 Modal Bottom Sheet */}
        <View
          className="max-h-[92%] rounded-t-[28px] bg-surface-card pb-6"
          style={{
            elevation: 8,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: -4 },
            shadowOpacity: 0.12,
            shadowRadius: 12,
          }}
        >
          {/* M3 Drag Handle */}
          <View className="items-center pt-3 pb-1">
            <View className="h-1 w-9 rounded-full bg-border-strong" />
          </View>

          {/* Header */}
          <View className="flex-row items-center justify-between px-6 py-3">
            <View>
              <Text className="text-xl font-semibold text-ink">
                Nuevo movimiento
              </Text>
              <Text className="text-xs text-ink-secondary">
                Registro rápido en un solo paso
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Cerrar"
              onPress={onClose}
              className="h-10 w-10 items-center justify-center rounded-full active:bg-surface-muted"
            >
              <MaterialIcons name="close" size={22} color={PALETTE.inkSecondary} />
            </Pressable>
          </View>

          <View className="h-[1px] bg-border" />

          <ScrollView
            contentContainerStyle={{ padding: 24, gap: 20 }}
            keyboardShouldPersistTaps="handled"
          >
            {/* Material 3 Segmented Button */}
            <View className="flex-row overflow-hidden rounded-full border border-border-strong bg-surface-card">
              {TABS.map((item, idx) => {
                const active = tab === item.key;
                return (
                  <Pressable
                    key={item.key}
                    onPress={() => {
                      setTab(item.key);
                      setLocalError(null);
                    }}
                    className={`flex-1 flex-row items-center justify-center gap-1.5 py-2.5 ${
                      idx > 0 ? 'border-l border-border-strong' : ''
                    } ${
                      active
                        ? 'bg-primary-container'
                        : 'bg-surface-card active:bg-surface-muted'
                    }`}
                  >
                    <MaterialIcons
                      name={active ? 'check' : item.icon}
                      size={16}
                      color={active ? PALETTE.primary : PALETTE.inkSecondary}
                    />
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

            {localError ? (
              <StatusBanner message={localError} variant="error" />
            ) : null}

            {/* M3 Tonal Amount Card */}
            <View
              className={`items-center rounded-[24px] border px-4 py-5 ${tonalSurface}`}
            >
              <Text className="text-xs font-medium tracking-wide text-ink-secondary">
                Monto (MXN)
              </Text>
              <View className="mt-1 flex-row items-center justify-center">
                <Text className="mr-1 text-3xl font-semibold text-ink-secondary">
                  $
                </Text>
                <TextInput
                  value={monto}
                  onChangeText={setMonto}
                  keyboardType="decimal-pad"
                  placeholder="0.00"
                  placeholderTextColor={PALETTE.inkMuted}
                  autoFocus
                  className="min-w-[130px] text-center text-4xl font-bold text-ink"
                />
              </View>

              {/* M3 Assist Chips para montos rápidos */}
              <View className="mt-3.5 flex-row gap-2">
                {QUICK_AMOUNTS.map((amount) => (
                  <Pressable
                    key={amount}
                    onPress={() => handleSumarMonto(amount)}
                    className="rounded-lg border border-border bg-surface-card px-3 py-1.5 active:bg-surface-muted"
                  >
                    <Text className="text-xs font-medium text-ink">
                      +${amount}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            {/* M3 Filter Chips para Subtipo */}
            {tab === 'GASTO' ? (
              <View>
                <Text className="mb-2 text-xs font-semibold tracking-wide text-ink-secondary">
                  Tipo de egreso
                </Text>
                <View className="flex-row gap-2">
                  {EGRESO_SUBTIPOS.map((item) => {
                    const active = tipoEgreso === item;
                    return (
                      <Pressable
                        key={item}
                        onPress={() => setTipoEgreso(item)}
                        className={`flex-1 flex-row items-center justify-center gap-1 rounded-lg border py-2.5 ${
                          active
                            ? 'border-warning bg-warning-container'
                            : 'border-border-strong bg-surface-card active:bg-surface-muted'
                        }`}
                      >
                        {active ? (
                          <MaterialIcons
                            name="check"
                            size={15}
                            color={PALETTE.onWarning}
                          />
                        ) : null}
                        <Text
                          className={`text-xs font-semibold ${
                            active
                              ? 'text-warning-foreground'
                              : 'text-ink-secondary'
                          }`}
                        >
                          {TIPO_EGRESO_LABELS[item]}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ) : null}

            {tab === 'INGRESO' ? (
              <View>
                <Text className="mb-2 text-xs font-semibold tracking-wide text-ink-secondary">
                  Tipo de ingreso
                </Text>
                <View className="flex-row gap-2">
                  {INGRESO_SUBTIPOS.map((item) => {
                    const active = tipoIngreso === item;
                    return (
                      <Pressable
                        key={item}
                        onPress={() => setTipoIngreso(item)}
                        className={`flex-1 flex-row items-center justify-center gap-1 rounded-lg border py-2.5 ${
                          active
                            ? 'border-success bg-success-container'
                            : 'border-border-strong bg-surface-card active:bg-surface-muted'
                        }`}
                      >
                        {active ? (
                          <MaterialIcons
                            name="check"
                            size={15}
                            color={PALETTE.onSuccess}
                          />
                        ) : null}
                        <Text
                          className={`text-xs font-semibold ${
                            active
                              ? 'text-success-foreground'
                              : 'text-ink-secondary'
                          }`}
                        >
                          {TIPO_INGRESO_LABELS[item]}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ) : null}

            {/* M3 Input/Filter Chips para Cuentas */}
            {cuentas.length === 0 ? (
              <StatusBanner
                message="Crea al menos una cuenta para registrar movimientos."
                variant="warning"
              />
            ) : tab !== 'TRANSFERENCIA' ? (
              <View>
                <Text className="mb-2 text-xs font-semibold tracking-wide text-ink-secondary">
                  Cuenta
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ gap: 8 }}
                >
                  {cuentas.map((c) => {
                    const active = cuentaId === c.id;
                    return (
                      <Pressable
                        key={c.id}
                        onPress={() => setCuentaId(c.id)}
                        className={`flex-row items-center gap-2 rounded-xl border px-3.5 py-2.5 ${
                          active
                            ? 'border-primary bg-primary-container'
                            : 'border-border-strong bg-surface-card active:bg-surface-muted'
                        }`}
                      >
                        {active ? (
                          <MaterialIcons
                            name="check"
                            size={16}
                            color={PALETTE.primary}
                          />
                        ) : null}
                        <View>
                          <Text
                            className={`text-sm font-semibold ${
                              active ? 'text-primary' : 'text-ink'
                            }`}
                          >
                            {c.nombre}
                          </Text>
                          <Text className="text-[11px] text-ink-secondary">
                            {formatCurrency(Number(c.saldo ?? 0))}
                          </Text>
                        </View>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>
            ) : (
              <View className="gap-3">
                <View>
                  <Text className="mb-2 text-xs font-semibold tracking-wide text-ink-secondary">
                    Cuenta origen
                  </Text>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ gap: 8 }}
                  >
                    {cuentas.map((c) => {
                      const active = cuentaId === c.id;
                      return (
                        <Pressable
                          key={c.id}
                          onPress={() => setCuentaId(c.id)}
                          className={`flex-row items-center gap-2 rounded-xl border px-3.5 py-2.5 ${
                            active
                              ? 'border-primary bg-primary-container'
                              : 'border-border-strong bg-surface-card active:bg-surface-muted'
                          }`}
                        >
                          {active ? (
                            <MaterialIcons
                              name="check"
                              size={16}
                              color={PALETTE.primary}
                            />
                          ) : null}
                          <View>
                            <Text
                              className={`text-sm font-semibold ${
                                active ? 'text-primary' : 'text-ink'
                              }`}
                            >
                              {c.nombre}
                            </Text>
                            <Text className="text-[11px] text-ink-secondary">
                              {formatCurrency(Number(c.saldo ?? 0))}
                            </Text>
                          </View>
                        </Pressable>
                      );
                    })}
                  </ScrollView>
                </View>

                <View className="items-center">
                  <Pressable
                    accessibilityRole="button"
                    onPress={handleSwapCuentas}
                    className="flex-row items-center gap-1.5 rounded-full bg-surface-muted px-4 py-1.5 active:opacity-80"
                  >
                    <MaterialIcons
                      name="swap-vert"
                      size={18}
                      color={PALETTE.primary}
                    />
                    <Text className="text-xs font-semibold text-primary">
                      Intercambiar origen y destino
                    </Text>
                  </Pressable>
                </View>

                <View>
                  <Text className="mb-2 text-xs font-semibold tracking-wide text-ink-secondary">
                    Cuenta destino
                  </Text>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ gap: 8 }}
                  >
                    {cuentas.map((c) => {
                      const active = cuentaDestinoId === c.id;
                      return (
                        <Pressable
                          key={c.id}
                          onPress={() => setCuentaDestinoId(c.id)}
                          className={`flex-row items-center gap-2 rounded-xl border px-3.5 py-2.5 ${
                            active
                              ? 'border-success bg-success-container'
                              : 'border-border-strong bg-surface-card active:bg-surface-muted'
                          }`}
                        >
                          {active ? (
                            <MaterialIcons
                              name="check"
                              size={16}
                              color={PALETTE.onSuccess}
                            />
                          ) : null}
                          <View>
                            <Text
                              className={`text-sm font-semibold ${
                                active ? 'text-success-foreground' : 'text-ink'
                              }`}
                            >
                              {c.nombre}
                            </Text>
                            <Text className="text-[11px] text-ink-secondary">
                              {formatCurrency(Number(c.saldo ?? 0))}
                            </Text>
                          </View>
                        </Pressable>
                      );
                    })}
                  </ScrollView>
                </View>
              </View>
            )}

            {/* M3 Filled Pill Button */}
            <Pressable
              onPress={handleSubmit}
              disabled={submitting || cuentas.length === 0}
              className={`min-h-[52px] flex-row items-center justify-center gap-2 rounded-full ${filledBtnBg} ${
                submitting || cuentas.length === 0
                  ? 'opacity-50'
                  : 'active:opacity-90'
              }`}
              style={{
                elevation: 2,
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.1,
                shadowRadius: 4,
              }}
            >
              {submitting ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <MaterialIcons name="check" size={20} color="#FFFFFF" />
                  <Text className="text-sm font-semibold tracking-wide text-white">
                    {submitLabel}
                  </Text>
                </>
              )}
            </Pressable>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
