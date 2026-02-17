import { Company } from '../entities/Company.js';
import { TenantContext } from '../value-objects/TenantContext.js';

export interface ICompanyRepository {
  create(ctx: TenantContext, input: Omit<Company, 'tenantId' | 'createdAt' | 'updatedAt'>): Promise<Company>;
  list(ctx: TenantContext): Promise<Company[]>;
}
