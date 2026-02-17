export interface Activity {
  id: string;
  tenantId: string;
  type: 'CALL' | 'EMAIL' | 'MEETING' | 'NOTE';
  subject: string;
  notes?: string;
  dueAt?: string;
  relatedContactId?: string;
  relatedDealId?: string;
  createdAt: string;
}
