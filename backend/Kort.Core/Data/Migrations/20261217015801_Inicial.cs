using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace Kort.Core.Data.Migrations
{
    /// <inheritdoc />
    public partial class Inicial : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "BannersPromocionais",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Titulo = table.Column<string>(type: "character varying(150)", maxLength: 150, nullable: false),
                    ImagemUrl = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: false),
                    Ordem = table.Column<int>(type: "integer", nullable: false),
                    Ativo = table.Column<bool>(type: "boolean", nullable: false),
                    ValidoAte = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    CriadoEm = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    AtualizadoEm = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_BannersPromocionais", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "BarbeariaConfigs",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Nome = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false),
                    LogoUrl = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    CorPrimaria = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    CorSecundaria = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    Endereco = table.Column<string>(type: "character varying(300)", maxLength: 300, nullable: true),
                    TelefoneContato = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: true),
                    TaxaAgendamentoAtiva = table.Column<bool>(type: "boolean", nullable: false),
                    TaxaTipo = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    TaxaValor = table.Column<decimal>(type: "numeric(10,2)", precision: 10, scale: 2, nullable: false),
                    TaxaExpiracaoMinutos = table.Column<int>(type: "integer", nullable: false),
                    HorasAntecedenciaCancelamento = table.Column<int>(type: "integer", nullable: false),
                    ChavePix = table.Column<string>(type: "character varying(140)", maxLength: 140, nullable: true),
                    PixNomeRecebedor = table.Column<string>(type: "character varying(25)", maxLength: 25, nullable: true),
                    PixCidade = table.Column<string>(type: "character varying(15)", maxLength: 15, nullable: true),
                    WhatsAppAtivo = table.Column<bool>(type: "boolean", nullable: false),
                    EmailNotificacoesAtivo = table.Column<bool>(type: "boolean", nullable: false),
                    MinutosAlertaPreAtendimento = table.Column<int>(type: "integer", nullable: false),
                    EncaixeExpiracaoMinutos = table.Column<int>(type: "integer", nullable: false),
                    IntervaloGradeMinutos = table.Column<int>(type: "integer", nullable: false),
                    FusoHorario = table.Column<string>(type: "character varying(60)", maxLength: 60, nullable: false),
                    TvYoutubeUrl = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    TvOverlayDuracaoSegundos = table.Column<int>(type: "integer", nullable: false),
                    TvSomAtivo = table.Column<bool>(type: "boolean", nullable: false),
                    TvTokenAcesso = table.Column<string>(type: "character varying(128)", maxLength: 128, nullable: false),
                    CriadoEm = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    AtualizadoEm = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_BarbeariaConfigs", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "BloqueiosHorario",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    DataHoraInicio = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    DataHoraFim = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    Motivo = table.Column<string>(type: "character varying(250)", maxLength: 250, nullable: true),
                    CriadoEm = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    AtualizadoEm = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_BloqueiosHorario", x => x.Id);
                    table.CheckConstraint("CK_BloqueiosHorario_Intervalo", "\"DataHoraFim\" > \"DataHoraInicio\"");
                });

            migrationBuilder.CreateTable(
                name: "ExpedientesSemanais",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    DiaSemana = table.Column<int>(type: "integer", nullable: false),
                    Ativo = table.Column<bool>(type: "boolean", nullable: false),
                    HoraInicio = table.Column<TimeOnly>(type: "time without time zone", nullable: false),
                    HoraFim = table.Column<TimeOnly>(type: "time without time zone", nullable: false),
                    PausaInicio = table.Column<TimeOnly>(type: "time without time zone", nullable: true),
                    PausaFim = table.Column<TimeOnly>(type: "time without time zone", nullable: true),
                    CriadoEm = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    AtualizadoEm = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ExpedientesSemanais", x => x.Id);
                    table.CheckConstraint("CK_ExpedientesSemanais_DiaSemana", "\"DiaSemana\" >= 0 AND \"DiaSemana\" <= 6");
                });

            migrationBuilder.CreateTable(
                name: "Servicos",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Nome = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false),
                    Descricao = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    Preco = table.Column<decimal>(type: "numeric(10,2)", precision: 10, scale: 2, nullable: false),
                    DuracaoMinutos = table.Column<int>(type: "integer", nullable: false),
                    ImagemUrl = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    Ativo = table.Column<bool>(type: "boolean", nullable: false),
                    CriadoEm = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    AtualizadoEm = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Servicos", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Usuarios",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Nome = table.Column<string>(type: "character varying(150)", maxLength: 150, nullable: false),
                    TelefoneWhatsApp = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                    Email = table.Column<string>(type: "character varying(180)", maxLength: 180, nullable: false),
                    EmailVerificado = table.Column<bool>(type: "boolean", nullable: false),
                    TokenVerificacaoEmail = table.Column<string>(type: "character varying(128)", maxLength: 128, nullable: true),
                    TokenVerificacaoExpiraEm = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    SenhaHash = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    Perfil = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    PushSubscriptionJson = table.Column<string>(type: "text", nullable: true),
                    CriadoEm = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    AtualizadoEm = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Usuarios", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Agendamentos",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    ClienteId = table.Column<int>(type: "integer", nullable: false),
                    DataHoraInicio = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    DataHoraFim = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    ObservacaoCliente = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    Status = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                    ValorTotalPrevisto = table.Column<decimal>(type: "numeric(10,2)", precision: 10, scale: 2, nullable: false),
                    ValorTaxaPrevista = table.Column<decimal>(type: "numeric(10,2)", precision: 10, scale: 2, nullable: false),
                    NotificacaoPreEnviada = table.Column<bool>(type: "boolean", nullable: false),
                    NotificacaoPosEnviada = table.Column<bool>(type: "boolean", nullable: false),
                    CriadoEm = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    AtualizadoEm = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Agendamentos", x => x.Id);
                    table.CheckConstraint("CK_Agendamentos_Intervalo", "\"DataHoraFim\" > \"DataHoraInicio\"");
                    table.ForeignKey(
                        name: "FK_Agendamentos_Usuarios_ClienteId",
                        column: x => x.ClienteId,
                        principalTable: "Usuarios",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "RefreshTokens",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    UsuarioId = table.Column<int>(type: "integer", nullable: false),
                    TokenHash = table.Column<string>(type: "character varying(128)", maxLength: 128, nullable: false),
                    ExpiraEm = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    RevogadoEm = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    CriadoEm = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    AtualizadoEm = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_RefreshTokens", x => x.Id);
                    table.ForeignKey(
                        name: "FK_RefreshTokens_Usuarios_UsuarioId",
                        column: x => x.UsuarioId,
                        principalTable: "Usuarios",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "AgendamentoServicos",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    AgendamentoId = table.Column<int>(type: "integer", nullable: false),
                    ServicoId = table.Column<int>(type: "integer", nullable: false),
                    NomeCongelado = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false),
                    PrecoCongelado = table.Column<decimal>(type: "numeric(10,2)", precision: 10, scale: 2, nullable: false),
                    DuracaoCongelada = table.Column<int>(type: "integer", nullable: false),
                    CriadoEm = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    AtualizadoEm = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AgendamentoServicos", x => x.Id);
                    table.ForeignKey(
                        name: "FK_AgendamentoServicos_Agendamentos_AgendamentoId",
                        column: x => x.AgendamentoId,
                        principalTable: "Agendamentos",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_AgendamentoServicos_Servicos_ServicoId",
                        column: x => x.ServicoId,
                        principalTable: "Servicos",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "LancamentosFinanceiros",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    AgendamentoId = table.Column<int>(type: "integer", nullable: false),
                    ValorPrevisto = table.Column<decimal>(type: "numeric(10,2)", precision: 10, scale: 2, nullable: false),
                    ValorTaxaPaga = table.Column<decimal>(type: "numeric(10,2)", precision: 10, scale: 2, nullable: false),
                    ValorFinalPago = table.Column<decimal>(type: "numeric(10,2)", precision: 10, scale: 2, nullable: true),
                    StatusPagamento = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                    FormaPagamento = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: true),
                    PixBrCodeCopiaECola = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true),
                    DataBaixa = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    Observacao = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    CriadoEm = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    AtualizadoEm = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_LancamentosFinanceiros", x => x.Id);
                    table.ForeignKey(
                        name: "FK_LancamentosFinanceiros_Agendamentos_AgendamentoId",
                        column: x => x.AgendamentoId,
                        principalTable: "Agendamentos",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "OfertasEncaixe",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    AgendamentoCanceladoId = table.Column<int>(type: "integer", nullable: false),
                    AgendamentoAlvoId = table.Column<int>(type: "integer", nullable: false),
                    NovoInicioProposto = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    NovoFimProposto = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    TokenResposta = table.Column<string>(type: "character varying(128)", maxLength: 128, nullable: false),
                    Status = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    ExpiraEm = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    CriadoEm = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    AtualizadoEm = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_OfertasEncaixe", x => x.Id);
                    table.CheckConstraint("CK_OfertasEncaixe_Intervalo", "\"NovoFimProposto\" > \"NovoInicioProposto\"");
                    table.ForeignKey(
                        name: "FK_OfertasEncaixe_Agendamentos_AgendamentoAlvoId",
                        column: x => x.AgendamentoAlvoId,
                        principalTable: "Agendamentos",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_OfertasEncaixe_Agendamentos_AgendamentoCanceladoId",
                        column: x => x.AgendamentoCanceladoId,
                        principalTable: "Agendamentos",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Agendamentos_ClienteId",
                table: "Agendamentos",
                column: "ClienteId");

            migrationBuilder.CreateIndex(
                name: "IX_Agendamentos_DataHoraInicio_DataHoraFim",
                table: "Agendamentos",
                columns: new[] { "DataHoraInicio", "DataHoraFim" });

            migrationBuilder.CreateIndex(
                name: "IX_Agendamentos_Status_DataHoraInicio",
                table: "Agendamentos",
                columns: new[] { "Status", "DataHoraInicio" });

            migrationBuilder.CreateIndex(
                name: "IX_AgendamentoServicos_AgendamentoId",
                table: "AgendamentoServicos",
                column: "AgendamentoId");

            migrationBuilder.CreateIndex(
                name: "IX_AgendamentoServicos_ServicoId",
                table: "AgendamentoServicos",
                column: "ServicoId");

            migrationBuilder.CreateIndex(
                name: "IX_BannersPromocionais_Ativo_Ordem",
                table: "BannersPromocionais",
                columns: new[] { "Ativo", "Ordem" });

            migrationBuilder.CreateIndex(
                name: "IX_BloqueiosHorario_DataHoraInicio_DataHoraFim",
                table: "BloqueiosHorario",
                columns: new[] { "DataHoraInicio", "DataHoraFim" });

            migrationBuilder.CreateIndex(
                name: "IX_ExpedientesSemanais_DiaSemana",
                table: "ExpedientesSemanais",
                column: "DiaSemana",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_LancamentosFinanceiros_AgendamentoId",
                table: "LancamentosFinanceiros",
                column: "AgendamentoId",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_LancamentosFinanceiros_StatusPagamento_DataBaixa",
                table: "LancamentosFinanceiros",
                columns: new[] { "StatusPagamento", "DataBaixa" });

            migrationBuilder.CreateIndex(
                name: "IX_OfertasEncaixe_AgendamentoAlvoId",
                table: "OfertasEncaixe",
                column: "AgendamentoAlvoId");

            migrationBuilder.CreateIndex(
                name: "IX_OfertasEncaixe_AgendamentoCanceladoId_Status",
                table: "OfertasEncaixe",
                columns: new[] { "AgendamentoCanceladoId", "Status" });

            migrationBuilder.CreateIndex(
                name: "IX_OfertasEncaixe_Status_ExpiraEm",
                table: "OfertasEncaixe",
                columns: new[] { "Status", "ExpiraEm" });

            migrationBuilder.CreateIndex(
                name: "IX_OfertasEncaixe_TokenResposta",
                table: "OfertasEncaixe",
                column: "TokenResposta",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_RefreshTokens_TokenHash",
                table: "RefreshTokens",
                column: "TokenHash",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_RefreshTokens_UsuarioId",
                table: "RefreshTokens",
                column: "UsuarioId");

            migrationBuilder.CreateIndex(
                name: "IX_Servicos_Ativo",
                table: "Servicos",
                column: "Ativo");

            migrationBuilder.CreateIndex(
                name: "IX_Usuarios_Email",
                table: "Usuarios",
                column: "Email",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Usuarios_TokenVerificacaoEmail",
                table: "Usuarios",
                column: "TokenVerificacaoEmail");

            // Garante em nivel de banco que nao existam agendamentos ativos sobrepostos (anti double booking).
            migrationBuilder.Sql("CREATE EXTENSION IF NOT EXISTS btree_gist;");
            migrationBuilder.Sql(
                """
                ALTER TABLE "Agendamentos"
                ADD CONSTRAINT "EXCL_Agendamentos_HorarioAtivo"
                EXCLUDE USING gist (tstzrange("DataHoraInicio", "DataHoraFim", '[)') WITH &&)
                WHERE ("Status" IN ('AguardandoTaxa', 'Confirmado', 'EmAndamento'));
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(
                """
                ALTER TABLE "Agendamentos"
                DROP CONSTRAINT IF EXISTS "EXCL_Agendamentos_HorarioAtivo";
                """);

            migrationBuilder.DropTable(
                name: "AgendamentoServicos");

            migrationBuilder.DropTable(
                name: "BannersPromocionais");

            migrationBuilder.DropTable(
                name: "BarbeariaConfigs");

            migrationBuilder.DropTable(
                name: "BloqueiosHorario");

            migrationBuilder.DropTable(
                name: "ExpedientesSemanais");

            migrationBuilder.DropTable(
                name: "LancamentosFinanceiros");

            migrationBuilder.DropTable(
                name: "OfertasEncaixe");

            migrationBuilder.DropTable(
                name: "RefreshTokens");

            migrationBuilder.DropTable(
                name: "Servicos");

            migrationBuilder.DropTable(
                name: "Agendamentos");

            migrationBuilder.DropTable(
                name: "Usuarios");
        }
    }
}
