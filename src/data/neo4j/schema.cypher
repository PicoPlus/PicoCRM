// Tenant-aware constraints
CREATE CONSTRAINT tenant_id IF NOT EXISTS
FOR (t:Tenant) REQUIRE t.id IS UNIQUE;

CREATE CONSTRAINT contact_id IF NOT EXISTS
FOR (c:Contact) REQUIRE (c.tenantId, c.id) IS UNIQUE;

CREATE CONSTRAINT company_id IF NOT EXISTS
FOR (co:Company) REQUIRE (co.tenantId, co.id) IS UNIQUE;

CREATE CONSTRAINT deal_id IF NOT EXISTS
FOR (d:Deal) REQUIRE (d.tenantId, d.id) IS UNIQUE;

CREATE CONSTRAINT pipeline_id IF NOT EXISTS
FOR (p:Pipeline) REQUIRE (p.tenantId, p.id) IS UNIQUE;

// Core indexes
CREATE INDEX contact_email IF NOT EXISTS
FOR (c:Contact) ON (c.email);

CREATE INDEX deal_stage IF NOT EXISTS
FOR (d:Deal) ON (d.stage);
