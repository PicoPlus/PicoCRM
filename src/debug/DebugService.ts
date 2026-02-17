import { Neo4jClient } from '../data/neo4j/Neo4jClient.js';

export interface DebugIssue {
  category: 'CONFIG' | 'CYPHER' | 'RELATIONSHIP' | 'ARCHITECTURE';
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
  message: string;
}

export class DebugService {
  constructor(private readonly neo4j: Neo4jClient) {}

  async run(): Promise<DebugIssue[]> {
    const issues: DebugIssue[] = [];
    const session = this.neo4j.getSession();

    try {
      await session.run('RETURN 1 AS ping');
    } catch (err) {
      issues.push({
        category: 'CONFIG',
        severity: 'HIGH',
        message: `Neo4j connectivity failed: ${(err as Error).message}`
      });
    }

    try {
      const result = await session.run(
        `MATCH (d:Deal) WHERE d.pipelineId IS NULL RETURN count(d) AS broken`
      );
      const broken = Number(result.records[0]?.get('broken') ?? 0);
      if (broken > 0) {
        issues.push({
          category: 'RELATIONSHIP',
          severity: 'MEDIUM',
          message: `${broken} deals are missing pipeline relationships.`
        });
      }
    } catch (err) {
      issues.push({
        category: 'CYPHER',
        severity: 'HIGH',
        message: `Failed relationship audit query: ${(err as Error).message}`
      });
    } finally {
      await session.close();
    }

    return issues;
  }
}
