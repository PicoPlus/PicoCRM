import { randomUUID } from 'node:crypto';
import { Activity } from '../../domain/entities/Activity.js';
import { IActivityRepository } from '../../domain/repositories/IActivityRepository.js';
import { TenantContext } from '../../domain/value-objects/TenantContext.js';
import { Neo4jClient } from '../neo4j/Neo4jClient.js';

export class ActivityRepository implements IActivityRepository {
  constructor(private readonly neo4j: Neo4jClient) {}

  async create(ctx: TenantContext, input: Omit<Activity, 'tenantId' | 'createdAt'>): Promise<Activity> {
    const activity: Activity = {
      ...input,
      id: input.id || randomUUID(),
      tenantId: ctx.tenantId,
      createdAt: new Date().toISOString()
    };
    const session = this.neo4j.getSession();
    try {
      await session.executeWrite(tx => tx.run(
        `CREATE (a:Activity {
          id: $id,
          tenantId: $tenantId,
          type: $type,
          subject: $subject,
          notes: $notes,
          dueAt: $dueAt,
          relatedContactId: $relatedContactId,
          relatedDealId: $relatedDealId,
          createdAt: $createdAt
        })`,
        activity
      ));
      return activity;
    } finally {
      await session.close();
    }
  }

  async list(ctx: TenantContext): Promise<Activity[]> {
    const session = this.neo4j.getSession();
    try {
      const result = await session.executeRead(tx => tx.run(
        'MATCH (a:Activity {tenantId: $tenantId}) RETURN a ORDER BY a.createdAt DESC',
        { tenantId: ctx.tenantId }
      ));
      return result.records.map(record => record.get('a').properties as Activity);
    } finally {
      await session.close();
    }
  }
}
