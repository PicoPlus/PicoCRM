export interface EmailSyncPort {
  syncTenantMailbox(tenantId: string): Promise<void>;
}

export interface AiAssistantPort {
  summarizeDeal(dealId: string, tenantId: string): Promise<string>;
}
