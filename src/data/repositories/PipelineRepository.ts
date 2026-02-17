import { randomUUID } from 'node:crypto';
import { Pipeline } from '../../domain/entities/Pipeline.js';
import { IPipelineRepository } from '../../domain/repositories/IPipelineRepository.js';
import { TenantContext } from '../../domain/value-objects/TenantContext.js';
import { Neo4jClient } from '../neo4j/Neo4jClient.js';

export class PipelineRepository implements IPipelineRepository {
  constructor(private readonly neo4j: Neo4jClient) {}

  async create(ctx: TenantContext, input: Omit<Pipeline, 'tenantId' | 'createdAt' | 'updatedAt'>): Promise<Pipeline> {
    const now = new Date().toISOString();
    const pipeline: Pipeline = {
      ...input,
      id: input.id || randomUUID(),
      tenantId: ctx.tenantId,
      createdAt: now,
      updatedAt: now
    };
    const session = this.neo4j.getSession();
    try {
      await session.executeWrite(tx => tx.run(
        `MERGE (t:Tenant {id: $tenantId})
         CREATE (p:Pipeline {
           id: $id,
           tenantId: $tenantId,
           name: $name,
           stages: $stages,
           createdAt: $createdAt,
           updatedAt: $updatedAt
         })
         MERGE (t)-[:OWNS]->(p)`,
        pipeline
      ));
      return pipeline;
    } finally {
      await session.close();
    }
  }

  async list(ctx: TenantContext): Promise<Pipeline[]> {
    const session = this.neo4j.getSession();
    try {
      const result = await session.executeRead(tx => tx.run(
        'MATCH (p:Pipeline {tenantId: $tenantId}) RETURN p ORDER BY p.createdAt DESC',
        { tenantId: ctx.tenantId }
      ));
      return result.records.map(record => record.get('p').properties as Pipeline);
    } finally {
      await session.close();
    }
  }
}
