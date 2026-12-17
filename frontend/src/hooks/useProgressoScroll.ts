import { useEffect, useState, type RefObject } from 'react';

export function usePrefereMovimentoReduzido(): boolean {
  const [reduzido, setReduzido] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const aoMudar = (event: MediaQueryListEvent) => setReduzido(event.matches);
    media.addEventListener('change', aoMudar);
    return () => media.removeEventListener('change', aoMudar);
  }, []);

  return reduzido;
}

/**
 * Calcula um progresso suave de 0 a 1 conforme o elemento atravessa a viewport.
 * Usa IntersectionObserver + requestAnimationFrame para manter 60fps.
 */
export function useProgressoScroll(
  ref: RefObject<HTMLElement | null>,
  opcoes?: { inicio?: number; fim?: number },
): number {
  const inicio = opcoes?.inicio ?? 0.92; // Quando o topo entra em 92% da altura da tela
  const fim = opcoes?.fim ?? 0.36; // Quando o topo alcança 36% da altura da tela
  const reduzido = usePrefereMovimentoReduzido();
  const [progresso, setProgresso] = useState<number>(reduzido ? 1 : 0);

  useEffect(() => {
    if (reduzido) {
      setProgresso(1);
      return;
    }

    const elemento = ref.current;
    if (!elemento) return;

    let visivel = false;
    let frameId: number | null = null;

    const calcular = () => {
      frameId = null;
      const rect = elemento.getBoundingClientRect();
      const alturaViewport = window.innerHeight || 1;
      const pontoInicio = alturaViewport * inicio;
      const pontoFim = alturaViewport * fim;
      const bruto = (pontoInicio - rect.top) / Math.max(1, pontoInicio - pontoFim);
      const limitado = Math.min(1, Math.max(0, bruto));
      setProgresso((anterior) => (Math.abs(anterior - limitado) > 0.002 ? limitado : anterior));
    };

    const agendar = () => {
      if (!visivel || frameId !== null) return;
      frameId = window.requestAnimationFrame(calcular);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        visivel = entries.some((entry) => entry.isIntersecting);
        if (visivel) agendar();
      },
      { rootMargin: '120px 0px 120px 0px' },
    );

    observer.observe(elemento);
    calcular();

    window.addEventListener('scroll', agendar, { passive: true });
    window.addEventListener('resize', agendar, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', agendar);
      window.removeEventListener('resize', agendar);
      if (frameId !== null) window.cancelAnimationFrame(frameId);
    };
  }, [ref, inicio, fim, reduzido]);

  return progresso;
}
