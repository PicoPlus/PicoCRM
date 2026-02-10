using PicoCRM.Domain.Enums;

namespace PicoCRM.Domain.Models;

public sealed record HubSpotRecord(
    string Id,
    CrmObjectType ObjectType,
    IReadOnlyDictionary<string, string?> Properties,
    DateTimeOffset CreatedAt,
    DateTimeOffset UpdatedAt);
