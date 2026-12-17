import { useCallback, useContext, useMemo } from "react";
import { CartContext, type CartItem } from "../context/CartContext";
import type {
  CreateOrdenRequest,
  MesaPosDto,
  OrdenDto,
  ProductoPosDto,
  TipoOrden,
  UpdateOrdenRequest,
} from "../../domain/types/pos.types";

const crearItemId = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export const calcularSubtotalLinea = (linea: CartItem): number => {
  const precioBase = Number(linea.producto.precio ?? 0);
  const opcionesMap = new Map<number, number>();
  linea.producto.modificadores?.forEach((mod) =>
    mod.opciones?.forEach((op) => opcionesMap.set(op.id, Number(op.precio ?? 0)))
  );

  let extrasPorUnidad = 0;
  Object.entries(linea.opcionesCantidad).forEach(([opIdStr, cant]) => {
    if (cant > 0) {
      extrasPorUnidad += (opcionesMap.get(Number(opIdStr)) ?? 0) * cant;
    }
  });

  return (precioBase + extrasPorUnidad) * linea.cantidad;
};

export default function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart debe utilizarse dentro de un CartProvider");
  }

  const {
    carritoContext,
    setCarrito,
    productoSeleccionado,
    setProductoSeleccionado,
    opcionesModificador,
    setOpcionesModificador,
    notaModificador,
    setNotaModificador,
  } = context;

  const {
    carrito,
    tipoOrden,
    mesaSeleccionada,
    descuento,
    editingOrdenId,
  } = carritoContext;

  const subtotal = useMemo(
    () => carrito.reduce((acc, linea) => acc + calcularSubtotalLinea(linea), 0),
    [carrito]
  );

  const descuentoSeguro = Math.min(Math.max(0, descuento || 0), subtotal);
  const total = Math.max(0, subtotal - descuentoSeguro);

  const cantidadTotal = useMemo(
    () => carrito.reduce((acc, linea) => acc + linea.cantidad, 0),
    [carrito]
  );

  const ordenValida =
    Boolean(tipoOrden) &&
    (tipoOrden !== "EN_MESA" || mesaSeleccionada !== null);

  const seleccionarTipoOrden = useCallback(
    (tipo: TipoOrden) => {
      setCarrito((prev) => ({
        ...prev,
        tipoOrden: tipo,
        mesaSeleccionada: tipo === "EN_MESA" ? prev.mesaSeleccionada : null,
      }));
    },
    [setCarrito]
  );

  const seleccionarMesa = useCallback(
    (mesa: MesaPosDto | null) => {
      setCarrito((prev) => ({
        ...prev,
        mesaSeleccionada: mesa,
      }));
    },
    [setCarrito]
  );

  const setDescuento = useCallback(
    (valor: number) => {
      setCarrito((prev) => ({
        ...prev,
        descuento: Number.isFinite(valor) && valor >= 0 ? valor : 0,
      }));
    },
    [setCarrito]
  );

  const agregarProducto = useCallback(
    (producto: ProductoPosDto) => {
      const tieneModificadores =
        producto.modificadores &&
        producto.modificadores.some((m) => m.opciones && m.opciones.length > 0);

      if (tieneModificadores) {
        setProductoSeleccionado(producto);
        setOpcionesModificador({});
        setNotaModificador("");
        return;
      }

      setCarrito((prev) => {
        const idx = prev.carrito.findIndex(
          (item) =>
            item.producto.id === producto.id &&
            Object.keys(item.opcionesCantidad).length === 0 &&
            item.notas.trim() === ""
        );
        if (idx !== -1) {
          const copia = [...prev.carrito];
          copia[idx] = { ...copia[idx], cantidad: copia[idx].cantidad + 1 };
          return { ...prev, carrito: copia };
        }
        return {
          ...prev,
          carrito: [
            ...prev.carrito,
            {
              itemId: crearItemId(),
              producto,
              cantidad: 1,
              notas: "",
              opcionesCantidad: {},
            },
          ],
        };
      });
    },
    [setCarrito, setProductoSeleccionado, setOpcionesModificador, setNotaModificador]
  );

  const confirmarModificadores = useCallback(() => {
    if (!productoSeleccionado) return;
    const limpias: Record<number, number> = {};
    Object.entries(opcionesModificador).forEach(([id, cant]) => {
      if (cant > 0) limpias[Number(id)] = cant;
    });

    setCarrito((prev) => ({
      ...prev,
      carrito: [
        ...prev.carrito,
        {
          itemId: crearItemId(),
          producto: productoSeleccionado,
          cantidad: 1,
          notas: notaModificador.trim(),
          opcionesCantidad: limpias,
        },
      ],
    }));

    setProductoSeleccionado(null);
    setOpcionesModificador({});
    setNotaModificador("");
  }, [
    productoSeleccionado,
    opcionesModificador,
    notaModificador,
    setCarrito,
    setProductoSeleccionado,
    setOpcionesModificador,
    setNotaModificador,
  ]);

  const cerrarModalModificadores = useCallback(() => {
    setProductoSeleccionado(null);
    setOpcionesModificador({});
    setNotaModificador("");
  }, [setProductoSeleccionado, setOpcionesModificador, setNotaModificador]);

  const cambiarCantidad = useCallback(
    (itemId: string, delta: number) => {
      setCarrito((prev) => ({
        ...prev,
        carrito: prev.carrito
          .map((item) =>
            item.itemId === itemId
              ? { ...item, cantidad: item.cantidad + delta }
              : item
          )
          .filter((item) => item.cantidad > 0),
      }));
    },
    [setCarrito]
  );

  const cambiarCantidadOpcion = useCallback(
    (itemId: string, opcionId: number, delta: number) => {
      setCarrito((prev) => ({
        ...prev,
        carrito: prev.carrito.map((item) => {
          if (item.itemId !== itemId) return item;
          const actual = item.opcionesCantidad[opcionId] ?? 0;
          const nuevo = Math.max(0, actual + delta);
          const nextOps = { ...item.opcionesCantidad };
          if (nuevo === 0) delete nextOps[opcionId];
          else nextOps[opcionId] = nuevo;
          return { ...item, opcionesCantidad: nextOps };
        }),
      }));
    },
    [setCarrito]
  );

  const agregarNota = useCallback(
    (itemId: string, nota: string) => {
      setCarrito((prev) => ({
        ...prev,
        carrito: prev.carrito.map((item) =>
          item.itemId === itemId ? { ...item, notas: nota } : item
        ),
      }));
    },
    [setCarrito]
  );

  const clearCarrito = useCallback(() => {
    setCarrito((prev) => ({
      ...prev,
      carrito: [],
      descuento: 0,
      editingOrdenId: null,
    }));
  }, [setCarrito]);

  const cargarOrdenParaEditar = useCallback(
    (
      orden: OrdenDto,
      productosCatalogo: ProductoPosDto[],
      mesas: MesaPosDto[]
    ) => {
      const productoMap = new Map(productosCatalogo.map((p) => [p.id, p]));
      const mesa = orden.mesaId
        ? mesas.find((m) => m.id === orden.mesaId) ?? null
        : null;

      const items: CartItem[] = orden.detalles.map((det) => {
        const prodCatalogo = productoMap.get(det.productoId);
        const producto: ProductoPosDto = prodCatalogo ?? {
          id: det.productoId,
          nombre: det.productoNombre,
          precio: Number(det.precioUnitario),
          disponible: true,
          categoriaNombre: "General",
          modificadores:
            det.extras.length > 0
              ? [
                  {
                    id: 0,
                    nombre: "Extras",
                    opciones: det.extras.map((ex) => ({
                      id: ex.opcionId,
                      nombre: ex.opcionNombre,
                      precio: Number(ex.precioUnitario),
                    })),
                  },
                ]
              : [],
        };

        const opcionesCantidad: Record<number, number> = {};
        det.extras.forEach((ex) => {
          opcionesCantidad[ex.opcionId] = ex.cantidad;
        });

        return {
          itemId: crearItemId(),
          producto,
          cantidad: det.cantidad,
          notas: det.notas ?? "",
          opcionesCantidad,
        };
      });

      setCarrito({
        carrito: items,
        tipoOrden: orden.tipo,
        mesaSeleccionada: mesa,
        descuento: Number(orden.descuento ?? 0),
        editingOrdenId: orden.id,
      });
    },
    [setCarrito]
  );

  const construirCreateRequest = useCallback(
    (sucursalId: number): CreateOrdenRequest | null => {
      if (!ordenValida || carrito.length === 0) return null;
      return {
        sucursalId,
        mesaId: tipoOrden === "EN_MESA" ? mesaSeleccionada?.id ?? null : null,
        tipo: tipoOrden,
        descuento: descuentoSeguro,
        detalles: carrito.map((linea) => ({
          productoId: linea.producto.id,
          cantidad: linea.cantidad,
          notas: linea.notas.trim() || undefined,
          extras: Object.entries(linea.opcionesCantidad)
            .filter(([, cant]) => cant > 0)
            .map(([opcionId, cantidad]) => ({
              opcionId: Number(opcionId),
              cantidad,
            })),
        })),
      };
    },
    [ordenValida, carrito, tipoOrden, mesaSeleccionada, descuentoSeguro]
  );

  const construirUpdateRequest = useCallback((): UpdateOrdenRequest | null => {
    if (!ordenValida || carrito.length === 0) return null;
    return {
      mesaId: tipoOrden === "EN_MESA" ? mesaSeleccionada?.id ?? null : null,
      tipo: tipoOrden,
      descuento: descuentoSeguro,
      detalles: carrito.map((linea) => ({
        productoId: linea.producto.id,
        cantidad: linea.cantidad,
        notas: linea.notas.trim() || undefined,
        extras: Object.entries(linea.opcionesCantidad)
          .filter(([, cant]) => cant > 0)
          .map(([opcionId, cantidad]) => ({
            opcionId: Number(opcionId),
            cantidad,
          })),
      })),
    };
  }, [ordenValida, carrito, tipoOrden, mesaSeleccionada, descuentoSeguro]);

  return {
    carrito,
    tipoOrden,
    mesaSeleccionada,
    descuento: descuentoSeguro,
    editingOrdenId,
    subtotal,
    total,
    cantidadTotal,
    ordenValida,
    productoSeleccionado,
    opcionesModificador,
    setOpcionesModificador,
    notaModificador,
    setNotaModificador,
    seleccionarTipoOrden,
    seleccionarMesa,
    setDescuento,
    agregarProducto,
    confirmarModificadores,
    cerrarModalModificadores,
    cambiarCantidad,
    cambiarCantidadOpcion,
    agregarNota,
    clearCarrito,
    cargarOrdenParaEditar,
    construirCreateRequest,
    construirUpdateRequest,
  };
}
