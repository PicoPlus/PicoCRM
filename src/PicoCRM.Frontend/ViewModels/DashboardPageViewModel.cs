using PicoCRM.Frontend.Clients;

namespace PicoCRM.Frontend.ViewModels;

public sealed class DashboardPageViewModel(CrmApiClient apiClient)
{
    public DashboardVm? Dashboard { get; private set; }

    public async Task LoadAsync(string portalId, CancellationToken cancellationToken)
    {
        Dashboard = await apiClient.GetDashboardAsync(portalId, cancellationToken);
    }
}
