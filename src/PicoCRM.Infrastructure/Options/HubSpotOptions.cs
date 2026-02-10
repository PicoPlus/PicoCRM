namespace PicoCRM.Infrastructure.Options;

public sealed class HubSpotOptions
{
    public const string SectionName = "HubSpot";
    public string ClientId { get; init; } = string.Empty;
    public string ClientSecret { get; init; } = string.Empty;
    public string OAuthBaseUrl { get; init; } = "https://app.hubspot.com/oauth";
    public string ApiBaseUrl { get; init; } = "https://api.hubapi.com";
    public string[] Scopes { get; init; } = [];
}
