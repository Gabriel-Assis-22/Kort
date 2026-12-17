# PROMPT MESTRE — Kort (Plataforma Completa de Agendamento e Gestão para Barbearia)

## 1. Papel e Objetivo

Atue como um Arquiteto de Software Sênior e Engenheiro Full-Stack especialista em **.NET (C#)**, **PostgreSQL** e **React (TypeScript)**.

Seu objetivo é projetar e implementar o **Kort**, uma plataforma completa de agendamento, gestão financeira, comunicação e exibição em TV para barbearias. O sistema será operado inicialmente por **1 barbeiro (single-barber)**, mas deve ser construído com arquitetura **white-label / configurável via banco de dados** (nome da barbearia, logo, cores, banners, regras e credenciais) para que o **Kort** possa ser facilmente replicado para outros profissionais no futuro.

Você tem autonomia para dividir a implementação em etapas/fases incrementais de entrega, desde que a modelagem de dados, a arquitetura de serviços e os contratos de API nasçam preparados para suportar **100% das funcionalidades descritas abaixo** sem necessidade de refatorações estruturais.

## 2. Stack Tecnológica e Infraestrutura

* **Backend:** .NET 8+ (ASP.NET Core Web API) com Arquitetura Limpa/Modular (Solution `Kort.sln`).

  * **Tempo Real:** SignalR (atualização instantânea do Modo TV e notificações em tela).

  * **Tarefas em Background:** `IHostedService` / `BackgroundService` (lembretes pré-atendimento, gatilho de confirmação de pagamento pós-serviço, expiração de ofertas de encaixe e reserva de horários).

  * **Segurança:** Autenticação JWT com Refresh Token, hash de senhas (BCrypt/Argon2) e controle de acesso por perfil (`Barbeiro` e `Cliente`).

* **Banco de Dados:** PostgreSQL com Entity Framework Core (Code First + Migrations).

  * *Requisito crítico:* Controle transacional e de concorrência para impedir agendamentos duplicados no mesmo horário (*double booking*).

* **Frontend (Projeto Único):** React + TypeScript + Vite + Tailwind CSS + **PWA (Progressive Web App)**.

  * **Área do Cliente (Web Responsivo):** Acesso via navegador, sem necessidade de instalação.

  * **Painel do Barbeiro (Web + App Mobile via PWA):** O mesmo site instalável na tela inicial do celular (Android/iOS) com nome/ícone do **Kort** (ou customizado), operando em tela cheia e recebendo **Web Push Notifications**.

  * **Modo TV (Rota `/tv`):** Interface em tela cheia otimizada para Smart TVs.

  * **Geração de Imagens (Stories/Status):** Renderização no lado do cliente (`html-to-image` ou Canvas) em formato vertical `1080x1920` (9:16).

* **Hospedagem Alvo:**

  * Frontend na **Vercel**.

  * Backend (.NET) e Banco de Dados (PostgreSQL) na **Render**.

## 3. Perfis de Usuário e Autenticação

### 3.1. Cliente

* **Cadastro simplificado:** Nome completo, número de WhatsApp, E-mail e Senha.

* **Verificação de E-mail obrigatória:** Ao criar a conta, o sistema envia um e-mail com código ou link de confirmação. O cliente só pode efetuar agendamentos após confirmar o e-mail (com opção de reenviar verificação).

* **Funcionalidades:** Visualizar serviços, preços, durações e banners promocionais; consultar horários disponíveis; agendar 1 ou mais serviços; deixar recado curto para o barbeiro; visualizar QR Code/Pix Copia e Cola (quando a taxa estiver ativa); acompanhar histórico; aceitar ou recusar propostas de encaixe/antecipação via link rápido.

### 3.2. Barbeiro (Administrador Único)

* Acesso administrativo completo via Web e PWA Mobile.

* Gerencia identidade visual, banners, serviços, expediente, bloqueios de horário, agenda, financeiro, aprovações de Pix, configurações de notificações, controle da TV e exportação da agenda para redes sociais.

## 4. Requisitos Funcionais Detalhados

### 4.1. Configurações Gerais e White-Label

Painel de configurações centralizado contendo:

* **Identidade:** Nome da barbearia, logo, cores primária/secundária, endereço, telefone/WhatsApp de contato.

* **Propagandas/Banners:** CRUD de fotos promocionais exibidas em carrossel na tela inicial do cliente (com ordem e flag ativo/inativo).

* **Taxa de Agendamento (Sinal Anti-Falta):**

  * Chave **Liga/Desliga (`Ativa`/`Inativa`)** para o barbeiro habilitar ou desabilitar livremente.

  * Tipo de cálculo: valor fixo (R\$) ou percentual (%) sobre o total dos serviços.

  * Chave Pix do barbeiro, nome do recebedor e cidade (necessários para gerar o BR Code).

  * Tempo limite de reserva aguardando pagamento antes de cancelar automaticamente (configurável).

* **Canais de Disparo (WhatsApp e E-mail):**

  * Chave **Liga/Desliga (`Ativo`/`Inativo`)** para o envio via **WhatsApp (API Oficial da Meta)**.

  * Configuração de disparo via **E-mail** (sempre ativo para verificação de conta, e configurável para lembretes/avisos).

* **Configurações do Modo TV:**

  * URL ou ID do vídeo/playlist do YouTube.

  * Tempo de exibição do overlay na TV em segundos (ex: 45s ou 120s) antes de retornar ao YouTube.

  * Ativar/desativar aviso sonoro na TV.

  * Token fixo de pareamento para autenticar a rota `/tv` sem precisar digitar senha no controle remoto.

### 4.2. Catálogo de Serviços, Expediente e Bloqueios

* **Serviços:** CRUD completo (nome, descrição, preço, duração em minutos, foto, ativo/inativo).

* **Expediente Semanal:** Configuração por dia da semana (ativo, hora início, hora fim, pausa/almoço início e fim).

* **Trava de Horários (Bloqueios):** O barbeiro pode travar janelas específicas rapidamente (ex: *"Compromisso das 15:00 às 16:00"*) ou dias inteiros.

* **Cálculo de Disponibilidade:** Ao selecionar múltiplos serviços (ex: Corte 30min + Barba 20min = 50min), o motor de agenda calcula e exibe apenas horários livres contínuos que comportem a duração total, respeitando expediente, pausas, bloqueios e agendamentos existentes.

### 4.3. Agendamento e Taxa via Pix Estático (Padrão BR Code)

* Se a **Taxa de Agendamento estiver desativada**: o agendamento entra diretamente como `Confirmado`.

* Se a **Taxa de Agendamento estiver ativada**:

  * O sistema gera um **Pix Estático no padrão EMV / BR Code do Banco Central** usando a chave Pix cadastrada pelo barbeiro e o valor exato da taxa.

  * Exibe na tela do cliente o **QR Code** e o botão **Copiar código Pix (Copia e Cola)**.

  * O agendamento fica com status `AguardandoTaxa` (bloqueando temporariamente o horário).

  * O barbeiro recebe notificação para conferir o recebimento no banco e clicar em **"Confirmar Pagamento da Taxa"** (ou recusar/cancelar).

  * Em caso de cancelamento pelo cliente fora da política, a taxa paga fica registrada financeiramente como `TaxaRetida`.

### 4.4. Notificações Ativas e Fechamento Pós-Atendimento

As notificações devem ser entregues via **Web Push (PWA do Barbeiro)** e espelhadas no **Overlay da TV (SignalR)**:

* Novo agendamento, cancelamento ou mensagem enviada pelo cliente.

* **Alerta Pré-Atendimento:** X minutos antes do horário agendado (ex: 10 min), avisa quem é o próximo cliente e quais serviços serão realizados.

* **Confirmação Pós-Atendimento (Gatilho Automático):** Assim que o horário de término do serviço é atingido, o sistema dispara uma notificação interativa para o barbeiro:

  > *"O atendimento de \[Cliente\] (\[Serviços\]) no valor de R\$ \[X\] foi pago? Deseja ajustar?"*

  * Ações rápidas de 1 toque:

    1. **Sim (Confirmar):** Registra como `Pago` no valor previsto.

    2. **Ajustar Valor:** Abre campo rápido para informar o valor final cobrado (ex: acréscimo de serviço ou desconto) e confirma.

    3. **Pagar Depois (Fiado):** Registra o valor como pendente na conta do cliente para cobrança posterior.

### 4.5. Modo TV Integrado com YouTube (`/tv`)

* Rota dedicada em tela cheia autenticada pelo token fixo da barbearia.

* **Estado Ocioso:** Exibe o player do YouTube embutido em 100% da tela rodando o vídeo/playlist configurado pelo barbeiro (atualizável remotamente pelo celular via SignalR).

* **Estado de Alerta (Overlay Automático):** Sempre que ocorrer qualquer evento relevante via SignalR (novo agendamento, alerta de próximo cliente, desistência, recado de cliente, movimentação de encaixe ou fim de atendimento), um painel visual limpo e legível à distância sobrepõe o YouTube exibindo:

  * O alerta/evento disparado em destaque.

  * Resumo dos próximos atendimentos do dia.

  * Recados curtos deixados pelos clientes.

* **Retorno Automático:** Após o tempo configurado (ex: 30s a 2min), o overlay se recolhe automaticamente, retornando ao vídeo do YouTube sem perder o ponto de reprodução.

### 4.6. Encaixe Inteligente (Remanejamento de Desistências)

* Quando um agendamento é cancelado, o sistema verifica automaticamente se existem clientes agendados nos **últimos horários do mesmo dia** cujo tempo total de serviço caiba na vaga recém-aberta.

* Para os clientes elegíveis, o sistema cria uma `OfertaEncaixe` com token único e prazo de expiração, e dispara a proposta pelos canais ativos (**WhatsApp** se habilitado e **E-mail**).

* A mensagem contém um link direto para uma página simples com dois botões: **Aceitar novo horário** ou **Recusar (manter meu horário)**.

* Se o cliente aceitar primeiro: o sistema transfere o agendamento automaticamente para o horário mais cedo, libera o último horário do dia, expira ofertas concorrentes e notifica o barbeiro e a TV em tempo real.

### 4.7. Integração de Comunicação (WhatsApp Oficial + E-mail)

* **WhatsApp (`IWhatsAppService`):** Implementação usando a **API Oficial da Meta (Cloud API)**, respeitando a flag global de ativação/desativação. Deve ser desacoplada por interface para facilitar a adição futura de um **Chatbot de atendimento via WhatsApp** usando os mesmos casos de uso de agenda.

* **E-mail (`IEmailService`):** Serviço de envio de e-mails transacionais (SMTP/API) responsável por:

  * Verificação de e-mail no cadastro.

  * Confirmação e cancelamento de agendamentos.

  * Lembretes pré-atendimento.

  * Ofertas de encaixe inteligente.

### 4.8. Dashboard Financeiro e Controle de Pagamentos

* Listagem e filtros de registros financeiros por período e status (`Pago`, `Pago com Ajuste`, `Pendente/Fiado`, `TaxaRetida`).

* **Controle de Fiado ("Pagar Depois"):** Lista de clientes com valores em aberto e botão de baixa rápida (com forma de pagamento: Pix, Dinheiro, Cartão).

* **Indicadores e Gráficos:** Faturamento bruto/líquido (diário, semanal, mensal), total a receber (pendentes), ticket médio, serviços mais realizados e taxa de cancelamento/desistência.

### 4.9. Exportação da Agenda para Redes Sociais (Stories / Status)

* O barbeiro seleciona uma data no painel.

* O sistema lista os horários ainda disponíveis naquele dia e renderiza um card visual personalizado (com a logo, nome e cores da barbearia) em formato **9:16 (1080×1920)**.

* Botões para **Baixar Imagem (PNG)** ou **Compartilhar** (Web Share API no celular) direto para o Status do WhatsApp e Stories do Instagram.

## 5. Modelagem Base de Dados (PostgreSQL)

Estruture as entidades principais com chaves estrangeiras, índices de busca por data/horário e auditoria básica (`CriadoEm`, `AtualizadoEm`):

 1. **`BarbeariaConfig`**: `Id`, `Nome`, `LogoUrl`, `CorPrimaria`, `CorSecundaria`, `Endereco`, `TelefoneContato`, `TaxaAgendamentoAtiva`, `TaxaTipo` (`Fixo`/`Percentual`), `TaxaValor`, `TaxaExpiracaoMinutos`, `ChavePix`, `PixNomeRecebedor`, `PixCidade`, `WhatsAppAtivo`, `EmailNotificacoesAtivo`, `MinutosAlertaPreAtendimento`, `TvYoutubeUrl`, `TvOverlayDuracaoSegundos`, `TvSomAtivo`, `TvTokenAcesso`.

 2. **`Usuario`**: `Id`, `Nome`, `TelefoneWhatsApp`, `Email`, `EmailVerificado`, `TokenVerificacaoEmail`, `TokenVerificacaoExpiraEm`, `SenhaHash`, `Perfil` (`Barbeiro`/`Cliente`), `PushSubscriptionJson`.

 3. **`Servico`**: `Id`, `Nome`, `Descricao`, `Preco`, `DuracaoMinutos`, `ImagemUrl`, `Ativo`.

 4. **`BannerPromocional`**: `Id`, `Titulo`, `ImagemUrl`, `Ordem`, `Ativo`, `ValidoAte`.

 5. **`ExpedienteSemanal`**: `Id`, `DiaSemana` (0-6), `Ativo`, `HoraInicio`, `HoraFim`, `PausaInicio`, `PausaFim`.

 6. **`BloqueioHorario`**: `Id`, `DataHoraInicio`, `DataHoraFim`, `Motivo`.

 7. **`Agendamento`**: `Id`, `ClienteId`, `DataHoraInicio`, `DataHoraFim`, `ObservacaoCliente`, `Status` (`AguardandoTaxa`, `Confirmado`, `EmAndamento`, `Concluido`, `Cancelado`, `NaoCompareceu`), `ValorTotalPrevisto`, `ValorTaxaPrevista`, `NotificacaoPreEnviada`, `NotificacaoPosEnviada`.

 8. **`AgendamentoServico`**: `Id`, `AgendamentoId`, `ServicoId`, `NomeCongelado`, `PrecoCongelado`, `DuracaoCongelada`.

 9. **`LancamentoFinanceiro`**: `Id`, `AgendamentoId`, `ValorPrevisto`, `ValorTaxaPaga`, `ValorFinalPago`, `StatusPagamento` (`Pendente`, `Pago`, `PagoComAjuste`, `Fiado`, `TaxaRetida`), `FormaPagamento`, `PixBrCodeCopiaECola`, `DataBaixa`, `Observacao`.

10. **`OfertaEncaixe`**: `Id`, `AgendamentoCanceladoId`, `AgendamentoAlvoId`, `NovoInicioProposto`, `NovoFimProposto`, `TokenResposta`, `Status` (`Enviada`, `Aceita`, `Recusada`, `Expirada`), `ExpiraEm`.

## 6. Diretrizes de Implementação, Simplicidade e Padrão de Código

### 6.1. Princípios de Manutenibilidade (Foco em Manutenção Humana)

* **Código Simples e Legível:** Priorize clareza e simplicidade acima de abstrações excessivas ou padrões desnecessariamente complexos (evite *over-engineering*). Um desenvolvedor humano dará manutenção futura neste projeto, portanto o código deve ser direto, previsível e fácil de entender.

* **Separação Clara de Responsabilidades:** Divida os arquivos rigorosamente por responsabilidade (ex: `Controllers`, `Services`, `Repositories`, `Input`, `Output`, `Entities`, `Mappings`). Cada classe/arquivo deve ter um propósito único e bem definido, sem arquivos gigantes misturando regras de negócio, acesso a dados e controle de rota.

* **Nomenclatura em Português:** Mantenha nomes de classes de domínio, métodos, propriedades, rotas e mensagens de retorno padronizados em português, seguindo o estilo abaixo.

### 6.2. Padrão Obrigatório de Escrita de Código (.NET / C#)

Todo o backend deve seguir a estrutura e o estilo do exemplo abaixo:
* Uso de *file-scoped namespaces* (`namespace ...;`).
* Separação de DTOs em pastas/namespaces `Input` e `Output`.
* Controllers enxutos, injetando apenas a interface de serviço (`I{Entidade}Service`) via construtor e delegando toda a regra de negócio para a camada de serviço.
* Métodos assíncronos nomeados com clareza (`ObterTodosAsync`, `ObterPorIdAsync`, `AdicionarAsync`, `AtualizarAsync`, `ExcluirAsync`, etc.) e retornos HTTP padronizados (`Ok`, `NotFound`, `CreatedAtAction`, `BadRequest`) com mensagens claras.

**Exemplo de Referência Obrigatória:**

```csharp
using Microsoft.AspNetCore.Mvc;
using Projeto.Modulo.Cor.Input;
using Projeto.Modulo.Cor.Output;
using Projeto.Modulo.Cor.Services;

namespace Projeto.Modulo.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ClienteController : ControllerBase
{
    private readonly IClienteService _service;

    public ClienteController(IClienteService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<ClienteOutput>>> ObterTodosAsync()
    {
        var clientes = await _service.ObterTodosAsync();
        return Ok(clientes);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<ClienteOutput>> ObterPorIdAsync(int id)
    {
        var cliente = await _service.ObterPorIdAsync(id);
        if (cliente == null)
            return NotFound(new { Mensagem = "Cliente não encontrado." });

        return Ok(cliente);
    }

    [HttpPost]
    public async Task<ActionResult> AdicionarAsync([FromBody] ClienteInput clienteInput)
    {
        var idGerado = await _service.AdicionarAsync(clienteInput);

        return CreatedAtAction(nameof(ObterPorIdAsync), new { id = idGerado }, new { Id = idGerado, Mensagem = "Cliente criado com sucesso." });
    }

    [HttpPut("{id}")]
    public async Task<ActionResult> AtualizarAsync(int id, [FromBody] ClienteInput clienteInput)
    {
        var isAtualizar = await _service.AtualizarAsync(id, clienteInput);

        if (!isAtualizar)
            return NotFound(new { Mensagem = "Cliente não encontrado." });

        return Ok(new { Mensagem = "Cliente atualizado com sucesso." });
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult> ExcluirAsync(int id)
    {
        var isDeletar = await _service.ExcluirAsync(id);

        if (!isDeletar)
            return NotFound(new { Mensagem = "Cliente não encontrado." });

        return Ok(new { Mensagem = "Cliente excluído com sucesso." });
    }

    [HttpGet("dominio/{dominio}")]
    public async Task<ActionResult<IEnumerable<ClienteOutput>>> BuscarPorDominio(string dominio)
    {
        var clientes = await _service.BuscarPorDominioAsync(dominio);
        return Ok(clientes);
    }

    [HttpGet("contagem")]
    public async Task<ActionResult<int>> ContarPorPeriodo([FromQuery] DateTime inicio, [FromQuery] DateTime fim)
    {
        var total = await _service.ContarCadastrosPorPeriodoAsync(inicio, fim);
        return Ok(new { totalCadastros = total, periodo = $"{inicio:dd/MM/yyyy} até {fim:dd/MM/yyyy}" });
    }

    [HttpPatch("{id}/email")]
    public async Task<ActionResult<bool>> AtualizarEmailSeguro(int id, [FromQuery] string novoEmail)
    {
        var sucesso = await _service.AtualizarEmailSeguroAsync(id, novoEmail);

        if (!sucesso)
            return BadRequest(new { Mensagem = "Não foi possível atualizar. O cliente não existe ou o e-mail já está em uso por outra pessoa." });

        return Ok(new { Mensagem = "E-mail atualizado com segurança!" });
    }
}
```

### 6.3. Organização Técnica e Segurança

* **Organização do Código:** Separe claramente o projeto em `/backend` (Solution `Kort.sln` em .NET com camadas organizadas por responsabilidade) e `/frontend` (React + Vite + Tailwind + PWA, com componentes, páginas, serviços de API e hooks bem separados).

* **Variáveis de Ambiente:** Nunca deixe chaves sensíveis no código. Documente um `.env.example` completo para Frontend e Backend (conexão PostgreSQL, JWT Secret, credenciais Meta Cloud API, SMTP/E-mail, chaves VAPID para Web Push).

* **Geração de Pix BR Code:** Implemente uma classe utilitária dedicada no backend em C# que monte o payload EMV padrão Banco Central com cálculo de checksum **CRC16-CCITT (0xFFFF)** válido para leitura em qualquer aplicativo bancário brasileiro.

* **Preparação para Futuro Chatbot:** Mantenha toda a lógica de consulta de horários disponíveis e criação de agendamento isolada na camada de serviço (`IAgendamentoService`), permitindo que um futuro webhook de Chatbot WhatsApp consuma os mesmos serviços sem duplicar regras.

## 7. Como Começar

Antes de escrever código, apresente brevemente o seu **plano de fases de implementação** do **Kort** (ex: Fase 1 Estrutura/Auth/Agenda, Fase 2 Pix/Financeiro/Dashboard, Fase 3 SignalR/TV/PWA Push, Fase 4 WhatsApp/E-mail/Encaixe/Stories) e inicie imediatamente pela **Fase 1** entregando arquivos completos, funcionais e prontos para rodar.

## 8. Decisões Arquiteturais Aprovadas e Fora do Escopo

### 8.1. Decisões Técnicas Confirmadas
* **Versão do .NET:** `.NET 10 (LTS)`.
* **Estrutura do Backend (`Kort.sln`):** Estritamente **2 projetos** — `Kort.Api` (HTTP, SignalR, `BackgroundService` e composição) e `Kort.Core` (entidades, enums, `Input`/`Output`, `Mappings`, `Services`, `Repositories`, `Data`/EF Core, `Security`, `Integrations` e `Utils`).
* **Ambiente Local:** Docker executado dentro do WSL (`docker-compose.yml` com PostgreSQL e Mailpit opcional para captura de e-mails em desenvolvimento). Backend, frontend e banco rodam em terminais separados.
* **Imagens (logo, serviços e banners):** Armazenamento exclusivamente por **URL externa** (`LogoUrl`, `ImagemUrl`), sem upload binário no banco ou disco local.
* **E-mail Transacional:** `IEmailService` com provedor gratuito via API HTTP (ex.: Resend) em produção e SMTP (Mailpit) / Console em ambiente local.
* **Credenciais:** Segredos (JWT, API de e-mail, Meta Cloud API, VAPID, senha do admin inicial) ficam exclusivamente em variáveis de ambiente; `BarbeariaConfig` armazena apenas flags e parâmetros operacionais.
* **Chaves e Complementos de Modelagem:**
  * Chaves primárias do tipo `int` (seguindo a seção 6.2), com tokens públicos criptográficos aleatórios.
  * Inclusão da entidade técnica `RefreshToken` (`Id`, `UsuarioId`, `TokenHash`, `ExpiraEm`, `RevogadoEm`) para suportar sessões simultâneas (Web e PWA Mobile) com rotação e revogação.
  * `Usuario.PushSubscriptionJson` armazena um **array JSON** de assinaturas para suportar múltiplos dispositivos do barbeiro.
  * Inclusão em `BarbeariaConfig` dos campos `IntervaloGradeMinutos` (padrão `15`), `FusoHorario` (padrão `America/Sao_Paulo`), `HorasAntecedenciaCancelamento` (padrão `2`) e `EncaixeExpiracaoMinutos` (padrão `30`).
* **Regras de Negócio Definidas:**
  * **Grade de horários e fuso:** intervalo de `15` minutos e fuso `America/Sao_Paulo` (com persistência em UTC no PostgreSQL).
  * **Política de cancelamento:** cancelamentos feitos com antecedência mínima de `HorasAntecedenciaCancelamento` (padrão `2h`) têm estorno manual da taxa pelo barbeiro; cancelamentos com antecedência menor (fora da política) registram a taxa paga como `TaxaRetida`.
  * **Encaixe inteligente:** expiração padrão de `30` minutos, enviado apenas para agendamentos `Confirmado` e para até os `3` últimos clientes elegíveis do mesmo dia.
  * **Faturamento bruto vs. líquido:** **bruto** = soma de `ValorPrevisto` (concluídos) + `TaxaRetida`; **líquido** = soma de `ValorFinalPago` efetivamente recebido (incluindo `ValorTaxaPaga`, descontando ajustes negativos e excluindo `Fiado` em aberto).
  * **Recado do cliente:** utiliza apenas `Agendamento.ObservacaoCliente` (editável enquanto o agendamento estiver ativo, disparando alerta ao barbeiro/TV), sem módulo de chat completo.
  * **Recuperação de senha:** incluída na Fase 2 (`Usuario.TokenRecuperacaoSenhaHash` e `TokenRecuperacaoSenhaExpiraEm`), com token SHA-256 de uso único (expiração de `30 min`), resposta genérica anti-enumeração, *cooldown* de `2 min`, revogação de todos os `RefreshToken` ativos e envio transacional sempre ativo (independente de `EmailNotificacoesAtivo`).

### 8.2. Fora do Escopo Atual (Evoluções Futuras)
Os itens abaixo **não** fazem parte desta entrega inicial e podem ser planejados em etapas futuras:
* Cadastro de despesas operacionais.
* Estorno automático de Pix (exige integração com PSP/Pix dinâmico).
* Operação multi-barbeiro / multi-tenant (além da replicabilidade via banco white-label já prevista).

## 9. Design System, Temas Dinâmicos (60-30-10) e Artes Interativas Nativas

### 9.1. Sistema de Temas e Personalização (Regra 60-30-10)
* **Base técnica:** CSS Variables (`:root`) + atributos `data-theme="dark|light"` e `data-surface="glass|solid"` integrados ao Tailwind CSS v4, com troca instantânea sem recarregar a página.
* **Paleta Padrão Inicial (*Kort Clássico* / Seed):**
  * **60% (`CorBase60` — Dominante / Base):** `#161a1d`
  * **30% (`CorSecundaria30` — Secundária / Estrutura):** `#d3d3d3`
  * **10% (`CorDestaque10` — Destaque / Ação):** `#660708`
* **Editor de Cores no Painel do Barbeiro:** *color picker* + campo hexadecimal para as 3 cores, *presets* prontos (incluindo *Kort Clássico*), **preview em tempo real** antes de salvar e botão para restaurar o padrão.
* **Contraste e Derivações Automáticas:** utilitário dedicado (conversão Hex/RGB/HSL + luminância) que calcula automaticamente:
  * Cor de texto com contraste legível sobre botões, badges e cards.
  * Tons de `hover`, `active`, bordas sutis, superfícies elevadas e versão mais luminosa de `CorDestaque10` para links, ícones pequenos e foco de input quando usada sobre fundo escuro.
  * Rebalanceamento inteligente das camadas de 60% e 30% ao alternar entre **Modo Escuro** e **Modo Claro**, preservando a identidade da paleta.
* **Estilo de Superfície:** alternância entre **Glass** (cards translúcidos derivados das cores 60%/30% com `backdrop-filter: blur()` e bordas semitransparentes) e **Sólido** (superfícies opacas de alto contraste).
* **Escopo e Controle:**
  * **Barbeiro:** edita as 3 cores, escolhe `EstiloSuperficie`, define `TemaInicial` (`Escuro`/`Claro`) e controla via flag (`AplicarTemaAosClientes`) se a personalização vale apenas para o Painel do Barbeiro ou globalmente para os clientes.
  * **Cliente:** herda a paleta e superfície do barbeiro quando `AplicarTemaAosClientes = true` (ou usa *Kort Clássico* quando `false`), controlando **apenas** a alternância Claro/Escuro salva em `localStorage`.

### 9.2. Persistência em `BarbeariaConfig` (Evolução)
* Substituir `CorPrimaria` e `CorSecundaria` por `CorBase60`, `CorSecundaria30` e `CorDestaque10`.
* Adicionar: `EstiloSuperficie` (`Glass`/`Solido`, padrão `Glass`), `TemaInicial` (`Escuro`/`Claro`, padrão `Escuro`), `AplicarTemaAosClientes` (`bool`, padrão `true`), `ExibirSobreposicaoImagens` (`bool`, padrão `true`) e `ExibirArteBarbeiro` (`bool`, padrão `true`).

### 9.3. Artes Interativas Nativas e Identidade Visual
* **Armazenamento local:** todas as artes ficam em `frontend/src/components/artes/` e `frontend/src/assets/artes/`, sem dependência de links externos.
* **Unidade estética:** traços marcantes em estilo *bold ink* (inspirados na ilustração *Johnnie Walker* do barbeiro) e geometria limpa.
* **Ilustração do Barbeiro (assinatura oficial):**
  * Asset nativo derivado da ilustração original enviada no chat (barbeiro de chapéu bucket, óculos, barba, corrente e braços cruzados em traço *bold ink*), tratado com **fundo transparente em máscara alfa** e renderizado via CSS `mask-image` (preservando 100% da fidelidade dos traços originais).
  * A cor da tinta reage automaticamente à paleta 60-30-10 e ao modo Claro/Escuro (sem fundo branco), com animação suave de entrada/rolagem e exibição opcional via `ExibirArteBarbeiro` (mantendo a replicabilidade *white-label*).
* **Foto real em destaque (`barbeiro-trabalho.jpg`):** fotografia do barbeiro apresentando trabalho *freestyle* (leão e cruz), com recorte editorial justo (`477×392`) e integrada na vitrine via `ImagemComSobreposicao` (também controlada por `ExibirArteBarbeiro`).
* **SVG Inline Modularizado (`<g>` nomeados, sincronizados com CSS Variables):**
  * **Tesoura Modular (`TesouraProgresso`):** orientação a etapas (`etapa / totalEtapas`) com fechamento/corte na conclusão do agendamento/atendimento.
  * **Chapéu Bucket Liso (`ChapeuBucket`):** copa, costura/faixa, aba e sombra interna modulares para composição na vitrine, autenticação e rodapé.
  * **Elementos *scroll-driven*:** navalha articulada, pente de barbearia, listras geométricas e emblema decomposto (via `IntersectionObserver` + `requestAnimationFrame`, animando apenas `transform` e `opacity`).
* **Sobreposições Temáticas em Imagens (`ImagemComSobreposicao`):** gradientes direcionais, vinhetas sutis, bordas e `mix-blend-mode` opcional sobre banners e fotos de serviços usando as cores 60-30-10.
* **Acessibilidade:** respeitar `prefers-reduced-motion: reduce`.