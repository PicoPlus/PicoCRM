import { Activity } from '../../domain/entities/Activity.js';

export interface CreateContactRequest {
  id?: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  companyId?: string;
}

export interface CreateCompanyRequest {
  id?: string;
  name: string;
  website?: string;
  industry?: string;
}

export interface CreateDealRequest {
  id?: string;
  title: string;
  value: number;
  pipelineId: string;
  stage: string;
  companyId?: string;
  ownerContactId?: string;
}

export type CreateActivityRequest = Omit<Activity, 'tenantId' | 'createdAt'>;

export interface CreatePipelineRequest {
  id?: string;
  name: string;
  stages: string[];
}
