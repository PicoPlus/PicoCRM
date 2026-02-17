import neo4j, { Driver, Session } from 'neo4j-driver';
import { AppConfig } from '../../config/env.js';

export class Neo4jClient {
  private readonly driver: Driver;

  constructor(config: AppConfig) {
    this.driver = neo4j.driver(
      config.neo4jUri,
      neo4j.auth.basic(config.neo4jUsername, config.neo4jPassword)
    );
  }

  getSession(): Session {
    return this.driver.session();
  }

  async verifyConnectivity(): Promise<void> {
    await this.driver.verifyConnectivity();
  }

  async close(): Promise<void> {
    await this.driver.close();
  }
}
