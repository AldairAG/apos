import { Modal, View } from "react-native";
import CartPanel from "./CartPanel";

interface ModalCartProps {
  visible: boolean;
  saving: boolean;
  onClose: () => void;
  onSubmitOrden: () => Promise<void>;
}

export default function ModalCart({
  visible,
  saving,
  onClose,
  onSubmitOrden,
}: ModalCartProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View className="flex-1 justify-end bg-black/45">
        <View className="h-[88%] overflow-hidden rounded-t-3xl">
          <CartPanel
            saving={saving}
            onSubmitOrden={onSubmitOrden}
            onClose={onClose}
          />
        </View>
      </View>
    </Modal>
  );
}
