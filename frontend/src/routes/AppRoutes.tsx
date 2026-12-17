import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { CadastroPage } from '../pages/auth/CadastroPage';
import { EsqueciSenhaPage } from '../pages/auth/EsqueciSenhaPage';
import { LoginPage } from '../pages/auth/LoginPage';
import { RedefinirSenhaPage } from '../pages/auth/RedefinirSenhaPage';
import { VerificacaoPendentePage } from '../pages/auth/VerificacaoPendentePage';
import { VerificarEmailPage } from '../pages/auth/VerificarEmailPage';
import { AgendaPage } from '../pages/barbeiro/AgendaPage';
import { BannersPage } from '../pages/barbeiro/BannersPage';
import { BloqueiosPage } from '../pages/barbeiro/BloqueiosPage';
import { ConfiguracoesPage } from '../pages/barbeiro/ConfiguracoesPage';
import { ExpedientePage } from '../pages/barbeiro/ExpedientePage';
import { FinanceiroPage } from '../pages/barbeiro/FinanceiroPage';
import { PainelBarbeiroPage } from '../pages/barbeiro/PainelBarbeiroPage';
import { ServicosPage } from '../pages/barbeiro/ServicosPage';
import { StoriesPage } from '../pages/barbeiro/StoriesPage';
import { AgendarPage } from '../pages/cliente/AgendarPage';
import { AreaClientePage } from '../pages/cliente/AreaClientePage';
import { HomePage } from '../pages/HomePage';
import { TvPage } from '../pages/tv/TvPage';
import { RotaProtegida } from './RotaProtegida';

export function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/cadastro" element={<CadastroPage />} />
        <Route path="/verificacao-pendente" element={<VerificacaoPendentePage />} />
        <Route path="/verificar-email" element={<VerificarEmailPage />} />
        <Route path="/esqueci-senha" element={<EsqueciSenhaPage />} />
        <Route path="/redefinir-senha" element={<RedefinirSenhaPage />} />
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
    </BrowserRouter>
  );
}
