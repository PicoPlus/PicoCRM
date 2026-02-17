import { Deal } from '../entities/Deal.js';
import { TenantContext } from '../value-objects/TenantContext.js';

export interface IDealRepository {
  create(ctx: TenantContext, input: Omit<Deal, 'tenantId' | 'createdAt' | 'updatedAt'>): Promise<Deal>;
  listByPipeline(ctx: TenantContext, pipelineId: string): Promise<Deal[]>;
}
