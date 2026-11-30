using System;
using DashboardFinanceiro.Web.Api.Data.Types;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace DashboardFinanceiro.Web.Api.Data.Migrations;

/// <inheritdoc />
public partial class _20261130172959_InitialCreate : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.EnsureSchema(
            name: "public");

        migrationBuilder.CreateTable(
            name: "audit_log",
            schema: "public",
            columns: table => new
            {
                id = table.Column<Guid>(type: "uuid", nullable: false),
                at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                made_by = table.Column<string>(type: "text", nullable: false),
                record_owner_id = table.Column<Guid>(type: "uuid", nullable: true),
                channel = table.Column<string>(type: "character varying(16)", maxLength: 16, nullable: true),
                action = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: true),
                entity_type = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                entity_id = table.Column<Guid>(type: "uuid", nullable: true),
                changes = table.Column<AuditLogChanges>(type: "jsonb", nullable: true),
                metadata = table.Column<string>(type: "text", nullable: true),
                correlation_id = table.Column<Guid>(type: "uuid", nullable: false),
                created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                updated_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                system_is_deleted = table.Column<bool>(type: "boolean", nullable: false),
                system_deleted_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: true)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_audit_log", x => x.id);
            });

        migrationBuilder.CreateTable(
            name: "user",
            schema: "public",
            columns: table => new
            {
                id = table.Column<Guid>(type: "uuid", nullable: false),
                name = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false),
                login = table.Column<string>(type: "character varying(60)", maxLength: 60, nullable: false),
                email = table.Column<string>(type: "character varying(254)", maxLength: 254, nullable: false),
                role = table.Column<int>(type: "integer", nullable: false),
                password_hash = table.Column<string>(type: "text", nullable: false),
                enabled = table.Column<bool>(type: "boolean", nullable: false),
                failed_login_count = table.Column<int>(type: "integer", nullable: false),
                locked_until = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                last_login_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                updated_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                system_is_deleted = table.Column<bool>(type: "boolean", nullable: false),
                system_deleted_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: true)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_user", x => x.id);
            });

        migrationBuilder.CreateTable(
            name: "configuration",
            schema: "public",
            columns: table => new
            {
                id = table.Column<Guid>(type: "uuid", nullable: false),
                key = table.Column<string>(type: "text", nullable: false),
                value = table.Column<string>(type: "text", nullable: true),
                user_id = table.Column<Guid>(type: "uuid", nullable: true),
                created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                updated_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                system_is_deleted = table.Column<bool>(type: "boolean", nullable: false),
                system_deleted_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: true)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_configuration", x => x.id);
                table.ForeignKey(
                    name: "FK_configuration_user_user_id",
                    column: x => x.user_id,
                    principalSchema: "public",
                    principalTable: "user",
                    principalColumn: "id");
            });

        migrationBuilder.CreateIndex(
            name: "IX_configuration_user_id",
            schema: "public",
            table: "configuration",
            column: "user_id");

        migrationBuilder.CreateIndex(
            name: "IX_user_email",
            schema: "public",
            table: "user",
            column: "email",
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_user_login",
            schema: "public",
            table: "user",
            column: "login",
            unique: true);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "audit_log",
            schema: "public");

        migrationBuilder.DropTable(
            name: "configuration",
            schema: "public");

        migrationBuilder.DropTable(
            name: "user",
            schema: "public");
    }
}
