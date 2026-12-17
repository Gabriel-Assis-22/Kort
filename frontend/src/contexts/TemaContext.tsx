import { createContext, useCallback, useEffect, useState, type ReactNode } from 'react';
import { configuracaoService } from '../services/configuracaoService';
import { CONFIGURACAO_PADRAO, type ConfiguracaoPublica } from '../types/configuracao';

export interface TemaContextData {
  configuracao: ConfiguracaoPublica;
  carregando: boolean;
  apiConectada: boolean;
  recarregar: () => Promise<void>;
}

export const TemaContext = createContext<TemaContextData | null>(null);

function aplicarTemaNoDocumento(config: ConfiguracaoPublica) {
  const root = document.documentElement;
  root.style.setProperty('--cor-primaria', config.corPrimaria || CONFIGURACAO_PADRAO.corPrimaria);
  root.style.setProperty('--cor-secundaria', config.corSecundaria || CONFIGURACAO_PADRAO.corSecundaria);
  document.title = config.nome || CONFIGURACAO_PADRAO.nome;

  const metaTema = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (metaTema) {
    metaTema.content = config.corPrimaria || CONFIGURACAO_PADRAO.corPrimaria;
  }

  if (config.logoUrl && /^(https?:\/\/|\/)/.test(config.logoUrl)) {
    const linkIcone = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (linkIcone) {
      linkIcone.href = config.logoUrl;
    }
  }
}

export function TemaProvider({ children }: { children: ReactNode }) {
  const [configuracao, setConfiguracao] = useState<ConfiguracaoPublica>(CONFIGURACAO_PADRAO);
  const [carregando, setCarregando] = useState(true);
  const [apiConectada, setApiConectada] = useState(false);

  const recarregar = useCallback(async () => {
    setCarregando(true);
    try {
      const dados = await configuracaoService.obterPublica();
      setConfiguracao(dados);
      setApiConectada(true);
      aplicarTemaNoDocumento(dados);
    } catch {
      setApiConectada(false);
      aplicarTemaNoDocumento(CONFIGURACAO_PADRAO);
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    void recarregar();
  }, [recarregar]);

  return (
    <TemaContext.Provider value={{ configuracao, carregando, apiConectada, recarregar }}>
      {children}
    </TemaContext.Provider>
  );
}
