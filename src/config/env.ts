export interface AppConfig {
  nodeEnv: string;
  port: number;
  jwtSecret: string;
  jwtIssuer: string;
  neo4jUri: string;
  neo4jUsername: string;
  neo4jPassword: string;
}

export function loadConfig(): AppConfig {
  return {
    nodeEnv: process.env.NODE_ENV ?? 'development',
    port: Number(process.env.PORT ?? 8080),
    jwtSecret: process.env.JWT_SECRET ?? 'change_me',
    jwtIssuer: process.env.JWT_ISSUER ?? 'picocrm',
    neo4jUri: process.env.NEO4J_URI ?? 'bolt://localhost:7687',
    neo4jUsername: process.env.NEO4J_USERNAME ?? 'neo4j',
    neo4jPassword: process.env.NEO4J_PASSWORD ?? 'neo4j_password'
  };
}
