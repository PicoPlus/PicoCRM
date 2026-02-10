using System.Globalization;

namespace PicoCRM.Frontend.ViewModels;

public sealed record DashboardVm(IReadOnlyList<StageVm> DealStages, decimal TotalRevenue, int OpenTasks, int RecentActivities);
public sealed record StageVm(string StageId, string StageLabelFa, int DealCount, decimal AmountSum);
public sealed record RecordVm(string Id, Dictionary<string, string?> Properties, DateTimeOffset CreatedAt, DateTimeOffset UpdatedAt)
{
    public string تاریخ_به‌روزرسانی_جلالی
    {
        get
        {
            var calendar = new PersianCalendar();
            var date = UpdatedAt.LocalDateTime;
            return $"{calendar.GetYear(date):0000}/{calendar.GetMonth(date):00}/{calendar.GetDayOfMonth(date):00}";
        }
    }
}
