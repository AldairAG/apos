// --- Modal: abrir caja ---

import ModalHeader from "@/components/modal/ModalHeader";
import { useEffect, useState } from "react";
import { Modal, Pressable, Text, TextInput, View } from "react-native";

function ModalAbrirCaja({
    visible,
    onClose,
    onAbrir,
    saldoInicial,
}: {
    visible: boolean;
    onClose: () => void;
    onAbrir: (saldoInicial: number) => void;
    saldoInicial: number;
}) {
    const [montoTexto, setMontoTexto] = useState(String(saldoInicial ?? 0));

    useEffect(() => {
        if (visible) {
            setMontoTexto(String(saldoInicial ?? 0));
        }
    }, [visible, saldoInicial]);

    const montoNumerico = Number(montoTexto.replace(",", "."));
    const montoValido = !isNaN(montoNumerico) && montoNumerico >= 0;

    const handleAbrir = () => {
        if (!montoValido) return;
        onAbrir(montoNumerico);
    };

    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <View className="flex-1 justify-end bg-black/40">
                <View className="bg-white rounded-t-3xl">
                    <ModalHeader title="Abrir caja" onClose={onClose} />
                    <View className="px-4 pt-6 pb-8">
                        <Text className="text-sm font-medium text-[#1C1B1F] mb-1">Saldo inicial</Text>
                        <TextInput
                            className="border border-[#E7E0EC] rounded-xl px-4 py-3 mb-1 bg-white text-base text-[#1C1B1F]"
                            keyboardType="decimal-pad"
                            value={montoTexto}
                            onChangeText={(text) => setMontoTexto(text.replace(/[^0-9.,]/g, ""))}
                            placeholder="0.00"
                        />
                        <Text className="text-xs text-[#79747E] mb-6">
                            Se prellena con el último saldo de la caja. Puedes ajustarlo antes de abrir.
                        </Text>

                        <View className="flex-row gap-3">
                            <Pressable
                                onPress={onClose}
                                className="flex-1 border border-[#E7E0EC] rounded-xl py-3 items-center"
                            >
                                <Text className="text-sm font-medium text-[#1C1B1F]">Cancelar</Text>
                            </Pressable>
                            <Pressable
                                onPress={handleAbrir}
                                disabled={!montoValido}
                                className="flex-1 bg-[#1857B6] rounded-xl py-3 items-center disabled:opacity-40"
                            >
                                <Text className="text-sm font-semibold text-white">Abrir caja</Text>
                            </Pressable>
                        </View>
                    </View>
                </View>
            </View>
        </Modal>
    );
}

export default ModalAbrirCaja;
