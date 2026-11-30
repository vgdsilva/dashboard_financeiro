using DashboardFinanceiro.Web.Api.Core.Interfaces;
using DashboardFinanceiro.Web.Api.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

namespace DashboardFinanceiro.Web.Api.Core.Startup;

/// <summary>
/// Aplica as migrations pendentes do EF Core quando <see cref="DatabaseOptions.RunMigrationsOnStartup"/> está ligado.
/// Roda como <see cref="IStartupTask"/>, junto com as demais tarefas de inicialização
/// (ver <c>StartupTaskWebHostExtensions.RunStartupTasks</c>). Qualquer erro é propagado (fail fast).
/// </summary>
public sealed class DatabaseMigratorStartup(ApplicationDbContext dbContext,
                                            IOptions<DatabaseOptions> options,
                                            ILogger<DatabaseMigratorStartup> logger) : IStartupTask
{
    public async Task ExecuteAsync(CancellationToken cancellationToken = default)
    {
        if (!options.Value.RunMigrationsOnStartup)
        {
            logger.LogInformation("Migrations no startup desativadas ({Setting}=false).",
                $"{DatabaseOptions.SectionName}:{nameof(DatabaseOptions.RunMigrationsOnStartup)}");
            return;
        }

        try
        {
            List<string> pending = (await dbContext.Database.GetPendingMigrationsAsync(cancellationToken)).ToList();

            if (pending.Count == 0)
            {
                logger.LogInformation("Migrations no startup: banco já está atualizado, nada a aplicar.");
                return;
            }

            logger.LogInformation("Migrations no startup: {Count} pendente(s): {Migrations}",
                pending.Count, string.Join(", ", pending));

            await dbContext.Database.MigrateAsync(cancellationToken);

            foreach (string migration in pending)
                logger.LogInformation("Migration aplicada: {Migration}", migration);

            logger.LogInformation("Migrations no startup concluídas: {Count} aplicada(s).", pending.Count);
        }
        catch (Exception ex)
        {
            logger.LogCritical(ex, "Falha ao aplicar migrations no startup.");
            throw;
        }
    }
}
