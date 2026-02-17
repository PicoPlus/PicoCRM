# PicoCRM (Neo4j Skeleton)

A standalone CRM skeleton using **TypeScript + Node.js + Neo4j** with DDD-inspired layers and strict tenant isolation.

## Project Structure

- `src/domain` business entities, repository contracts, and guards
- `src/data` Neo4j driver/client, Cypher schema, repository implementations
- `src/services` application orchestration services
- `src/api` HTTP controller/router, DTOs, and JWT auth middleware
- `src/debug` runtime debug module + synthetic debug pass
- `src/analytics` graph analytics stubs
- `src/integrations` integration extension ports
- `src/cli` tenant bootstrap utility
- `src/ui` optional UI starter

## Quick Start

1. Copy `.env.example` to `.env` and set credentials.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run schema in Neo4j Browser from `src/data/neo4j/schema.cypher`.
4. Start API:
   ```bash
   npm run dev
   ```

## Auth (JWT)

Provide `Authorization: Bearer <token>` where payload includes:

```json
{
  "sub": "user-123",
  "tenantId": "tenant-abc",
  "roles": ["admin"],
  "exp": 4102444800
}
```

## API Endpoints

- `GET /health`
- `GET /contacts`
- `POST /contacts`
- `GET /companies`
- `POST /companies`
- `GET /deals?pipelineId=<id>`
- `POST /deals`
- `GET /activities`
- `POST /activities`
- `GET /pipelines`
- `POST /pipelines`

## Synthetic Debug Pass

```bash
npm run debug:synthetic
```

Detects:
- Neo4j connectivity issues
- Broken deal-pipeline relationship assumptions
- Query execution failures

## CLI Tenant Bootstrapping

```bash
npx tsx src/cli/createTenant.ts "Acme" "tenant-acme"
```
