export interface TenantContext {
  tenantId: string;
  userId: string;
  roles: string[];
}

export function assertTenant(value: TenantContext): void {
  if (!value.tenantId) {
    throw new Error('Missing tenant identifier in context.');
  }
}
