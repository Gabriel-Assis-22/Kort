import { ArrowRight, Calendar, CalendarClock, CalendarOff, DollarSign, Image, Palette, Scissors } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { EmblemaKort } from '../../components/artes';
import { useAuth } from '../../hooks/useAuth';
import { useTema } from '../../hooks/useTema';
import { AdminLayout } from '../../layouts/AdminLayout';
import { agendamentoService } from '../../services/agendamentoService';
import { bannerService } from '../../services/bannerService';
import { bloqueioService } from '../../services/bloqueioService';
import { expedienteService } from '../../services/expedienteService';
import { financeiroService } from '../../services/financeiroService';
import { servicoService } from '../../services/servicoService';
import { formatarMoeda, hojeInputDate } from '../../utils/formatadores';

interface ResumoAdmin {
  agendamentosHoje: number;
  pixPendentes: number;
  liquidoMes: number;
  fiadoAberto: number;
  servicosAtivos: number;
  servicosTotal: number;
  bannersAtivos: number;
  diasAtivos: number;
  bloqueiosFuturos: number;
}

export function PainelBarbeiroPage() {
  const { usuario } = useAuth();
  const { paletaAtiva, superficieAtiva, modoTema, configuracao } = useTema();
  const [resumo, setResumo] = useState<ResumoAdmin | null>(null);

  useEffect(() => {
    const carregar = async () => {
      try {
        const hoje = hojeInputDate();
        const [hojeLista, pendentesPix, dashMes, fiado, servicos, banners, expediente, bloqueios] = await Promise.all([
          agendamentoService.obterTodos({ dataInicio: hoje, dataFim: hoje }),
          agendamentoService.obterTodos({ status: 'AguardandoTaxa' }),
          financeiroService.obterDashboard({ periodo: 'mensal' }),
          financeiroService.obterFiados(),
          servicoService.obterTodos(),
          bannerService.obterTodos(),
          expedienteService.obterTodos(),
          bloqueioService.obterTodos(true),
        ]);

        setResumo({
          agendamentosHoje: hojeLista.filter((a) => a.status !== 'Cancelado' && a.status !== 'NaoCompareceu').length,
          pixPendentes: pendentesPix.length,
          liquidoMes: dashMes.faturamentoLiquido,
          fiadoAberto: fiado.totalGeralEmAberto,
          servicosAtivos: servicos.filter((s) => s.ativo).length,
          servicosTotal: servicos.length,
          bannersAtivos: banners.filter((b) => b.ativo).length,
          diasAtivos: expediente.filter((d) => d.ativo).length,
          bloqueiosFuturos: bloqueios.length,
        });
      } catch {
        setResumo(null);
      }
    };

    void carregar();
  }, []);

  const atalhos = [
    {
      to: '/admin/agenda',
      titulo: 'Agenda de hoje',
      valor: resumo ? `${resumo.agendamentosHoje}` : '—',
      detalhe: resumo && resumo.pixPendentes > 0 ? `${resumo.pixPendentes} Pix aguardando` : 'Nenhum Pix pendente',
      icon: Calendar,
    },
    {
      to: '/admin/financeiro',
      titulo: 'Recebido (30d)',
      valor: resumo ? formatarMoeda(resumo.liquidoMes) : '—',
      detalhe: resumo && resumo.fiadoAberto > 0 ? `Fiado: ${formatarMoeda(resumo.fiadoAberto)}` : 'Sem fiado em aberto',
      icon: DollarSign,
    },
    {
      to: '/admin/servicos',
      titulo: 'Serviços',
      valor: resumo ? `${resumo.servicosAtivos} ativos` : '—',
      detalhe: resumo ? `${resumo.servicosTotal} cadastrados` : 'Carregando...',
      icon: Scissors,
    },
    {
      to: '/admin/banners',
      titulo: 'Banners',
      valor: resumo ? `${resumo.bannersAtivos} ativos` : '—',
      detalhe: 'Carrossel da vitrine',
      icon: Image,
    },
    {
      to: '/admin/expediente',
      titulo: 'Expediente',
      valor: resumo ? `${resumo.diasAtivos} dias` : '—',
      detalhe: 'Horários e pausas',
      icon: CalendarClock,
    },
    {
      to: '/admin/bloqueios',
      titulo: 'Bloqueios',
      valor: resumo ? `${resumo.bloqueiosFuturos}` : '—',
      detalhe: 'Futuros ou em vigor',
      icon: CalendarOff,
    },
  ];

  return (
    <AdminLayout
      titulo="Visão Geral"
      subtitulo={`Olá, ${usuario?.nome ?? 'Barbeiro'}. Gerencie identidade visual, catálogo e horários da ${configuracao.nome}.`}
      acaoDireita={
        <Link
          to="/admin/configuracoes"
          className="kort-btn-destaque inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold"
        >
          <Palette className="h-4 w-4" />
          Personalizar tema 60-30-10
        </Link>
      }
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {atalhos.map(({ to, titulo, valor, detalhe, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="kort-card group flex flex-col justify-between gap-4 rounded-2xl p-5 hover:-translate-y-0.5"
            >
              <div className="flex items-center justify-between">
                <span
                  className="flex h-10 w-10 items-center justify-center rounded-xl"
                  style={{ backgroundColor: 'var(--cor-destaque-suave)', color: 'var(--cor-destaque-legivel)' }}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-1"
                  style={{ color: 'var(--cor-texto-suave)' }}
                />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
                  {titulo}
                </p>
                <p className="font-display mt-0.5 text-2xl font-bold" style={{ color: 'var(--cor-texto)' }}>
                  {valor}
                </p>
                <p className="text-xs" style={{ color: 'var(--cor-texto-suave)' }}>
                  {detalhe}
                </p>
              </div>
            </Link>
          ))}
        </div>

        <div className="kort-card flex flex-col justify-between gap-6 rounded-2xl p-6 lg:flex-row lg:items-center">
          <div className="flex-1 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wider uppercase" style={{ color: 'var(--cor-destaque-legivel)' }}>
              <Palette className="h-4 w-4" />
              Identidade visual ativa
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[
                { label: '60% Base', cor: paletaAtiva.corBase60 },
                { label: '30% Estrutura', cor: paletaAtiva.corSecundaria30 },
                { label: '10% Destaque', cor: paletaAtiva.corDestaque10 },
              ].map((item) => (
                <div key={item.label} className="kort-card-suave flex items-center gap-3 rounded-xl px-3.5 py-2.5">
                  <span
                    className="h-8 w-8 shrink-0 rounded-lg"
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

            <div className="flex flex-wrap gap-2 text-xs" style={{ color: 'var(--cor-texto-suave)' }}>
              <span className="kort-card-suave rounded-full px-3 py-1">
                Superfície: <strong style={{ color: 'var(--cor-texto)' }}>{superficieAtiva}</strong>
              </span>
              <span className="kort-card-suave rounded-full px-3 py-1">
                Modo: <strong style={{ color: 'var(--cor-texto)' }}>{modoTema === 'dark' ? 'Escuro' : 'Claro'}</strong>
              </span>
              <span className="kort-card-suave rounded-full px-3 py-1">
                Clientes:{' '}
                <strong style={{ color: 'var(--cor-texto)' }}>
                  {configuracao.aplicarTemaAosClientes ? 'Herdam o tema' : 'Tema padrão'}
                </strong>
              </span>
              <span className="kort-card-suave rounded-full px-3 py-1">
                Taxa anti-falta:{' '}
                <strong style={{ color: 'var(--cor-texto)' }}>
                  {configuracao.taxaAgendamentoAtiva ? 'Ativa' : 'Desativada'}
                </strong>
              </span>
            </div>
          </div>

          <EmblemaKort progresso={1} className="hidden h-24 w-24 shrink-0 lg:block" />
        </div>
      </div>
    </AdminLayout>
  );
}
