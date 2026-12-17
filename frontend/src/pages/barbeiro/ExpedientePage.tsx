import { Save } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { AdminLayout } from '../../layouts/AdminLayout';
import { extrairMensagemErro } from '../../services/api';
import { expedienteService } from '../../services/expedienteService';
import type { ExpedienteDiaInput } from '../../types/catalogo';
import { formatarHoraCurta, NOMES_DIAS_SEMANA } from '../../utils/formatadores';

function criarDiasPadrao(): ExpedienteDiaInput[] {
  return Array.from({ length: 7 }, (_, dia) => ({
    diaSemana: dia,
    ativo: dia >= 1 && dia <= 6,
    horaInicio: '09:00',
    horaFim: '19:00',
    pausaInicio: dia >= 1 && dia <= 6 ? '12:00' : null,
    pausaFim: dia >= 1 && dia <= 6 ? '13:00' : null,
  }));
}

export function ExpedientePage() {
  const [dias, setDias] = useState<ExpedienteDiaInput[]>(criarDiasPadrao);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [sucesso, setSucesso] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    const carregar = async () => {
      setCarregando(true);
      try {
        const dados = await expedienteService.obterTodos();
        if (dados.length > 0) {
          const mapa = new Map(dados.map((d) => [d.diaSemana, d]));
          setDias(
            criarDiasPadrao().map((padrao) => {
              const salvo = mapa.get(padrao.diaSemana);
              if (!salvo) return padrao;
              return {
                diaSemana: salvo.diaSemana,
                ativo: salvo.ativo,
                horaInicio: formatarHoraCurta(salvo.horaInicio) || '09:00',
                horaFim: formatarHoraCurta(salvo.horaFim) || '19:00',
                pausaInicio: salvo.pausaInicio ? formatarHoraCurta(salvo.pausaInicio) : null,
                pausaFim: salvo.pausaFim ? formatarHoraCurta(salvo.pausaFim) : null,
              };
            }),
          );
        }
      } catch (err) {
        setErro(extrairMensagemErro(err, 'Não foi possível carregar o expediente.'));
      } finally {
        setCarregando(false);
      }
    };

    void carregar();
  }, []);

  function atualizarDia(diaSemana: number, parcial: Partial<ExpedienteDiaInput>) {
    setDias((atual) => atual.map((d) => (d.diaSemana === diaSemana ? { ...d, ...parcial } : d)));
    setSucesso(null);
  }

  async function aoSalvar(e: FormEvent) {
    e.preventDefault();
    setErro(null);
    setSucesso(null);
    setSalvando(true);
    try {
      await expedienteService.atualizar(dias);
      setSucesso('Expediente semanal salvo com sucesso.');
    } catch (err) {
      setErro(extrairMensagemErro(err, 'Não foi possível salvar o expediente.'));
    } finally {
      setSalvando(false);
    }
  }

  return (
    <AdminLayout
      titulo="Expediente Semanal"
      subtitulo="Defina os horários de abertura, fechamento e pausa/almoço para cada dia da semana."
    >
      {carregando ? (
        <div className="kort-card rounded-2xl p-8 text-center text-sm" style={{ color: 'var(--cor-texto-suave)' }}>
          Carregando expediente...
        </div>
      ) : (
        <form onSubmit={aoSalvar} className="space-y-5">
          {sucesso && (
            <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">
              {sucesso}
            </div>
          )}
          {erro && (
            <div className="rounded-xl border border-red-500/35 bg-red-500/10 px-4 py-3 text-sm text-red-400">
              {erro}
            </div>
          )}

          <div className="kort-card divide-y rounded-2xl" style={{ borderColor: 'var(--cor-borda)' }}>
            {dias.map((dia) => {
              const temPausa = Boolean(dia.pausaInicio || dia.pausaFim);
              return (
                <div
                  key={dia.diaSemana}
                  className="grid grid-cols-1 items-center gap-4 p-4 sm:p-5 lg:grid-cols-12"
                  style={{ borderColor: 'var(--cor-borda)', opacity: dia.ativo ? 1 : 0.65 }}
                >
                  <label className="flex cursor-pointer items-center gap-3 lg:col-span-3">
                    <input
                      type="checkbox"
                      checked={dia.ativo}
                      onChange={(e) => atualizarDia(dia.diaSemana, { ativo: e.target.checked })}
                      className="h-4 w-4 accent-[var(--cor-destaque)]"
                    />
                    <span className="text-sm font-semibold" style={{ color: 'var(--cor-texto)' }}>
                      {NOMES_DIAS_SEMANA[dia.diaSemana]}
                    </span>
                  </label>

                  {dia.ativo ? (
                    <>
                      <div className="flex items-center gap-2 lg:col-span-4">
                        <input
                          type="time"
                          required
                          value={dia.horaInicio}
                          onChange={(e) => atualizarDia(dia.diaSemana, { horaInicio: e.target.value })}
                          className="kort-input"
                        />
                        <span className="text-xs" style={{ color: 'var(--cor-texto-suave)' }}>
                          até
                        </span>
                        <input
                          type="time"
                          required
                          value={dia.horaFim}
                          onChange={(e) => atualizarDia(dia.diaSemana, { horaFim: e.target.value })}
                          className="kort-input"
                        />
                      </div>

                      <div className="flex flex-wrap items-center gap-2 lg:col-span-5">
                        <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs" style={{ color: 'var(--cor-texto-suave)' }}>
                          <input
                            type="checkbox"
                            checked={temPausa}
                            onChange={(e) =>
                              atualizarDia(dia.diaSemana, {
                                pausaInicio: e.target.checked ? '12:00' : null,
                                pausaFim: e.target.checked ? '13:00' : null,
                              })
                            }
                            className="h-3.5 w-3.5 accent-[var(--cor-destaque)]"
                          />
                          Pausa
                        </label>
                        {temPausa && (
                          <div className="flex flex-1 items-center gap-2">
                            <input
                              type="time"
                              value={dia.pausaInicio ?? ''}
                              onChange={(e) => atualizarDia(dia.diaSemana, { pausaInicio: e.target.value || null })}
                              className="kort-input"
                            />
                            <span className="text-xs" style={{ color: 'var(--cor-texto-suave)' }}>
                              às
                            </span>
                            <input
                              type="time"
                              value={dia.pausaFim ?? ''}
                              onChange={(e) => atualizarDia(dia.diaSemana, { pausaFim: e.target.value || null })}
                              className="kort-input"
                            />
                          </div>
                        )}
                      </div>
                    </>
                  ) : (
                    <div className="text-xs italic lg:col-span-9" style={{ color: 'var(--cor-texto-suave)' }}>
                      Fechado
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={salvando}
              className="kort-btn-destaque inline-flex cursor-pointer items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {salvando ? 'Salvando...' : 'Salvar expediente'}
            </button>
          </div>
        </form>
      )}
    </AdminLayout>
  );
}
