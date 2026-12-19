import axios from 'axios';
import {
  Bell,
  Clock,
  Delete,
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
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
import { normalizarUrlImagem } from '../../utils/imagemUrl';

const CHAVE_TV_TOKEN = 'kort.tvToken';
const REGEX_PIN = /^\d{4}$/;

export function TvPage() {
  const [searchParams] = useSearchParams();

  const [token, setToken] = useState<string>(() => {
    const daUrl = (searchParams.get('pin') ?? searchParams.get('token') ?? '').trim();
    if (REGEX_PIN.test(daUrl)) {
      localStorage.setItem(CHAVE_TV_TOKEN, daUrl);
      return daUrl;
    }
    const salvo = localStorage.getItem(CHAVE_TV_TOKEN)?.trim() ?? '';
    if (REGEX_PIN.test(salvo)) return salvo;
    if (salvo) localStorage.removeItem(CHAVE_TV_TOKEN);
    return '';
  });

  const [pinInput, setPinInput] = useState('');
  const [validandoPin, setValidandoPin] = useState(false);
  const validandoRef = useRef(false);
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

  // Remove o PIN/token da barra de endereço após salvar em localStorage.
  useEffect(() => {
    if (searchParams.get('pin') || searchParams.get('token')) {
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
        if (!ativo) return;
        const status = axios.isAxiosError(err) ? err.response?.status : undefined;
        const mensagem = extrairMensagemErro(err, 'PIN da TV inválido ou servidor indisponível.');
        if (status === 401 || status === 429) {
          localStorage.removeItem(CHAVE_TV_TOKEN);
          setToken('');
          setEstado(null);
          setConectado(false);
        }
        setErro(mensagem);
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
      setErro('O PIN desta TV foi alterado pelo barbeiro. Digite o novo PIN de 4 dígitos.');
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

  const validarEConectarPin = useCallback(async (pin: string) => {
    if (!REGEX_PIN.test(pin) || validandoRef.current) return;
    validandoRef.current = true;
    setValidandoPin(true);
    setErro(null);
    try {
      const dados = await tvService.obterEstado(pin);
      localStorage.setItem(CHAVE_TV_TOKEN, pin);
      setEstado(dados);
      setPinInput('');
      setToken(pin);
    } catch (err) {
      setErro(extrairMensagemErro(err, 'PIN de acesso da TV inválido.'));
      setPinInput('');
    } finally {
      validandoRef.current = false;
      setValidandoPin(false);
    }
  }, []);

  const adicionarDigitoPin = useCallback((digito: string) => {
    if (validandoRef.current) return;
    setErro(null);
    setPinInput((atual) => (atual.length >= 4 ? atual : atual + digito));
  }, []);

  const apagarDigitoPin = useCallback(() => {
    if (validandoRef.current) return;
    setErro(null);
    setPinInput((atual) => atual.slice(0, -1));
  }, []);

  // Dispara a validação automaticamente assim que o 4º dígito é digitado (fora do updater do React).
  useEffect(() => {
    if (!token && pinInput.length === 4) {
      void validarEConectarPin(pinInput);
    }
  }, [token, pinInput, validarEConectarPin]);

  // Permite digitar os 4 números diretamente no teclado físico ou controle numérico da TV.
  useEffect(() => {
    if (token) return;
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        adicionarDigitoPin(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        apagarDigitoPin();
      } else if (e.key === 'Escape') {
        setPinInput('');
      }
    };
    window.addEventListener('keydown', aoTeclar);
    return () => window.removeEventListener('keydown', aoTeclar);
  }, [token, adicionarDigitoPin, apagarDigitoPin]);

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

  // Tela de pareamento por PIN de 4 dígitos (adaptada para controle remoto de Smart TV)
  if (!token) {
    return (
      <div className="kort-fundo-pagina fixed inset-0 flex items-center justify-center p-6 select-none">
        <div className="kort-card relative z-10 w-full max-w-md space-y-6 rounded-3xl p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl" style={{ backgroundColor: 'var(--cor-destaque-suave)', color: 'var(--cor-destaque-legivel)' }}>
            <Tv className="h-7 w-7" />
          </div>
          <div>
            <h1 className="font-display text-3xl font-bold uppercase" style={{ color: 'var(--cor-texto)' }}>
              Modo TV
            </h1>
            <p className="mt-2 text-sm" style={{ color: 'var(--cor-texto-suave)' }}>
              Digite o <strong>PIN de 4 dígitos</strong> disponível em <strong>Painel → Configurações → Modo TV</strong>.
            </p>
          </div>

          {erro && (
            <div className="rounded-xl border border-red-500/35 bg-red-500/10 px-4 py-3 text-sm text-red-400">
              {erro}
            </div>
          )}

          {/* Visor dos 4 dígitos */}
          <div className="flex items-center justify-center gap-3">
            {[0, 1, 2, 3].map((indice) => {
              const digito = pinInput[indice];
              const ativo = pinInput.length === indice && !validandoPin;
              return (
                <div
                  key={indice}
                  className="flex h-16 w-14 items-center justify-center rounded-2xl font-mono text-3xl font-bold transition"
                  style={{
                    backgroundColor: 'var(--cor-superficie-2)',
                    color: 'var(--cor-texto)',
                    border: `2px solid ${ativo || digito ? 'var(--cor-destaque-legivel)' : 'var(--cor-borda)'}`,
                  }}
                >
                  {digito ? '•' : ''}
                </div>
              );
            })}
          </div>

          {/* Teclado numérico grande para controle remoto (setas + OK) */}
          <div className="mx-auto grid max-w-[280px] grid-cols-3 gap-2.5">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
              <button
                key={num}
                type="button"
                disabled={validandoPin}
                onClick={() => adicionarDigitoPin(num)}
                className="kort-btn-contorno flex h-14 cursor-pointer items-center justify-center rounded-2xl font-mono text-2xl font-bold transition focus:ring-2 focus:ring-[var(--cor-destaque-legivel)] focus:outline-none disabled:opacity-50"
              >
                {num}
              </button>
            ))}
            <button
              type="button"
              disabled={validandoPin || pinInput.length === 0}
              onClick={() => setPinInput('')}
              className="kort-btn-contorno flex h-14 cursor-pointer items-center justify-center rounded-2xl text-xs font-semibold uppercase transition focus:ring-2 focus:ring-[var(--cor-destaque-legivel)] focus:outline-none disabled:opacity-40"
            >
              Limpar
            </button>
            <button
              type="button"
              disabled={validandoPin}
              onClick={() => adicionarDigitoPin('0')}
              className="kort-btn-contorno flex h-14 cursor-pointer items-center justify-center rounded-2xl font-mono text-2xl font-bold transition focus:ring-2 focus:ring-[var(--cor-destaque-legivel)] focus:outline-none disabled:opacity-50"
            >
              0
            </button>
            <button
              type="button"
              disabled={validandoPin || pinInput.length === 0}
              onClick={apagarDigitoPin}
              aria-label="Apagar dígito"
              className="kort-btn-contorno flex h-14 cursor-pointer items-center justify-center rounded-2xl transition focus:ring-2 focus:ring-[var(--cor-destaque-legivel)] focus:outline-none disabled:opacity-40"
            >
              <Delete className="h-5 w-5" />
            </button>
          </div>

          {validandoPin && (
            <p className="text-xs font-semibold" style={{ color: 'var(--cor-texto-suave)' }}>
              Validando PIN...
            </p>
          )}
        </div>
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
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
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
                <img src={normalizarUrlImagem(estado.logoUrl)} alt={estado.nomeBarbearia} referrerPolicy="no-referrer" className="h-16 w-16 rounded-2xl object-cover" />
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
                Trocar PIN da TV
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
