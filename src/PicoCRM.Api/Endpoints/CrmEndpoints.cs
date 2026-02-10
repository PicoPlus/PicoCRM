using PicoCRM.Application.Services;
using PicoCRM.Domain.Enums;

namespace PicoCRM.Api.Endpoints;

public static class CrmEndpoints
{
    public static IEndpointRouteBuilder MapCrmEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("api/crm");

        group.MapGet("dashboard/{portalId}", async (string portalId, CrmService service, CancellationToken ct)
            => Results.Ok(await service.GetDashboardAsync(portalId, ct)));

        group.MapGet("{portalId}/{objectType}", async (string portalId, CrmObjectType objectType, int limit, string? after, CrmService service, CancellationToken ct)
            => Results.Ok(await service.GetPageAsync(portalId, objectType, limit <= 0 ? 30 : limit, after, ct)));

        group.MapPost("{portalId}/{objectType}", async (string portalId, CrmObjectType objectType, Dictionary<string, string?> properties, CrmService service, CancellationToken ct)
            => Results.Ok(await service.UpsertAsync(portalId, objectType, null, properties, ct)));

        group.MapPatch("{portalId}/{objectType}/{id}", async (string portalId, CrmObjectType objectType, string id, Dictionary<string, string?> properties, CrmService service, CancellationToken ct)
            => Results.Ok(await service.UpsertAsync(portalId, objectType, id, properties, ct)));

        group.MapDelete("{portalId}/{objectType}/{id}", async (string portalId, CrmObjectType objectType, string id, CrmService service, CancellationToken ct) =>
        {
            await service.DeleteAsync(portalId, objectType, id, ct);
            return Results.NoContent();
        });

        return app;
    }
}
