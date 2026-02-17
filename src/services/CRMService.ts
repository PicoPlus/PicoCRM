import { Activity } from '../domain/entities/Activity.js';
import { Company } from '../domain/entities/Company.js';
import { Contact } from '../domain/entities/Contact.js';
import { Deal } from '../domain/entities/Deal.js';
import { Pipeline } from '../domain/entities/Pipeline.js';
import { IActivityRepository } from '../domain/repositories/IActivityRepository.js';
import { ICompanyRepository } from '../domain/repositories/ICompanyRepository.js';
import { IContactRepository } from '../domain/repositories/IContactRepository.js';
import { IDealRepository } from '../domain/repositories/IDealRepository.js';
import { IPipelineRepository } from '../domain/repositories/IPipelineRepository.js';
import { TenantGuardService } from '../domain/services/TenantGuardService.js';
import { TenantContext } from '../domain/value-objects/TenantContext.js';

export class CRMService {
  constructor(
    private readonly tenantGuard: TenantGuardService,
    private readonly contacts: IContactRepository,
    private readonly companies: ICompanyRepository,
    private readonly deals: IDealRepository,
    private readonly activities: IActivityRepository,
    private readonly pipelines: IPipelineRepository
  ) {}

  async createContact(ctx: TenantContext, input: Omit<Contact, 'tenantId' | 'createdAt' | 'updatedAt'>): Promise<Contact> {
    this.tenantGuard.verify(ctx);
    return this.contacts.create(ctx, input);
  }

  async listContacts(ctx: TenantContext): Promise<Contact[]> {
    this.tenantGuard.verify(ctx);
    return this.contacts.list(ctx);
  }

  async createCompany(ctx: TenantContext, input: Omit<Company, 'tenantId' | 'createdAt' | 'updatedAt'>): Promise<Company> {
    this.tenantGuard.verify(ctx);
    return this.companies.create(ctx, input);
  }

  async listCompanies(ctx: TenantContext): Promise<Company[]> {
    this.tenantGuard.verify(ctx);
    return this.companies.list(ctx);
  }

  async createDeal(ctx: TenantContext, input: Omit<Deal, 'tenantId' | 'createdAt' | 'updatedAt'>): Promise<Deal> {
    this.tenantGuard.verify(ctx);
    return this.deals.create(ctx, input);
  }

  async listDealsByPipeline(ctx: TenantContext, pipelineId: string): Promise<Deal[]> {
    this.tenantGuard.verify(ctx);
    return this.deals.listByPipeline(ctx, pipelineId);
  }

  async createActivity(ctx: TenantContext, input: Omit<Activity, 'tenantId' | 'createdAt'>): Promise<Activity> {
    this.tenantGuard.verify(ctx);
    return this.activities.create(ctx, input);
  }

  async listActivities(ctx: TenantContext): Promise<Activity[]> {
    this.tenantGuard.verify(ctx);
    return this.activities.list(ctx);
  }

  async createPipeline(ctx: TenantContext, input: Omit<Pipeline, 'tenantId' | 'createdAt' | 'updatedAt'>): Promise<Pipeline> {
    this.tenantGuard.verify(ctx);
    return this.pipelines.create(ctx, input);
  }

  async listPipelines(ctx: TenantContext): Promise<Pipeline[]> {
    this.tenantGuard.verify(ctx);
    return this.pipelines.list(ctx);
  }
}
