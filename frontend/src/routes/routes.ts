/**
 * Definición de rutas de la aplicación APOS
 * Alineado con los roles del backend (`com.api.apos.domain.identidad.usuario.enums.Rol`).
 */

export const ROUTES = {
  // Autenticación
  LOGIN: '/login',
  REGISTER: '/register',
  INDEX: '/',

  // Módulo de Administración del Sistema
  ADMIN: {
    HOME: '/admin_home',
    EMPRESA: {
      CREAR: '/empresa/crear',
    },
    FINANZAS: {
      PANEL: '/finanzas',
    },
    MOVIMIENTOS: {
      CREAR_GASTO: '/movimientos/admin_crear_gasto',
      CREAR_INGRESO: '/movimientos/admin_crear_ingreso',
      CREAR_COMPRA: '/movimientos/admin_crear_compra',
      CREAR_TRANSFERENCIA: '/finanzas',
    },
    RECETAS: {
      PANEL: '/recetas/RecetasPanel',
      CREAR: '/recetas/CrearReceta',
    },
    MATERIALES: {
      PANEL: '/materiales/MaterialesPanel',
      CREAR: '/materiales/CrearMaterial',
    },
    MODIFICADORES: {
      PANEL: '/modificadores/ModificadoresPanel',
      CREAR: '/modificadores/CrearModificador',
    },
    PRODUCTOS: {
      PANEL: '/productos/ProductosPanel',
    },
    CATEGORIAS: {
      PANEL: '/categorias/categoria',
    },
  },

  SUCURSAL: {
    HOME: '/sucursal_home',
    PRODUCTOS: 'productos',
    DASHBOARD: 'dashboard',
    CATEGORIA: 'categoria',
    INVENTARIO: 'inventario',
    PRODUCCION: 'produccion',
    CAJA: 'caja',
    MESAS: 'mesas',
    ORDENES: 'ordenes',
    CONFIGURACION: 'configuracion',
  },

  ADMIN_SUCURSAL: {
    SELECCIONAR: '/sucursal/SeleccionarSucursal',
  },

  POS: {
    HOME: '/pos_home',
    PRODUCTOS: '/pos_productos',
  },
} as const;

export const MODULOS_SUCURSAL = [
  { key: ROUTES.SUCURSAL.DASHBOARD, label: 'Panel' },
  { key: ROUTES.SUCURSAL.INVENTARIO, label: 'Inventario' },
  { key: ROUTES.SUCURSAL.PRODUCCION, label: 'Producción' },
  { key: ROUTES.SUCURSAL.CAJA, label: 'Caja' },
  { key: ROUTES.SUCURSAL.MESAS, label: 'Mesas' },
  { key: ROUTES.SUCURSAL.ORDENES, label: 'Órdenes' },
] as const;

export type ModuloSucursalKey = (typeof MODULOS_SUCURSAL)[number]['key'];

export const rutaSucursal = (
  sucursalId: string | number,
  modulo?: ModuloSucursalKey
): string =>
  modulo && modulo !== 'dashboard'
    ? `/sucursal/${sucursalId}/${modulo}`
    : `/sucursal/${sucursalId}`;

/**
 * Roles del sistema (única fuente de verdad alineada al backend Java).
 */
export enum Rol {
  ADMINISTRADOR = 'ADMINISTRADOR',
  GERENTE = 'GERENTE',
  MESERO = 'MESERO',
  COCINA = 'COCINA',
  SIN_ROL = 'SIN_ROL',
}

export const normalizarRol = (rol: string | null | undefined): Rol | null => {
  if (!rol) return null;
  const clean = rol.replace(/^ROLE_/i, '').toUpperCase();
  if (Object.values(Rol).includes(clean as Rol)) {
    return clean as Rol;
  }
  return null;
};

export const PERMISOS_POR_ROL: Record<Rol, string[]> = {
  [Rol.ADMINISTRADOR]: [
    ROUTES.ADMIN.HOME,
    ROUTES.ADMIN.EMPRESA.CREAR,
    ROUTES.ADMIN.FINANZAS.PANEL,
    ROUTES.ADMIN.MOVIMIENTOS.CREAR_GASTO,
    ROUTES.ADMIN.MOVIMIENTOS.CREAR_INGRESO,
    ROUTES.ADMIN.MOVIMIENTOS.CREAR_COMPRA,
    ROUTES.ADMIN.MOVIMIENTOS.CREAR_TRANSFERENCIA,
    ROUTES.ADMIN.RECETAS.PANEL,
    ROUTES.ADMIN.RECETAS.CREAR,
    ROUTES.ADMIN.MATERIALES.PANEL,
    ROUTES.ADMIN.MATERIALES.CREAR,
    ROUTES.ADMIN.MODIFICADORES.PANEL,
    ROUTES.ADMIN.MODIFICADORES.CREAR,
    ROUTES.ADMIN.PRODUCTOS.PANEL,
    ROUTES.ADMIN.CATEGORIAS.PANEL,
    ROUTES.ADMIN_SUCURSAL.SELECCIONAR,
    ROUTES.POS.HOME,
    ROUTES.POS.PRODUCTOS,
  ],
  [Rol.GERENTE]: [
    ROUTES.ADMIN.HOME,
    ROUTES.ADMIN.FINANZAS.PANEL,
    ROUTES.ADMIN.PRODUCTOS.PANEL,
    ROUTES.ADMIN.CATEGORIAS.PANEL,
    ROUTES.ADMIN.MATERIALES.PANEL,
    ROUTES.ADMIN.RECETAS.PANEL,
    ROUTES.ADMIN_SUCURSAL.SELECCIONAR,
    ROUTES.POS.HOME,
    ROUTES.POS.PRODUCTOS,
  ],
  [Rol.MESERO]: [
    ROUTES.POS.HOME,
    ROUTES.POS.PRODUCTOS,
    ROUTES.ADMIN_SUCURSAL.SELECCIONAR,
  ],
  [Rol.COCINA]: [ROUTES.ADMIN_SUCURSAL.SELECCIONAR, ROUTES.POS.HOME],
  [Rol.SIN_ROL]: [ROUTES.ADMIN.HOME, ROUTES.ADMIN.EMPRESA.CREAR],
};

export const obtenerRutaInicialPorRol = (rol: string | null): string => {
  const rolNormalizado = normalizarRol(rol);
  if (!rolNormalizado) return ROUTES.LOGIN;

  switch (rolNormalizado) {
    case Rol.ADMINISTRADOR:
    case Rol.GERENTE:
      return ROUTES.ADMIN.HOME;
    case Rol.MESERO:
    case Rol.COCINA:
      return ROUTES.POS.HOME;
    case Rol.SIN_ROL:
    default:
      return ROUTES.ADMIN.HOME;
  }
};

export const tienePermisoParaRuta = (
  rol: string | null,
  ruta: string
): boolean => {
  const rolNormalizado = normalizarRol(rol);
  if (!rolNormalizado) return false;

  const permisosRol = PERMISOS_POR_ROL[rolNormalizado];
  if (!permisosRol) return false;

  return permisosRol.includes(ruta);
};
