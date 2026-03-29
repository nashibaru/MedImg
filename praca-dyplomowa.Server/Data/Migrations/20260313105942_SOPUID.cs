using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace praca_dyplomowa.Server.Data.Migrations
{
    /// <inheritdoc />
    public partial class SOPUID : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "SOPInstanceUID",
                table: "Bindings",
                type: "text",
                nullable: false,
                defaultValue: "");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "SOPInstanceUID",
                table: "Bindings");
        }
    }
}
