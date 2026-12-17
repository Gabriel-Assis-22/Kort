import { Check, Eye, RotateCcw } from 'lucide-react';
import barbeiroTrabalhoUrl from '../../assets/artes/barbeiro-trabalho.jpg';
import {
  PALETA_KORT_CLASSICO,
  type ConfiguracaoInput,
  type EstiloSuperficie,
  type ModoTemaConfig,
} from '../../types/configuracao';
import { ehHexValido, PRESETS_TEMA } from '../../utils/coresTema';
import { ChapeuBucket, ImagemComSobreposicao } from '../artes';

interface EditorTema603010Props {
  form: ConfiguracaoInput;
  onChange: (parcial: Partial<ConfiguracaoInput>) => void;
  possuiAlteracoesVisuais: boolean;
}

const CAMPOS_COR: Array<{
  chave: 'corBase60' | 'corSecundaria30' | 'corDestaque10';
  titulo: string;
  descricao: string;
}> = [
  { chave: 'corBase60', titulo: '60% Base (Dominante)', descricao: 'Fundo principal e profundidade' },
  { chave: 'corSecundaria30', titulo: '30% Estrutura (Secundária)', descricao: 'Textos, bordas e contraste' },
  { chave: 'corDestaque10', titulo: '10% Destaque (Ação)', descricao: 'Botões, links e focos' },
];

export function EditorTema603010({ form, onChange, possuiAlteracoesVisuais }: EditorTema603010Props) {
  function restaurarPadrao() {
    onChange({
      corBase60: PALETA_KORT_CLASSICO.corBase60,
      corSecundaria30: PALETA_KORT_CLASSICO.corSecundaria30,
      corDestaque10: PALETA_KORT_CLASSICO.corDestaque10,
      estiloSuperficie: 'Glass',
      temaInicial: 'Escuro',
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-medium" style={{ color: 'var(--cor-texto-suave)' }}>
          <Eye className="h-4 w-4" style={{ color: 'var(--cor-destaque-legivel)' }} />
          {possuiAlteracoesVisuais ? (
            <span>
              <strong style={{ color: 'var(--cor-texto)' }}>Preview ao vivo ativo:</strong> clique em{' '}
              <em>Salvar configurações</em> para gravar.
            </span>
          ) : (
            <span>Qualquer ajuste abaixo é aplicado em tempo real antes de salvar.</span>
          )}
        </div>

        <button
          type="button"
          onClick={restaurarPadrao}
          className="kort-btn-contorno inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Restaurar Kort Clássico
        </button>
      </div>

      {/* Presets prontos */}
      <div>
        <p className="mb-2.5 text-xs font-semibold tracking-wide uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
          Presets rápidos
        </p>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          {PRESETS_TEMA.map((preset) => {
            const selecionado =
              form.corBase60.toLowerCase() === preset.paleta.corBase60.toLowerCase() &&
              form.corSecundaria30.toLowerCase() === preset.paleta.corSecundaria30.toLowerCase() &&
              form.corDestaque10.toLowerCase() === preset.paleta.corDestaque10.toLowerCase();

            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onChange({ ...preset.paleta })}
                className="kort-card-suave flex cursor-pointer flex-col gap-2 rounded-xl p-3 text-left transition hover:opacity-95"
                style={{
                  borderColor: selecionado ? 'var(--cor-destaque-legivel)' : undefined,
                }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex -space-x-1.5">
                    {[preset.paleta.corBase60, preset.paleta.corSecundaria30, preset.paleta.corDestaque10].map(
                      (cor, idx) => (
                        <span
                          key={`${preset.id}-${idx}`}
                          className="h-5 w-5 rounded-full"
                          style={{ backgroundColor: cor, border: '1.5px solid var(--cor-borda-forte)' }}
                        />
                      ),
                    )}
                  </div>
                  {selecionado && (
                    <Check className="h-3.5 w-3.5" style={{ color: 'var(--cor-destaque-legivel)' }} />
                  )}
                </div>
                <span className="text-xs font-semibold" style={{ color: 'var(--cor-texto)' }}>
                  {preset.nome}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Color pickers + hexadecimal */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {CAMPOS_COR.map(({ chave, titulo, descricao }) => {
          const valor = form[chave];
          const valorPicker = ehHexValido(valor)
            ? valor.length === 4
              ? `#${valor[1]}${valor[1]}${valor[2]}${valor[2]}${valor[3]}${valor[3]}`
              : valor
            : PALETA_KORT_CLASSICO[chave];

          return (
            <div key={chave} className="kort-card-suave rounded-xl p-4">
              <label htmlFor={`hex-${chave}`} className="block text-xs font-bold" style={{ color: 'var(--cor-texto)' }}>
                {titulo}
              </label>
              <p className="mt-0.5 text-[11px]" style={{ color: 'var(--cor-texto-suave)' }}>
                {descricao}
              </p>
              <div className="mt-3 flex items-center gap-2.5">
                <input
                  type="color"
                  aria-label={titulo}
                  value={valorPicker}
                  onChange={(e) => onChange({ [chave]: e.target.value })}
                  className="h-10 w-12 shrink-0 cursor-pointer rounded-lg border-0 bg-transparent p-0"
                />
                <input
                  id={`hex-${chave}`}
                  type="text"
                  value={valor}
                  maxLength={7}
                  onChange={(e) => onChange({ [chave]: e.target.value })}
                  placeholder={PALETA_KORT_CLASSICO[chave]}
                  className="kort-input font-mono uppercase"
                />
              </div>
              {!ehHexValido(valor) && (
                <p className="mt-1 text-[11px] text-amber-500">Use formato hexadecimal, ex: #161a1d</p>
              )}
            </div>
          );
        })}
      </div>

      {/* Superfície, Tema inicial e Escopo */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="kort-card-suave rounded-xl p-4">
          <p className="text-xs font-bold" style={{ color: 'var(--cor-texto)' }}>
            Estilo de superfície
          </p>
          <p className="mt-0.5 text-[11px]" style={{ color: 'var(--cor-texto-suave)' }}>
            Glassmorphism translúcido com blur ou cards sólidos opacos.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {(['Glass', 'Solido'] as EstiloSuperficie[]).map((estilo) => {
              const ativo = form.estiloSuperficie === estilo;
              return (
                <button
                  key={estilo}
                  type="button"
                  onClick={() => onChange({ estiloSuperficie: estilo })}
                  className={`cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold transition ${
                    ativo ? 'kort-btn-destaque' : 'kort-btn-contorno'
                  }`}
                >
                  {estilo === 'Glass' ? 'Modo Glass' : 'Modo Sólido'}
                </button>
              );
            })}
          </div>
        </div>

        <div className="kort-card-suave rounded-xl p-4">
          <p className="text-xs font-bold" style={{ color: 'var(--cor-texto)' }}>
            Tema inicial padrão
          </p>
          <p className="mt-0.5 text-[11px]" style={{ color: 'var(--cor-texto-suave)' }}>
            Usado na primeira visita; cada cliente ainda pode alternar Claro/Escuro.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {(['Escuro', 'Claro'] as ModoTemaConfig[]).map((modo) => {
              const ativo = form.temaInicial === modo;
              return (
                <button
                  key={modo}
                  type="button"
                  onClick={() => onChange({ temaInicial: modo })}
                  className={`cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold transition ${
                    ativo ? 'kort-btn-destaque' : 'kort-btn-contorno'
                  }`}
                >
                  {modo === 'Escuro' ? 'Modo Escuro' : 'Modo Claro'}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Flags visuais e de escopo */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <label className="kort-card-suave flex cursor-pointer items-start gap-3 rounded-xl p-3.5">
          <input
            type="checkbox"
            checked={form.aplicarTemaAosClientes}
            onChange={(e) => onChange({ aplicarTemaAosClientes: e.target.checked })}
            className="mt-0.5 h-4 w-4 accent-[var(--cor-destaque)]"
          />
          <span className="text-xs">
            <strong className="block" style={{ color: 'var(--cor-texto)' }}>
              Aplicar aos clientes
            </strong>
            <span style={{ color: 'var(--cor-texto-suave)' }}>
              Quando desligado, a paleta vale apenas para o Painel do Barbeiro.
            </span>
          </span>
        </label>

        <label className="kort-card-suave flex cursor-pointer items-start gap-3 rounded-xl p-3.5">
          <input
            type="checkbox"
            checked={form.exibirSobreposicaoImagens}
            onChange={(e) => onChange({ exibirSobreposicaoImagens: e.target.checked })}
            className="mt-0.5 h-4 w-4 accent-[var(--cor-destaque)]"
          />
          <span className="text-xs">
            <strong className="block" style={{ color: 'var(--cor-texto)' }}>
              Sobreposição em fotos
            </strong>
            <span style={{ color: 'var(--cor-texto-suave)' }}>
              Gradiente e toque de cor 60-30-10 sobre banners e serviços.
            </span>
          </span>
        </label>

        <label className="kort-card-suave flex cursor-pointer items-start gap-3 rounded-xl p-3.5">
          <input
            type="checkbox"
            checked={form.exibirArteBarbeiro}
            onChange={(e) => onChange({ exibirArteBarbeiro: e.target.checked })}
            className="mt-0.5 h-4 w-4 accent-[var(--cor-destaque)]"
          />
          <span className="text-xs">
            <strong className="block" style={{ color: 'var(--cor-texto)' }}>
              Arte e foto do barbeiro
            </strong>
            <span style={{ color: 'var(--cor-texto-suave)' }}>
              Desative se replicar o sistema para outro profissional.
            </span>
          </span>
        </label>
      </div>

      {/* Mini preview de contraste e sobreposição */}
      <div className="kort-card grid grid-cols-1 items-center gap-4 rounded-2xl p-4 sm:grid-cols-12">
        <div className="sm:col-span-4">
          <ImagemComSobreposicao
            src={barbeiroTrabalhoUrl}
            alt="Prévia de sobreposição"
            variante="card"
            forcarSobreposicao={form.exibirSobreposicaoImagens}
            className="aspect-[477/392] w-full rounded-xl"
          />
        </div>
        <div className="flex flex-col gap-3 sm:col-span-8">
          <div className="flex items-center gap-2.5">
            <ChapeuBucket compacto className="h-6 w-9" />
            <div>
              <p className="text-xs font-bold uppercase" style={{ color: 'var(--cor-destaque-legivel)' }}>
                Prévia de contraste automático
              </p>
              <p className="text-sm font-semibold" style={{ color: 'var(--cor-texto)' }}>
                {form.nome || 'Kort Barbearia'}
              </p>
            </div>
          </div>
          <p className="text-xs" style={{ color: 'var(--cor-texto-suave)' }}>
            Texto sobre botões, links e foco de inputs é recalculado automaticamente pela luminância
            das cores escolhidas.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <span className="kort-btn-destaque inline-flex rounded-lg px-3.5 py-1.5 text-xs font-semibold">
              Botão principal
            </span>
            <span className="kort-btn-contorno inline-flex rounded-lg px-3.5 py-1.5 text-xs font-semibold">
              Secundário
            </span>
            <span className="text-xs font-semibold underline" style={{ color: 'var(--cor-destaque-legivel)' }}>
              Link em destaque
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
