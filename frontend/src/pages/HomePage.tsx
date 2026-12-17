import { ArrowRight, CheckCircle2, Clock, RefreshCw, RotateCcw, Sparkles, WifiOff } from 'lucide-react';
import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import barbeiroTrabalhoUrl from '../assets/artes/barbeiro-trabalho.jpg';
import {
  ArteBarbeiroAssinatura,
  ChapeuBucket,
  EmblemaKort,
  ImagemComSobreposicao,
  ListrasBarbearia,
  NavalhaArticulada,
  PenteBarbeiro,
  TesouraProgresso,
} from '../components/artes';
import { useAuth } from '../hooks/useAuth';
import { useProgressoScroll } from '../hooks/useProgressoScroll';
import { useTema } from '../hooks/useTema';
import { BaseLayout } from '../layouts/BaseLayout';

const ETAPAS_AGENDAMENTO = ['Serviços', 'Data e Horário', 'Confirmação'];

export function HomePage() {
  const { configuracao, paletaAtiva, superficieAtiva, exibirArteBarbeiro, carregando, apiConectada, recarregar } =
    useTema();
  const { usuario } = useAuth();

  const [etapaDemo, setEtapaDemo] = useState(1);
  const [concluidoDemo, setConcluidoDemo] = useState(false);

  const secaoArtesRef = useRef<HTMLElement | null>(null);
  const secaoEmblemaRef = useRef<HTMLElement | null>(null);
  const progressoArtes = useProgressoScroll(secaoArtesRef, { inicio: 0.94, fim: 0.35 });
  const progressoEmblema = useProgressoScroll(secaoEmblemaRef, { inicio: 0.95, fim: 0.4 });

  function avancarEtapaDemo() {
    if (concluidoDemo) {
      setConcluidoDemo(false);
      setEtapaDemo(1);
      return;
    }
    if (etapaDemo < ETAPAS_AGENDAMENTO.length) {
      setEtapaDemo((e) => e + 1);
    } else {
      setConcluidoDemo(true);
    }
  }

  return (
    <BaseLayout>
      <div className="flex flex-col gap-16 sm:gap-24">
        {/* Hero editorial com a ilustração autoral do barbeiro */}
        <section className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="flex flex-col items-start gap-5 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-3">
              <span
                className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.22em] uppercase"
                style={{ color: 'var(--cor-destaque-legivel)' }}
              >
                <span
                  className="inline-block h-0.5 w-7 rounded-full"
                  style={{ backgroundColor: 'var(--cor-destaque-legivel)' }}
                />
                Estética &amp; Precisão
              </span>

              {carregando ? (
                <span
                  className="kort-card-suave inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium"
                  style={{ color: 'var(--cor-texto-suave)' }}
                >
                  <RefreshCw className="h-3 w-3 animate-spin" />
                  Conectando...
                </span>
              ) : apiConectada ? (
                <span
                  className="kort-card-suave inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium text-emerald-500"
                >
                  <CheckCircle2 className="h-3 w-3" />
                  Online
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => void recarregar()}
                  className="kort-card-suave inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium text-amber-500"
                >
                  <WifiOff className="h-3 w-3" />
                  API offline — tentar novamente
                </button>
              )}
            </div>

            <h1
              className="font-display text-4xl leading-[1.02] font-bold tracking-tight uppercase sm:text-6xl"
              style={{ color: 'var(--cor-texto)' }}
            >
              {configuracao.nome}
            </h1>

            <p className="max-w-xl text-base leading-relaxed" style={{ color: 'var(--cor-texto-suave)' }}>
              Reserve seu horário em poucos toques, sem filas e sem espera. Escolha os serviços,
              confirme na hora e acompanhe tudo direto pelo navegador.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {usuario ? (
                <Link
                  to={usuario.perfil === 'Barbeiro' ? '/admin' : '/minha-conta'}
                  className="kort-btn-destaque inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold"
                >
                  {usuario.perfil === 'Barbeiro' ? 'Abrir Painel do Barbeiro' : 'Ir para Minha Conta'}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <>
                  <Link
                    to="/cadastro"
                    className="kort-btn-destaque inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold"
                  >
                    Agendar / Criar conta
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/login"
                    className="kort-btn-contorno inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold"
                  >
                    Já tenho conta
                  </Link>
                </>
              )}
            </div>

            <div className="mt-2 grid w-full max-w-lg grid-cols-3 gap-3">
              <div className="kort-card rounded-xl px-3.5 py-3">
                <div className="flex items-center gap-1.5 text-[11px]" style={{ color: 'var(--cor-texto-suave)' }}>
                  <Clock className="h-3.5 w-3.5" style={{ color: 'var(--cor-destaque-legivel)' }} />
                  Grade
                </div>
                <p className="mt-1 text-sm font-bold" style={{ color: 'var(--cor-texto)' }}>
                  {configuracao.intervaloGradeMinutos} min
                </p>
              </div>

              <div className="kort-card rounded-xl px-3.5 py-3">
                <div className="flex items-center gap-1.5 text-[11px]" style={{ color: 'var(--cor-texto-suave)' }}>
                  <Sparkles className="h-3.5 w-3.5" style={{ color: 'var(--cor-destaque-legivel)' }} />
                  Superfície
                </div>
                <p className="mt-1 text-sm font-bold" style={{ color: 'var(--cor-texto)' }}>
                  {superficieAtiva}
                </p>
              </div>

              <div className="kort-card rounded-xl px-3.5 py-3">
                <div className="text-[11px]" style={{ color: 'var(--cor-texto-suave)' }}>
                  Paleta 60-30-10
                </div>
                <div className="mt-1.5 flex items-center gap-1.5">
                  {[paletaAtiva.corBase60, paletaAtiva.corSecundaria30, paletaAtiva.corDestaque10].map((cor) => (
                    <span
                      key={cor}
                      title={cor}
                      className="h-4 w-4 rounded-full"
                      style={{ backgroundColor: cor, border: '1px solid var(--cor-borda-forte)' }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="relative flex items-center justify-center lg:col-span-5">
            {exibirArteBarbeiro ? (
              <div className="relative w-full max-w-[340px]">
                <ArteBarbeiroAssinatura className="min-h-[420px] sm:min-h-[480px]" />
                <div className="kort-card absolute -bottom-3 left-2 flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 sm:left-0">
                  <ChapeuBucket compacto className="h-7 w-10 shrink-0" />
                  <div className="leading-tight">
                    <p className="text-[10px] font-semibold tracking-wider uppercase" style={{ color: 'var(--cor-destaque-legivel)' }}>
                      Assinatura
                    </p>
                    <p className="text-xs font-bold" style={{ color: 'var(--cor-texto)' }}>
                      Estilo da casa
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="kort-card flex w-full max-w-sm flex-col items-center justify-center gap-4 rounded-3xl p-10">
                <EmblemaKort progresso={1} className="h-44 w-44" />
                <ChapeuBucket progresso={1} className="h-20 w-32" />
              </div>
            )}
          </div>
        </section>

        {/* Seção orientada à rolagem (Scroll-Driven) */}
        <section ref={secaoArtesRef} className="space-y-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p
                className="text-xs font-semibold tracking-[0.2em] uppercase"
                style={{ color: 'var(--cor-destaque-legivel)' }}
              >
                Experiência Kort
              </p>
              <h2
                className="font-display mt-1 text-2xl font-bold tracking-wide uppercase sm:text-3xl"
                style={{ color: 'var(--cor-texto)' }}
              >
                Cada detalhe no ponto certo
              </h2>
            </div>
            <p className="max-w-md text-sm" style={{ color: 'var(--cor-texto-suave)' }}>
              Os serviços, banners promocionais e horários em tempo real da vitrine serão conectados
              na próxima etapa (Fase 3B e Fase 4).
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            <article className="kort-card flex flex-col justify-between rounded-2xl p-6">
              <div className="flex h-28 items-center justify-center">
                <ChapeuBucket progresso={progressoArtes} className="h-24 w-40" />
              </div>
              <div className="mt-4">
                <h3 className="font-display text-lg font-semibold uppercase" style={{ color: 'var(--cor-texto)' }}>
                  Identidade própria
                </h3>
                <p className="mt-1 text-sm leading-relaxed" style={{ color: 'var(--cor-texto-suave)' }}>
                  Visual moderno que respeita o estilo da barbearia, com modo claro/escuro e contraste
                  automático para leitura confortável.
                </p>
              </div>
            </article>

            <article className="kort-card flex flex-col justify-between rounded-2xl p-6">
              <div className="flex h-28 items-center justify-center">
                <NavalhaArticulada progresso={progressoArtes} className="h-24 w-48" />
              </div>
              <div className="mt-4">
                <h3 className="font-display text-lg font-semibold uppercase" style={{ color: 'var(--cor-texto)' }}>
                  Horário garantido
                </h3>
                <p className="mt-1 text-sm leading-relaxed" style={{ color: 'var(--cor-texto-suave)' }}>
                  Agenda inteligente que combina a duração de vários serviços e bloqueia conflitos de
                  horário automaticamente.
                </p>
              </div>
            </article>

            <article className="kort-card flex flex-col justify-between rounded-2xl p-6">
              <div className="flex h-28 items-center justify-center">
                <PenteBarbeiro progresso={progressoArtes} className="h-20 w-48" />
              </div>
              <div className="mt-4">
                <h3 className="font-display text-lg font-semibold uppercase" style={{ color: 'var(--cor-texto)' }}>
                  Fluxo sem atrito
                </h3>
                <p className="mt-1 text-sm leading-relaxed" style={{ color: 'var(--cor-texto-suave)' }}>
                  Agendamento rápido, recado direto para o barbeiro, Pix Copia e Cola quando ativo e
                  encaixe inteligente em desistências.
                </p>
              </div>
            </article>
          </div>
        </section>

        {/* Destaque editorial com foto real do barbeiro e trabalho freestyle (controlado por ExibirArteBarbeiro) */}
        {exibirArteBarbeiro && (
          <SecaoDestaqueReal
            destinoCta={usuario ? (usuario.perfil === 'Barbeiro' ? '/admin' : '/minha-conta') : '/cadastro'}
          />
        )}

        {/* Preview interativo da Tesoura Modular (orientada a etapas) + Emblema / Listras */}
        <section ref={secaoEmblemaRef} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="kort-card flex flex-col items-center justify-between gap-5 rounded-3xl p-6 text-center sm:p-8 lg:col-span-8">
            <div>
              <p
                className="text-xs font-semibold tracking-[0.2em] uppercase"
                style={{ color: 'var(--cor-destaque-legivel)' }}
              >
                Como funciona o agendamento
              </p>
              <h2
                className="font-display mt-1 text-2xl font-bold uppercase"
                style={{ color: 'var(--cor-texto)' }}
              >
                Do primeiro clique ao corte confirmado
              </h2>
            </div>

            <TesouraProgresso
              etapa={etapaDemo}
              totalEtapas={ETAPAS_AGENDAMENTO.length}
              concluido={concluidoDemo}
              rotulos={ETAPAS_AGENDAMENTO}
              aoSelecionarEtapa={(n) => {
                setConcluidoDemo(false);
                setEtapaDemo(n);
              }}
            />

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={avancarEtapaDemo}
                className="kort-btn-destaque inline-flex cursor-pointer items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold"
              >
                {concluidoDemo ? (
                  <>
                    <RotateCcw className="h-3.5 w-3.5" />
                    Recomeçar demonstração
                  </>
                ) : etapaDemo < ETAPAS_AGENDAMENTO.length ? (
                  <>
                    Avançar etapa
                    <ArrowRight className="h-3.5 w-3.5" />
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Finalizar corte
                  </>
                )}
              </button>
              <span className="text-xs" style={{ color: 'var(--cor-texto-suave)' }}>
                {concluidoDemo
                  ? 'Horário confirmado!'
                  : `Etapa ${etapaDemo} de ${ETAPAS_AGENDAMENTO.length} — ${ETAPAS_AGENDAMENTO[etapaDemo - 1]}`}
              </span>
            </div>
          </div>

          <div className="kort-card flex items-center justify-center gap-6 rounded-3xl p-6 lg:col-span-4">
            <ListrasBarbearia progresso={progressoEmblema} className="h-40 w-14 shrink-0" />
            <EmblemaKort progresso={progressoEmblema} className="h-36 w-36 shrink-0" />
          </div>
        </section>
      </div>
    </BaseLayout>
  );
}

function SecaoDestaqueReal({ destinoCta }: { destinoCta: string }) {
  const secaoRef = useRef<HTMLElement | null>(null);
  const progresso = useProgressoScroll(secaoRef, { inicio: 0.94, fim: 0.38 });

  return (
    <section ref={secaoRef}>
      <div className="kort-card grid grid-cols-1 items-center gap-6 rounded-3xl p-5 sm:p-8 lg:grid-cols-12 lg:gap-10">
        <div
          className="mx-auto w-full max-w-[460px] lg:col-span-5 lg:mx-0"
          style={{
            transform: `translate3d(0, ${(1 - progresso) * 20}px, 0) scale(${0.96 + progresso * 0.04})`,
            opacity: 0.45 + progresso * 0.55,
            willChange: 'transform, opacity',
          }}
        >
          <ImagemComSobreposicao
            src={barbeiroTrabalhoUrl}
            alt="Barbeiro da casa apresentando corte freestyle com desenho de leão e cruz"
            variante="card"
            className="group aspect-[477/392] w-full rounded-2xl shadow-lg"
            imagemClassName="group-hover:scale-105"
          >
            <div className="flex h-full items-end p-3.5">
              <span
                className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-semibold backdrop-blur-md"
                style={{
                  backgroundColor: 'rgba(22, 26, 29, 0.72)',
                  color: '#f8f9fa',
                  border: '1px solid rgba(255, 255, 255, 0.18)',
                }}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: 'var(--cor-arte-destaque)' }}
                />
                Freestyle &amp; Acabamento
              </span>
            </div>
          </ImagemComSobreposicao>
        </div>

        <div className="flex flex-col items-start gap-4 lg:col-span-7">
          <span
            className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.2em] uppercase"
            style={{ color: 'var(--cor-destaque-legivel)' }}
          >
            <span
              className="inline-block h-0.5 w-6 rounded-full"
              style={{ backgroundColor: 'var(--cor-destaque-legivel)' }}
            />
            Na cadeira · Trabalho real
          </span>

          <h2
            className="font-display text-2xl leading-tight font-bold uppercase sm:text-4xl"
            style={{ color: 'var(--cor-texto)' }}
          >
            Do traço à navalha
          </h2>

          <p className="max-w-xl text-sm leading-relaxed sm:text-base" style={{ color: 'var(--cor-texto-suave)' }}>
            A mesma identidade da marca entregue no resultado final: degradê limpo, barba alinhada
            e desenhos freestyle feitos com atenção aos mínimos detalhes.
          </p>

          <div className="flex flex-wrap gap-2 pt-1">
            {['Freestyle', 'Degradê', 'Barba & Acabamento'].map((especialidade) => (
              <span
                key={especialidade}
                className="kort-card-suave rounded-full px-3.5 py-1 text-xs font-semibold"
                style={{ color: 'var(--cor-texto)' }}
              >
                {especialidade}
              </span>
            ))}
          </div>

          <div className="pt-2">
            <Link
              to={destinoCta}
              className="kort-btn-destaque inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold sm:text-sm"
            >
              Garantir meu horário
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
