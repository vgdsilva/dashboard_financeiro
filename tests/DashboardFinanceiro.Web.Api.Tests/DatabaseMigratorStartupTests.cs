using DashboardFinanceiro.Web.Api.Core.Interfaces;
using DashboardFinanceiro.Web.Api.Core.Startup;
using DashboardFinanceiro.Web.Api.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;

namespace DashboardFinanceiro.Web.Api.Tests;

public class DatabaseMigratorStartupTests
{
    // Porta 1 em loopback: nada escuta ali, qualquer acesso ao banco falha rápido.
    private const string UnreachableDb = "Host=127.0.0.1;Port=1;Database=x;Username=x;Password=x;Timeout=2";

    private static ServiceProvider BuildServices(IDictionary<string, string?> settings, bool withEnvironment = false)
    {
        var builder = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["ConnectionStrings:DefaultConnection"] = UnreachableDb
            })
            .AddInMemoryCollection(settings);

        if (withEnvironment)
            builder.AddEnvironmentVariables();

        IConfiguration configuration = builder.Build();

        var services = new ServiceCollection();
        services.AddLogging();
        services.AddProjectDatabaseContext(configuration);
        services.AddStartupTask<DatabaseMigratorStartup>(); // mesmo registro da aplicação
        return services.BuildServiceProvider();
    }

    // Mesmo caminho de StartupTaskWebHostExtensions.RunStartupTasks: escopo + todas as IStartupTask.
    private static async Task RunStartupTasks(IServiceProvider sp)
    {
        using IServiceScope scope = sp.CreateScope();
        await Task.WhenAll(scope.ServiceProvider.GetServices<IStartupTask>().Select(t => t.ExecuteAsync()));
    }

    [Fact]
    public void Migrator_esta_registrado_como_IStartupTask()
    {
        using ServiceProvider sp = BuildServices(new Dictionary<string, string?>());
        using IServiceScope scope = sp.CreateScope();
        Assert.Contains(scope.ServiceProvider.GetServices<IStartupTask>(), t => t is DatabaseMigratorStartup);
    }

    [Fact]
    public void Flag_padrao_e_false()
    {
        using ServiceProvider sp = BuildServices(new Dictionary<string, string?>());
        Assert.False(sp.GetRequiredService<IOptions<DatabaseOptions>>().Value.RunMigrationsOnStartup);
    }

    [Fact]
    public void Variavel_de_ambiente_sobrescreve_appsettings()
    {
        const string name = "Database__RunMigrationsOnStartup";
        Environment.SetEnvironmentVariable(name, "true");
        try
        {
            using ServiceProvider sp = BuildServices(
                new Dictionary<string, string?> { ["Database:RunMigrationsOnStartup"] = "false" },
                withEnvironment: true);
            Assert.True(sp.GetRequiredService<IOptions<DatabaseOptions>>().Value.RunMigrationsOnStartup);
        }
        finally
        {
            Environment.SetEnvironmentVariable(name, null);
        }
    }

    [Fact]
    public async Task Desligado_nao_acessa_o_banco()
    {
        using ServiceProvider sp = BuildServices(new Dictionary<string, string?>
        {
            ["Database:RunMigrationsOnStartup"] = "false"
        });

        // Banco inacessível: se tentasse conectar, lançaria exceção.
        await RunStartupTasks(sp);
    }

    [Fact]
    public async Task Ligado_com_banco_inacessivel_falha_rapido()
    {
        using ServiceProvider sp = BuildServices(new Dictionary<string, string?>
        {
            ["Database:RunMigrationsOnStartup"] = "true"
        });

        await Assert.ThrowsAnyAsync<Exception>(() => RunStartupTasks(sp));
    }

    [Fact]
    public void DbContext_e_criado_pelo_container_e_modelo_bate_com_as_migrations()
    {
        using ServiceProvider sp = BuildServices(new Dictionary<string, string?>());
        using IServiceScope scope = sp.CreateScope();
        ApplicationDbContext db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();

        Assert.Contains(db.Database.GetMigrations(), m => m.EndsWith("_InitialCreate"));
        Assert.False(db.Database.HasPendingModelChanges(),
            "O modelo tem alterações sem migration. Rode: dotnet ef migrations add <Nome> -o Data/Migrations");
    }
}
