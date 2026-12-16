import React, { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Switch,
  Text,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { AppButton, AppInput, StatusBanner } from '@/components/ui';
import { PALETTE } from '@/types/colors';
import {
  TipoCuenta,
  type CuentaDto,
  type SaveCuentaRequest,
} from '../../domain/types/financiero.types';

interface CuentaFormModalProps {
  visible: boolean;
  cuenta?: CuentaDto | null;
  empresaId: number;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (payload: SaveCuentaRequest, editId?: number) => Promise<void>;
  onDelete?: (id: number) => Promise<void>;
}

const TIPOS_MATERIAL: {
  key: TipoCuenta;
  label: string;
  icon: keyof typeof MaterialIcons.glyphMap;
}[] = [
  { key: TipoCuenta.FISICA, label: 'Física', icon: 'payments' },
  { key: TipoCuenta.DIGITAL, label: 'Digital', icon: 'account-balance' },
  { key: TipoCuenta.DEUDA, label: 'Deuda', icon: 'credit-card' },
];

export default function CuentaFormModal({
  visible,
  cuenta,
  empresaId,
  submitting,
  onClose,
  onSubmit,
  onDelete,
}: CuentaFormModalProps) {
  const [nombre, setNombre] = useState('');
  const [tipo, setTipo] = useState<TipoCuenta>(TipoCuenta.FISICA);
  const [saldo, setSaldo] = useState('0');
  const [cuentaDestino, setCuentaDestino] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const esEdicion = Boolean(cuenta);

  useEffect(() => {
    if (visible) {
      setLocalError(null);
      if (cuenta) {
        setNombre(cuenta.nombre);
        setTipo(cuenta.tipo);
        setSaldo(String(cuenta.saldo ?? 0));
        setCuentaDestino(Boolean(cuenta.cuentaDestino));
      } else {
        setNombre('');
        setTipo(TipoCuenta.FISICA);
        setSaldo('0');
        setCuentaDestino(false);
      }
    }
  }, [visible, cuenta]);

  const handleGuardar = async () => {
    setLocalError(null);
    const nombreLimpio = nombre.trim();
    if (!nombreLimpio) {
      setLocalError('El nombre de la cuenta es obligatorio.');
      return;
    }

    const saldoNum = Number(saldo.replace(',', '.'));
    if (Number.isNaN(saldoNum)) {
      setLocalError('Ingresa un saldo válido.');
      return;
    }

    try {
      await onSubmit(
        {
          nombre: nombreLimpio,
          tipo,
          saldo: saldoNum,
          cuentaDestino,
          empresaId,
        },
        cuenta?.id
      );
      onClose();
    } catch (cause: unknown) {
      setLocalError(
        typeof cause === 'string'
          ? cause
          : cause instanceof Error
            ? cause.message
            : 'No se pudo guardar la cuenta.'
      );
    }
  };

  const handleEliminar = () => {
    if (!cuenta || !onDelete) return;
    Alert.alert(
      'Eliminar cuenta',
      `¿Seguro que deseas eliminar "${cuenta.nombre}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => {
            void onDelete(cuenta.id)
              .then(() => onClose())
              .catch((cause: unknown) =>
                setLocalError(
                  typeof cause === 'string'
                    ? cause
                    : 'No se pudo eliminar la cuenta.'
                )
              );
          },
        },
      ]
    );
  };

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
          className="max-h-[90%] rounded-t-[28px] bg-surface-card pb-6"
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

          {/* M3 Sheet Header */}
          <View className="flex-row items-center justify-between px-6 py-3">
            <View className="flex-1 pr-3">
              <Text className="text-xl font-semibold text-ink">
                {esEdicion ? 'Editar cuenta' : 'Nueva cuenta'}
              </Text>
              <Text className="mt-0.5 text-xs text-ink-secondary">
                Configura efectivo, bancos o líneas de crédito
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
            contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 20, paddingBottom: 12 }}
            keyboardShouldPersistTaps="handled"
          >
            {localError ? (
              <View className="mb-4">
                <StatusBanner message={localError} variant="error" />
              </View>
            ) : null}

            <AppInput
              label="Nombre de la cuenta"
              leftIcon="wallet-outline"
              value={nombre}
              onChangeText={setNombre}
              placeholder="Ej. Caja principal, BBVA Empresas"
            />

            {/* M3 Segmented Button para TipoCuenta */}
            <View className="mb-4">
              <Text className="mb-2 text-xs font-semibold tracking-wide text-ink-secondary">
                Tipo de cuenta
              </Text>
              <View className="flex-row overflow-hidden rounded-full border border-border-strong bg-surface-card">
                {TIPOS_MATERIAL.map((item, idx) => {
                  const selected = tipo === item.key;
                  return (
                    <Pressable
                      key={item.key}
                      onPress={() => setTipo(item.key)}
                      className={`flex-1 flex-row items-center justify-center gap-1.5 py-2.5 ${
                        idx > 0 ? 'border-l border-border-strong' : ''
                      } ${
                        selected
                          ? 'bg-primary-container'
                          : 'bg-surface-card active:bg-surface-muted'
                      }`}
                    >
                      <MaterialIcons
                        name={selected ? 'check' : item.icon}
                        size={16}
                        color={selected ? PALETTE.primary : PALETTE.inkSecondary}
                      />
                      <Text
                        className={`text-xs font-semibold ${
                          selected ? 'text-primary' : 'text-ink-secondary'
                        }`}
                      >
                        {item.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <AppInput
              label={esEdicion ? 'Saldo actual (MXN)' : 'Saldo inicial (MXN)'}
              leftIcon="cash-outline"
              value={saldo}
              onChangeText={setSaldo}
              keyboardType="decimal-pad"
              placeholder="0.00"
            />

            {/* M3 List Item con Switch */}
            <View className="mb-6 flex-row items-center justify-between rounded-2xl bg-surface-muted/70 px-4 py-3.5">
              <View className="flex-1 flex-row items-center gap-3 pr-3">
                <View className="h-9 w-9 items-center justify-center rounded-full bg-warning-container">
                  <MaterialIcons name="star" size={18} color={PALETTE.warning} />
                </View>
                <View className="flex-1">
                  <Text className="text-sm font-semibold text-ink">
                    Cuenta destino predeterminada
                  </Text>
                  <Text className="mt-0.5 text-xs text-ink-secondary">
                    Se sugerirá por defecto en ingresos y transferencias
                  </Text>
                </View>
              </View>
              <Switch
                value={cuentaDestino}
                onValueChange={setCuentaDestino}
                trackColor={{
                  false: PALETTE.borderStrong,
                  true: PALETTE.primary,
                }}
                thumbColor="#FFFFFF"
              />
            </View>

            {/* M3 Actions */}
            <View className="gap-2.5">
              <AppButton
                title={esEdicion ? 'Guardar cambios' : 'Crear cuenta'}
                leftIcon={esEdicion ? 'checkmark-outline' : 'add-outline'}
                loading={submitting}
                onPress={handleGuardar}
                className="rounded-full"
              />

              {esEdicion && onDelete ? (
                <AppButton
                  title="Eliminar cuenta"
                  variant="ghost"
                  leftIcon="trash-outline"
                  disabled={submitting}
                  onPress={handleEliminar}
                  className="rounded-full"
                />
              ) : null}
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
