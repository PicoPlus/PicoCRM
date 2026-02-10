using PicoCRM.Domain.Enums;
using PicoCRM.Domain.Models;

namespace PicoCRM.Application.Contracts;

public interface IHubSpotGateway
{
    Task<IReadOnlyList<HubSpotRecord>> GetRecordsAsync(string portalId, CrmObjectType objectType, int limit, string? after, CancellationToken cancellationToken);
    Task<HubSpotRecord> UpsertRecordAsync(string portalId, CrmObjectType objectType, string? id, IReadOnlyDictionary<string, string?> properties, CancellationToken cancellationToken);
    Task DeleteRecordAsync(string portalId, CrmObjectType objectType, string id, CancellationToken cancellationToken);
    Task<DashboardSummary> GetDashboardAsync(string portalId, CancellationToken cancellationToken);
}
