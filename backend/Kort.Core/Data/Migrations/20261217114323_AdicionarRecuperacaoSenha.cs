using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Kort.Core.Data.Migrations
{
    /// <inheritdoc />
    public partial class AdicionarRecuperacaoSenha : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTime>(
                name: "TokenRecuperacaoSenhaExpiraEm",
                table: "Usuarios",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "TokenRecuperacaoSenhaHash",
                table: "Usuarios",
                type: "character varying(128)",
                maxLength: 128,
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_Usuarios_TokenRecuperacaoSenhaHash",
                table: "Usuarios",
                column: "TokenRecuperacaoSenhaHash");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Usuarios_TokenRecuperacaoSenhaHash",
                table: "Usuarios");

            migrationBuilder.DropColumn(
                name: "TokenRecuperacaoSenhaExpiraEm",
                table: "Usuarios");

            migrationBuilder.DropColumn(
                name: "TokenRecuperacaoSenhaHash",
                table: "Usuarios");
        }
    }
}
