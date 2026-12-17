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
        <div className="kort-card rounded-2xl p-6 sm:p-8">
          <div
            className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl"
            style={{ backgroundColor: 'var(--cor-destaque-suave)', color: 'var(--cor-destaque-legivel)' }}
          >
            <MailCheck className="h-6 w-6" />
          </div>

          <h1 className="font-display text-2xl font-bold uppercase" style={{ color: 'var(--cor-texto)' }}>
            Confirme seu e-mail
          </h1>
          <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--cor-texto-suave)' }}>
            Enviamos um link de confirmação para{' '}
            <strong style={{ color: 'var(--cor-texto)' }}>{usuario?.email ?? 'seu e-mail cadastrado'}</strong>. Você só
            poderá agendar horários após confirmar o endereço.
          </p>

          {!usuario && (
            <div className="mt-4">
              <label htmlFor="emailManual" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--cor-texto-suave)' }}>
                E-mail cadastrado
              </label>
              <input
                id="emailManual"
                type="email"
                value={emailManual}
                onChange={(e) => setEmailManual(e.target.value)}
                placeholder="voce@exemplo.com"
                className="kort-input"
              />
            </div>
          )}

          {sucesso && (
            <div className="mt-4 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-2.5 text-sm text-emerald-400">
              {sucesso}
            </div>
          )}

          {erro && (
            <div className="mt-4 rounded-lg border border-red-500/35 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-400">
              {erro}
            </div>
          )}

          <div className="mt-6 flex flex-col gap-3">
            {usuario && (
              <button
                type="button"
                onClick={() => void aoAtualizarStatus()}
                disabled={verificando}
                className="kort-btn-destaque flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-60"
              >
                <RefreshCw className={`h-4 w-4 ${verificando ? 'animate-spin' : ''}`} />
                {verificando ? 'Verificando...' : 'Já confirmei meu e-mail'}
              </button>
            )}

            <button
              type="button"
              onClick={() => void aoReenviar()}
              disabled={reenviando}
              className="kort-btn-contorno flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-60"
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
