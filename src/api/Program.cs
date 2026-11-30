using DashboardFinanceiro.Web.Api.Configuration;
using Serilog;

namespace DashboardFinanceiro.Web.Api;

/// <summary>
/// 
/// </summary>
public class Program
{
    private static async Task Main(string[] args)
    {
        LogConfiguration.Configure();

        AjustarThreadPool();

        WebApplicationBuilder builder = BuilderConfiguration.CreateBuilder(args);

        ServiceConfiguration.Configure(builder);

        WebApplication app = builder.Build();

        AppConfiguration.Configure(app);

        await app.RunAsync();
    }

    private static void AjustarThreadPool()
    {
        int processorCounter = Environment.ProcessorCount;
        int minThread = 16 * processorCounter;
        bool success = ThreadPool.SetMinThreads(minThread, minThread);
        if (!success)
            Log.Error("Erro: Não foi possível ajustar o número de threads adequado para execução do sistema.");
    }
}
