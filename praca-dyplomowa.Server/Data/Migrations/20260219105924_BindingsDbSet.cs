using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace praca_dyplomowa.Server.Data.Migrations
{
    /// <inheritdoc />
    public partial class BindingsDbSet : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropPrimaryKey(
                name: "PK_ContributionBinding",
                table: "ContributionBinding");

            migrationBuilder.RenameTable(
                name: "ContributionBinding",
                newName: "Bindings");

            migrationBuilder.AddPrimaryKey(
                name: "PK_Bindings",
                table: "Bindings",
                column: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropPrimaryKey(
                name: "PK_Bindings",
                table: "Bindings");

            migrationBuilder.RenameTable(
                name: "Bindings",
                newName: "ContributionBinding");

            migrationBuilder.AddPrimaryKey(
                name: "PK_ContributionBinding",
                table: "ContributionBinding",
                column: "Id");
        }
    }
}
