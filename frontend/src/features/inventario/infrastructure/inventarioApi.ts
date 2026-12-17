import { api } from "@/api/apiBase";
import type {
  AjustarExistenciaRequest,
  CreateExistenciaRequest,
  ExistenciaDto,
  MaterialCatalogoDto,
  MovimientoInventarioDto,
  UpdateExistenciaMinimaRequest,
} from "../domain/types/inventario.types";

type RawExistencia = Omit<ExistenciaDto, "cantidadActual" | "material">;

function normalizeExistencia(raw: RawExistencia): ExistenciaDto {
  const disponible = Number(raw.cantidadDisponible ?? 0);
  const minima = Number(raw.existenciaMinima ?? 0);
  const nombre = raw.materialNombre ?? `Material #${raw.materialId}`;
  return {
    ...raw,
    cantidadDisponible: disponible,
    existenciaMinima: minima,
    materialNombre: nombre,
    cantidadActual: disponible,
    material: {
      id: raw.materialId,
      nombre,
      unidad: raw.unidadMedida ?? null,
    },
  };
}

export const inventarioApi = {
  async listExistenciasBySucursal(sucursalId: number): Promise<ExistenciaDto[]> {
    const res = await api.get<RawExistencia[]>(`/existencias/sucursal/${sucursalId}`);
    return (res.data ?? []).map(normalizeExistencia);
  },

  async listMovimientosBySucursal(sucursalId: number): Promise<MovimientoInventarioDto[]> {
    const res = await api.get<MovimientoInventarioDto[]>(`/existencias/sucursal/${sucursalId}/movimientos`);
    return res.data ?? [];
  },

  async createExistencia(payload: CreateExistenciaRequest): Promise<ExistenciaDto> {
    const res = await api.post<RawExistencia>("/existencias", payload);
    return normalizeExistencia(res.data);
  },

  async ajustarExistencia(id: number, payload: AjustarExistenciaRequest): Promise<ExistenciaDto> {
    const res = await api.post<RawExistencia>(`/existencias/${id}/movimiento`, payload);
    return normalizeExistencia(res.data);
  },

  async updateExistenciaMinima(id: number, payload: UpdateExistenciaMinimaRequest): Promise<ExistenciaDto> {
    const res = await api.patch<RawExistencia>(`/existencias/${id}/minimo`, payload);
    return normalizeExistencia(res.data);
  },

  async listMaterialesByEmpresa(empresaId: number): Promise<MaterialCatalogoDto[]> {
    const res = await api.get<MaterialCatalogoDto[]>(`/materiales/empresa/${empresaId}`);
    return res.data ?? [];
  },
};
