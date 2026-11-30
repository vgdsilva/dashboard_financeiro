namespace DashboardFinanceiro.Web.Api.Core.Interfaces;

public interface IStartupTask
{
    Task ExecuteAsync(CancellationToken cancellationToken = default);
}
