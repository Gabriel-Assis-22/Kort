import { Download, Loader2, Share2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTema } from '../../hooks/useTema';
import { AdminLayout } from '../../layouts/AdminLayout';
import { agendamentoService } from '../../services/agendamentoService';
import { extrairMensagemErro } from '../../services/api';
import { servicoService } from '../../services/servicoService';
import type { Servico } from '../../types/catalogo';
import { formatarDuracao, hojeInputDate } from '../../utils/formatadores';
import { renderizarStoriesCanvas } from '../../utils/gerarImagemStories';

export function StoriesPage() {
  const { configuracao, paletaAtiva, modoTema, exibirArteBarbeiro } = useTema();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [dataIso, setDataIso] = useState(hojeInputDate);
  const [servicos, setServicos] = useState<Servico[]>([]);
  const [servicoId, setServicoId] = useState<number>(0);
  const [horarios, setHorarios] = useState<string[]>([]);
  const [modoCard, setModoCard] = useState<'dark' | 'light'>(modoTema);
  const [mostrarBarbeiro, setMostrarBarbeiro] = useState(exibirArteBarbeiro);
  const [avisoCorsLogo, setAvisoCorsLogo] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [mensagem, setMensagem] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    const carregarServicos = async () => {
      try {
        const lista = await servicoService.obterPublicos();
        setServicos(lista);
        if (lista.length > 0) setServicoId(lista[0].id);
      } catch (err) {
        setErro(extrairMensagemErro(err, 'Não foi possível carregar os serviços.'));
      }
    };
    void carregarServicos();
  }, []);

  useEffect(() => {
    if (!servicoId || !dataIso) return;
    const carregarHorarios = async () => {
      setCarregando(true);
      setErro(null);
      try {
        const disp = await agendamentoService.obterDisponibilidade(dataIso, [servicoId]);
        setHorarios(disp.horarios.map((h) => h.horaInicioLocal));
      } catch (err) {
        setHorarios([]);
        setErro(extrairMensagemErro(err, 'Não foi possível consultar os horários livres.'));
      } finally {
        setCarregando(false);
      }
    };
    void carregarHorarios();
  }, [dataIso, servicoId]);

  const servicoAtual = servicos.find((s) => s.id === servicoId);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelado = false;

    const desenhar = async () => {
      const logoOk = await renderizarStoriesCanvas({
        canvas,
        configuracao,
        paleta: paletaAtiva,
        dataIso,
        horarios,
        subtituloServico: servicoAtual
          ? `Referência: ${servicoAtual.nome} (${formatarDuracao(servicoAtual.duracaoMinutos)})`
          : undefined,
        modo: modoCard,
        mostrarBarbeiro,
      });
      if (!cancelado) setAvisoCorsLogo(!logoOk);
    };

    void desenhar();
    return () => {
      cancelado = true;
    };
  }, [configuracao, paletaAtiva, dataIso, horarios, servicoAtual, modoCard, mostrarBarbeiro]);

  function obterBlob(): Promise<Blob | null> {
    return new Promise((resolve) => {
      const canvas = canvasRef.current;
      if (!canvas) return resolve(null);
      canvas.toBlob((blob) => resolve(blob), 'image/png', 1.0);
    });
  }

  async function aoBaixar() {
    setMensagem(null);
    const blob = await obterBlob();
    if (!blob) return;

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `kort-horarios-${dataIso}.png`;
    link.click();
    URL.revokeObjectURL(url);
    setMensagem('Imagem PNG (1080×1920) baixada com sucesso.');
  }

  async function aoCompartilhar() {
    setMensagem(null);
    setErro(null);
    const blob = await obterBlob();
    if (!blob) return;

    const arquivo = new File([blob], `kort-horarios-${dataIso}.png`, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [arquivo] })) {
      try {
        await navigator.share({
          files: [arquivo],
          title: `Horários disponíveis — ${configuracao.nome}`,
          text: `Confira nossos horários livres em ${dataIso.split('-').reverse().join('/')}.`,
        });
      } catch {
        // Usuário cancelou o diálogo nativo.
      }
      return;
    }

    await aoBaixar();
    setMensagem('Seu navegador não suporta compartilhamento direto de arquivo — a imagem PNG foi baixada.');
  }

  return (
    <AdminLayout
      titulo="Exportar Stories / Status"
      subtitulo="Gere um card vertical 1080×1920 (9:16) com os horários livres do dia usando a identidade da barbearia."
    >
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="kort-card space-y-5 rounded-2xl p-6 lg:col-span-5">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
              Data da agenda
            </label>
            <input
              type="date"
              min={hojeInputDate()}
              value={dataIso}
              onChange={(e) => setDataIso(e.target.value)}
              className="kort-input"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
              Serviço / duração de referência
            </label>
            {servicos.length === 0 ? (
              <p className="text-xs text-amber-400">
                Cadastre ao menos um serviço ativo para calcular os horários livres.
              </p>
            ) : (
              <select
                value={servicoId}
                onChange={(e) => setServicoId(Number(e.target.value))}
                className="kort-input"
              >
                {servicos.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nome} ({formatarDuracao(s.duracaoMinutos)})
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <p className="mb-1.5 text-xs font-semibold uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
              Estilo do card
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setModoCard('dark')}
                className={`cursor-pointer rounded-xl px-3 py-2 text-xs font-semibold ${
                  modoCard === 'dark' ? 'kort-btn-destaque' : 'kort-btn-contorno'
                }`}
              >
                Escuro
              </button>
              <button
                type="button"
                onClick={() => setModoCard('light')}
                className={`cursor-pointer rounded-xl px-3 py-2 text-xs font-semibold ${
                  modoCard === 'light' ? 'kort-btn-destaque' : 'kort-btn-contorno'
                }`}
              >
                Claro
              </button>
            </div>
          </div>

          <label className="kort-card-suave flex cursor-pointer items-center gap-3 rounded-xl p-3.5 text-xs">
            <input
              type="checkbox"
              checked={mostrarBarbeiro}
              onChange={(e) => setMostrarBarbeiro(e.target.checked)}
              className="h-4 w-4 accent-[var(--cor-destaque)]"
            />
            <span style={{ color: 'var(--cor-texto)' }}>Exibir silhueta do barbeiro como marca d&apos;água</span>
          </label>

          <div className="kort-card-suave flex items-center justify-between rounded-xl px-4 py-3 text-xs">
            <span style={{ color: 'var(--cor-texto-suave)' }}>Horários livres encontrados</span>
            <strong style={{ color: 'var(--cor-texto)' }}>
              {carregando ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : horarios.length}
            </strong>
          </div>

          {avisoCorsLogo && (
            <p className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-400">
              A logo externa bloqueou leitura CORS — o card usou o monograma da barbearia para manter a
              exportação funcionando.
            </p>
          )}
          {mensagem && (
            <p className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-400">
              {mensagem}
            </p>
          )}
          {erro && (
            <p className="rounded-xl border border-red-500/35 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-400">
              {erro}
            </p>
          )}

          <div className="flex flex-col gap-2.5 pt-1">
            <button
              type="button"
              disabled={carregando}
              onClick={() => void aoBaixar()}
              className="kort-btn-destaque inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold disabled:opacity-60"
            >
              <Download className="h-4 w-4" />
              Baixar imagem (PNG 1080×1920)
            </button>
            <button
              type="button"
              disabled={carregando}
              onClick={() => void aoCompartilhar()}
              className="kort-btn-contorno inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold disabled:opacity-60"
            >
              <Share2 className="h-4 w-4" />
              Compartilhar (Stories / Status)
            </button>
          </div>
        </div>

        <div className="kort-card flex flex-col items-center justify-center gap-3 rounded-2xl p-6 lg:col-span-7">
          <p className="text-xs font-semibold uppercase" style={{ color: 'var(--cor-texto-suave)' }}>
            Pré-visualização em tempo real (9:16)
          </p>
          <div className="w-full max-w-[320px] overflow-hidden rounded-2xl shadow-2xl" style={{ border: '1px solid var(--cor-borda-forte)' }}>
            <canvas ref={canvasRef} className="block h-auto w-full" />
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
