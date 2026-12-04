-- Hosted review decisions and lifecycle state. Every row remains tenant-owned.
CREATE TABLE IF NOT EXISTS job_decisions (
  tenant_id TEXT NOT NULL REFERENCES tenants(tenant_id),
  job_id TEXT NOT NULL,
  decision TEXT NOT NULL CHECK (decision IN ('approved', 'rejected', 'deferred')),
  note TEXT NOT NULL DEFAULT '',
  decided_at TEXT NOT NULL,
  PRIMARY KEY (tenant_id, job_id),
  FOREIGN KEY (tenant_id, job_id) REFERENCES jobs(tenant_id, job_id)
);
CREATE INDEX IF NOT EXISTS job_decisions_tenant ON job_decisions(tenant_id, decided_at);
