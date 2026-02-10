namespace PicoCRM.Domain.Models;

public sealed record OAuthTokenBundle(
    string PortalId,
    string AccessToken,
    string RefreshToken,
    DateTimeOffset ExpiresAt,
    IReadOnlySet<string> Scopes);
