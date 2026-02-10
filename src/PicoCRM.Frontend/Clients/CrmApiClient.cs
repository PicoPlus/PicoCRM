using System.Net.Http.Json;
using PicoCRM.Frontend.ViewModels;

namespace PicoCRM.Frontend.Clients;

public sealed class CrmApiClient(HttpClient httpClient)
{
    public async Task<DashboardVm> GetDashboardAsync(string portalId, CancellationToken cancellationToken)
        => await httpClient.GetFromJsonAsync<DashboardVm>($"api/crm/dashboard/{portalId}", cancellationToken)
           ?? throw new InvalidOperationException("دریافت داشبورد ناموفق بود.");

    public async Task<IReadOnlyList<RecordVm>> GetDealsAsync(string portalId, CancellationToken cancellationToken)
        => await httpClient.GetFromJsonAsync<IReadOnlyList<RecordVm>>($"api/crm/{portalId}/deal?limit=30", cancellationToken)
           ?? [];

    public async Task<IReadOnlyList<RecordVm>> GetContactsAsync(string portalId, CancellationToken cancellationToken)
        => await httpClient.GetFromJsonAsync<IReadOnlyList<RecordVm>>($"api/crm/{portalId}/contact?limit=30", cancellationToken)
           ?? [];
}
