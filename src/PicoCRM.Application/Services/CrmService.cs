using PicoCRM.Application.Contracts;
using PicoCRM.Domain.Enums;
using PicoCRM.Domain.Models;

namespace PicoCRM.Application.Services;

public sealed class CrmService(IHubSpotGateway hubSpotGateway, IOAuthService oAuthService)
{
    public async Task<IReadOnlyList<HubSpotRecord>> GetPageAsync(string portalId, CrmObjectType objectType, int limit, string? after, CancellationToken cancellationToken)
    {
        await oAuthService.EnsureValidTokenAsync(portalId, cancellationToken);
        return await hubSpotGateway.GetRecordsAsync(portalId, objectType, limit, after, cancellationToken);
    }

    public async Task<HubSpotRecord> UpsertAsync(string portalId, CrmObjectType objectType, string? id, IReadOnlyDictionary<string, string?> properties, CancellationToken cancellationToken)
    {
        await oAuthService.EnsureValidTokenAsync(portalId, cancellationToken);
        return await hubSpotGateway.UpsertRecordAsync(portalId, objectType, id, properties, cancellationToken);
    }

    public async Task DeleteAsync(string portalId, CrmObjectType objectType, string id, CancellationToken cancellationToken)
    {
        await oAuthService.EnsureValidTokenAsync(portalId, cancellationToken);
        await hubSpotGateway.DeleteRecordAsync(portalId, objectType, id, cancellationToken);
    }

    public async Task<DashboardSummary> GetDashboardAsync(string portalId, CancellationToken cancellationToken)
    {
        await oAuthService.EnsureValidTokenAsync(portalId, cancellationToken);
        return await hubSpotGateway.GetDashboardAsync(portalId, cancellationToken);
    }
}
