import { createServer, IncomingMessage, ServerResponse } from 'node:http';
import { CRMController } from './controllers/CRMController.js';
import { ErrorResponse } from './models/responses.js';

async function parseJson<T>(req: IncomingMessage): Promise<T> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(Buffer.from(chunk));
  return JSON.parse(Buffer.concat(chunks).toString() || '{}') as T;
}

function send(res: ServerResponse, code: number, payload: unknown): void {
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({ data: payload }));
}

function sendError(res: ServerResponse, code: number, error: Error): void {
  const payload: ErrorResponse = { error: error.name, details: error.message };
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}

export function createApiServer(controller: CRMController) {
  return createServer(async (req, res) => {
    try {
      if (!req.url || !req.method) return sendError(res, 404, new Error('Not found'));

      if (req.method === 'GET' && req.url === '/health') {
        return send(res, 200, { status: 'ok' });
      }

      if (req.method === 'GET' && req.url === '/contacts') {
        return send(res, 200, await controller.handleListContacts(req));
      }

      if (req.method === 'POST' && req.url === '/contacts') {
        return send(res, 201, await controller.handleCreateContact(req, await parseJson(req)));
      }

      if (req.method === 'GET' && req.url === '/companies') {
        return send(res, 200, await controller.handleListCompanies(req));
      }

      if (req.method === 'POST' && req.url === '/companies') {
        return send(res, 201, await controller.handleCreateCompany(req, await parseJson(req)));
      }

      if (req.method === 'POST' && req.url === '/deals') {
        return send(res, 201, await controller.handleCreateDeal(req, await parseJson(req)));
      }


      if (req.method === 'GET' && req.url === '/pipelines') {
        return send(res, 200, await controller.handleListPipelines(req));
      }

      if (req.method === 'POST' && req.url === '/pipelines') {
        return send(res, 201, await controller.handleCreatePipeline(req, await parseJson(req)));
      }


      if (req.method === 'GET' && req.url === '/activities') {
        return send(res, 200, await controller.handleListActivities(req));
      }

      if (req.method === 'POST' && req.url === '/activities') {
        return send(res, 201, await controller.handleCreateActivity(req, await parseJson(req)));
      }

      if (req.method === 'GET' && req.url.startsWith('/deals?pipelineId=')) {
        const pipelineId = decodeURIComponent(req.url.replace('/deals?pipelineId=', ''));
        return send(res, 200, await controller.handleListDeals(req, pipelineId));
      }

      sendError(res, 404, new Error('Route not found'));
    } catch (error) {
      sendError(res, 500, error as Error);
    }
  });
}
