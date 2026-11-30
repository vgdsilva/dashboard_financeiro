namespace DashboardFinanceiro.Web.Api.Core.DependencyInjection;

public class ServiceLocator
{
    private IServiceProvider _currentServiceProvider;
    private static IServiceProvider _serviceProvider;
    public static ServiceLocator Current
    {
        get
        {
            var httpContextAccessor = _serviceProvider.GetService<IHttpContextAccessor>();
            if (httpContextAccessor?.HttpContext != null)
            {
                return new ServiceLocator(httpContextAccessor.HttpContext.RequestServices);
            }
            else
            {
                return new ServiceLocator(_serviceProvider);
            }
        }
    }

    public ServiceLocator(IServiceProvider currentServiceProvider)
    {
        _currentServiceProvider = currentServiceProvider;
    }

    public static void Initialize(IServiceProvider serviceProvider)
    {
        _serviceProvider = serviceProvider;
    }

    public object GetService(Type serviceType)
    {
        return _currentServiceProvider.GetService(serviceType);
    }

    public TService GetService<TService>()
    {
        return _currentServiceProvider.GetService<TService>();
    }

    public object GetRequiredService(Type serviceType)
    {
        return _currentServiceProvider.GetRequiredService(serviceType);
    }

    public TService GetRequiredService<TService>()
    {
        return _currentServiceProvider.GetRequiredService<TService>();
    }

    public IServiceScope CreateScope()
    {
        return _currentServiceProvider.CreateScope();
    }
}
