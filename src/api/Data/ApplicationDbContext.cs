using DashboardFinanceiro.Web.Api.Core.Extensions;
using Microsoft.EntityFrameworkCore;

namespace DashboardFinanceiro.Web.Api.Data;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options) { }

    override protected void OnModelCreating(ModelBuilder builder)
    {
        builder.HasDefaultSchema("public");

        builder.AddEntities();

        base.OnModelCreating(builder);
    }
}
