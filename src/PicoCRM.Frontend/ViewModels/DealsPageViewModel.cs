using PicoCRM.Frontend.Clients;

namespace PicoCRM.Frontend.ViewModels;

public sealed class DealsPageViewModel(CrmApiClient apiClient)
{
    public IReadOnlyList<RecordVm> Deals { get; private set; } = [];

    public async Task LoadAsync(string portalId, CancellationToken cancellationToken)
    {
        Deals = await apiClient.GetDealsAsync(portalId, cancellationToken);
    }
}
