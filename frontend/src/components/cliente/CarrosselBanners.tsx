import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { usePrefereMovimentoReduzido } from '../../hooks/useProgressoScroll';
import type { BannerPromocional } from '../../types/catalogo';
import { ImagemComSobreposicao } from '../artes';

interface CarrosselBannersProps {
  banners: BannerPromocional[];
}

export function CarrosselBanners({ banners }: CarrosselBannersProps) {
  const [indice, setIndice] = useState(0);
  const [pausado, setPausado] = useState(false);
  const reduzido = usePrefereMovimentoReduzido();

  const total = banners.length;
  const indiceSeguro = total > 0 ? indice % total : 0;

  useEffect(() => {
    if (total <= 1 || pausado || reduzido) return;
    const id = window.setInterval(() => {
      setIndice((atual) => (atual + 1) % total);
    }, 6000);
    return () => window.clearInterval(id);
  }, [total, pausado, reduzido]);

  if (total === 0) return null;

  const atual = banners[indiceSeguro];

  return (
    <section
      aria-label="Destaques e promoções"
      className="relative"
      onMouseEnter={() => setPausado(true)}
      onMouseLeave={() => setPausado(false)}
    >
      <ImagemComSobreposicao
        src={atual.imagemUrl}
        alt={atual.titulo}
        variante="banner"
        className="h-56 w-full rounded-3xl shadow-lg sm:h-72 md:h-80"
      >
        <div className="flex h-full flex-col justify-end p-6 sm:p-8">
          <span
            className="mb-1.5 inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-0.5 text-[11px] font-semibold tracking-wider uppercase"
            style={{
              backgroundColor: 'var(--cor-destaque)',
              color: 'var(--cor-destaque-texto)',
            }}
          >
            Destaque
          </span>
          <h2 className="font-display max-w-2xl text-2xl leading-tight font-bold text-white uppercase drop-shadow-xs sm:text-4xl">
            {atual.titulo}
          </h2>
        </div>
      </ImagemComSobreposicao>

      {total > 1 && (
        <>
          <button
            type="button"
            onClick={() => setIndice((i) => (i - 1 + total) % total)}
            aria-label="Banner anterior"
            className="absolute top-1/2 left-3 z-20 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-md transition hover:bg-black/65"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => setIndice((i) => (i + 1) % total)}
            aria-label="Próximo banner"
            className="absolute top-1/2 right-3 z-20 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-md transition hover:bg-black/65"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          <div className="absolute right-6 bottom-4 z-20 flex items-center gap-1.5">
            {banners.map((banner, idx) => (
              <button
                key={banner.id}
                type="button"
                onClick={() => setIndice(idx)}
                aria-label={`Ver banner ${idx + 1}`}
                className="h-2 cursor-pointer rounded-full transition-all"
                style={{
                  width: idx === indiceSeguro ? '24px' : '8px',
                  backgroundColor: idx === indiceSeguro ? 'var(--cor-destaque-texto)' : 'rgba(255,255,255,0.45)',
                }}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
