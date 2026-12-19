import type { ReactNode } from 'react';
import { useTema } from '../../hooks/useTema';
import { normalizarUrlImagem } from '../../utils/imagemUrl';

interface ImagemComSobreposicaoProps {
  src: string;
  alt: string;
  variante?: 'banner' | 'card' | 'sutil';
  /** Permite forçar ou desabilitar a sobreposição localmente (ex.: preview no editor). */
  forcarSobreposicao?: boolean;
  className?: string;
  imagemClassName?: string;
  children?: ReactNode;
}

/**
 * Wrapper para fotos externas (banners e serviços) que aplica gradientes direcionais,
 * vinheta sutil e mistura controlada com as cores 60-30-10 ativas.
 */
export function ImagemComSobreposicao({
  src,
  alt,
  variante = 'card',
  forcarSobreposicao,
  className = '',
  imagemClassName = '',
  children,
}: ImagemComSobreposicaoProps) {
  const { exibirSobreposicaoImagens } = useTema();
  const ativo = forcarSobreposicao ?? exibirSobreposicaoImagens;

  const gradiente =
    variante === 'banner'
      ? 'linear-gradient(100deg, var(--cor-overlay-base) 0%, var(--cor-overlay-meio) 55%, var(--cor-overlay-destaque) 100%)'
      : variante === 'sutil'
        ? 'linear-gradient(180deg, transparent 40%, var(--cor-overlay-meio) 100%)'
        : 'linear-gradient(180deg, var(--cor-overlay-destaque) 0%, transparent 45%, var(--cor-overlay-base) 100%)';

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{ border: '1px solid var(--cor-borda)' }}
    >
      <img
        src={normalizarUrlImagem(src)}
        alt={alt}
        loading="lazy"
        referrerPolicy="no-referrer"
        className={`h-full w-full object-cover transition-transform duration-500 ${imagemClassName}`}
      />

      {ativo && (
        <>
          <div
            className="pointer-events-none absolute inset-0"
            style={{ background: gradiente }}
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-0 mix-blend-soft-light"
            style={{ backgroundColor: 'var(--cor-destaque-10)', opacity: variante === 'sutil' ? 0.14 : 0.28 }}
            aria-hidden="true"
          />
        </>
      )}

      {children && <div className="absolute inset-0 z-10">{children}</div>}
    </div>
  );
}
