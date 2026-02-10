using PicoCRM.Frontend.Clients;

namespace PicoCRM.Frontend.ViewModels;

public sealed class ContactsPageViewModel(CrmApiClient apiClient)
{
    public IReadOnlyList<RecordVm> Contacts { get; private set; } = [];

    public async Task LoadAsync(string portalId, CancellationToken cancellationToken)
    {
        Contacts = await apiClient.GetContactsAsync(portalId, cancellationToken);
    }
}
