-- Phase 2 hosted review artifacts. Public evidence and generated materials are
-- tenant-owned; material approvals bind to an immutable content hash.
CREATE TABLE IF NOT EXISTS job_evidence (
  tenant_id TEXT NOT NULL REFERENCES tenants(tenant_id),
  evidence_id TEXT NOT NULL,
  job_id TEXT NOT NULL,
  source_url TEXT NOT NULL,
  evidence_type TEXT NOT NULL DEFAULT 'public_job_listing',
  content_hash TEXT NOT NULL,
  content_excerpt TEXT NOT NULL DEFAULT '',
  captured_at TEXT NOT NULL,
  PRIMARY KEY (tenant_id, evidence_id),
  FOREIGN KEY (tenant_id, job_id) REFERENCES jobs(tenant_id, job_id),
  UNIQUE (tenant_id, job_id, content_hash)
);
CREATE INDEX IF NOT EXISTS job_evidence_job ON job_evidence(tenant_id, job_id, captured_at);

CREATE TABLE IF NOT EXISTS material_versions (
  tenant_id TEXT NOT NULL REFERENCES tenants(tenant_id),
  material_id TEXT NOT NULL,
  job_id TEXT NOT NULL,
  material_type TEXT NOT NULL CHECK (material_type IN ('cover_letter', 'tailored_resume', 'interview_prep')),
  version_no INTEGER NOT NULL,
  content_hash TEXT NOT NULL,
  content TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'review_required' CHECK (status IN ('review_required', 'approved', 'rejected')),
  generated_at TEXT NOT NULL,
  PRIMARY KEY (tenant_id, material_id),
  UNIQUE (tenant_id, job_id, material_type, version_no),
  FOREIGN KEY (tenant_id, job_id) REFERENCES jobs(tenant_id, job_id)
);
CREATE INDEX IF NOT EXISTS material_versions_job ON material_versions(tenant_id, job_id, material_type, version_no DESC);

CREATE TABLE IF NOT EXISTS material_approvals (
  tenant_id TEXT NOT NULL REFERENCES tenants(tenant_id),
  approval_id TEXT NOT NULL,
  material_id TEXT NOT NULL,
  content_hash TEXT NOT NULL,
  actor_id TEXT NOT NULL,
  approved_at TEXT NOT NULL,
  PRIMARY KEY (tenant_id, approval_id),
  UNIQUE (tenant_id, material_id, content_hash),
  FOREIGN KEY (tenant_id, material_id) REFERENCES material_versions(tenant_id, material_id)
);
CREATE INDEX IF NOT EXISTS material_approvals_material ON material_approvals(tenant_id, material_id, approved_at);
