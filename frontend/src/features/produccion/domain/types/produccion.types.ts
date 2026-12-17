export interface IngredienteDisponibilidadDto {
  materialId: number;
  materialNombre: string;
  unidadMedida?: string | null;
  cantidadRequerida: number;
  stockDisponible: number;
  suficiente: boolean;
}

export interface RecetaProducibleDto {
  recetaId: number;
  recetaNombre: string;
  descripcion?: string | null;
  tiempoPreparacion?: number | null;
  costoTotal?: number | null;
  materialProducidoId: number;
  materialProducidoNombre: string;
  unidadMedida?: string | null;
  stockActualProducido: number;
  maximoElaborable: number;
  ingredientes: IngredienteDisponibilidadDto[];
}

export interface RegistroProduccionDto {
  id: number;
  sucursalId: number;
  recetaId: number;
  recetaNombre: string;
  materialProducidoId: number;
  materialProducidoNombre: string;
  unidadMedida?: string | null;
  cantidadLotes: number;
  costoEstimado?: number | null;
  nota?: string | null;
  fecha: string;
}

export interface EjecutarProduccionRequest {
  cantidadLotes: number;
  nota?: string;
}
