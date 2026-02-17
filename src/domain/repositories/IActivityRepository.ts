import { Activity } from '../entities/Activity.js';
import { TenantContext } from '../value-objects/TenantContext.js';

export interface IActivityRepository {
  create(ctx: TenantContext, input: Omit<Activity, 'tenantId' | 'createdAt'>): Promise<Activity>;
  list(ctx: TenantContext): Promise<Activity[]>;
}
