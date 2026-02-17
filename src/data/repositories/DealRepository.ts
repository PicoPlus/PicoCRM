import { randomUUID } from 'node:crypto';
import { IDealRepository } from '../../domain/repositories/IDealRepository.js';
import { Deal } from '../../domain/entities/Deal.js';
import { TenantContext } from '../../domain/value-objects/TenantContext.js';
import { Neo4jClient } from '../neo4j/Neo4jClient.js';

export class DealRepository implements IDealRepository {
  constructor(private readonly neo4j: Neo4jClient) {}

  async create(ctx: TenantContext, input: Omit<Deal, 'tenantId' | 'createdAt' | 'updatedAt'>): Promise<Deal> {
    const session = this.neo4j.getSession();
    const now = new Date().toISOString();
    const deal: Deal = {
      ...input,
      id: input.id || randomUUID(),
      tenantId: ctx.tenantId,
      createdAt: now,
      updatedAt: now
    };

    try {
      await session.executeWrite(tx => tx.run(
        `MATCH (p:Pipeline {id: $pipelineId, tenantId: $tenantId})
         CREATE (d:Deal {
           id: $id,
           tenantId: $tenantId,
           title: $title,
           value: $value,
           pipelineId: $pipelineId,
           stage: $stage,
           companyId: $companyId,
           ownerContactId: $ownerContactId,
           createdAt: $createdAt,
           updatedAt: $updatedAt
         })
         MERGE (p)-[:CONTAINS]->(d)`,
        deal
      ));
      return deal;
    } finally {
      await session.close();
    }
  }

  async listByPipeline(ctx: TenantContext, pipelineId: string): Promise<Deal[]> {
    const session = this.neo4j.getSession();
    try {
      const result = await session.executeRead(tx => tx.run(
        `MATCH (d:Deal {tenantId: $tenantId, pipelineId: $pipelineId})
         RETURN d ORDER BY d.createdAt DESC`,
        { tenantId: ctx.tenantId, pipelineId }
      ));
      return result.records.map(record => record.get('d').properties as Deal);
    } finally {
      await session.close();
    }
  }
}
