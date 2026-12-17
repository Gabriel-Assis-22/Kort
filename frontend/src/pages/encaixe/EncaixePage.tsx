import { ArrowRight, CheckCircle2, Clock, Loader2, Sparkles, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChapeuBucket } from '../../components/artes';
import { BaseLayout } from '../../layouts/BaseLayout';
import { extrairMensagemErro } from '../../services/api';
import { encaixeService } from '../../services/encaixeService';
import type { OfertaEncaixePublica, ResultadoRespostaEncaixe } from '../../types/encaixe';
import { formatarDataHoraLocal } from '../../utils/formatadores';

function formatarContagem(expiraEm: string): string {
  const diff = new Date(expiraEm).getTime() - Date.now();
  if (diff <= 0) return 'Expirada';
  const seg = Math.floor(diff / 1000);
  const min = Math.floor(seg / 60);
  const resto = seg % 60;
  return `${String(min).padStart(2, '0')}:${String(resto).padStart(2, '0')}`;
}

export function EncaixePage() {
  const { token = '' } = useParams<{ token: string }>();

  const [oferta, setOferta] = useState<OfertaEncaixePublica | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [respondendo, setRespondendo] = useState<'aceitar' | 'recusar' | null>(null);
  const [resultado, setResultado] = useState<ResultadoRespostaEncaixe | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [contagem, setContagem] = useState('');

  useEffect(() => {
    const carregar = async () => {
      setCarregando(true);
      setErro(null);
      try {
        const dados = await encaixeService.obterPorToken(token);
        setOferta(dados);
        setContagem(formatarContagem(dados.expiraEm));
      } catch (err) {
        setErro(extrairMensagemErro(err, 'Proposta de encaixe não encontrada ou inválida.'));
      } finally {
        setCarregando(false);
      }
    };

    if (token) void carregar();
    else {
      setCarregando(false);
      setErro('Link de encaixe inválido.');
    }
  }, [token]);

  useEffect(() => {
    if (!oferta || !oferta.podeResponder) return;
    const id = window.setInterval(() => {
      const texto = formatarContagem(oferta.expiraEm);
      setContagem(texto);
      if (texto === 'Expirada') {
        setOferta((atual) => (atual ? { ...atual, expirada: true, podeResponder: false, status: 'Expirada' } : atual));
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [oferta]);

  async function responder(acao: 'aceitar' | 'recusar') {
    setRespondendo(acao);
    setErro(null);
    try {
      const resp = acao === 'aceitar' ? await encaixeService.aceitar(token) : await encaixeService.recusar(token);
      setResultado(resp);
      setOferta((atual) =>
        atual ? { ...atual, status: resp.status, podeResponder: false } : atual,
      );
    } catch (err) {
      setErro(extrairMensagemErro(err, 'Não foi possível registrar sua resposta.'));
    } finally {
      setRespondendo(null);
    }
  }

  return (
    <BaseLayout>
      <div className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center">
        <div className="kort-card space-y-6 rounded-3xl p-6 text-center sm:p-8">
          {carregando ? (
            <div className="py-10">
              <Loader2 className="mx-auto h-8 w-8 animate-spin" style={{ color: 'var(--cor-destaque-legivel)' }} />
              <p className="mt-3 text-sm" style={{ color: 'var(--cor-texto-suave)' }}>
                Carregando proposta de encaixe...
              </p>
            </div>
          ) : resultado ? (
            <div className="space-y-4 py-4">
              {resultado.status === 'Aceita' ? (
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
              ) : (
                <Clock className="mx-auto h-12 w-12" style={{ color: 'var(--cor-destaque-legivel)' }} />
              )}
              <h1 className="font-display text-2xl font-bold uppercase" style={{ color: 'var(--cor-texto)' }}>
                {resultado.status === 'Aceita' ? 'Novo horário confirmado!' : 'Horário original mantido'}
              </h1>
              <p className="text-sm" style={{ color: 'var(--cor-texto-suave)' }}>
                {resultado.mensagem}
              </p>
              <Link
                to="/"
                className="kort-btn-destaque mt-2 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold"
              >
                Voltar para o início
              </Link>
            </div>
          ) : !oferta ? (
            <div className="space-y-4 py-4">
              <XCircle className="mx-auto h-12 w-12 text-red-500" />
              <h1 className="font-display text-2xl font-bold uppercase" style={{ color: 'var(--cor-texto)' }}>
                Link inválido
              </h1>
              <p className="text-sm" style={{ color: 'var(--cor-texto-suave)' }}>
                {erro ?? 'Esta proposta de encaixe não existe.'}
              </p>
              <Link
                to="/"
                className="kort-btn-contorno inline-flex rounded-xl px-5 py-2.5 text-sm font-semibold"
              >
                Voltar para o início
              </Link>
            </div>
          ) : (
            <>
              <div className="flex flex-col items-center gap-2">
                <ChapeuBucket compacto className="h-10 w-16" />
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold tracking-wider uppercase"
                  style={{ backgroundColor: 'var(--cor-destaque-suave)', color: 'var(--cor-destaque-legivel)' }}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Encaixe Inteligente
                </span>
                <h1 className="font-display mt-1 text-2xl font-bold uppercase sm:text-3xl" style={{ color: 'var(--cor-texto)' }}>
                  Olá, {oferta.primeiroNome}!
                </h1>
                <p className="text-sm" style={{ color: 'var(--cor-texto-suave)' }}>
                  Abriu uma vaga mais cedo hoje. Deseja antecipar seu atendimento?
                </p>
              </div>

              <div className="kort-card-suave grid grid-cols-1 items-center gap-3 rounded-2xl p-4 sm:grid-cols-11">
                <div className="sm:col-span-5">
                  <p className="text-[10px] font-semibold uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
                    Horário atual
                  </p>
                  <p className="mt-0.5 text-sm font-semibold line-through opacity-75" style={{ color: 'var(--cor-texto)' }}>
                    {formatarDataHoraLocal(oferta.horarioAtualInicio)}
                  </p>
                </div>
                <div className="flex justify-center sm:col-span-1">
                  <ArrowRight className="h-4 w-4 rotate-90 sm:rotate-0" style={{ color: 'var(--cor-destaque-legivel)' }} />
                </div>
                <div className="sm:col-span-5">
                  <p className="text-[10px] font-semibold uppercase" style={{ color: 'var(--cor-destaque-legivel)' }}>
                    Novo horário
                  </p>
                  <p className="mt-0.5 text-sm font-bold" style={{ color: 'var(--cor-texto)' }}>
                    {formatarDataHoraLocal(oferta.novoInicioProposto)}
                  </p>
                </div>
              </div>

              <p className="text-xs" style={{ color: 'var(--cor-texto-suave)' }}>
                Serviços: <strong style={{ color: 'var(--cor-texto)' }}>{oferta.servicosResumo}</strong>
              </p>

              {erro && (
                <div className="rounded-xl border border-red-500/35 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                  {erro}
                </div>
              )}

              {oferta.podeResponder ? (
                <div className="space-y-3">
                  <p className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-400">
                    <Clock className="h-3.5 w-3.5" />
                    Expira em {contagem} · vale para quem aceitar primeiro
                  </p>
                  <button
                    type="button"
                    disabled={respondendo !== null}
                    onClick={() => void responder('aceitar')}
                    className="kort-btn-destaque inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold disabled:opacity-60"
                  >
                    {respondendo === 'aceitar' ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4" />
                    )}
                    Aceitar novo horário
                  </button>
                  <button
                    type="button"
                    disabled={respondendo !== null}
                    onClick={() => void responder('recusar')}
                    className="kort-btn-contorno inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold disabled:opacity-60"
                  >
                    Recusar (manter meu horário)
                  </button>
                </div>
              ) : (
                <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-xs text-amber-400">
                  {oferta.status === 'Aceita'
                    ? 'Esta proposta já foi aceita.'
                    : oferta.status === 'Recusada'
                      ? 'Esta proposta foi recusada. Seu horário original continua mantido.'
                      : 'Esta proposta expirou ou já foi preenchida por outro cliente. Seu horário original continua mantido.'}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </BaseLayout>
  );
}
