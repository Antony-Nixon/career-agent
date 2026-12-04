-- Explicitly approved public ATS boards for read-only discovery.
CREATE TABLE IF NOT EXISTS source_catalog (
  tenant_id TEXT NOT NULL REFERENCES tenants(tenant_id),
  source_id TEXT NOT NULL,
  provider TEXT NOT NULL CHECK (provider IN ('greenhouse', 'lever', 'ashby')),
  board TEXT NOT NULL,
  display_name TEXT NOT NULL,
  enabled INTEGER NOT NULL DEFAULT 1 CHECK (enabled IN (0, 1)),
  created_at TEXT NOT NULL,
  PRIMARY KEY (tenant_id, source_id),
  UNIQUE (tenant_id, provider, board)
);
CREATE TABLE IF NOT EXISTS scan_runs (
  tenant_id TEXT NOT NULL REFERENCES tenants(tenant_id),
  scan_id TEXT NOT NULL,
  provider TEXT NOT NULL,
  board TEXT NOT NULL,
  started_at TEXT NOT NULL,
  completed_at TEXT,
  fetched_count INTEGER NOT NULL DEFAULT 0,
  imported_count INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL CHECK (status IN ('running', 'completed', 'failed')),
  error_message TEXT,
  PRIMARY KEY (tenant_id, scan_id)
);
CREATE INDEX IF NOT EXISTS scan_runs_recent ON scan_runs(tenant_id, completed_at DESC);
