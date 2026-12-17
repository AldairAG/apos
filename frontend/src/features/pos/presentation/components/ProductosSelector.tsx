import { MaterialIcons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import type {
  CatalogoPosCategoriaDto,
  ProductoPosDto,
} from "@/features/pos/domain/types/pos.types";
import { moneda } from "@/helpers/FormatHelpers";
import { PALETTE } from "@/types/colors";
import useCart from "../hook/useCart";

interface ProductosSelectorProps {
  categorias: CatalogoPosCategoriaDto[];
  loading: boolean;
}

const CARD_SHADOW = {
  elevation: 1,
  shadowColor: "#0F172A",
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.05,
  shadowRadius: 3,
};

export default function ProductosSelector({
  categorias,
  loading,
}: ProductosSelectorProps) {
  const { carrito, agregarProducto } = useCart();
  const [categoriaActiva, setCategoriaActiva] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState("");

  const cantidadPorProducto = useMemo(() => {
    const mapa = new Map<number, number>();
    carrito.forEach((linea) => {
      mapa.set(
        linea.producto.id,
        (mapa.get(linea.producto.id) ?? 0) + linea.cantidad
      );
    });
    return mapa;
  }, [carrito]);

  const productosFiltrados: ProductoPosDto[] = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return categorias
      .filter((grupo) => !categoriaActiva || grupo.categoria === categoriaActiva)
      .flatMap((grupo) =>
        grupo.productos.filter((producto) => {
          if (!producto.disponible) return false;
          if (!q) return true;
          return (
            producto.nombre.toLowerCase().includes(q) ||
            producto.categoriaNombre.toLowerCase().includes(q)
          );
        })
      );
  }, [categorias, categoriaActiva, busqueda]);

  return (
    <View className="gap-3">
      {/* Barra de búsqueda Material 3 */}
      <View
        className="flex-row items-center gap-2 rounded-full border px-3.5 py-2"
        style={{
          backgroundColor: PALETTE.surfaceCard,
          borderColor: PALETTE.border,
        }}
      >
        <MaterialIcons name="search" size={18} color={PALETTE.inkMuted} />
        <TextInput
          value={busqueda}
          onChangeText={setBusqueda}
          placeholder="Buscar producto o categoría..."
          placeholderTextColor={PALETTE.inkMuted}
          className="flex-1 text-sm"
          style={{ color: PALETTE.ink }}
        />
        {busqueda.length > 0 ? (
          <Pressable
            onPress={() => setBusqueda("")}
            accessibilityLabel="Limpiar búsqueda"
            className="p-0.5"
          >
            <MaterialIcons name="close" size={18} color={PALETTE.inkSecondary} />
          </Pressable>
        ) : null}
      </View>

      {/* FilterChips de categorías */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 8 }}
      >
        <Pressable
          onPress={() => setCategoriaActiva(null)}
          className="rounded-full border px-3.5 py-1.5"
          style={{
            backgroundColor:
              categoriaActiva === null
                ? PALETTE.primary
                : PALETTE.surfaceCard,
            borderColor:
              categoriaActiva === null ? PALETTE.primary : PALETTE.border,
          }}
        >
          <Text
            className="text-xs font-semibold"
            style={{
              color:
                categoriaActiva === null
                  ? PALETTE.onPrimary
                  : PALETTE.inkSecondary,
            }}
          >
            Todos
          </Text>
        </Pressable>

        {categorias.map((grupo) => {
          const active = categoriaActiva === grupo.categoria;
          return (
            <Pressable
              key={grupo.categoria}
              onPress={() => setCategoriaActiva(grupo.categoria)}
              className="rounded-full border px-3.5 py-1.5"
              style={{
                backgroundColor: active
                  ? PALETTE.primary
                  : PALETTE.surfaceCard,
                borderColor: active ? PALETTE.primary : PALETTE.border,
              }}
            >
              <Text
                className="text-xs font-semibold"
                style={{
                  color: active ? PALETTE.onPrimary : PALETTE.inkSecondary,
                }}
              >
                {grupo.categoria} ({grupo.productos.length})
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Estado de carga o vacío */}
      {loading ? (
        <View className="items-center justify-center py-10">
          <ActivityIndicator size="small" color={PALETTE.primary} />
          <Text className="mt-2 text-xs" style={{ color: PALETTE.inkMuted }}>
            Cargando catálogo...
          </Text>
        </View>
      ) : productosFiltrados.length === 0 ? (
        <View
          className="items-center rounded-2xl border p-8"
          style={{
            backgroundColor: PALETTE.surfaceCard,
            borderColor: PALETTE.border,
          }}
        >
          <MaterialIcons
            name="inventory-2"
            size={28}
            color={PALETTE.inkMuted}
          />
          <Text
            className="mt-2 text-sm font-semibold"
            style={{ color: PALETTE.ink }}
          >
            Sin productos disponibles
          </Text>
          <Text
            className="mt-1 text-center text-xs"
            style={{ color: PALETTE.inkMuted }}
          >
            {busqueda
              ? "Prueba con otro término de búsqueda."
              : "No hay productos activos en esta categoría."}
          </Text>
        </View>
      ) : (
        <View className="flex-row flex-wrap gap-2.5">
          {productosFiltrados.map((producto) => {
            const enCarrito = cantidadPorProducto.get(producto.id) ?? 0;
            const tieneMods =
              producto.modificadores && producto.modificadores.length > 0;

            return (
              <Pressable
                key={producto.id}
                onPress={() => agregarProducto(producto)}
                accessibilityRole="button"
                accessibilityLabel={`Agregar ${producto.nombre}`}
                className="min-w-[150px] flex-1 rounded-2xl border p-3.5 justify-between active:opacity-80"
                style={[
                  CARD_SHADOW,
                  {
                    backgroundColor: PALETTE.surfaceCard,
                    borderColor:
                      enCarrito > 0 ? PALETTE.primary : PALETTE.border,
                  },
                ]}
              >
                <View>
                  <View className="flex-row items-start justify-between gap-1.5">
                    <Text
                      className="flex-1 text-sm font-semibold"
                      style={{ color: PALETTE.ink }}
                      numberOfLines={2}
                    >
                      {producto.nombre}
                    </Text>
                    {enCarrito > 0 ? (
                      <View
                        className="min-w-[22px] items-center justify-center rounded-full px-1.5 py-0.5"
                        style={{ backgroundColor: PALETTE.primary }}
                      >
                        <Text
                          className="text-[11px] font-bold"
                          style={{ color: PALETTE.onPrimary }}
                        >
                          {enCarrito}
                        </Text>
                      </View>
                    ) : null}
                  </View>

                  <Text
                    className="mt-1 text-[11px]"
                    style={{ color: PALETTE.inkMuted }}
                    numberOfLines={1}
                  >
                    {producto.categoriaNombre}
                  </Text>
                </View>

                <View className="mt-3 flex-row items-center justify-between">
                  <Text
                    className="text-sm font-bold"
                    style={{ color: PALETTE.primary }}
                  >
                    {moneda(producto.precio)}
                  </Text>

                  <View className="flex-row items-center gap-1">
                    {tieneMods ? (
                      <View
                        className="rounded-md px-1.5 py-0.5"
                        style={{ backgroundColor: PALETTE.surfaceMuted }}
                      >
                        <MaterialIcons
                          name="tune"
                          size={13}
                          color={PALETTE.inkSecondary}
                        />
                      </View>
                    ) : null}
                    <View
                      className="h-7 w-7 items-center justify-center rounded-full"
                      style={{ backgroundColor: PALETTE.primaryContainer }}
                    >
                      <MaterialIcons
                        name="add"
                        size={16}
                        color={PALETTE.primary}
                      />
                    </View>
                  </View>
                </View>
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}
