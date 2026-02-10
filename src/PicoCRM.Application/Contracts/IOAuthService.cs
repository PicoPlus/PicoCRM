namespace PicoCRM.Application.Contracts;

public interface IOAuthService
{
    string BuildAuthorizationUrl(string state, string redirectUri);
    Task ExchangeCodeAsync(string code, string redirectUri, CancellationToken cancellationToken);
    Task EnsureValidTokenAsync(string portalId, CancellationToken cancellationToken);
    Task LogoutAsync(string portalId, CancellationToken cancellationToken);
}
