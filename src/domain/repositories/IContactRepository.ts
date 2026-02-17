import { Contact } from '../entities/Contact.js';
import { TenantContext } from '../value-objects/TenantContext.js';

export interface IContactRepository {
  create(ctx: TenantContext, input: Omit<Contact, 'tenantId' | 'createdAt' | 'updatedAt'>): Promise<Contact>;
  list(ctx: TenantContext): Promise<Contact[]>;
}
