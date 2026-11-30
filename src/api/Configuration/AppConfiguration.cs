using DashboardFinanceiro.Web.Api.Core.Extensions;
using DashboardFinanceiro.Web.Api.Core.Middlewares;
using Microsoft.AspNetCore.Hosting.Server;
using Microsoft.AspNetCore.Hosting.Server.Features;
using Serilog;
using System.Diagnostics;

namespace DashboardFinanceiro.Web.Api.Configuration;

/// <summary>
/// 
/// </summary>
public static class AppConfiguration
{
    /// <summary>
    /// 
    /// </summary>
    /// <param name="app"></param>
    /// <returns></returns>
    public static void Configure(WebApplication app)
    {
        Log.Information("Preparando ErrorHandlingMiddleware.");
        app.UseMiddleware<ErrorHandlingMiddleware>();

        Log.Information("Preparanto StartupTasksMiddleware");
        app.UseMiddleware<StartupTasksMiddleware>();

        Log.Information("Preparando autenticação.");
        app.UseAuthentication();

        Log.Information("Preparando MVC.");
        app.UseRouting();

        Log.Information("Preparando Rate Limiting.");
        app.UseRateLimiter();

        app.UseHttpsRedirection();

        app.UseAuthorization();

        // Adicionando registro dos endpoints da aplicação.


        Log.Information("Preparando acesso estático ao contexto HTTP.");
        app.UseStaticHttpContext();

        app.Use(async (context, next) =>
        {
            context.Request.EnableBuffering();

            await next();
        });

        if (!app.Environment.IsDevelopment())
        {
            Log.Information("Adicionado Hsts e HTTPS Redirection.");
            app.UseHsts();
        }

        Log.Information("Adicionado eventos de ciclo de vida da aplicação.");
        app.Lifetime.ApplicationStarted.Register(async () =>
        {
            Log.Information("Executando tarefas de inicialização.");
            try
            {
                await app.RunStartupTasks();
            }
            catch (Exception ex)
            {
                // Fail fast: sem isto a exceção escaparia de um callback async void sem log controlado.
                // StartupTasksMiddleware continua respondendo 503 até a parada.
                Log.Fatal(ex, "Falha nas tarefas de inicialização. A aplicação será encerrada.");
                Environment.ExitCode = 1;
                app.Lifetime.StopApplication();
                return;
            }

            StartupTasksMiddleware.MarkAsCompleted();

            if (Debugger.IsAttached)
            {
                Log.Information("----");
                Log.Information("");
                Log.Information("Dashboard Financeiro - Web Api");
                Log.Information("");
            }
            Log.Information("----");

#if DEBUG
            var server = app.Services.GetService<IServer>();
            var addressesFeature = server?.Features.Get<IServerAddressesFeature>();
            if (addressesFeature != null)
                foreach (var address in addressesFeature.Addresses)
                    Log.Information($"*** {address}");
#endif

            Log.Information("Servidor da api inicializado e pronto para uso!");
            Log.Information("----");
        });

        app.Lifetime.ApplicationStopping.Register(() =>
        {
            Log.Information("Parada de aplicação iniciada...");
        });

        app.Lifetime.ApplicationStopped.Register(() =>
        {
            Log.Information("Aplicação finalizada.");

            Log.CloseAndFlush();
        });
    }
}
