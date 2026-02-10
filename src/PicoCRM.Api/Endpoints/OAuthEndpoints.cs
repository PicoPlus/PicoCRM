using PicoCRM.Application.Contracts;

namespace PicoCRM.Api.Endpoints;

public static class OAuthEndpoints
{
    public static IEndpointRouteBuilder MapOAuthEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("api/auth");

        group.MapGet("authorize", (string state, string redirectUri, IOAuthService service)
            => Results.Ok(new { url = service.BuildAuthorizationUrl(state, redirectUri) }));

        group.MapPost("callback", async (CallbackRequest request, IOAuthService service, CancellationToken ct) =>
        {
            await service.ExchangeCodeAsync(request.Code, request.RedirectUri, ct);
            return Results.Ok(new { پیام = "اتصال هاب‌اسپات با موفقیت انجام شد." });
        });

        group.MapPost("logout/{portalId}", async (string portalId, IOAuthService service, CancellationToken ct) =>
        {
            await service.LogoutAsync(portalId, ct);
            return Results.Ok(new { پیام = "خروج با موفقیت انجام شد." });
        });

        return app;
    }

    public sealed record CallbackRequest(string Code, string RedirectUri);
}
