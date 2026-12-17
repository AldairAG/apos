import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBanner } from '@/components/ui';
import useCaja from '@/features/caja/presentation/hook/useCaja';
import {
  TIPO_INGRESO_LABELS,
  TipoIngreso,
} from '@/features/financiero/domain/types/financiero.types';
import { useFinanzas } from '@/features/financiero/presentation/hooks/useFinanzas';
import { formatCurrency } from '@/helpers/FormatHelpers';
import { PALETTE } from '@/types/colors';

const INGRESO_SUBTIPOS: TipoIngreso[] = [
  TipoIngreso.ENTRADA,
  TipoIngreso.VENTA,
];

const QUICK_AMOUNTS = [50, 100, 200, 500];

export default function CrearIngresoScreen() {
  const { modulo } = useLocalSearchParams();
  const esContextoCaja = modulo === 'caja';

  const { cajas, cajaSeleccionadaId } = useCaja();
  const {
    cuentas,
    empresaId,
    cuentaActivaId,
    submitting,
    cargarCuentas,
    registrarIngreso,
  } = useFinanzas();

  const [monto, setMonto] = useState('');
  const [tipoIngreso, setTipoIngreso] = useState<TipoIngreso>(
    TipoIngreso.ENTRADA
  );
  const [cuentaId, setCuentaId] = useState<number | null>(
    cuentaActivaId ?? cuentas[0]?.id ?? null
  );
  const [cajaId, setCajaId] = useState<number | null>(
    cajaSeleccionadaId ?? cajas[0]?.id ?? null
  );
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (!esContextoCaja && empresaId && cuentas.length === 0) {
      void cargarCuentas(empresaId);
    }
  }, [esContextoCaja, empresaId, cuentas.length, cargarCuentas]);

  useEffect(() => {
    if (!cuentaId && cuentas.length > 0) {
      setCuentaId(cuentaActivaId ?? cuentas[0].id);
    }
  }, [cuentaId, cuentaActivaId, cuentas]);

  useEffect(() => {
    if (cajaSeleccionadaId && !cajaId) {
      setCajaId(cajaSeleccionadaId);
    }
  }, [cajaSeleccionadaId, cajaId]);

  const handleSumarMonto = (delta: number) => {
    const actual = Number(monto.replace(',', '.')) || 0;
    setMonto(String(actual + delta));
  };

  const handleSubmit = async () => {
    setLocalError(null);
    const montoNum = Number(monto.replace(',', '.'));
    if (Number.isNaN(montoNum) || montoNum <= 0) {
      setLocalError('Ingresa un monto mayor a 0.');
      return;
    }

    if (esContextoCaja && !cajaId) {
      setLocalError('Selecciona una caja.');
      return;
    }
    if (!esContextoCaja && !cuentaId) {
      setLocalError('Selecciona una cuenta.');
      return;
    }

    try {
      await registrarIngreso({
        tipoIngreso,
        monto: montoNum,
        cuentaId: esContextoCaja ? null : cuentaId,
        cajaId: esContextoCaja ? cajaId : null,
      });
      router.back();
    } catch (cause: unknown) {
      setLocalError(
        typeof cause === 'string'
          ? cause
          : cause instanceof Error
            ? cause.message
            : 'No se pudo registrar el ingreso.'
      );
    }
  };

  return (
    <View className="flex-1 bg-surface">
      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: 36, gap: 20 }}
        keyboardShouldPersistTaps="handled"
      >
        {/* M3 Top Header */}
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-3">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Volver"
              onPress={() => router.back()}
              className="h-10 w-10 items-center justify-center rounded-full active:bg-surface-muted"
            >
              <MaterialIcons name="arrow-back" size={22} color={PALETTE.ink} />
            </Pressable>
            <View>
              <Text className="text-xl font-semibold text-ink">
                Registrar ingreso
              </Text>
              <Text className="text-xs text-ink-secondary">
                Entrada rápida de dinero
              </Text>
            </View>
          </View>
        </View>

        {localError ? <StatusBanner message={localError} variant="error" /> : null}

        {/* M3 Tonal Amount Card */}
        <View
          className="items-center rounded-[24px] border border-success/25 bg-success-container/45 px-4 py-5"
          style={{
            elevation: 1,
            shadowColor: '#0F172A',
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.05,
            shadowRadius: 3,
          }}
        >
          <Text className="text-xs font-medium tracking-wide text-ink-secondary">
            Monto (MXN)
          </Text>
          <View className="mt-1 flex-row items-center justify-center">
            <Text className="mr-1 text-3xl font-semibold text-ink-secondary">$</Text>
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

        {/* M3 Filter Chips para Tipo de Ingreso */}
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
                      active ? 'text-success-foreground' : 'text-ink-secondary'
                    }`}
                  >
                    {TIPO_INGRESO_LABELS[item]}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Selector directo de Caja o Cuenta */}
        {esContextoCaja ? (
          <View>
            <Text className="mb-2 text-xs font-semibold tracking-wide text-ink-secondary">
              Caja
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 8 }}
            >
              {cajas.map((c) => {
                const active = cajaId === c.id;
                return (
                  <Pressable
                    key={c.id}
                    onPress={() => setCajaId(c.id)}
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
                    <Text
                      className={`text-sm font-semibold ${
                        active ? 'text-primary' : 'text-ink'
                      }`}
                    >
                      {c.nombre}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        ) : (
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
        )}

        {/* M3 Filled Pill Button */}
        <Pressable
          onPress={handleSubmit}
          disabled={submitting}
          className={`mt-1 min-h-[52px] flex-row items-center justify-center gap-2 rounded-full bg-success ${
            submitting ? 'opacity-60' : 'active:opacity-90'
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
                Registrar ingreso
              </Text>
            </>
          )}
        </Pressable>
      </ScrollView>
    </View>
  );
}
