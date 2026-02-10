namespace PicoCRM.Domain.Models;

public sealed record PipelineStageSummary(
    string StageId,
    string StageLabelFa,
    int DealCount,
    decimal AmountSum);
