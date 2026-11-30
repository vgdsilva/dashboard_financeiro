using DashboardFinanceiro.Web.Api.Core.DependencyInjection;
using DashboardFinanceiro.Web.Api.Core.Startup;
using DashboardFinanceiro.Web.Api.Data.Types;
using Microsoft.AspNetCore.Http.Features;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Serilog;
using System.Net;
using System.Threading.RateLimiting;

namespace DashboardFinanceiro.Web.Api.Configuration;

/// <summary>
/// 
/// </summary>
public static class ServiceConfiguration
{
    /// <summary>
    /// 
    /// </summary>
    /// <param name="builder"></param>
    public static void Configure(WebApplicationBuilder builder)
    {
        IServiceCollection services = builder.Services;

        Log.Information("Iniciando configuração de serviços...");

        services.AddOptions();

        services.Configure<FormOptions>(options =>
        {
            options.ValueLengthLimit = int.MaxValue;
            options.MultipartBodyLengthLimit = int.MaxValue;
            options.MemoryBufferThreshold = int.MaxValue;
            options.MultipartHeadersLengthLimit = int.MaxValue;
        });

        ConfigurationManager configuration = builder.Configuration;

        Log.Information("Configurando CORS...");
        services.AddCustomCors();

        Log.Information("Configurando Rate Limiting para autenticação...");
        services.AddRateLimiter(options =>
        {
            options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
            options.AddPolicy("AuthRateLimiter", httpContext =>
            {
                IPAddress clientIp = httpContext.Connection.RemoteIpAddress ?? IPAddress.Loopback;
                return RateLimitPartition.GetFixedWindowLimiter(clientIp, _ => new FixedWindowRateLimiterOptions
                {
                    PermitLimit = 10,
                    Window = TimeSpan.FromMinutes(1),
                    QueueProcessingOrder = QueueProcessingOrder.OldestFirst,
                    QueueLimit = 0
                });
            });
        });

        services.AddModels();

        Log.Information("Configurando contexto banco de dados...");
        services.AddProjectDatabaseContext(configuration);

        Log.Information("Configurando repositórios de banco de dados...");
        services.AddProjectRepositories();
        services.AddGenericRepositories();

        Log.Information("Configurando services...");
        services.AddProjectServices();
        services.AddGenericServices();

        services.AddProjectUtilities();

        Log.Information("Configurando mecanismo de autenticação...");
        services.AddCustomAuthentication(configuration);

        // AppConfiguration chama UseAuthentication/UseAuthorization; sem estes registros a API não sobe
        // ("Unable to find the required services ... AddAuthorization").
        services.AddAuthentication();
        services.AddAuthorization();

        Log.Information("Configurando accessor de contexto HTTP...");
        services.AddHttpContextAccessor();

        Log.Information("Configurando FileProvider...");
        services.AddFileProvider();

        Log.Information("Adicionando tarefas de execução em tempo de inicialização...");
        services.AddStartupTask<DatabaseMigratorStartup>()
                .TryAddSingleton(services);

        services.AddHttpClient();

        Log.Information("Finalizando configuração de injeção de dependências...");
        ServiceProvider serviceProvider = services.BuildServiceProvider();

        Log.Information("Inicializando ServiceLocator...");
        ServiceLocator.Initialize(serviceProvider);

        if (!builder.Environment.IsDevelopment())
        {
            services.AddHsts(options =>
            {
                options.MaxAge = TimeSpan.FromDays(365);
                options.IncludeSubDomains = true;
                options.Preload = true;
            });
        }
    }
}
