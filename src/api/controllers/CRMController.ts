import { IncomingMessage } from 'node:http';
import { CRMService } from '../../services/CRMService.js';
import { JwtAuth } from '../middleware/JwtAuth.js';
import {
  CreateActivityRequest,
  CreateCompanyRequest,
  CreateContactRequest,
  CreateDealRequest,
  CreatePipelineRequest
} from '../models/requests.js';

export class CRMController {
  constructor(private readonly service: CRMService, private readonly auth: JwtAuth) {}

  async handleListContacts(req: IncomingMessage) {
    const ctx = this.auth.parseContext(req);
    return this.service.listContacts(ctx);
  }

  async handleCreateContact(req: IncomingMessage, payload: CreateContactRequest) {
    const ctx = this.auth.parseContext(req);
    return this.service.createContact(ctx, payload);
  }

  async handleListCompanies(req: IncomingMessage) {
    const ctx = this.auth.parseContext(req);
    return this.service.listCompanies(ctx);
  }

  async handleCreateCompany(req: IncomingMessage, payload: CreateCompanyRequest) {
    const ctx = this.auth.parseContext(req);
    return this.service.createCompany(ctx, payload);
  }

  async handleCreateDeal(req: IncomingMessage, payload: CreateDealRequest) {
    const ctx = this.auth.parseContext(req);
    return this.service.createDeal(ctx, payload);
  }

  async handleListDeals(req: IncomingMessage, pipelineId: string) {
    const ctx = this.auth.parseContext(req);
    return this.service.listDealsByPipeline(ctx, pipelineId);
  }

  async handleCreateActivity(req: IncomingMessage, payload: CreateActivityRequest) {
    const ctx = this.auth.parseContext(req);
    return this.service.createActivity(ctx, payload);
  }

  async handleListActivities(req: IncomingMessage) {
    const ctx = this.auth.parseContext(req);
    return this.service.listActivities(ctx);
  }

  async handleCreatePipeline(req: IncomingMessage, payload: CreatePipelineRequest) {
    const ctx = this.auth.parseContext(req);
    return this.service.createPipeline(ctx, payload);
  }

  async handleListPipelines(req: IncomingMessage) {
    const ctx = this.auth.parseContext(req);
    return this.service.listPipelines(ctx);
  }
}
