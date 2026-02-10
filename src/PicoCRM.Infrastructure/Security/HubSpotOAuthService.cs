using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using Microsoft.Extensions.Options;
using PicoCRM.Application.Contracts;
using PicoCRM.Domain.Models;
using PicoCRM.Infrastructure.Options;

namespace PicoCRM.Infrastructure.Security;

public sealed class HubSpotOAuthService(
    IHttpClientFactory httpClientFactory,
    ITokenVault tokenVault,
    IOptions<HubSpotOptions> options) : IOAuthService
{
    private readonly HubSpotOptions _options = options.Value;

    public string BuildAuthorizationUrl(string state, string redirectUri)
    {
        var scope = Uri.EscapeDataString(string.Join(' ', _options.Scopes));
        return $"{_options.OAuthBaseUrl}/authorize?client_id={Uri.EscapeDataString(_options.ClientId)}&redirect_uri={Uri.EscapeDataString(redirectUri)}&scope={scope}&state={Uri.EscapeDataString(state)}";
    }

    public async Task ExchangeCodeAsync(string code, string redirectUri, CancellationToken cancellationToken)
    {
        using var client = httpClientFactory.CreateClient("HubSpotOAuth");
        var content = new FormUrlEncodedContent(new Dictionary<string, string>
        {
            ["grant_type"] = "authorization_code",
            ["client_id"] = _options.ClientId,
            ["client_secret"] = _options.ClientSecret,
            ["redirect_uri"] = redirectUri,
            ["code"] = code
        });

        using var response = await client.PostAsync("/oauth/v1/token", content, cancellationToken);
        response.EnsureSuccessStatusCode();

        var payload = JsonDocument.Parse(await response.Content.ReadAsStringAsync(cancellationToken)).RootElement;
        var portalId = payload.GetProperty("hub_id").GetInt64().ToString();
        var token = new OAuthTokenBundle(
            portalId,
            payload.GetProperty("access_token").GetString()!,
            payload.GetProperty("refresh_token").GetString()!,
            DateTimeOffset.UtcNow.AddSeconds(payload.GetProperty("expires_in").GetInt32() - 120),
            payload.GetProperty("scope").GetString()!.Split(' ', StringSplitOptions.RemoveEmptyEntries).ToHashSet(StringComparer.OrdinalIgnoreCase));

        await tokenVault.SaveAsync(token, cancellationToken);
    }

    public async Task EnsureValidTokenAsync(string portalId, CancellationToken cancellationToken)
    {
        var bundle = await tokenVault.GetAsync(portalId, cancellationToken) ?? throw new UnauthorizedAccessException("نشست هاب‌اسپات یافت نشد.");
        if (bundle.ExpiresAt > DateTimeOffset.UtcNow.AddMinutes(1)) return;

        using var client = httpClientFactory.CreateClient("HubSpotOAuth");
        var content = new FormUrlEncodedContent(new Dictionary<string, string>
        {
            ["grant_type"] = "refresh_token",
            ["client_id"] = _options.ClientId,
            ["client_secret"] = _options.ClientSecret,
            ["refresh_token"] = bundle.RefreshToken
        });

        using var response = await client.PostAsync("/oauth/v1/token", content, cancellationToken);
        response.EnsureSuccessStatusCode();

        var payload = JsonDocument.Parse(await response.Content.ReadAsStringAsync(cancellationToken)).RootElement;
        await tokenVault.SaveAsync(bundle with
        {
            AccessToken = payload.GetProperty("access_token").GetString()!,
            ExpiresAt = DateTimeOffset.UtcNow.AddSeconds(payload.GetProperty("expires_in").GetInt32() - 120)
        }, cancellationToken);
    }

    public async Task LogoutAsync(string portalId, CancellationToken cancellationToken)
    {
        var bundle = await tokenVault.GetAsync(portalId, cancellationToken);
        if (bundle is null) return;

        using var client = httpClientFactory.CreateClient("HubSpotOAuth");
        using var request = new HttpRequestMessage(HttpMethod.Post, "/oauth/v1/revoke")
        {
            Content = new StringContent(JsonSerializer.Serialize(new { token = bundle.AccessToken }), Encoding.UTF8, "application/json")
        };
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", bundle.AccessToken);
        _ = await client.SendAsync(request, cancellationToken);
        await tokenVault.RevokeAsync(portalId, cancellationToken);
    }
}
