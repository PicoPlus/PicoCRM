import { createApiServer } from './api/server.js';
import { CRMController } from './api/controllers/CRMController.js';
import { JwtAuth } from './api/middleware/JwtAuth.js';
import { loadConfig } from './config/env.js';
import { Neo4jClient } from './data/neo4j/Neo4jClient.js';
import { ActivityRepository } from './data/repositories/ActivityRepository.js';
import { CompanyRepository } from './data/repositories/CompanyRepository.js';
import { ContactRepository } from './data/repositories/ContactRepository.js';
import { DealRepository } from './data/repositories/DealRepository.js';
import { PipelineRepository } from './data/repositories/PipelineRepository.js';
import { DebugService } from './debug/DebugService.js';
import { TenantGuardService } from './domain/services/TenantGuardService.js';
import { CRMService } from './services/CRMService.js';

async function bootstrap() {
  const config = loadConfig();
  const neo4j = new Neo4jClient(config);
  await neo4j.verifyConnectivity();

  const service = new CRMService(
    new TenantGuardService(),
    new ContactRepository(neo4j),
    new CompanyRepository(neo4j),
    new DealRepository(neo4j),
    new ActivityRepository(neo4j),
    new PipelineRepository(neo4j)
  );

  const auth = new JwtAuth(config.jwtIssuer, config.jwtSecret);
  const controller = new CRMController(service, auth);
  const server = createApiServer(controller);

  const debug = new DebugService(neo4j);
  const issues = await debug.run();
  if (issues.length) {
    console.warn('Startup debug findings:', issues);
  }

  server.listen(config.port, () => {
    console.log(`PicoCRM listening on :${config.port}`);
  });

  const shutdown = async () => {
    server.close();
    await neo4j.close();
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

bootstrap().catch(error => {
  console.error('Fatal bootstrap error', error);
  process.exit(1);
});
