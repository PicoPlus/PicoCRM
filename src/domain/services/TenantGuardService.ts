import { assertTenant, TenantContext } from '../value-objects/TenantContext.js';

export class TenantGuardService {
  verify(ctx: TenantContext): void {
    assertTenant(ctx);
  }
}
