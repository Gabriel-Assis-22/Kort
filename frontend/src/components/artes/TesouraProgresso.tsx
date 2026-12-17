interface TesouraProgressoProps {
  /** Etapa atual (1 até totalEtapas). */
  etapa: number;
  /** Quantidade total de etapas do fluxo. */
  totalEtapas: number;
  /** Quando true, fecha completamente as lâminas e dispara o brilho de corte concluído. */
  concluido?: boolean;
  /** Rótulos opcionais exibidos abaixo da tesoura (ex.: ['Serviços', 'Horário', 'Confirmação']). */
  rotulos?: string[];
  /** Callback opcional para permitir interação em demos/navegação. */
  aoSelecionarEtapa?: (etapa: number) => void;
  className?: string;
}

/**
 * Tesoura modular de barbeiro orientada a etapas (step / totalEtapas).
 * As duas lâminas/hastes rotacionam em torno do parafuso central (132, 70).
 */
export function TesouraProgresso({
  etapa,
  totalEtapas,
  concluido = false,
  rotulos,
  aoSelecionarEtapa,
  className = '',
}: TesouraProgressoProps) {
  const totalSeguro = Math.max(1, totalEtapas);
  const etapaSegura = Math.min(totalSeguro, Math.max(1, etapa));
  const fracao = concluido ? 1 : (etapaSegura - 1) / Math.max(1, totalSeguro);

  // Aberta (~28°) no início, aproxima-se progressivamente e fecha (0°) ao concluir.
  const angulo = concluido ? 0 : 28 - fracao * 20;

  return (
    <div className={`flex flex-col items-center gap-3 ${className}`}>
      <svg
        viewBox="0 0 280 140"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-24 w-full max-w-[260px] overflow-visible"
        role="img"
        aria-label={
          concluido
            ? 'Fluxo concluído'
            : `Progresso: etapa ${etapaSegura} de ${totalSeguro}`
        }
      >
        {/* Brilho geométrico de corte disparado ao concluir */}
        {concluido && (
          <g data-peca="brilho-corte" className="kort-brilho-corte-ativo">
            <line x1="20" y1="52" x2="10" y2="40" stroke="var(--cor-arte-destaque)" strokeWidth="3" strokeLinecap="round" />
            <line x1="12" y1="70" x2="0" y2="70" stroke="var(--cor-arte-destaque)" strokeWidth="3" strokeLinecap="round" />
            <line x1="20" y1="88" x2="10" y2="100" stroke="var(--cor-arte-destaque)" strokeWidth="3" strokeLinecap="round" />
            <line x1="36" y1="50" x2="40" y2="38" stroke="var(--cor-arte-tinta)" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
            <line x1="36" y1="90" x2="40" y2="102" stroke="var(--cor-arte-tinta)" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
          </g>
        )}

        {/* Peça A: lâmina que sobe (+θ) ligada à haste/anel inferior */}
        <g
          data-peca="lamina-superior"
          style={{
            transform: `rotate(${angulo}deg)`,
            transformOrigin: '132px 70px',
            transition: 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1)',
            willChange: 'transform',
          }}
        >
          {/* Lâmina afiada */}
          <path
            d="M 132 61 L 24 67 C 19 67.5 18 70 22 70 L 132 70 Z"
            fill="var(--cor-arte-tinta)"
          />
          {/* Haste */}
          <path
            d="M 132 70 L 198 82"
            stroke="var(--cor-arte-tinta)"
            strokeWidth="6.5"
            strokeLinecap="round"
          />
          {/* Anel inferior (polegar) */}
          <circle
            cx="219"
            cy="88"
            r="16"
            stroke="var(--cor-arte-tinta)"
            strokeWidth="6"
            fill="var(--cor-superficie-solida)"
          />
        </g>

        {/* Peça B: lâmina que desce (-θ) ligada à haste/anel superior + descanso de dedo */}
        <g
          data-peca="lamina-inferior"
          style={{
            transform: `rotate(${-angulo}deg)`,
            transformOrigin: '132px 70px',
            transition: 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1)',
            willChange: 'transform',
          }}
        >
          {/* Lâmina afiada */}
          <path
            d="M 132 70 L 22 70 C 18 70 19 72.5 24 73 L 132 79 Z"
            fill="var(--cor-arte-secundaria)"
            stroke="var(--cor-arte-tinta)"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Haste */}
          <path
            d="M 132 70 L 204 56"
            stroke="var(--cor-arte-tinta)"
            strokeWidth="6.5"
            strokeLinecap="round"
          />
          {/* Anel superior */}
          <circle
            cx="224"
            cy="52"
            r="16"
            stroke="var(--cor-arte-tinta)"
            strokeWidth="6"
            fill="var(--cor-superficie-solida)"
          />
          {/* Descanso de dedo clássico de tesoura de barbeiro */}
          <path
            d="M 240 49 C 254 47 262 43 268 36"
            stroke="var(--cor-arte-tinta)"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        </g>

        {/* Parafuso central (pivô) */}
        <g data-peca="parafuso-central">
          <circle
            cx="132"
            cy="70"
            r="9.5"
            fill="var(--cor-superficie-solida)"
            stroke="var(--cor-arte-tinta)"
            strokeWidth="3"
          />
          <circle cx="132" cy="70" r="4.5" fill="var(--cor-arte-destaque)" />
        </g>
      </svg>

      {rotulos && rotulos.length > 0 && (
        <div className="flex flex-wrap items-center justify-center gap-2">
          {rotulos.map((rotulo, indice) => {
            const numero = indice + 1;
            const ativa = !concluido && numero === etapaSegura;
            const feita = concluido || numero < etapaSegura;

            const conteudo = (
              <>
                <span
                  className="inline-flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold transition-colors"
                  style={{
                    backgroundColor: ativa || feita ? 'var(--cor-destaque)' : 'var(--cor-superficie-2)',
                    color: ativa || feita ? 'var(--cor-destaque-texto)' : 'var(--cor-texto-suave)',
                    border: ativa || feita ? 'none' : '1px solid var(--cor-borda-forte)',
                  }}
                >
                  {feita ? '✓' : numero}
                </span>
                <span
                  className="text-xs font-medium"
                  style={{ color: ativa || feita ? 'var(--cor-texto)' : 'var(--cor-texto-suave)' }}
                >
                  {rotulo}
                </span>
              </>
            );

            if (aoSelecionarEtapa) {
              return (
                <button
                  key={rotulo}
                  type="button"
                  onClick={() => aoSelecionarEtapa(numero)}
                  className="kort-card-suave inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 transition hover:opacity-90"
                  style={{
                    borderColor: ativa ? 'var(--cor-destaque-legivel)' : undefined,
                  }}
                >
                  {conteudo}
                </button>
              );
            }

            return (
              <div
                key={rotulo}
                className="kort-card-suave inline-flex items-center gap-1.5 rounded-full px-3 py-1"
                style={{
                  borderColor: ativa ? 'var(--cor-destaque-legivel)' : undefined,
                }}
              >
                {conteudo}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
