using DashboardFinanceiro.Web.Api.Core.DependencyInjection;
using DashboardFinanceiro.Web.Api.Core.Interfaces;
using DashboardFinanceiro.Web.Api.Core.Security;
using DashboardFinanceiro.Web.Api.Core.Startup;
using DashboardFinanceiro.Web.Api.Data;
using DashboardFinanceiro.Web.Api.Data.Configuration.Interceptors;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc.Authorization;
using Microsoft.AspNetCore.Mvc.ViewFeatures;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.FileProviders;
using Microsoft.Extensions.Options;

namespace DashboardFinanceiro.Web.Api;

public static class ProjectServiceCollectionExtensions
{
    /// <summary>
    /// Add cross-origin resource sharing (CORS) services and configures named CORS policies. See
    /// https://docs.asp.net/en/latest/security/cors.html
    /// </summary>
    /// <param name="services">Interface de serviços</param>
    /// <returns>Interface de serviços configurada</returns>
    public static IServiceCollection AddCustomCors(this IServiceCollection services)
    {
        services
            .AddCors(options =>
            {
                options.AddPolicy("CorsPolicy",
                    policy => policy.AllowAnyOrigin()
                        .AllowAnyMethod()
                        .AllowAnyHeader()
                        .AllowCredentials());
            });

        return services;
    }

    /// <summary>
    /// Adiciona serviço de autenticação customizada
    /// </summary>
    public static IServiceCollection AddCustomAuthentication(this IServiceCollection services,
                                                             IConfiguration configuration)
    {
        //services
        //    .AddSingleton(new SigningConfigurations());

        //TokenConfigurations tokenConfigurations = new();
        //new ConfigureFromConfigurationOptions<TokenConfigurations>(configuration.GetSection("TokenConfigurations"))
        //    .Configure(tokenConfigurations);

        //services
        //    .AddSingleton(tokenConfigurations);

        //services
        //    .AddScoped<TokenManager>();

        //services
        //    .AddAuthentication(options =>
        //    {
        //        options.DefaultAuthenticateScheme = CustomAuthOptions.DefaultScheme;
        //        options.DefaultChallengeScheme = CustomAuthOptions.DefaultScheme;
        //    })
        //    .AddScheme<CustomAuthOptions, CustomAuthHandler>(CustomAuthOptions.DefaultScheme, null);

        //services
        //    .AddMvcCore(options =>
        //    {
        //        AuthorizationPolicy policy = new AuthorizationPolicyBuilder()
        //            .RequireAuthenticatedUser()
        //            .Build();

        //        options.Filters.Add(new AuthorizeFilter(policy));

        //        options.Filters.Add(new CacheControlHeaderFilter());
        //    });

        services
            .AddScoped<UserInfo>();

        return services;
    }

    /// <summary>
    /// Adiciona serviços utilizados pelo sistema
    /// </summary>
    /// <param name="services"></param>
    /// <returns></returns>
    public static IServiceCollection AddProjectServices(this IServiceCollection services)
    {
        //services
        //    .AddScoped<ILoginService, DatabaseLoginService>()
        //    //.AddScoped<ILoginService, AliareAuthService>()
        //    .AddScoped<ILoginService, OIDCLoginService>()
        //    .AddScoped<IConfigurationService, DatabaseConfigurationService>()
        //    .AddScoped<IConfigurationUserService, DatabaseConfigurationUserService>()
        //    .AddScoped<IDeletedRecordService, DeletedRecordService>()
        //    .AddScoped<ITableNameService, TableNameService>()
        //    .AddScoped<IFaixaIdService, FaixaIdService>()
        //    .AddScoped<IDCLogStateService, DCLogStateService>()
        //    .AddScoped<IDCLogStateTableService, DCLogStateTableService>()
        //    .AddScoped<IUserRecordStateService, UserRecordStateService>()
        //    .AddScoped<IDBIdService, DBIdService>()
        //    .AddScoped<IConfiguracaoService, ConfiguracaoService>()
        //    .AddScoped<ISessaoservice, Sessaoservice>()
        //    .AddScoped<IEmailService, EmailService>()
        //    .AddTransient<FileManager>()
        //    .AddTransient<IBackgroundTask, BackgroundFilterWorker>()
        //    .AddSingleton<ISynchronizationTaskManager, SynchronizationTaskManager>()
        //    .AddHostedService<SynchronizationBackgroundService>()
        //    .AddScoped<ITopologicalService, TopologicalService>()
        //    .AddScoped<ISoftDeleteService, SoftDeleteService>()
        //    .AddScoped<IOIDCAuthService, PlataformaAliareAuthService>()
        //    .AddScoped<MobileAccessService>()
        //    .AddScoped<MobileAccessMockProvider>()
        //    .AddScoped(typeof(IAuditChangeService<>), typeof(AuditChangeService<>))
        //    .AddScoped<ILogGeralService, LogGeralService>()
        //    .AddScoped<ILogGeralAtributoService, LogGeralAtributoService>()
        //    .AddScoped<ILogGeralItemDependenteService, LogGeralItemDependenteService>();

        return services;
    }

    /// <summary>
    /// Adiciona serviços genéricos utilizados pelo sistema
    /// </summary>
    /// <param name="services"></param>
    /// <returns></returns>
    public static IServiceCollection AddGenericServices(this IServiceCollection services)
    {
        //services
        //    .AddScoped(typeof(IDataFilterService<>), typeof(DataFilterService<>))
        //    .AddScoped(typeof(ISincronizadorService<>), typeof(SincronizadorService<>))
        //    .AddScoped(typeof(IConflictStrategy<>), typeof(ServerConflictStrategy<>));

        return services;
    }

    /// <summary>
    /// Adiciona configuração do banco de dados.
    /// </summary>
    /// <param name="services">Interface de serviços</param>
    /// <param name="configuration">Configurações de banco</param>
    /// <returns>Interface de serviços configurada</returns>
    public static IServiceCollection AddProjectDatabaseContext(this IServiceCollection services,
                                                               IConfiguration configuration)
    {
        services
            .AddDbContextPool<ApplicationDbContext>(optionsBuilder =>
            {
                string? connectionString = configuration.GetConnectionString("DefaultConnection");
                ConfigureDbOptions(optionsBuilder, connectionString);
            });

        services
            .AddOptions<DatabaseOptions>()
            .Bind(configuration.GetSection(DatabaseOptions.SectionName));

        return services;
    }

    private static void ConfigureDbOptions(DbContextOptionsBuilder optionsBuilder, string? connectionString)
    {
        // Não usar UseInternalServiceProvider com o container da aplicação: o EF não tem seus serviços
        // registrados nele e o DbContext não pode ser criado ("Entity Framework services have not been added...").
        optionsBuilder
            .UseNpgsql(connectionString)
            // Com AddDbContextPool o OnConfiguring não pode alterar as opções; o interceptor entra aqui.
            .AddInterceptors(new AuditInterceptor())
            .UseQueryTrackingBehavior(QueryTrackingBehavior.NoTracking)
#if DEBUG
            .EnableDetailedErrors()
            .EnableSensitiveDataLogging()
#endif
            .EnableThreadSafetyChecks();

    }

    /// <summary>
    /// Add models.
    /// </summary>
    /// <param name="services">Repositórios</param>
    /// <returns>Collection de repositórios</returns>
    public static IServiceCollection AddModels(this IServiceCollection services)
    {
        //services
        //    .AddTransient<DCLogstate>();

        return services;
    }

    /// <summary>
    /// Add project data repositories.
    /// </summary>
    /// <param name="services">Repositórios</param>
    /// <returns>Collection de repositórios</returns>
    public static IServiceCollection AddProjectRepositories(this IServiceCollection services)
    {
        //services
        //    .AddScoped<IUploadRepository, UploadRepository>()
        //    .AddScoped<ISynchronizationRepositoryFactory, SynchronizationRepositoryFactoryServer>()
        //    .AddScoped<IUserRecordStateRepository, UserRecordStateRepository>()
        //    .AddScoped<ILogStateRepository, LogStateRepository>()
        //    .AddScoped<IDCTableNameRepository, DCTableNameRepository>()
        //    .AddScoped<ISoftDeleteRepository, SoftDeleteRepository>()
        //    .AddTransient<ICascadeProcessor, CascadeProcessor>()
        //    .AddScoped<IEventoLogRepository, EventoLogRepository>();

        return services;
    }

    /// <summary>
    /// Add generic project data repositories.
    /// </summary>
    /// <param name="services">Repositórios</param>
    /// <returns>Collection de repositórios</returns>
    public static IServiceCollection AddGenericRepositories(this IServiceCollection services)
    {
        //services
        //    .AddScoped(typeof(IReadOnlyRepository<>), typeof(EntityFrameworkReadOnlyRepository<>))
        //    .AddScoped(typeof(IRepository<>), typeof(EntityFrameworkRepository<>))
        //    .AddScoped(typeof(ISimpleRepository<>), typeof(SynchronizationRepositoryServer<>))
        //    .AddScoped(typeof(ISyncEntityRepository<>), typeof(SyncEntityRepository<>))
        //    .AddScoped(typeof(IFilterRepository<>), typeof(FilterRepository<>));

        return services;
    }

    /// <summary>
    /// Adiciona serviços utilitários específicos do projeto à instância especificada de <see cref="IServiceCollection"/>.
    /// </summary>
    /// <param name="services">A instância de <see cref="IServiceCollection"/> à qual os serviços utilitários serão adicionados.</param>
    /// <returns>A instância atualizada de <see cref="IServiceCollection"/>.</returns>
    public static IServiceCollection AddProjectUtilities(this IServiceCollection services)
    {
        //services
        //     .AddScoped<SincronizacaoUtils>();

        return services;
    }


    /// <summary>
    /// Adiciona tarefas a serem inicializadas durante o startup da aplicação
    /// </summary>
    public static IServiceCollection AddStartupTask<T>(this IServiceCollection services) where T : class, IStartupTask => services.AddTransient<IStartupTask, T>();

    /// <summary>
    /// 
    /// </summary>
    /// <param name="services"></param>
    public static void AddFileProvider(this IServiceCollection services)
    {
        IFileProvider physicalProvider = new PhysicalFileProvider(Directory.GetCurrentDirectory());
        services.AddSingleton<IFileProvider>(physicalProvider);
    }

    /// <summary>
    /// 
    /// </summary>
    /// <param name="services"></param>
    public static void AddHttpContextAccessor(this IServiceCollection services)
    {
        services.AddSingleton<IHttpContextAccessor, HttpContextAccessor>();
    }

    /// <summary>
    /// 
    /// </summary>
    /// <param name="app"></param>
    /// <returns></returns>
    public static IApplicationBuilder UseStaticHttpContext(this IApplicationBuilder app)
    {
        var httpContextAccessor = app.ApplicationServices.GetRequiredService<IHttpContextAccessor>();
        HttpContextHolder.Configure(httpContextAccessor);
        return app;
    }

}
