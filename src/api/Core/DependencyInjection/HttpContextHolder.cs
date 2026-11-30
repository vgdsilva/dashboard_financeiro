namespace DashboardFinanceiro.Web.Api.Core.DependencyInjection;

public static class HttpContextHolder
{
    private static IHttpContextAccessor _contextAccessor;

    public static HttpContext Current => _contextAccessor.HttpContext;

    public static void Configure(IHttpContextAccessor contextAccessor)
    {
        _contextAccessor = contextAccessor;
    }
}
