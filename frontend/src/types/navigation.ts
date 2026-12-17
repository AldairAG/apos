import { ROUTES } from "@/routes/routes";
import { Ionicons } from "@expo/vector-icons";

export const NAV_ITEMS: { label: string; icon: keyof typeof Ionicons.glyphMap; route: string }[] = [
  { label: "Resumen del día", icon: "home-outline", route: ROUTES.ADMIN.HOME },
  { label: "Finanzas", icon: "wallet-outline", route: ROUTES.ADMIN.FINANZAS.PANEL },
  { label: "Sucursales", icon: "business-outline", route: ROUTES.ADMIN_SUCURSAL.SELECCIONAR },
  { label: "POS", icon: "storefront-outline", route: ROUTES.POS.HOME },
  { label: "Recetas", icon: "book-outline", route: ROUTES.ADMIN.RECETAS.PANEL },
  { label: "Reportes", icon: "bar-chart-outline", route: "/reportes" },
  { label: "Materiales", icon: "cube-outline", route: ROUTES.ADMIN.MATERIALES.PANEL },
  { label: "Productos", icon: "pricetag-outline", route: ROUTES.ADMIN.PRODUCTOS.PANEL },
  { label: "Modificadores", icon: "options-outline", route: ROUTES.ADMIN.MODIFICADORES.PANEL },
  { label: "Categorias", icon: "list-outline", route: ROUTES.ADMIN.CATEGORIAS.PANEL }
];