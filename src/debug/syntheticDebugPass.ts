import { loadConfig } from '../config/env.js';
import { Neo4jClient } from '../data/neo4j/Neo4jClient.js';
import { DebugService } from './DebugService.js';

(async () => {
  const config = loadConfig();
  const neo4j = new Neo4jClient(config);
  const debug = new DebugService(neo4j);

  const issues = await debug.run();
  console.log('Synthetic Debug Pass Results');
  if (issues.length === 0) {
    console.log('- No issues detected.');
  } else {
    for (const issue of issues) {
      console.log(`- [${issue.severity}] [${issue.category}] ${issue.message}`);
    }
  }

  await neo4j.close();
})();
