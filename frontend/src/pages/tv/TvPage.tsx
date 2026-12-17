import {
  Bell,
  Clock,
  Eye,
  EyeOff,
  Maximize2,
  MessageSquare,
  Play,
  Tv,
  Volume2,
  VolumeX,
  WifiOff,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArteBarbeiroAssinatura, ChapeuBucket } from '../../components/artes';
import { extrairMensagemErro } from '../../services/api';
import { criarConexaoTv } from '../../services/signalrService';
import { tvService } from '../../services/tvService';
import { CORES_STATUS_AGENDAMENTO, LABELS_STATUS_AGENDAMENTO } from '../../types/agendamento';
import type { EventoNotificacao, PayloadAlertaTempoReal, TvEstado } from '../../types/notificacao';
import { derivarTokensTema } from '../../utils/coresTema';
import { desbloquearAudioTv, tocarSomAlertaTv } from '../../utils/somAlerta';
import { extrairYouTubeEmbed } from '../../utils/youtube';

const CHAVE_TV_TOKEN = 'kort.tvToken';

function extrairTokenDeEntrada(entrada: string): string {
  const limpo = entrada.trim();
  if (/^https?:\/\//i.test(limpo)) {
    try {
      const url = new URL(limpo);
      return url.searchParams.get('token')?.trim() ?? limpo;
    } catch {
      return limpo;
    }
  }
  return limpo;
}

export function TvPage() {
  const [searchParams] = useSearchParams();

  const [token, setToken] = useState<string>(() => {
    const daUrl = searchParams.get('token')?.trim();
    if (daUrl) {
      localStorage.setItem(CHAVE_TV_TOKEN, daUrl);
      return daUrl;
    }
    return localStorage.getItem(CHAVE_TV_TOKEN) ?? '';
  });

  const [tokenInput, setTokenInput] = useState('');
  const [estado, setEstado] = useState<TvEstado | null>(null);
  const [iniciado, setIniciado] = useState(false);
  const [overlayVisivel, setOverlayVisivel] = useState(false);
  const [alertaAtual, setAlertaAtual] = useState<EventoNotificacao | null>(null);
  const [segundosRestantes, setSegundosRestantes] = useState(0);
  const [conectado, setConectado] = useState(false);
  const [relogio, setRelogio] = useState(() => new Date());
  const [erro, setErro] = useState<string | null>(null);

  const estadoRef = useRef<TvEstado | null>(null);
  const iniciadoRef = useRef(false);
  estadoRef.current = estado;
  iniciadoRef.current = iniciado;

  // Remove o token da barra de endereço após salvar em localStorage.
  useEffect(() => {
    if (searchParams.get('token')) {
      window.history.replaceState({}, '', '/tv');
    }
  }, [searchParams]);

  // Relógio de 1 segundo (para tela ociosa sem YouTube e cabeçalho do overlay).
  useEffect(() => {
    const id = window.setInterval(() => setRelogio(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Aplica a paleta 60-30-10 da barbearia em tempo real quando a configuração da TV muda.
  useEffect(() => {
    if (!estado) return;
    const root = document.documentElement;
    const tokens = derivarTokensTema(
      {
        corBase60: estado.corBase60,
        corSecundaria30: estado.corSecundaria30,
        corDestaque10: estado.corDestaque10,
      },
      'dark',
      estado.estiloSuperficie,
    );
    root.setAttribute('data-theme', 'dark');
    root.setAttribute('data-surface', estado.estiloSuperficie === 'Glass' ? 'glass' : 'solid');
    for (const [chave, valor] of Object.entries(tokens)) {
      root.style.setProperty(chave, valor);
    }
    document.title = `Modo TV — ${estado.nomeBarbearia}`;
  }, [estado]);

  const abrirOverlay = useCallback((duracaoSegundos: number, evento?: EventoNotificacao | null) => {
    if (evento !== undefined) setAlertaAtual(evento);
    setSegundosRestantes(Math.max(5, duracaoSegundos));
    setOverlayVisivel(true);
  }, []);

  // Contagem regressiva automática para recolher o overlay sem desmontar o YouTube.
  useEffect(() => {
    if (!overlayVisivel || segundosRestantes <= 0) return;
    const id = window.setInterval(() => {
      setSegundosRestantes((atual) => {
        if (atual <= 1) {
          setOverlayVisivel(false);
          return 0;
        }
        return atual - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [overlayVisivel, segundosRestantes]);

  // Carga inicial + conexão SignalR com reconexão automática.
  useEffect(() => {
    if (!token) return;
    let ativo = true;

    const carregarEstado = async () => {
      try {
        const dados = await tvService.obterEstado(token);
        if (ativo) {
          setEstado(dados);
          setErro(null);
        }
      } catch (err) {
        if (ativo) {
          setErro(extrairMensagemErro(err, 'Token da TV inválido ou servidor indisponível.'));
        }
      }
    };

    void carregarEstado();

    const conexao = criarConexaoTv(token);

    conexao.on('EstadoTv', (dados: TvEstado) => {
      if (ativo) {
        setEstado(dados);
        setConectado(true);
        setErro(null);
      }
    });

    conexao.on('ConfiguracaoTvAtualizada', (dados: TvEstado) => {
      if (ativo) setEstado(dados);
    });

    conexao.on('EventoAlerta', (payload: PayloadAlertaTempoReal) => {
      if (!ativo) return;
      setEstado(payload.estadoTv);

      if (payload.evento.exibirOverlayTv) {
        const duracao = payload.estadoTv.tvOverlayDuracaoSegundos || 45;
        abrirOverlay(duracao, payload.evento);
        if (iniciadoRef.current && payload.estadoTv.tvSomAtivo) {
          tocarSomAlertaTv();
        }
      }
    });

    conexao.on('TvTokenRevogado', () => {
      if (!ativo) return;
      localStorage.removeItem(CHAVE_TV_TOKEN);
      setToken('');
      setEstado(null);
      setConectado(false);
      setErro('O token desta TV foi revogado pelo barbeiro. Pareie novamente com o novo link.');
    });

    conexao.onreconnecting(() => {
      if (ativo) setConectado(false);
    });

    conexao.onreconnected(() => {
      if (ativo) {
        setConectado(true);
        void carregarEstado();
      }
    });

    conexao.onclose(() => {
      if (ativo) setConectado(false);
    });

    conexao
      .start()
      .then(() => {
        if (ativo) setConectado(true);
      })
      .catch(() => {
        if (ativo) setConectado(false);
      });

    return () => {
      ativo = false;
      void conexao.stop();
    };
  }, [token, abrirOverlay]);

  const youtube = useMemo(
    () => extrairYouTubeEmbed(estado?.tvYoutubeUrl, false),
    [estado?.tvYoutubeUrl],
  );

  async function aoIniciarTv() {
    await desbloquearAudioTv();
    setIniciado(true);
    if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
      try {
        await document.documentElement.requestFullscreen();
      } catch {
        // Alguns navegadores de Smart TV já rodam em tela cheia ou bloqueiam fullscreen.
      }
    }
    if (estadoRef.current?.tvSomAtivo) {
      tocarSomAlertaTv();
    }
  }

  function aoSalvarToken(e: FormEvent) {
    e.preventDefault();
    const extraido = extrairTokenDeEntrada(tokenInput);
    if (!extraido) return;
    localStorage.setItem(CHAVE_TV_TOKEN, extraido);
    setErro(null);
    setToken(extraido);
  }

  async function alternarFullscreen() {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignora caso não suportado.
    }
  }

  const horaFormatada = relogio.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const dataFormatada = relogio.toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
  });

  // Tela de pareamento quando não há token salvo
  if (!token) {
    return (
      <div className="kort-fundo-pagina fixed inset-0 flex items-center justify-center p-6">
        <form onSubmit={aoSalvarToken} className="kort-card relative z-10 w-full max-w-lg space-y-5 rounded-3xl p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl" style={{ backgroundColor: 'var(--cor-destaque-suave)', color: 'var(--cor-destaque-legivel)' }}>
            <Tv className="h-7 w-7" />
          </div>
          <div>
            <h1 className="font-display text-3xl font-bold uppercase" style={{ color: 'var(--cor-texto)' }}>
              Parear Modo TV
            </h1>
            <p className="mt-2 text-sm" style={{ color: 'var(--cor-texto-suave)' }}>
              Cole o link ou token disponível em <strong>Painel → Configurações → Modo TV</strong>.
            </p>
          </div>
          {erro && (
            <div className="rounded-xl border border-red-500/35 bg-red-500/10 px-4 py-3 text-sm text-red-400">
              {erro}
            </div>
          )}
          <input
            type="text"
            required
            value={tokenInput}
            onChange={(e) => setTokenInput(e.target.value)}
            placeholder="Token ou URL completa (/tv?token=...)"
            className="kort-input font-mono text-sm"
          />
          <button type="submit" className="kort-btn-destaque w-full cursor-pointer rounded-xl px-6 py-3 text-sm font-semibold">
            Conectar TV
          </button>
        </form>
      </div>
    );
  }

  const duracaoTotal = Math.max(5, estado?.tvOverlayDuracaoSegundos ?? 45);
  const percentualRestante = Math.min(100, (segundosRestantes / duracaoTotal) * 100);

  return (
    <div className="fixed inset-0 overflow-hidden bg-black text-white select-none">
      {/* Camada 1: Player do YouTube (SEMPRE montado após iniciar para nunca perder o ponto de reprodução) */}
      {iniciado && youtube ? (
        <iframe
          key={youtube.chave}
          src={youtube.embedUrl}
          title={`YouTube — ${estado?.nomeBarbearia ?? 'Kort TV'}`}
          className="h-full w-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
        />
      ) : (
        /* Fundo ocioso da barbearia (antes de iniciar ou quando não há vídeo YouTube configurado) */
        <div
          className="kort-fundo-pagina flex h-full w-full items-center justify-between gap-12 px-10 py-12 lg:px-20"
          style={{ backgroundColor: 'var(--cor-fundo)' }}
        >
          <div className="relative z-10 flex max-w-2xl flex-col gap-6">
            <div className="flex items-center gap-4">
              {estado?.logoUrl ? (
                <img src={estado.logoUrl} alt={estado.nomeBarbearia} className="h-16 w-16 rounded-2xl object-cover" />
              ) : (
                <ChapeuBucket compacto className="h-12 w-20" />
              )}
              <div>
                <p className="text-sm font-semibold tracking-[0.25em] uppercase" style={{ color: 'var(--cor-destaque-legivel)' }}>
                  Modo TV
                </p>
                <h1 className="font-display text-4xl font-bold uppercase lg:text-6xl" style={{ color: 'var(--cor-texto)' }}>
                  {estado?.nomeBarbearia ?? 'Kort Barbearia'}
                </h1>
              </div>
            </div>

            <div>
              <p className="font-display text-7xl font-bold tracking-tight lg:text-9xl" style={{ color: 'var(--cor-texto)' }}>
                {horaFormatada}
              </p>
              <p className="mt-2 text-xl capitalize lg:text-2xl" style={{ color: 'var(--cor-texto-suave)' }}>
                {dataFormatada}
              </p>
            </div>

            {estado && estado.proximosAtendimentos.length > 0 && !youtube && iniciado && (
              <div className="kort-card max-w-xl space-y-2 rounded-3xl p-5">
                <p className="text-xs font-semibold tracking-wider uppercase" style={{ color: 'var(--cor-destaque-legivel)' }}>
                  Próximos atendimentos de hoje
                </p>
                {estado.proximosAtendimentos.slice(0, 4).map((at) => (
                  <div key={at.id} className="flex items-center justify-between gap-4 py-1.5 text-lg">
                    <span className="font-bold" style={{ color: 'var(--cor-texto)' }}>
                      {at.horaInicioLocal} · {at.clienteNome}
                    </span>
                    <span className="truncate text-base" style={{ color: 'var(--cor-texto-suave)' }}>
                      {at.servicosResumo}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {estado?.exibirArteBarbeiro && (
            <div className="relative z-10 hidden h-[82vh] max-w-[380px] flex-1 items-end justify-center lg:flex">
              <ArteBarbeiroAssinatura className="h-full w-full" />
            </div>
          )}
        </div>
      )}

      {/* Camada 2: Overlay Automático de Alerta (sobrepõe o YouTube sem desmontá-lo) */}
      <div
        className={`fixed inset-0 z-20 flex flex-col justify-between p-6 transition-all duration-500 sm:p-10 lg:p-14 ${
          overlayVisivel ? 'pointer-events-auto opacity-100 scale-100' : 'pointer-events-none opacity-0 scale-[0.98]'
        }`}
        style={{
          backgroundColor: 'rgba(12, 15, 18, 0.86)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
        }}
      >
        {/* Topo: alerta em destaque */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <ChapeuBucket compacto className="h-9 w-14" />
              <span className="font-display text-2xl font-bold uppercase tracking-wider">
                {estado?.nomeBarbearia ?? 'Kort'}
              </span>
            </div>
            <div className="flex items-center gap-4 text-xl font-bold">
              <span className="inline-flex items-center gap-2">
                <Clock className="h-5 w-5" style={{ color: 'var(--cor-destaque-legivel)' }} />
                {horaFormatada}
              </span>
              {segundosRestantes > 0 && (
                <span className="rounded-full bg-white/10 px-4 py-1 text-sm font-semibold">
                  Voltando em {segundosRestantes}s
                </span>
              )}
            </div>
          </div>

          {alertaAtual && (
            <div
              className="rounded-3xl p-6 shadow-2xl lg:p-8"
              style={{
                backgroundColor: 'var(--cor-destaque)',
                color: 'var(--cor-destaque-texto)',
              }}
            >
              <div className="flex items-center gap-3 text-sm font-bold tracking-[0.2em] uppercase opacity-90">
                <Bell className="h-5 w-5" />
                {alertaAtual.titulo}
              </div>
              <p className="font-display mt-2 text-3xl leading-tight font-bold lg:text-5xl">
                {alertaAtual.mensagem}
              </p>
            </div>
          )}
        </div>

        {/* Centro: próximos atendimentos + recados */}
        <div className="my-6 grid flex-1 grid-cols-1 gap-6 overflow-hidden lg:grid-cols-12">
          <div className="kort-card flex flex-col gap-3 overflow-hidden rounded-3xl p-6 lg:col-span-8">
            <h2 className="font-display text-xl font-bold uppercase tracking-wider" style={{ color: 'var(--cor-destaque-legivel)' }}>
              Próximos atendimentos do dia
            </h2>
            {!estado || estado.proximosAtendimentos.length === 0 ? (
              <p className="text-xl text-white/60">Sem mais atendimentos agendados para hoje.</p>
            ) : (
              <div className="space-y-3 overflow-y-auto pr-1">
                {estado.proximosAtendimentos.slice(0, 6).map((at, idx) => (
                  <div
                    key={at.id}
                    className="kort-card-suave flex items-center justify-between gap-4 rounded-2xl px-5 py-3.5"
                    style={{
                      borderColor: idx === 0 ? 'var(--cor-destaque-legivel)' : undefined,
                    }}
                  >
                    <div className="flex items-center gap-5 min-w-0">
                      <span className="font-display shrink-0 text-3xl font-bold" style={{ color: idx === 0 ? 'var(--cor-destaque-legivel)' : '#ffffff' }}>
                        {at.horaInicioLocal}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-2xl font-bold text-white">{at.clienteNome}</p>
                        <p className="truncate text-base text-white/75">{at.servicosResumo}</p>
                      </div>
                    </div>
                    <span className={`shrink-0 rounded-full px-3.5 py-1 text-xs font-bold uppercase ${CORES_STATUS_AGENDAMENTO[at.status]}`}>
                      {LABELS_STATUS_AGENDAMENTO[at.status]}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="kort-card flex flex-col gap-3 overflow-hidden rounded-3xl p-6 lg:col-span-4">
            <h2 className="font-display inline-flex items-center gap-2 text-xl font-bold uppercase tracking-wider" style={{ color: 'var(--cor-destaque-legivel)' }}>
              <MessageSquare className="h-5 w-5" />
              Recados
            </h2>
            {!estado || estado.recados.length === 0 ? (
              <p className="text-lg text-white/60">Nenhum recado pendente.</p>
            ) : (
              <div className="space-y-3 overflow-y-auto pr-1">
                {estado.recados.map((rec) => (
                  <div key={rec.agendamentoId} className="kort-card-suave rounded-2xl p-4">
                    <p className="text-sm font-bold text-white">
                      {rec.horaInicioLocal} · {rec.clienteNome}
                    </p>
                    <p className="mt-1 text-lg leading-snug text-white/85">{rec.mensagem}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Barra de progresso do retorno automático */}
        <div className="h-2 w-full overflow-hidden rounded-full bg-white/15">
          <div
            className="h-full rounded-full transition-all duration-1000 ease-linear"
            style={{ width: `${percentualRestante}%`, backgroundColor: 'var(--cor-destaque-legivel)' }}
          />
        </div>
      </div>

      {/* Camada 3: Gate inicial de interação única (libera autoplay/som na Smart TV) */}
      {!iniciado && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/55 p-6 backdrop-blur-xs">
          <div className="kort-card flex max-w-md flex-col items-center gap-5 rounded-3xl p-8 text-center">
            <ChapeuBucket compacto className="h-12 w-20" />
            <div>
              <h2 className="font-display text-3xl font-bold uppercase">
                {estado?.nomeBarbearia ?? 'Kort Modo TV'}
              </h2>
              <p className="mt-2 text-sm text-white/75">
                {erro ?? 'Clique uma vez para liberar tela cheia, vídeo do YouTube e aviso sonoro.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void aoIniciarTv()}
              disabled={!estado}
              className="kort-btn-destaque inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl px-6 py-4 text-base font-bold disabled:opacity-50"
            >
              <Play className="h-5 w-5" />
              {estado ? 'Iniciar Modo TV' : 'Conectando...'}
            </button>
            {erro && (
              <button
                type="button"
                onClick={() => {
                  localStorage.removeItem(CHAVE_TV_TOKEN);
                  setToken('');
                  setErro(null);
                }}
                className="kort-btn-contorno cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold"
              >
                Trocar token da TV
              </button>
            )}
          </div>
        </div>
      )}

      {/* Controles discretos no canto inferior esquerdo */}
      {iniciado && (
        <div className="fixed bottom-4 left-4 z-30 flex items-center gap-2 opacity-40 transition hover:opacity-100">
          {!conectado && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-600/90 px-3 py-1.5 text-xs font-semibold text-white">
              <WifiOff className="h-3.5 w-3.5" />
              Reconectando...
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              if (overlayVisivel) setOverlayVisivel(false);
              else abrirOverlay(estado?.tvOverlayDuracaoSegundos ?? 45, null);
            }}
            title={overlayVisivel ? 'Ocultar painel' : 'Mostrar próximos atendimentos'}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md"
          >
            {overlayVisivel ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => void alternarFullscreen()}
            title="Tela cheia"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md"
          >
            <Maximize2 className="h-4 w-4" />
          </button>
          <span
            title={estado?.tvSomAtivo ? 'Som de alerta ativo' : 'Som de alerta mudo'}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md"
          >
            {estado?.tvSomAtivo ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 opacity-50" />}
          </span>
        </div>
      )}
    </div>
  );
}
