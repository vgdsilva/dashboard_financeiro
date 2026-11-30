using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DashboardFinanceiro.Web.Api.Data.Types;

[Table("Configuration")]
public class Configuration : Entity
{
    [Required]
    [Column("key")]
    public required string Key { get; set; }

    [Column("value")]
    public string? Value { get; set; }

    [Column("user_id")]
    public Guid? UserId { get; set; }

    [ForeignKey(nameof(UserId))]
    public virtual User? UserEntity { get; set; }

    public override string ToString() => $"Key: {Key}, Value: {Value}, UserId: {UserId}";
}
