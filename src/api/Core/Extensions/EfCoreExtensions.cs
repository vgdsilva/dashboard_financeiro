using DashboardFinanceiro.Web.Api.Data.Configuration.Mapping;
using DashboardFinanceiro.Web.Api.Data.Types;
using Microsoft.EntityFrameworkCore;

namespace DashboardFinanceiro.Web.Api.Core.Extensions
{
    public static class EfCoreExtensions
    {
        public static void AddEntities(this ModelBuilder modelBuilder)
        {
            IEnumerable<Type> typesToRegister = GetTypes();

            foreach (Type entityType in typesToRegister)
            {
                EntityMappingConfiguration entityMapping = new EntityMappingConfiguration(entityType);
                entityMapping.Map(modelBuilder);
            }
        }

        public static IEnumerable<Type> GetTypes()
        {
            var types = AppDomain.CurrentDomain
                .GetAssemblies()
                .SelectMany(t => t.GetTypes())
                .Where(type => !String.IsNullOrEmpty(type.Namespace))
                .Where(type => typeof(Entity).IsAssignableFrom(type) && !type.IsAbstract);

            return types;
        }
    }
}
