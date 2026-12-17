import { api } from "@/api/apiBase";
import type {
  EjecutarProduccionRequest,
  RecetaProducibleDto,
  RegistroProduccionDto,
} from "../domain/types/produccion.types";

export const produccionApi = {
  async listRecetasProducibles(sucursalId: number): Promise<RecetaProducibleDto[]> {
    const res = await api.get<RecetaProducibleDto[]>(`/produccion/sucursal/${sucursalId}/recetas`);
    return res.data ?? [];
  },

  async listHistorial(sucursalId: number): Promise<RegistroProduccionDto[]> {
    const res = await api.get<RegistroProduccionDto[]>(`/produccion/sucursal/${sucursalId}/historial`);
    return res.data ?? [];
  },

  async ejecutarProduccion(
    sucursalId: number,
    recetaId: number,
    payload: EjecutarProduccionRequest
  ): Promise<RegistroProduccionDto> {
    const res = await api.post<RegistroProduccionDto>(
      `/produccion/sucursal/${sucursalId}/receta/${recetaId}`,
      payload
    );
    return res.data;
  },
};
