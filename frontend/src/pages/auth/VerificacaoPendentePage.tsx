import { MailCheck, RefreshCw, Send } from 'lucide-react';
import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { BaseLayout } from '../../layouts/BaseLayout';
import { extrairMensagemErro } from '../../services/api';
import { authService } from '../../services/authService';

export function VerificacaoPendentePage() {
  const { usuario, atualizarUsuario } = useAuth();
  const navigate = useNavigate();

  const [emailManual, setEmailManual] = useState(usuario?.email ?? '');
  const [reenviando, setReenviando] = useState(false);
  const [verificando, setVerificando] = useState(false);
  const [sucesso, setSucesso] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  if (usuario?.emailVerificado) {
    return <Navigate to={usuario.perfil === 'Barbeiro' ? '/admin' : '/minha-conta'} replace />;
  }

  async function aoReenviar() {
    const emailAlvo = usuario?.email ?? emailManual.trim();
    if (!emailAlvo) {
      setErro('Informe o e-mail cadastrado para reenviar o link.');
      return;
    }

    setErro(null);
    setSucesso(null);
    setReenviando(true);
    try {
      const resp = await authService.reenviarVerificacao(emailAlvo);
      setSucesso(resp.mensagem);
    } catch (err) {
      setErro(extrairMensagemErro(err, 'Não foi possível reenviar o e-mail agora.'));
    } finally {
      setReenviando(false);
    }
  }

  async function aoAtualizarStatus() {
    setErro(null);
    setVerificando(true);
    try {
      const atualizado = await atualizarUsuario();
      if (atualizado?.emailVerificado) {
        navigate('/minha-conta', { replace: true });
      } else {
        setErro('Seu e-mail ainda consta como pendente. Clique no link enviado para sua caixa de entrada.');
      }
    } finally {
      setVerificando(false);
    }
  }

  return (
    <BaseLayout>
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center">
        <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs sm:p-8">
          <div className="bg-secundaria/15 text-secundaria mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl">
            <MailCheck className="h-6 w-6" />
          </div>

          <h1 className="text-primaria text-2xl font-bold tracking-tight">Confirme seu e-mail</h1>
          <p className="mt-2 text-sm leading-relaxed text-neutral-600">
            Enviamos um link de confirmação para{' '}
            <strong className="text-neutral-900">{usuario?.email ?? 'seu e-mail cadastrado'}</strong>. Você só
            poderá agendar horários após confirmar o endereço.
          </p>

          {!usuario && (
            <div className="mt-4">
              <label htmlFor="emailManual" className="mb-1 block text-sm font-medium text-neutral-700">
                E-mail cadastrado
              </label>
              <input
                id="emailManual"
                type="email"
                value={emailManual}
                onChange={(e) => setEmailManual(e.target.value)}
                placeholder="voce@exemplo.com"
                className="w-full rounded-lg border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-neutral-900"
              />
            </div>
          )}

          {sucesso && (
            <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800">
              {sucesso}
            </div>
          )}

          {erro && (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
              {erro}
            </div>
          )}

          <div className="mt-6 flex flex-col gap-3">
            {usuario && (
              <button
                type="button"
                onClick={() => void aoAtualizarStatus()}
                disabled={verificando}
                className="bg-primaria flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-60"
              >
                <RefreshCw className={`h-4 w-4 ${verificando ? 'animate-spin' : ''}`} />
                {verificando ? 'Verificando...' : 'Já confirmei meu e-mail'}
              </button>
            )}

            <button
              type="button"
              onClick={() => void aoReenviar()}
              disabled={reenviando}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm font-semibold text-neutral-800 transition hover:bg-neutral-50 disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {reenviando ? 'Reenviando...' : 'Reenviar e-mail de verificação'}
            </button>
          </div>
        </div>
      </div>
    </BaseLayout>
  );
}
