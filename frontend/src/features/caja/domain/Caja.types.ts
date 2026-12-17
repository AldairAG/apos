import { EstadoCaja } from "../enum/Caja.Enums";

export interface CorteCajaDto {
    id: number;
    cajaId: number;
    saldoInicial: number;
    saldoTotal: number;
    efectivoContado: number | null;
    diferencia: number | null;
    gastosTotales: number;
    ventasTotales: number;
    egresosTotales: number;
    ingresosTotales: number;
    fechaApertura: string | null;
    fechaCierre: string | null;
}

export interface CajaDto {
    id: number;
    nombre: string;
    saldo: number;
    saldoAnterior: number;
    closedAt: string | null;
    updateAt: string | null;
    estadoCaja: EstadoCaja;
    sucursalId: number;
    corteActual: CorteCajaDto | null;
}

export interface CreateCajaRequest {
    nombre: string;
    sucursalId: number;
}

export interface AbrirCajaRequest {
    cajaId: number;
    saldoInicial: number;
}

export interface CerrarCajaRequest {
    cajaId: number;
    efectivoContado?: number;
}
