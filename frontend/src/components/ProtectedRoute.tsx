import { obtenerRolDesdeToken } from '@/features/identidad/auth/infrastructure/auth.helpers';
import { useAuth } from '@/features/identidad/auth/presentation/hooks/useAuth';
import { ROUTES, tienePermisoParaRuta } from '@/routes/routes';
import { Redirect } from 'expo-router';
import type { ReactNode } from 'react';

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRoute: string;
}

export const ProtectedRoute = ({
  children,
  requiredRoute,
}: ProtectedRouteProps) => {
  const { token, isAuthenticated } = useAuth();

  if (!isAuthenticated || !token) {
    return <Redirect href={ROUTES.LOGIN} />;
  }

  const rol = obtenerRolDesdeToken(token);

  if (!tienePermisoParaRuta(rol, requiredRoute)) {
    return <Redirect href={ROUTES.ADMIN.HOME} />;
  }

  return <>{children}</>;
};
