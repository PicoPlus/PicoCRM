using System.Collections.Concurrent;
using System.Text.Json;
using Microsoft.AspNetCore.DataProtection;
using PicoCRM.Application.Contracts;
using PicoCRM.Domain.Models;

namespace PicoCRM.Infrastructure.Tokens;

public sealed class InMemoryProtectedTokenVault(IDataProtectionProvider dataProtectionProvider) : ITokenVault
{
    private readonly IDataProtector _protector = dataProtectionProvider.CreateProtector("PicoCRM.HubSpot.TokenVault.v1");
    private readonly ConcurrentDictionary<string, string> _vault = new();

    public Task<OAuthTokenBundle?> GetAsync(string portalId, CancellationToken cancellationToken)
    {
        if (!_vault.TryGetValue(portalId, out var encrypted)) return Task.FromResult<OAuthTokenBundle?>(null);
        var json = _protector.Unprotect(encrypted);
        return Task.FromResult(JsonSerializer.Deserialize<OAuthTokenBundle>(json));
    }

    public Task SaveAsync(OAuthTokenBundle tokenBundle, CancellationToken cancellationToken)
    {
        var json = JsonSerializer.Serialize(tokenBundle);
        _vault[tokenBundle.PortalId] = _protector.Protect(json);
        return Task.CompletedTask;
    }

    public Task RevokeAsync(string portalId, CancellationToken cancellationToken)
    {
        _vault.TryRemove(portalId, out _);
        return Task.CompletedTask;
    }
}
