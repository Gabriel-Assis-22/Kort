using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Kort.Core.Data.Migrations
{
    /// <inheritdoc />
    public partial class AtualizarTema603010 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "CorPrimaria",
                table: "BarbeariaConfigs");

            migrationBuilder.DropColumn(
                name: "CorSecundaria",
                table: "BarbeariaConfigs");

            migrationBuilder.AddColumn<string>(
                name: "CorBase60",
                table: "BarbeariaConfigs",
                type: "character varying(20)",
                maxLength: 20,
                nullable: false,
                defaultValue: "#161a1d");

            migrationBuilder.AddColumn<string>(
                name: "CorSecundaria30",
                table: "BarbeariaConfigs",
                type: "character varying(20)",
                maxLength: 20,
                nullable: false,
                defaultValue: "#d3d3d3");

            migrationBuilder.AddColumn<string>(
                name: "CorDestaque10",
                table: "BarbeariaConfigs",
                type: "character varying(20)",
                maxLength: 20,
                nullable: false,
                defaultValue: "#660708");

            migrationBuilder.AddColumn<string>(
                name: "EstiloSuperficie",
                table: "BarbeariaConfigs",
                type: "character varying(20)",
                maxLength: 20,
                nullable: false,
                defaultValue: "Glass");

            migrationBuilder.AddColumn<string>(
                name: "TemaInicial",
                table: "BarbeariaConfigs",
                type: "character varying(20)",
                maxLength: 20,
                nullable: false,
                defaultValue: "Escuro");

            migrationBuilder.AddColumn<bool>(
                name: "AplicarTemaAosClientes",
                table: "BarbeariaConfigs",
                type: "boolean",
                nullable: false,
                defaultValue: true);

            migrationBuilder.AddColumn<bool>(
                name: "ExibirSobreposicaoImagens",
                table: "BarbeariaConfigs",
                type: "boolean",
                nullable: false,
                defaultValue: true);

            migrationBuilder.AddColumn<bool>(
                name: "ExibirArteBarbeiro",
                table: "BarbeariaConfigs",
                type: "boolean",
                nullable: false,
                defaultValue: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(name: "CorBase60", table: "BarbeariaConfigs");
            migrationBuilder.DropColumn(name: "CorSecundaria30", table: "BarbeariaConfigs");
            migrationBuilder.DropColumn(name: "CorDestaque10", table: "BarbeariaConfigs");
            migrationBuilder.DropColumn(name: "EstiloSuperficie", table: "BarbeariaConfigs");
            migrationBuilder.DropColumn(name: "TemaInicial", table: "BarbeariaConfigs");
            migrationBuilder.DropColumn(name: "AplicarTemaAosClientes", table: "BarbeariaConfigs");
            migrationBuilder.DropColumn(name: "ExibirSobreposicaoImagens", table: "BarbeariaConfigs");
            migrationBuilder.DropColumn(name: "ExibirArteBarbeiro", table: "BarbeariaConfigs");

            migrationBuilder.AddColumn<string>(
                name: "CorPrimaria",
                table: "BarbeariaConfigs",
                type: "character varying(20)",
                maxLength: 20,
                nullable: false,
                defaultValue: "#111827");

            migrationBuilder.AddColumn<string>(
                name: "CorSecundaria",
                table: "BarbeariaConfigs",
                type: "character varying(20)",
                maxLength: 20,
                nullable: false,
                defaultValue: "#D97706");
        }
    }
}
