import { Rol } from '@/routes/routes';
import type { EmpresaDto } from '@/features/identidad/empresa/domain/types/empresa.types';

export { Rol };

export interface UsuarioDto {
  id: number;
  email: string;
  nombre?: string;
  apellido?: string;
  telefono?: string;
  lada?: string;
  active?: boolean;
  sucursalId?: number | null;
  empresa: EmpresaDto;
  rol?: Rol | string;
}

export const USUARIO_BASE_PATH = '/usuarios';
