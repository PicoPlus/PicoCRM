import { Pipeline } from '../entities/Pipeline.js';
import { TenantContext } from '../value-objects/TenantContext.js';

export interface IPipelineRepository {
  create(ctx: TenantContext, input: Omit<Pipeline, 'tenantId' | 'createdAt' | 'updatedAt'>): Promise<Pipeline>;
  list(ctx: TenantContext): Promise<Pipeline[]>;
}
