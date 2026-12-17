import { api } from "@/api/apiBase";
import type { ApiResponse } from "@/api/apiTypes";
import type {
  CatalogoPosCategoriaDto,
  CobrarOrdenRequest,
  CreateOrdenRequest,
  EstadoMesa,
  EstadoOrden,
  MesaPosDto,
  OrdenDto,
  UpdateOrdenRequest,
  VentaDto,
} from "../domain/types/pos.types";

export const posApi = {
  // Catálogo POS
  getCatalogoByEmpresa: (
    empresaId: number
  ): Promise<ApiResponse<CatalogoPosCategoriaDto[]>> =>
    api.get<CatalogoPosCategoriaDto[]>(`/ordenes/catalogo/${empresaId}`),

  // Mesas
  listMesasBySucursal: (sucursalId: number): Promise<ApiResponse<MesaPosDto[]>> =>
    api.get<MesaPosDto[]>(`/mesas/sucursal/${sucursalId}`),

  cambiarEstadoMesa: (
    mesaId: number,
    estado: EstadoMesa
  ): Promise<ApiResponse<MesaPosDto>> =>
    api.patch<MesaPosDto>(`/mesas/${mesaId}/estado`, { estado }),

  // Órdenes
  listOrdenesBySucursal: (
    sucursalId: number,
    estado?: EstadoOrden
  ): Promise<ApiResponse<OrdenDto[]>> => {
    const query = estado ? `?estado=${encodeURIComponent(estado)}` : "";
    return api.get<OrdenDto[]>(`/ordenes/sucursal/${sucursalId}${query}`);
  },

  getOrdenById: (ordenId: number): Promise<ApiResponse<OrdenDto>> =>
    api.get<OrdenDto>(`/ordenes/${ordenId}`),

  createOrden: (request: CreateOrdenRequest): Promise<ApiResponse<OrdenDto>> =>
    api.post<OrdenDto>("/ordenes", request),

  updateOrden: (
    ordenId: number,
    request: UpdateOrdenRequest
  ): Promise<ApiResponse<OrdenDto>> =>
    api.put<OrdenDto>(`/ordenes/${ordenId}`, request),

  avanzarEstadoOrden: (ordenId: number): Promise<ApiResponse<OrdenDto>> =>
    api.patch<OrdenDto>(`/ordenes/${ordenId}/avanzar-estado`, {}),

  cancelarOrden: (ordenId: number): Promise<ApiResponse<OrdenDto>> =>
    api.patch<OrdenDto>(`/ordenes/${ordenId}/cancelar`, {}),

  cobrarOrden: (
    ordenId: number,
    request: CobrarOrdenRequest
  ): Promise<ApiResponse<OrdenDto>> =>
    api.post<OrdenDto>(`/ordenes/${ordenId}/cobrar`, request),

  // Ventas
  listVentasBySucursal: (sucursalId: number): Promise<ApiResponse<VentaDto[]>> =>
    api.get<VentaDto[]>(`/ventas/sucursal/${sucursalId}`),

  listVentasByCorteCaja: (corteCajaId: number): Promise<ApiResponse<VentaDto[]>> =>
    api.get<VentaDto[]>(`/ventas/corte-caja/${corteCajaId}`),
};
