import { obtenerRutaSegunRol } from '@/features/identidad/auth/infrastructure/auth.helpers';
import { useAuth } from '@/features/identidad/auth/presentation/hooks/useAuth';
import { ROUTES } from '@/routes/routes';
import { Redirect } from 'expo-router';

export default function IndexScreen() {
  const { token, verificarInicioSesion } = useAuth();

  if (verificarInicioSesion() && token) {
    const rutaInicial = obtenerRutaSegunRol(token);
    return <Redirect href={rutaInicial as any} />;
  }

  return <Redirect href={ROUTES.LOGIN} />;
}
