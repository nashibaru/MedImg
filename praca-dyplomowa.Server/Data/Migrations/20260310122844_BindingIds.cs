using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace praca_dyplomowa.Server.Data.Migrations
{
    /// <inheritdoc />
    public partial class BindingIds : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "FileId",
                table: "Bindings",
                newName: "SeriesId");

            migrationBuilder.AddColumn<string>(
                name: "InstanceId",
                table: "Bindings",
                type: "text",
                nullable: false,
                defaultValue: "");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "InstanceId",
                table: "Bindings");

            migrationBuilder.RenameColumn(
                name: "SeriesId",
                table: "Bindings",
                newName: "FileId");
        }
    }
}
