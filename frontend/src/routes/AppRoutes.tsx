import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { HomePage } from '../pages/HomePage';
import { RotaProtegida } from './RotaProtegida';

const LoginPage = lazy(() => import('../pages/auth/LoginPage').then((m) => ({ default: m.LoginPage })));
const CadastroPage = lazy(() => import('../pages/auth/CadastroPage').then((m) => ({ default: m.CadastroPage })));
const VerificacaoPendentePage = lazy(() =>
  import('../pages/auth/VerificacaoPendentePage').then((m) => ({ default: m.VerificacaoPendentePage })),
);
const VerificarEmailPage = lazy(() =>
  import('../pages/auth/VerificarEmailPage').then((m) => ({ default: m.VerificarEmailPage })),
);
const EsqueciSenhaPage = lazy(() =>
  import('../pages/auth/EsqueciSenhaPage').then((m) => ({ default: m.EsqueciSenhaPage })),
);
const RedefinirSenhaPage = lazy(() =>
  import('../pages/auth/RedefinirSenhaPage').then((m) => ({ default: m.RedefinirSenhaPage })),
);
const AreaClientePage = lazy(() =>
  import('../pages/cliente/AreaClientePage').then((m) => ({ default: m.AreaClientePage })),
);
const AgendarPage = lazy(() => import('../pages/cliente/AgendarPage').then((m) => ({ default: m.AgendarPage })));
const EncaixePage = lazy(() => import('../pages/encaixe/EncaixePage').then((m) => ({ default: m.EncaixePage })));
const TvPage = lazy(() => import('../pages/tv/TvPage').then((m) => ({ default: m.TvPage })));

const PainelBarbeiroPage = lazy(() =>
  import('../pages/barbeiro/PainelBarbeiroPage').then((m) => ({ default: m.PainelBarbeiroPage })),
);
const AgendaPage = lazy(() => import('../pages/barbeiro/AgendaPage').then((m) => ({ default: m.AgendaPage })));
const FinanceiroPage = lazy(() =>
  import('../pages/barbeiro/FinanceiroPage').then((m) => ({ default: m.FinanceiroPage })),
);
const StoriesPage = lazy(() => import('../pages/barbeiro/StoriesPage').then((m) => ({ default: m.StoriesPage })));
const ConfiguracoesPage = lazy(() =>
  import('../pages/barbeiro/ConfiguracoesPage').then((m) => ({ default: m.ConfiguracoesPage })),
);
const ServicosPage = lazy(() => import('../pages/barbeiro/ServicosPage').then((m) => ({ default: m.ServicosPage })));
const BannersPage = lazy(() => import('../pages/barbeiro/BannersPage').then((m) => ({ default: m.BannersPage })));
const ExpedientePage = lazy(() =>
  import('../pages/barbeiro/ExpedientePage').then((m) => ({ default: m.ExpedientePage })),
);
const BloqueiosPage = lazy(() =>
  import('../pages/barbeiro/BloqueiosPage').then((m) => ({ default: m.BloqueiosPage })),
);
const MonitorTempoRealBarbeiro = lazy(() =>
  import('../components/barbeiro/MonitorTempoRealBarbeiro').then((m) => ({ default: m.MonitorTempoRealBarbeiro })),
);

function CarregandoRota() {
  return (
    <div
      className="flex min-h-screen items-center justify-center text-sm"
      style={{ backgroundColor: 'var(--cor-fundo)', color: 'var(--cor-texto-suave)' }}
    >
      Carregando...
    </div>
  );
}

export function AppRoutes() {
  const { usuario } = useAuth();

  return (
    <BrowserRouter>
      <Suspense fallback={<CarregandoRota />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/cadastro" element={<CadastroPage />} />
          <Route path="/verificacao-pendente" element={<VerificacaoPendentePage />} />
          <Route path="/verificar-email" element={<VerificarEmailPage />} />
          <Route path="/esqueci-senha" element={<EsqueciSenhaPage />} />
          <Route path="/redefinir-senha" element={<RedefinirSenhaPage />} />
          <Route path="/encaixe/:token" element={<EncaixePage />} />
          <Route path="/tv" element={<TvPage />} />

          <Route
            path="/minha-conta"
            element={
              <RotaProtegida perfilPermitido="Cliente">
                <AreaClientePage />
              </RotaProtegida>
            }
          />
          <Route
            path="/agendar"
            element={
              <RotaProtegida perfilPermitido="Cliente" exigirEmailVerificado>
                <AgendarPage />
              </RotaProtegida>
            }
          />

          <Route
            path="/admin"
            element={
              <RotaProtegida perfilPermitido="Barbeiro">
                <PainelBarbeiroPage />
              </RotaProtegida>
            }
          />
          <Route
            path="/admin/agenda"
            element={
              <RotaProtegida perfilPermitido="Barbeiro">
                <AgendaPage />
              </RotaProtegida>
            }
          />
          <Route
            path="/admin/financeiro"
            element={
              <RotaProtegida perfilPermitido="Barbeiro">
                <FinanceiroPage />
              </RotaProtegida>
            }
          />
          <Route
            path="/admin/stories"
            element={
              <RotaProtegida perfilPermitido="Barbeiro">
                <StoriesPage />
              </RotaProtegida>
            }
          />
          <Route
            path="/admin/configuracoes"
            element={
              <RotaProtegida perfilPermitido="Barbeiro">
                <ConfiguracoesPage />
              </RotaProtegida>
            }
          />
          <Route
            path="/admin/servicos"
            element={
              <RotaProtegida perfilPermitido="Barbeiro">
                <ServicosPage />
              </RotaProtegida>
            }
          />
          <Route
            path="/admin/banners"
            element={
              <RotaProtegida perfilPermitido="Barbeiro">
                <BannersPage />
              </RotaProtegida>
            }
          />
          <Route
            path="/admin/expediente"
            element={
              <RotaProtegida perfilPermitido="Barbeiro">
                <ExpedientePage />
              </RotaProtegida>
            }
          />
          <Route
            path="/admin/bloqueios"
            element={
              <RotaProtegida perfilPermitido="Barbeiro">
                <BloqueiosPage />
              </RotaProtegida>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>

      {/* Mantém uma única conexão SignalR persistente para o barbeiro entre todas as rotas. */}
      {usuario?.perfil === 'Barbeiro' && (
        <Suspense fallback={null}>
          <MonitorTempoRealBarbeiro />
        </Suspense>
      )}
    </BrowserRouter>
  );
}
