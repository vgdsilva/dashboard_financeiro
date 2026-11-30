namespace DashboardFinanceiro.Web.Api.Core.Startup;

/// <summary>
/// Opções da seção <c>Database</c> do appsettings.
/// Variável de ambiente equivalente: <c>Database__RunMigrationsOnStartup</c>.
/// </summary>
public sealed class DatabaseOptions
{
    public const string SectionName = "Database";

    /// <summary>
    /// Quando <c>true</c>, aplica as migrations pendentes do EF Core antes da API começar a aceitar requisições.
    /// Padrão: <c>false</c>.
    /// </summary>
    public bool RunMigrationsOnStartup { get; set; }
}
