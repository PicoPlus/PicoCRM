namespace PicoCRM.Application.Services;

public static class FieldLabelRegistry
{
    public static readonly IReadOnlyDictionary<string, string> FaLabels = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
    {
        ["firstname"] = "نام",
        ["lastname"] = "نام خانوادگی",
        ["email"] = "ایمیل",
        ["phone"] = "تلفن",
        ["dealname"] = "نام معامله",
        ["amount"] = "مبلغ",
        ["dealstage"] = "مرحله",
        ["pipeline"] = "خط لوله",
        ["hs_object_id"] = "شناسه"
    };
}
