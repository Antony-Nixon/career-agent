-- Human review state for hosted public evidence. Evidence itself remains
-- immutable; this table records the owner's latest review decision separately.
CREATE TABLE IF NOT EXISTS evidence_reviews (
  tenant_id TEXT NOT NULL REFERENCES tenants(tenant_id),
  evidence_id TEXT NOT NULL,
  decision TEXT NOT NULL CHECK (decision IN ('approved', 'rejected', 'deferred')),
  note TEXT NOT NULL DEFAULT '',
  reviewed_by TEXT NOT NULL,
  reviewed_at TEXT NOT NULL,
  PRIMARY KEY (tenant_id, evidence_id),
  FOREIGN KEY (tenant_id, evidence_id) REFERENCES job_evidence(tenant_id, evidence_id)
);
CREATE INDEX IF NOT EXISTS evidence_reviews_tenant ON evidence_reviews(tenant_id, reviewed_at);
