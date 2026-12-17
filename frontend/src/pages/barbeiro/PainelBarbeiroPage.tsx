import { Palette, ShieldCheck } from 'lucide-react';
import { EmblemaKort } from '../../components/artes';
import { useAuth } from '../../hooks/useAuth';
import { useTema } from '../../hooks/useTema';
import { BaseLayout } from '../../layouts/BaseLayout';

export function PainelBarbeiroPage() {
  const { usuario } = useAuth();
  const { paletaAtiva, superficieAtiva, modoTema, configuracao } = useTema();

  return (
    <BaseLayout>
      <div className="mx-auto w-full max-w-4xl space-y-6">
        <div className="kort-card flex flex-col justify-between gap-6 rounded-2xl p-6 sm:flex-row sm:items-center sm:p-8">
          <div className="flex items-start gap-4">
            <span
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl"
              style={{ backgroundColor: 'var(--cor-destaque)', color: 'var(--cor-destaque-texto)' }}
            >
              <ShieldCheck className="h-6 w-6" />
            </span>
            <div>
              <h1 className="font-display text-2xl font-bold uppercase" style={{ color: 'var(--cor-texto)' }}>
                Painel do Barbeiro
              </h1>
              <p className="text-sm" style={{ color: 'var(--cor-texto-suave)' }}>
                Conectado como <strong style={{ color: 'var(--cor-texto)' }}>{usuario?.nome}</strong> ({usuario?.email})
              </p>
              <p className="mt-3 max-w-xl text-sm leading-relaxed" style={{ color: 'var(--cor-texto-suave)' }}>
                O motor de temas 60-30-10 e o Design System já estão ativos. Na <strong>Fase 3B</strong> serão
                habilitados aqui o editor de cores com preview ao vivo, configurações gerais, banners,
                serviços, expediente semanal e bloqueios de horário.
              </p>
            </div>
          </div>
          <EmblemaKort progresso={1} className="hidden h-24 w-24 shrink-0 sm:block" />
        </div>

        <div className="kort-card rounded-2xl p-6">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider uppercase" style={{ color: 'var(--cor-destaque-legivel)' }}>
            <Palette className="h-4 w-4" />
            Tema ativo (60-30-10)
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              { label: '60% Base', cor: paletaAtiva.corBase60 },
              { label: '30% Estrutura', cor: paletaAtiva.corSecundaria30 },
              { label: '10% Destaque', cor: paletaAtiva.corDestaque10 },
            ].map((item) => (
              <div key={item.label} className="kort-card-suave flex items-center gap-3 rounded-xl px-4 py-3">
                <span
                  className="h-9 w-9 shrink-0 rounded-lg"
                  style={{ backgroundColor: item.cor, border: '1px solid var(--cor-borda-forte)' }}
                />
                <div className="text-xs">
                  <p className="font-semibold" style={{ color: 'var(--cor-texto)' }}>
                    {item.label}
                  </p>
                  <p className="font-mono uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
                    {item.cor}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap gap-2 text-xs" style={{ color: 'var(--cor-texto-suave)' }}>
            <span className="kort-card-suave rounded-full px-3 py-1">
              Superfície: <strong style={{ color: 'var(--cor-texto)' }}>{superficieAtiva}</strong>
            </span>
            <span className="kort-card-suave rounded-full px-3 py-1">
              Modo: <strong style={{ color: 'var(--cor-texto)' }}>{modoTema === 'dark' ? 'Escuro' : 'Claro'}</strong>
            </span>
            <span className="kort-card-suave rounded-full px-3 py-1">
              Escopo clientes:{' '}
              <strong style={{ color: 'var(--cor-texto)' }}>
                {configuracao.aplicarTemaAosClientes ? 'Global' : 'Apenas painel'}
              </strong>
            </span>
          </div>
        </div>
      </div>
    </BaseLayout>
  );
}
