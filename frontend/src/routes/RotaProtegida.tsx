import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import type { PerfilUsuario } from '../types/auth';

interface RotaProtegidaProps {
  children: ReactNode;
  perfilPermitido?: PerfilUsuario;
  exigirEmailVerificado?: boolean;
}

export function RotaProtegida({
  children,
  perfilPermitido,
  exigirEmailVerificado = false,
}: RotaProtegidaProps) {
  const { usuario, carregando } = useAuth();
  const location = useLocation();

  if (carregando) {
    return (
      <div
        className="flex min-h-screen items-center justify-center text-sm"
        style={{ backgroundColor: 'var(--cor-fundo)', color: 'var(--cor-texto-suave)' }}
      >
        Verificando sessão...
      </div>
    );
  }

  if (!usuario) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (perfilPermitido && usuario.perfil !== perfilPermitido) {
    return <Navigate to={usuario.perfil === 'Barbeiro' ? '/admin' : '/minha-conta'} replace />;
  }

  if (exigirEmailVerificado && !usuario.emailVerificado) {
    return <Navigate to="/verificacao-pendente" replace />;
  }

  return <>{children}</>;
}
