import { randomUUID } from 'node:crypto';
import { loadConfig } from '../config/env.js';
import { Neo4jClient } from '../data/neo4j/Neo4jClient.js';

async function main() {
  const tenantName = process.argv[2] ?? 'default-tenant';
  const tenantId = process.argv[3] ?? randomUUID();

  const neo4j = new Neo4jClient(loadConfig());
  const session = neo4j.getSession();

  await session.executeWrite(tx => tx.run(
    `MERGE (t:Tenant {id: $tenantId})
     SET t.name = $tenantName, t.createdAt = datetime().toString()`,
    { tenantId, tenantName }
  ));

  console.log(`Tenant ready: ${tenantName} (${tenantId})`);
  await session.close();
  await neo4j.close();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
