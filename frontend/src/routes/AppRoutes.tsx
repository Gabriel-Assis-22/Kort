import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { CadastroPage } from '../pages/auth/CadastroPage';
import { EsqueciSenhaPage } from '../pages/auth/EsqueciSenhaPage';
import { LoginPage } from '../pages/auth/LoginPage';
import { RedefinirSenhaPage } from '../pages/auth/RedefinirSenhaPage';
import { VerificacaoPendentePage } from '../pages/auth/VerificacaoPendentePage';
import { VerificarEmailPage } from '../pages/auth/VerificarEmailPage';
import { PainelBarbeiroPage } from '../pages/barbeiro/PainelBarbeiroPage';
import { AreaClientePage } from '../pages/cliente/AreaClientePage';
import { HomePage } from '../pages/HomePage';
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

        <Route
          path="/minha-conta"
          element={
            <RotaProtegida perfilPermitido="Cliente">
              <AreaClientePage />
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

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
