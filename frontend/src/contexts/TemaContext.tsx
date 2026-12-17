import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useAuth } from '../hooks/useAuth';
import { configuracaoService } from '../services/configuracaoService';
import {
  CONFIGURACAO_PADRAO,
  PALETA_KORT_CLASSICO,
  type ConfiguracaoPublica,
  type EstiloSuperficie,
  type ModoTemaAtivo,
  type PaletaTema,
  type PreviewTema,
} from '../types/configuracao';
import { derivarTokensTema } from '../utils/coresTema';

const CHAVE_MODO_TEMA = 'kort.modoTema';

export interface TemaContextData {
  configuracao: ConfiguracaoPublica;
  paletaAtiva: PaletaTema;
  superficieAtiva: EstiloSuperficie;
  modoTema: ModoTemaAtivo;
  exibirSobreposicaoImagens: boolean;
  exibirArteBarbeiro: boolean;
  carregando: boolean;
  apiConectada: boolean;
  alternarModoTema: () => void;
  definirModoTema: (modo: ModoTemaAtivo) => void;
  definirPreviewTema: (preview: PreviewTema | null) => void;
  recarregar: () => Promise<void>;
}

export const TemaContext = createContext<TemaContextData | null>(null);

function lerModoSalvo(): ModoTemaAtivo | null {
  const salvo = localStorage.getItem(CHAVE_MODO_TEMA);
  if (salvo === 'dark' || salvo === 'light') return salvo;
  return null;
}

export function TemaProvider({ children }: { children: ReactNode }) {
  const { usuario } = useAuth();
  const ehBarbeiro = usuario?.perfil === 'Barbeiro';

  const [configuracao, setConfiguracao] = useState<ConfiguracaoPublica>(CONFIGURACAO_PADRAO);
  const [modoSalvo, setModoSalvo] = useState<ModoTemaAtivo | null>(() => lerModoSalvo());
  const [preview, setPreview] = useState<PreviewTema | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [apiConectada, setApiConectada] = useState(false);

  const recarregar = useCallback(async () => {
    setCarregando(true);
    try {
      const dados = await configuracaoService.obterPublica();
      setConfiguracao(dados);
      setApiConectada(true);
    } catch {
      setApiConectada(false);
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    void recarregar();
  }, [recarregar]);

  // Regra de escopo: o barbeiro sempre vê a personalização; o cliente herda apenas quando
  // aplicarTemaAosClientes está ativo (caso contrário usa Kort Clássico + Glass).
  const usarPersonalizacao = ehBarbeiro || configuracao.aplicarTemaAosClientes;

  const paletaAtiva = useMemo<PaletaTema>(() => {
    const base = usarPersonalizacao
      ? {
          corBase60: configuracao.corBase60,
          corSecundaria30: configuracao.corSecundaria30,
          corDestaque10: configuracao.corDestaque10,
        }
      : PALETA_KORT_CLASSICO;

    return {
      corBase60: preview?.corBase60 ?? base.corBase60,
      corSecundaria30: preview?.corSecundaria30 ?? base.corSecundaria30,
      corDestaque10: preview?.corDestaque10 ?? base.corDestaque10,
    };
  }, [configuracao, preview, usarPersonalizacao]);

  const superficieAtiva: EstiloSuperficie =
    preview?.estiloSuperficie ?? (usarPersonalizacao ? configuracao.estiloSuperficie : 'Glass');

  const exibirSobreposicaoImagens =
    preview?.exibirSobreposicaoImagens ?? configuracao.exibirSobreposicaoImagens;

  const exibirArteBarbeiro = preview?.exibirArteBarbeiro ?? configuracao.exibirArteBarbeiro;

  const modoPadrao: ModoTemaAtivo = configuracao.temaInicial === 'Claro' ? 'light' : 'dark';
  const modoTema: ModoTemaAtivo = modoSalvo ?? modoPadrao;

  useEffect(() => {
    const root = document.documentElement;
    const tokens = derivarTokensTema(paletaAtiva, modoTema, superficieAtiva);

    root.setAttribute('data-theme', modoTema);
    root.setAttribute('data-surface', superficieAtiva === 'Glass' ? 'glass' : 'solid');
    root.style.colorScheme = modoTema;

    for (const [chave, valor] of Object.entries(tokens)) {
      root.style.setProperty(chave, valor);
    }

    document.title = configuracao.nome || CONFIGURACAO_PADRAO.nome;

    const metaTema = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (metaTema) {
      metaTema.content = tokens['--cor-fundo'] || PALETA_KORT_CLASSICO.corBase60;
    }

    if (configuracao.logoUrl && /^(https?:\/\/|\/)/.test(configuracao.logoUrl)) {
      const linkIcone = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
      if (linkIcone) linkIcone.href = configuracao.logoUrl;
    }
  }, [paletaAtiva, modoTema, superficieAtiva, configuracao.nome, configuracao.logoUrl]);

  const definirModoTema = useCallback((modo: ModoTemaAtivo) => {
    localStorage.setItem(CHAVE_MODO_TEMA, modo);
    setModoSalvo(modo);
  }, []);

  const alternarModoTema = useCallback(() => {
    definirModoTema(modoTema === 'dark' ? 'light' : 'dark');
  }, [definirModoTema, modoTema]);

  return (
    <TemaContext.Provider
      value={{
        configuracao,
        paletaAtiva,
        superficieAtiva,
        modoTema,
        exibirSobreposicaoImagens,
        exibirArteBarbeiro,
        carregando,
        apiConectada,
        alternarModoTema,
        definirModoTema,
        definirPreviewTema: setPreview,
        recarregar,
      }}
    >
      {children}
    </TemaContext.Provider>
  );
}
