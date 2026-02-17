export interface Deal {
  id: string;
  tenantId: string;
  title: string;
  value: number;
  pipelineId: string;
  stage: string;
  companyId?: string;
  ownerContactId?: string;
  createdAt: string;
  updatedAt: string;
}
