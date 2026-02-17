export class GraphAnalyticsService {
  scoreLeadRelationship(signalCount: number, recencyScore: number): number {
    return Math.round((signalCount * 0.6 + recencyScore * 0.4) * 100) / 100;
  }
}
