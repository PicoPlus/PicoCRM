namespace PicoCRM.Domain.Models;

public sealed record DashboardSummary(
    IReadOnlyList<PipelineStageSummary> DealStages,
    decimal TotalRevenue,
    int OpenTasks,
    int RecentActivities);
