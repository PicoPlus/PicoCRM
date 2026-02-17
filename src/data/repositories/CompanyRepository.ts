import { randomUUID } from 'node:crypto';
import { ICompanyRepository } from '../../domain/repositories/ICompanyRepository.js';
import { Company } from '../../domain/entities/Company.js';
import { TenantContext } from '../../domain/value-objects/TenantContext.js';
import { Neo4jClient } from '../neo4j/Neo4jClient.js';

export class CompanyRepository implements ICompanyRepository {
  constructor(private readonly neo4j: Neo4jClient) {}

  async create(ctx: TenantContext, input: Omit<Company, 'tenantId' | 'createdAt' | 'updatedAt'>): Promise<Company> {
    const session = this.neo4j.getSession();
    const now = new Date().toISOString();
    const company: Company = {
      ...input,
      tenantId: ctx.tenantId,
      id: input.id || randomUUID(),
      createdAt: now,
      updatedAt: now
    };

    try {
      await session.executeWrite(tx => tx.run(
        `MERGE (t:Tenant {id: $tenantId})
         CREATE (co:Company {
           id: $id,
           tenantId: $tenantId,
           name: $name,
           website: $website,
           industry: $industry,
           createdAt: $createdAt,
           updatedAt: $updatedAt
         })
         MERGE (t)-[:OWNS]->(co)`,
        company
      ));
      return company;
    } finally {
      await session.close();
    }
  }

  async list(ctx: TenantContext): Promise<Company[]> {
    const session = this.neo4j.getSession();
    try {
      const result = await session.executeRead(tx => tx.run(
        'MATCH (co:Company {tenantId: $tenantId}) RETURN co ORDER BY co.createdAt DESC',
        { tenantId: ctx.tenantId }
      ));
      return result.records.map(record => record.get('co').properties as Company);
    } finally {
      await session.close();
    }
  }
}
