using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using PicoCRM.Application.Contracts;
using PicoCRM.Domain.Enums;
using PicoCRM.Domain.Models;

namespace PicoCRM.Infrastructure.HubSpot;

public sealed class HubSpotGateway(IHttpClientFactory httpClientFactory, ITokenVault tokenVault) : IHubSpotGateway
{
    public async Task<IReadOnlyList<HubSpotRecord>> GetRecordsAsync(string portalId, CrmObjectType objectType, int limit, string? after, CancellationToken cancellationToken)
    {
        using var client = await CreateAuthorizedClientAsync(portalId, cancellationToken);
        var slug = ToSlug(objectType);
        var afterPart = string.IsNullOrWhiteSpace(after) ? string.Empty : $"&after={Uri.EscapeDataString(after)}";
        using var response = await client.GetAsync($"/crm/v3/objects/{slug}?limit={limit}{afterPart}", cancellationToken);
        response.EnsureSuccessStatusCode();

        var root = JsonDocument.Parse(await response.Content.ReadAsStringAsync(cancellationToken)).RootElement;
        return root.GetProperty("results").EnumerateArray().Select(item => new HubSpotRecord(
            item.GetProperty("id").GetString()!,
            objectType,
            item.GetProperty("properties").EnumerateObject().ToDictionary(x => x.Name, x => x.Value.GetString()),
            item.GetProperty("createdAt").GetDateTimeOffset(),
            item.GetProperty("updatedAt").GetDateTimeOffset())).ToArray();
    }

    public async Task<HubSpotRecord> UpsertRecordAsync(string portalId, CrmObjectType objectType, string? id, IReadOnlyDictionary<string, string?> properties, CancellationToken cancellationToken)
    {
        using var client = await CreateAuthorizedClientAsync(portalId, cancellationToken);
        var slug = ToSlug(objectType);
        var payload = JsonSerializer.Serialize(new { properties });
        using var request = new HttpRequestMessage(string.IsNullOrEmpty(id) ? HttpMethod.Post : HttpMethod.Patch,
            string.IsNullOrEmpty(id) ? $"/crm/v3/objects/{slug}" : $"/crm/v3/objects/{slug}/{id}")
        {
            Content = new StringContent(payload, Encoding.UTF8, "application/json")
        };
        using var response = await client.SendAsync(request, cancellationToken);
        response.EnsureSuccessStatusCode();

        var item = JsonDocument.Parse(await response.Content.ReadAsStringAsync(cancellationToken)).RootElement;
        return new HubSpotRecord(
            item.GetProperty("id").GetString()!,
            objectType,
            item.GetProperty("properties").EnumerateObject().ToDictionary(x => x.Name, x => x.Value.GetString()),
            item.GetProperty("createdAt").GetDateTimeOffset(),
            item.GetProperty("updatedAt").GetDateTimeOffset());
    }

    public async Task DeleteRecordAsync(string portalId, CrmObjectType objectType, string id, CancellationToken cancellationToken)
    {
        using var client = await CreateAuthorizedClientAsync(portalId, cancellationToken);
        using var response = await client.DeleteAsync($"/crm/v3/objects/{ToSlug(objectType)}/{id}", cancellationToken);
        response.EnsureSuccessStatusCode();
    }

    public async Task<DashboardSummary> GetDashboardAsync(string portalId, CancellationToken cancellationToken)
    {
        var deals = await GetRecordsAsync(portalId, CrmObjectType.Deal, 100, null, cancellationToken);
        var stageMap = new Dictionary<string, string>
        {
            ["appointmentscheduled"] = "زمان‌بندی اولیه",
            ["qualifiedtobuy"] = "واجد شرایط",
            ["presentationscheduled"] = "جلسه ارائه",
            ["decisionmakerboughtin"] = "تایید تصمیم‌گیر",
            ["contractsent"] = "ارسال قرارداد",
            ["closedwon"] = "موفق",
            ["closedlost"] = "ناموفق"
        };

        var grouped = deals.GroupBy(x => x.Properties.GetValueOrDefault("dealstage") ?? "unknown")
            .Select(group => new PipelineStageSummary(
                group.Key,
                stageMap.GetValueOrDefault(group.Key, "مرحله سفارشی"),
                group.Count(),
                group.Sum(x => decimal.TryParse(x.Properties.GetValueOrDefault("amount"), out var amount) ? amount : 0M)))
            .ToArray();

        return new DashboardSummary(grouped, grouped.Sum(x => x.AmountSum), 0, 0);
    }

    private async Task<HttpClient> CreateAuthorizedClientAsync(string portalId, CancellationToken cancellationToken)
    {
        var token = await tokenVault.GetAsync(portalId, cancellationToken) ?? throw new UnauthorizedAccessException("اتصال هاب‌اسپات برقرار نیست.");
        var client = httpClientFactory.CreateClient("HubSpotApi");
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token.AccessToken);
        return client;
    }

    private static string ToSlug(CrmObjectType objectType) => objectType switch
    {
        CrmObjectType.Contact => "contacts",
        CrmObjectType.Company => "companies",
        CrmObjectType.Deal => "deals",
        CrmObjectType.Ticket => "tickets",
        CrmObjectType.Note => "notes",
        CrmObjectType.Task => "tasks",
        CrmObjectType.Call => "calls",
        CrmObjectType.Email => "emails",
        CrmObjectType.Meeting => "meetings",
        _ => throw new ArgumentOutOfRangeException(nameof(objectType), objectType, null)
    };
}
