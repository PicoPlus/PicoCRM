using PicoCRM.Domain.Models;

namespace PicoCRM.Application.Contracts;

public interface ITokenVault
{
    Task<OAuthTokenBundle?> GetAsync(string portalId, CancellationToken cancellationToken);
    Task SaveAsync(OAuthTokenBundle tokenBundle, CancellationToken cancellationToken);
    Task RevokeAsync(string portalId, CancellationToken cancellationToken);
}
