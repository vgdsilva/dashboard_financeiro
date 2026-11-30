using DashboardFinanceiro.Web.Api.Core.Attributes;
using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DashboardFinanceiro.Web.Api.Data.Types;

[Audit(AuditOperations.All)]
[Table("user")]
[Index(nameof(Login), IsUnique = true)]
[Index(nameof(Email), IsUnique = true)]
public class User : Entity
{
    [Required]
    [Column("name")]
    [StringLength(120)]
    public required string Name { get; set; }

    [Required]
    [Column("login")]
    [StringLength(60)]
    public required string Login { get; set; }

    [Column("email")]
    [StringLength(254)]
    public required string Email { get; set; }

    [Column("role", TypeName = "integer")]
    public UserRole Role { get; set; } = UserRole.User;

    [AuditIgnore]
    [Required]
    [Column("password_hash")]
    public string PasswordHash { get; set; } = "";

    [Column("enabled", TypeName = "boolean")]
    public bool IsEnabled { get; set; } = true;

    [Column("failed_login_count", TypeName = "integer")]
    public int FailedLoginCount { get; set; }

    [Column("locked_until", TypeName = "timestamp with time zone")]
    public DateTime? LockedUntil { get; set; }

    [Column("last_login_at", TypeName = "timestamp with time zone")]
    public DateTime? LastLoginAt { get; set; }
}
