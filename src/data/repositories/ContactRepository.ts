import { randomUUID } from 'node:crypto';
import { IContactRepository } from '../../domain/repositories/IContactRepository.js';
import { Contact } from '../../domain/entities/Contact.js';
import { TenantContext } from '../../domain/value-objects/TenantContext.js';
import { Neo4jClient } from '../neo4j/Neo4jClient.js';

export class ContactRepository implements IContactRepository {
  constructor(private readonly neo4j: Neo4jClient) {}

  async create(ctx: TenantContext, input: Omit<Contact, 'tenantId' | 'createdAt' | 'updatedAt'>): Promise<Contact> {
    const session = this.neo4j.getSession();
    const now = new Date().toISOString();
    const contact: Contact = {
      ...input,
      tenantId: ctx.tenantId,
      id: input.id || randomUUID(),
      createdAt: now,
      updatedAt: now
    };

    try {
      await session.executeWrite(tx => tx.run(
        `MERGE (t:Tenant {id: $tenantId})
         CREATE (c:Contact {
           id: $id,
           tenantId: $tenantId,
           firstName: $firstName,
           lastName: $lastName,
           email: $email,
           phone: $phone,
           companyId: $companyId,
           createdAt: $createdAt,
           updatedAt: $updatedAt
         })
         MERGE (t)-[:OWNS]->(c)`,
        contact
      ));
      return contact;
    } finally {
      await session.close();
    }
  }

  async list(ctx: TenantContext): Promise<Contact[]> {
    const session = this.neo4j.getSession();
    try {
      const result = await session.executeRead(tx => tx.run(
        `MATCH (c:Contact {tenantId: $tenantId}) RETURN c ORDER BY c.createdAt DESC`,
        { tenantId: ctx.tenantId }
      ));
      return result.records.map(record => record.get('c').properties as Contact);
    } finally {
      await session.close();
    }
  }
}
