import { CheckCircle2, LockKeyhole } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BaseLayout } from '../../layouts/BaseLayout';
import { extrairMensagemErro } from '../../services/api';
import { authService } from '../../services/authService';

export function RedefinirSenhaPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token')?.trim() ?? '';

  const [novaSenha, setNovaSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [sucesso, setSucesso] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  async function aoEnviar(e: FormEvent) {
    e.preventDefault();
    setErro(null);

    if (!token) {
      setErro('Link de redefinição inválido ou incompleto.');
      return;
    }

    if (novaSenha.length < 6) {
      setErro('A nova senha deve ter pelo menos 6 caracteres.');
      return;
    }

    if (novaSenha !== confirmarSenha) {
      setErro('As senhas informadas não conferem.');
      return;
    }

    setEnviando(true);
    try {
      const resp = await authService.redefinirSenha(token, novaSenha);
      setSucesso(resp.mensagem);
    } catch (err) {
      setErro(extrairMensagemErro(err, 'Não foi possível redefinir sua senha.'));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <BaseLayout>
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center">
        <div className="kort-card rounded-2xl p-6 sm:p-8">
          {sucesso ? (
            <div className="text-center">
              <CheckCircle2 className="mx-auto h-11 w-11 text-emerald-500" />
              <h1 className="font-display mt-4 text-xl font-bold uppercase" style={{ color: 'var(--cor-texto)' }}>
                Senha atualizada!
              </h1>
              <p className="mt-2 text-sm" style={{ color: 'var(--cor-texto-suave)' }}>
                {sucesso}
              </p>
              <Link
                to="/login"
                className="kort-btn-destaque mt-6 inline-flex w-full items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold"
              >
                Ir para o login
              </Link>
            </div>
          ) : (
            <>
              <div
                className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl"
                style={{ backgroundColor: 'var(--cor-destaque-suave)', color: 'var(--cor-destaque-legivel)' }}
              >
                <LockKeyhole className="h-6 w-6" />
              </div>

              <h1 className="font-display text-2xl font-bold uppercase" style={{ color: 'var(--cor-texto)' }}>
                Nova senha
              </h1>
              <p className="mt-1 text-sm" style={{ color: 'var(--cor-texto-suave)' }}>
                Defina uma nova senha para sua conta. Todas as sessões anteriores serão encerradas.
              </p>

              {!token && (
                <div className="mt-4 rounded-lg border border-amber-500/35 bg-amber-500/10 px-3.5 py-2.5 text-sm text-amber-400">
                  Token ausente na URL. Solicite um novo link de recuperação.
                </div>
              )}

              {erro && (
                <div className="mt-4 rounded-lg border border-red-500/35 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-400">
                  {erro}
                </div>
              )}

              <form onSubmit={aoEnviar} className="mt-5 space-y-4">
                <div>
                  <label htmlFor="novaSenha" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--cor-texto-suave)' }}>
                    Nova senha
                  </label>
                  <input
                    id="novaSenha"
                    type="password"
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={novaSenha}
                    onChange={(e) => setNovaSenha(e.target.value)}
                    placeholder="Mínimo de 6 caracteres"
                    className="kort-input"
                  />
                </div>

                <div>
                  <label htmlFor="confirmarSenha" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--cor-texto-suave)' }}>
                    Confirmar nova senha
                  </label>
                  <input
                    id="confirmarSenha"
                    type="password"
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={confirmarSenha}
                    onChange={(e) => setConfirmarSenha(e.target.value)}
                    placeholder="Repita a nova senha"
                    className="kort-input"
                  />
                </div>

                <button
                  type="submit"
                  disabled={enviando || !token}
                  className="kort-btn-destaque w-full cursor-pointer rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-60"
                >
                  {enviando ? 'Salvando...' : 'Redefinir senha'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </BaseLayout>
  );
}
