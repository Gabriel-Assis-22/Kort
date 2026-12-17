import { ArrowLeft, ArrowRight, Calendar, Check, CheckCircle2, Clock, Loader2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ImagemComSobreposicao, TesouraProgresso } from '../../components/artes';
import { PixBrCodeCard } from '../../components/cliente/PixBrCodeCard';
import { useTema } from '../../hooks/useTema';
import { BaseLayout } from '../../layouts/BaseLayout';
import { agendamentoService } from '../../services/agendamentoService';
import { extrairMensagemErro } from '../../services/api';
import { servicoService } from '../../services/servicoService';
import type { Agendamento, DisponibilidadeResposta, HorarioDisponivel } from '../../types/agendamento';
import type { Servico } from '../../types/catalogo';
import {
  formatarDataHoraLocal,
  formatarDuracao,
  formatarMoeda,
  hojeInputDate,
  NOMES_DIAS_CURTOS,
} from '../../utils/formatadores';

const ROTULOS_ETAPAS = ['Serviços', 'Data e Horário', 'Confirmação'];

function gerarProximosDias(quantidade: number): Array<{ valor: string; label: string; sub: string }> {
  const lista: Array<{ valor: string; label: string; sub: string }> = [];
  const hoje = new Date();
  for (let i = 0; i < quantidade; i++) {
    const d = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + i);
    const pad = (n: number) => String(n).padStart(2, '0');
    const valor = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    const label = i === 0 ? 'Hoje' : i === 1 ? 'Amanhã' : NOMES_DIAS_CURTOS[d.getDay()];
    const sub = `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`;
    lista.push({ valor, label, sub });
  }
  return lista;
}

export function AgendarPage() {
  const [searchParams] = useSearchParams();
  const { configuracao } = useTema();

  const [servicos, setServicos] = useState<Servico[]>([]);
  const [carregandoServicos, setCarregandoServicos] = useState(true);
  const [selecionados, setSelecionados] = useState<number[]>(() => {
    const inicial = Number(searchParams.get('servicoId'));
    return Number.isInteger(inicial) && inicial > 0 ? [inicial] : [];
  });

  const [etapa, setEtapa] = useState(1);
  const [dataSelecionada, setDataSelecionada] = useState(hojeInputDate);
  const [disponibilidade, setDisponibilidade] = useState<DisponibilidadeResposta | null>(null);
  const [carregandoHorarios, setCarregandoHorarios] = useState(false);
  const [horarioSelecionado, setHorarioSelecionado] = useState<HorarioDisponivel | null>(null);
  const [observacao, setObservacao] = useState('');

  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [criado, setCriado] = useState<Agendamento | null>(null);

  const diasRapidos = useMemo(() => gerarProximosDias(7), []);

  useEffect(() => {
    const carregar = async () => {
      setCarregandoServicos(true);
      try {
        const dados = await servicoService.obterPublicos();
        setServicos(dados);
        setSelecionados((atuais) => atuais.filter((id) => dados.some((s) => s.id === id)));
      } catch (err) {
        setErro(extrairMensagemErro(err, 'Não foi possível carregar os serviços.'));
      } finally {
        setCarregandoServicos(false);
      }
    };
    void carregar();
  }, []);

  useEffect(() => {
    if (etapa !== 2 || selecionados.length === 0) return;

    const carregarHorarios = async () => {
      setCarregandoHorarios(true);
      setHorarioSelecionado(null);
      try {
        const resp = await agendamentoService.obterDisponibilidade(dataSelecionada, selecionados);
        setDisponibilidade(resp);
      } catch (err) {
        setDisponibilidade(null);
        setErro(extrairMensagemErro(err, 'Não foi possível consultar os horários disponíveis.'));
      } finally {
        setCarregandoHorarios(false);
      }
    };

    void carregarHorarios();
  }, [etapa, dataSelecionada, selecionados]);

  const servicosSelecionados = useMemo(
    () => servicos.filter((s) => selecionados.includes(s.id)),
    [servicos, selecionados],
  );

  const resumoLocal = useMemo(() => {
    const duracao = servicosSelecionados.reduce((acc, s) => acc + s.duracaoMinutos, 0);
    const total = servicosSelecionados.reduce((acc, s) => acc + s.preco, 0);
    let taxa = 0;
    if (configuracao.taxaAgendamentoAtiva && configuracao.taxaValor > 0) {
      taxa =
        configuracao.taxaTipo === 'Percentual'
          ? Math.round(total * (configuracao.taxaValor / 100) * 100) / 100
          : total > 0
            ? Math.min(configuracao.taxaValor, total)
            : configuracao.taxaValor;
    }
    return { duracao, total, taxa };
  }, [servicosSelecionados, configuracao]);

  function alternarServico(id: number) {
    setSelecionados((atual) => (atual.includes(id) ? atual.filter((x) => x !== id) : [...atual, id]));
    setErro(null);
  }

  async function confirmarAgendamento() {
    if (!horarioSelecionado || selecionados.length === 0) return;
    setErro(null);
    setEnviando(true);

    try {
      const resultado = await agendamentoService.criar({
        servicoIds: selecionados,
        dataHoraInicio: horarioSelecionado.dataHoraInicioUtc,
        observacaoCliente: observacao.trim() || null,
      });
      setCriado(resultado);
    } catch (err) {
      const msg = extrairMensagemErro(err, 'Não foi possível concluir o agendamento.');
      setErro(msg);
      if (msg.toLowerCase().includes('disponível') || msg.toLowerCase().includes('bloqueado')) {
        setEtapa(2);
      }
    } finally {
      setEnviando(false);
    }
  }

  return (
    <BaseLayout>
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
        <div className="text-center">
          <h1 className="font-display text-3xl font-bold uppercase" style={{ color: 'var(--cor-texto)' }}>
            {criado ? 'Agendamento registrado' : 'Agendar horário'}
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--cor-texto-suave)' }}>
            {criado
              ? criado.status === 'AguardandoTaxa'
                ? 'Finalize o pagamento da taxa Pix para confirmar seu horário.'
                : 'Tudo certo! Seu horário está garantido.'
              : 'Escolha um ou mais serviços, selecione o melhor horário e confirme.'}
          </p>
        </div>

        <TesouraProgresso
          etapa={etapa}
          totalEtapas={3}
          concluido={Boolean(criado)}
          rotulos={ROTULOS_ETAPAS}
        />

        {erro && (
          <div className="rounded-xl border border-red-500/35 bg-red-500/10 px-4 py-3 text-sm text-red-400">
            {erro}
          </div>
        )}

        {criado ? (
          <div className="kort-card space-y-6 rounded-3xl p-6 sm:p-8">
            {criado.status === 'AguardandoTaxa' && criado.pixBrCodeCopiaECola ? (
              <PixBrCodeCard
                agendamentoId={criado.id}
                valorTaxa={criado.valorTaxaPrevista}
                codigoCopiaECola={criado.pixBrCodeCopiaECola}
                expiraEm={criado.taxaExpiraEm}
              />
            ) : (
              <div className="flex flex-col items-center gap-2 py-4 text-center">
                <CheckCircle2 className="h-12 w-12 text-emerald-500" />
                <h2 className="font-display text-2xl font-bold uppercase" style={{ color: 'var(--cor-texto)' }}>
                  Horário confirmado!
                </h2>
                <p className="text-sm" style={{ color: 'var(--cor-texto-suave)' }}>
                  {formatarDataHoraLocal(criado.dataHoraInicio)}
                </p>
              </div>
            )}

            <div className="kort-card-suave grid grid-cols-1 gap-3 rounded-2xl p-4 text-sm sm:grid-cols-3">
              <div>
                <p className="text-xs uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
                  Data e hora
                </p>
                <p className="font-semibold" style={{ color: 'var(--cor-texto)' }}>
                  {formatarDataHoraLocal(criado.dataHoraInicio)}
                </p>
              </div>
              <div>
                <p className="text-xs uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
                  Serviços
                </p>
                <p className="font-semibold" style={{ color: 'var(--cor-texto)' }}>
                  {criado.servicos.map((s) => s.nome).join(', ')}
                </p>
              </div>
              <div>
                <p className="text-xs uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
                  Total previsto
                </p>
                <p className="font-semibold" style={{ color: 'var(--cor-texto)' }}>
                  {formatarMoeda(criado.valorTotalPrevisto)}
                </p>
              </div>
            </div>

            <div className="flex justify-center">
              <Link
                to="/minha-conta"
                className="kort-btn-destaque inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold"
              >
                Acompanhar em Minha Conta
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        ) : etapa === 1 ? (
          <div className="space-y-5">
            {carregandoServicos ? (
              <div className="kort-card rounded-2xl p-10 text-center text-sm" style={{ color: 'var(--cor-texto-suave)' }}>
                Carregando serviços...
              </div>
            ) : servicos.length === 0 ? (
              <div className="kort-card rounded-2xl p-10 text-center text-sm" style={{ color: 'var(--cor-texto-suave)' }}>
                Nenhum serviço ativo disponível no momento.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {servicos.map((servico) => {
                  const marcado = selecionados.includes(servico.id);
                  return (
                    <button
                      key={servico.id}
                      type="button"
                      onClick={() => alternarServico(servico.id)}
                      className="kort-card flex cursor-pointer flex-col overflow-hidden rounded-2xl text-left transition hover:-translate-y-0.5"
                      style={{
                        borderColor: marcado ? 'var(--cor-destaque-legivel)' : undefined,
                        boxShadow: marcado ? '0 0 0 2px var(--cor-destaque-suave)' : undefined,
                      }}
                    >
                      {servico.imagemUrl && (
                        <ImagemComSobreposicao
                          src={servico.imagemUrl}
                          alt={servico.nome}
                          variante="card"
                          className="h-32 w-full"
                        />
                      )}
                      <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h2 className="font-display text-base font-bold uppercase" style={{ color: 'var(--cor-texto)' }}>
                              {servico.nome}
                            </h2>
                            {servico.descricao && (
                              <p className="mt-1 text-xs line-clamp-2" style={{ color: 'var(--cor-texto-suave)' }}>
                                {servico.descricao}
                              </p>
                            )}
                          </div>
                          <span
                            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
                            style={{
                              backgroundColor: marcado ? 'var(--cor-destaque)' : 'var(--cor-superficie-2)',
                              color: marcado ? 'var(--cor-destaque-texto)' : 'transparent',
                              border: marcado ? 'none' : '1px solid var(--cor-borda-forte)',
                            }}
                          >
                            <Check className="h-3.5 w-3.5" />
                          </span>
                        </div>

                        <div className="flex items-center justify-between pt-2 text-xs">
                          <span className="text-sm font-bold" style={{ color: 'var(--cor-texto)' }}>
                            {formatarMoeda(servico.preco)}
                          </span>
                          <span className="inline-flex items-center gap-1" style={{ color: 'var(--cor-texto-suave)' }}>
                            <Clock className="h-3 w-3" />
                            {formatarDuracao(servico.duracaoMinutos)}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="kort-card sticky bottom-4 flex flex-col items-start justify-between gap-3 rounded-2xl p-4 sm:flex-row sm:items-center">
              <div className="text-xs" style={{ color: 'var(--cor-texto-suave)' }}>
                {selecionados.length === 0 ? (
                  <span>Selecione ao menos 1 serviço para continuar.</span>
                ) : (
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    <span>
                      <strong style={{ color: 'var(--cor-texto)' }}>{selecionados.length}</strong> selecionado(s)
                    </span>
                    <span>
                      Duração: <strong style={{ color: 'var(--cor-texto)' }}>{formatarDuracao(resumoLocal.duracao)}</strong>
                    </span>
                    <span>
                      Total: <strong style={{ color: 'var(--cor-texto)' }}>{formatarMoeda(resumoLocal.total)}</strong>
                    </span>
                    {resumoLocal.taxa > 0 && (
                      <span>
                        Sinal Pix: <strong style={{ color: 'var(--cor-destaque-legivel)' }}>{formatarMoeda(resumoLocal.taxa)}</strong>
                      </span>
                    )}
                  </div>
                )}
              </div>

              <button
                type="button"
                disabled={selecionados.length === 0}
                onClick={() => setEtapa(2)}
                className="kort-btn-destaque inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold disabled:opacity-50 sm:w-auto"
              >
                Escolher horário
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : etapa === 2 ? (
          <div className="kort-card space-y-6 rounded-3xl p-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <h2 className="font-display text-xl font-bold uppercase" style={{ color: 'var(--cor-texto)' }}>
                  Selecione a data
                </h2>
                <p className="text-xs" style={{ color: 'var(--cor-texto-suave)' }}>
                  Duração total: {formatarDuracao(resumoLocal.duracao)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" style={{ color: 'var(--cor-destaque-legivel)' }} />
                <input
                  type="date"
                  min={hojeInputDate()}
                  value={dataSelecionada}
                  onChange={(e) => setDataSelecionada(e.target.value)}
                  className="kort-input w-auto"
                />
              </div>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1">
              {diasRapidos.map((dia) => {
                const ativo = dataSelecionada === dia.valor;
                return (
                  <button
                    key={dia.valor}
                    type="button"
                    onClick={() => setDataSelecionada(dia.valor)}
                    className={`flex shrink-0 cursor-pointer flex-col items-center rounded-xl px-4 py-2 text-xs font-semibold ${
                      ativo ? 'kort-btn-destaque' : 'kort-btn-contorno'
                    }`}
                  >
                    <span>{dia.label}</span>
                    <span className="text-[10px] opacity-80">{dia.sub}</span>
                  </button>
                );
              })}
            </div>

            <div>
              <h3 className="mb-3 text-xs font-semibold tracking-wide uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
                Horários livres
              </h3>

              {carregandoHorarios ? (
                <div className="flex items-center justify-center gap-2 py-10 text-sm" style={{ color: 'var(--cor-texto-suave)' }}>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Consultando agenda...
                </div>
              ) : !disponibilidade || disponibilidade.horarios.length === 0 ? (
                <div className="kort-card-suave rounded-2xl p-8 text-center text-sm" style={{ color: 'var(--cor-texto-suave)' }}>
                  {disponibilidade?.motivoIndisponibilidade ?? 'Nenhum horário disponível nesta data.'}
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-6">
                  {disponibilidade.horarios.map((slot) => {
                    const ativo = horarioSelecionado?.dataHoraInicioUtc === slot.dataHoraInicioUtc;
                    return (
                      <button
                        key={slot.dataHoraInicioUtc}
                        type="button"
                        onClick={() => setHorarioSelecionado(slot)}
                        className={`cursor-pointer rounded-xl px-3 py-2.5 text-center text-sm font-semibold ${
                          ativo ? 'kort-btn-destaque' : 'kort-btn-contorno'
                        }`}
                      >
                        {slot.horaInicioLocal}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 border-t pt-4" style={{ borderColor: 'var(--cor-borda)' }}>
              <button
                type="button"
                onClick={() => setEtapa(1)}
                className="kort-btn-contorno inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold"
              >
                <ArrowLeft className="h-4 w-4" />
                Voltar
              </button>
              <button
                type="button"
                disabled={!horarioSelecionado}
                onClick={() => setEtapa(3)}
                className="kort-btn-destaque inline-flex cursor-pointer items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold disabled:opacity-50"
              >
                Revisar e confirmar
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="kort-card space-y-6 rounded-3xl p-6">
            <h2 className="font-display text-xl font-bold uppercase" style={{ color: 'var(--cor-texto)' }}>
              Confira os detalhes
            </h2>

            <div className="kort-card-suave space-y-3 rounded-2xl p-4 text-sm">
              <div className="flex justify-between gap-3">
                <span style={{ color: 'var(--cor-texto-suave)' }}>Data e horário</span>
                <strong style={{ color: 'var(--cor-texto)' }}>
                  {horarioSelecionado ? `${dataSelecionada.split('-').reverse().join('/')} · ${horarioSelecionado.horaInicioLocal} às ${horarioSelecionado.horaFimLocal}` : '—'}
                </strong>
              </div>
              <div className="flex justify-between gap-3">
                <span style={{ color: 'var(--cor-texto-suave)' }}>Duração total</span>
                <strong style={{ color: 'var(--cor-texto)' }}>
                  {formatarDuracao(disponibilidade?.duracaoTotalMinutos ?? resumoLocal.duracao)}
                </strong>
              </div>
              <div className="border-t pt-2.5" style={{ borderColor: 'var(--cor-borda)' }}>
                {servicosSelecionados.map((s) => (
                  <div key={s.id} className="flex justify-between py-1 text-xs">
                    <span style={{ color: 'var(--cor-texto)' }}>{s.nome}</span>
                    <span style={{ color: 'var(--cor-texto-suave)' }}>{formatarMoeda(s.preco)}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between border-t pt-2.5 text-base font-bold" style={{ borderColor: 'var(--cor-borda)' }}>
                <span style={{ color: 'var(--cor-texto)' }}>Total previsto</span>
                <span style={{ color: 'var(--cor-texto)' }}>
                  {formatarMoeda(disponibilidade?.valorTotalPrevisto ?? resumoLocal.total)}
                </span>
              </div>
              {(disponibilidade?.taxaAgendamentoAtiva || resumoLocal.taxa > 0) && (
                <div className="flex justify-between text-xs font-semibold" style={{ color: 'var(--cor-destaque-legivel)' }}>
                  <span>Sinal Pix para confirmar</span>
                  <span>{formatarMoeda(disponibilidade?.valorTaxaPrevista ?? resumoLocal.taxa)}</span>
                </div>
              )}
            </div>

            {(disponibilidade?.taxaAgendamentoAtiva || resumoLocal.taxa > 0) && (
              <p className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-xs text-amber-400">
                Ao confirmar, geraremos um QR Code Pix. Você terá <strong>{configuracao.taxaExpiracaoMinutos} minutos</strong>{' '}
                para pagar antes da liberação automática do horário. Cancelamentos com menos de{' '}
                <strong>{configuracao.horasAntecedenciaCancelamento}h</strong> de antecedência retêm a taxa paga.
              </p>
            )}

            <div>
              <label htmlFor="obs" className="mb-1.5 block text-xs font-semibold uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
                Recado curto para o barbeiro (opcional)
              </label>
              <textarea
                id="obs"
                rows={3}
                maxLength={500}
                value={observacao}
                onChange={(e) => setObservacao(e.target.value)}
                placeholder="Ex.: Preferência no degradê, aviso de chegada..."
                className="kort-input"
              />
            </div>

            <div className="flex items-center justify-between gap-3 border-t pt-4" style={{ borderColor: 'var(--cor-borda)' }}>
              <button
                type="button"
                onClick={() => setEtapa(2)}
                className="kort-btn-contorno inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold"
              >
                <ArrowLeft className="h-4 w-4" />
                Trocar horário
              </button>
              <button
                type="button"
                disabled={enviando}
                onClick={() => void confirmarAgendamento()}
                className="kort-btn-destaque inline-flex cursor-pointer items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold disabled:opacity-60"
              >
                {enviando ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                {enviando ? 'Confirmando...' : 'Confirmar agendamento'}
              </button>
            </div>
          </div>
        )}
      </div>
    </BaseLayout>
  );
}
