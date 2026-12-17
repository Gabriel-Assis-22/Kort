import { UserPlus } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ChapeuBucket } from '../../components/artes';
import { useAuth } from '../../hooks/useAuth';
import { BaseLayout } from '../../layouts/BaseLayout';
import { extrairMensagemErro } from '../../services/api';

export function CadastroPage() {
  const { usuario, cadastrar } = useAuth();
  const navigate = useNavigate();

  const [nome, setNome] = useState('');
  const [telefoneWhatsApp, setTelefoneWhatsApp] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  if (usuario) {
    return <Navigate to={usuario.perfil === 'Barbeiro' ? '/admin' : '/minha-conta'} replace />;
  }

  async function aoEnviar(e: FormEvent) {
    e.preventDefault();
    setErro(null);

    if (senha.length < 6) {
      setErro('A senha deve ter pelo menos 6 caracteres.');
      return;
    }

    if (senha !== confirmarSenha) {
      setErro('As senhas informadas não conferem.');
      return;
    }

    setEnviando(true);
    try {
      await cadastrar({ nome, telefoneWhatsApp, email, senha });
      navigate('/verificacao-pendente', { replace: true });
    } catch (err) {
      setErro(extrairMensagemErro(err, 'Não foi possível concluir o cadastro.'));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <BaseLayout>
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center">
        <div className="kort-card rounded-2xl p-6 sm:p-8">
          <div className="mb-6 flex flex-col items-start gap-2">
            <ChapeuBucket compacto className="h-9 w-14" />
            <h1 className="font-display text-2xl font-bold uppercase" style={{ color: 'var(--cor-texto)' }}>
              Criar conta
            </h1>
            <p className="text-sm" style={{ color: 'var(--cor-texto-suave)' }}>
              Preencha seus dados e confirme seu e-mail para liberar o agendamento.
            </p>
          </div>

          {erro && (
            <div className="mb-4 rounded-lg border border-red-500/35 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-400">
              {erro}
            </div>
          )}

          <form onSubmit={aoEnviar} className="space-y-4">
            <div>
              <label htmlFor="nome" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--cor-texto-suave)' }}>
                Nome completo
              </label>
              <input
                id="nome"
                type="text"
                required
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="João da Silva"
                className="kort-input"
              />
            </div>

            <div>
              <label htmlFor="telefone" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--cor-texto-suave)' }}>
                WhatsApp
              </label>
              <input
                id="telefone"
                type="tel"
                required
                value={telefoneWhatsApp}
                onChange={(e) => setTelefoneWhatsApp(e.target.value)}
                placeholder="(11) 99999-9999"
                className="kort-input"
              />
            </div>

            <div>
              <label htmlFor="email" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--cor-texto-suave)' }}>
                E-mail
              </label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="voce@exemplo.com"
                className="kort-input"
              />
            </div>

            <div>
              <label htmlFor="senha" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--cor-texto-suave)' }}>
                Senha
              </label>
              <input
                id="senha"
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                placeholder="Mínimo de 6 caracteres"
                className="kort-input"
              />
            </div>

            <div>
              <label htmlFor="confirmarSenha" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--cor-texto-suave)' }}>
                Confirmar senha
              </label>
              <input
                id="confirmarSenha"
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={confirmarSenha}
                onChange={(e) => setConfirmarSenha(e.target.value)}
                placeholder="Repita sua senha"
                className="kort-input"
              />
            </div>

            <button
              type="submit"
              disabled={enviando}
              className="kort-btn-destaque flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-60"
            >
              <UserPlus className="h-4 w-4" />
              {enviando ? 'Criando conta...' : 'Criar conta'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm" style={{ color: 'var(--cor-texto-suave)' }}>
            Já possui conta?{' '}
            <Link to="/login" className="font-semibold hover:underline" style={{ color: 'var(--cor-destaque-legivel)' }}>
              Entrar
            </Link>
          </p>
        </div>
      </div>
    </BaseLayout>
  );
}
