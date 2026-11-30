using DashboardFinanceiro.Web.Api.Data.Types;
using System.Security.Claims;

namespace DashboardFinanceiro.Web.Api.Core.Security;

public class UserInfo
{
    public Guid     Id    { get; private set; }
    public string   Email { get; private set; }
    public UserRole Role  { get; private set; }

    public UserInfo(IHttpContextAccessor accessor)
    {
        Id    = Guid.Parse(GetClaim(ClaimTypes.Sid, accessor));
        Email = GetClaim(ClaimTypes.Email, accessor);
        Role  = Enum.Parse<UserRole>(GetClaim(ClaimTypes.Role, accessor));
    }

    private static string GetClaim(string claimType, IHttpContextAccessor accessor)
    {
        return accessor.HttpContext?.User.Claims.SingleOrDefault(claim => claim.Type == claimType)?.Value;
    }
}