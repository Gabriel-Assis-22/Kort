using System.ComponentModel.DataAnnotations;

namespace Kort.Core.Input;

public class PushSubscriptionInput
{
    [Required]
    public string Endpoint { get; set; } = string.Empty;

    [Required]
    public string P256dh { get; set; } = string.Empty;

    [Required]
    public string Auth { get; set; } = string.Empty;
}

public class RemoverPushSubscriptionInput
{
    [Required]
    public string Endpoint { get; set; } = string.Empty;
}
