import { createContext, PropsWithChildren, useState } from "react";
import type {
  MesaPosDto,
  ProductoPosDto,
  TipoOrden,
} from "../../domain/types/pos.types";

export interface CartItem {
  itemId: string;
  producto: ProductoPosDto;
  cantidad: number;
  notas: string;
  opcionesCantidad: Record<number, number>;
}

export interface PosCartState {
  carrito: CartItem[];
  tipoOrden: TipoOrden;
  mesaSeleccionada: MesaPosDto | null;
  descuento: number;
  editingOrdenId: number | null;
}

type CartContextType = {
  carritoContext: PosCartState;
  setCarrito: React.Dispatch<React.SetStateAction<PosCartState>>;
  productoSeleccionado: ProductoPosDto | null;
  setProductoSeleccionado: React.Dispatch<
    React.SetStateAction<ProductoPosDto | null>
  >;
  opcionesModificador: Record<number, number>;
  setOpcionesModificador: React.Dispatch<
    React.SetStateAction<Record<number, number>>
  >;
  notaModificador: string;
  setNotaModificador: React.Dispatch<React.SetStateAction<string>>;
};

export const CartContext = createContext<CartContextType | null>(null);

export const CartProvider = ({ children }: PropsWithChildren) => {
  const [carritoContext, setCarrito] = useState<PosCartState>({
    carrito: [],
    tipoOrden: "EN_MESA",
    mesaSeleccionada: null,
    descuento: 0,
    editingOrdenId: null,
  });

  const [productoSeleccionado, setProductoSeleccionado] =
    useState<ProductoPosDto | null>(null);
  const [opcionesModificador, setOpcionesModificador] = useState<
    Record<number, number>
  >({});
  const [notaModificador, setNotaModificador] = useState("");

  return (
    <CartContext.Provider
      value={{
        carritoContext,
        setCarrito,
        productoSeleccionado,
        setProductoSeleccionado,
        opcionesModificador,
        setOpcionesModificador,
        notaModificador,
        setNotaModificador,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
