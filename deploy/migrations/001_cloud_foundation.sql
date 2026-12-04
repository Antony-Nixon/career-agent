-- Phase 1 Cloudflare D1 contract.  All application-owned rows carry tenant_id.
-- lifecycle_events is append-only by API convention; no UPDATE/DELETE endpoint
-- is permitted for it.  The database trigger also protects it from mutation.

CREATE TABLE IF NOT EXISTS tenants (
  tenant_id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active'
);
CREATE TABLE IF NOT EXISTS users (
  user_id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(tenant_id),
  email TEXT NOT NULL,
  created_at TEXT NOT NULL,
  UNIQUE(tenant_id, email)
);
CREATE TABLE IF NOT EXISTS sessions (
  session_id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(user_id),
  tenant_id TEXT NOT NULL REFERENCES tenants(tenant_id),
  token_hash TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  revoked_at TEXT
);
CREATE INDEX IF NOT EXISTS sessions_lookup ON sessions(token_hash, expires_at);
CREATE TABLE IF NOT EXISTS jobs (
  tenant_id TEXT NOT NULL REFERENCES tenants(tenant_id),
  job_id TEXT NOT NULL,
  title TEXT NOT NULL,
  company_name TEXT NOT NULL,
  source_name TEXT NOT NULL,
  source_url TEXT NOT NULL,
  description TEXT NOT NULL,
  raw_content_hash TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY (tenant_id, job_id),
  UNIQUE (tenant_id, source_url, raw_content_hash)
);
CREATE TABLE IF NOT EXISTS application_cases (
  tenant_id TEXT NOT NULL REFERENCES tenants(tenant_id),
  job_id TEXT NOT NULL,
  status TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (tenant_id, job_id),
  FOREIGN KEY (tenant_id, job_id) REFERENCES jobs(tenant_id, job_id)
);
CREATE TABLE IF NOT EXISTS lifecycle_events (
  sequence_no INTEGER PRIMARY KEY AUTOINCREMENT,
  tenant_id TEXT NOT NULL REFERENCES tenants(tenant_id),
  actor_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  subject_type TEXT NOT NULL,
  subject_id TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  occurred_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS lifecycle_events_subject
  ON lifecycle_events(tenant_id, subject_type, subject_id, sequence_no);
CREATE TRIGGER IF NOT EXISTS lifecycle_events_no_update
  BEFORE UPDATE ON lifecycle_events BEGIN SELECT RAISE(ABORT, 'lifecycle_events is append-only'); END;
CREATE TRIGGER IF NOT EXISTS lifecycle_events_no_delete
  BEFORE DELETE ON lifecycle_events BEGIN SELECT RAISE(ABORT, 'lifecycle_events is append-only'); END;
