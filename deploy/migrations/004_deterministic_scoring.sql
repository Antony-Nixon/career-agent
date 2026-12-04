CREATE TABLE IF NOT EXISTS job_scores (
  tenant_id TEXT NOT NULL REFERENCES tenants(tenant_id),
  job_id TEXT NOT NULL,
  score REAL NOT NULL CHECK (score >= 0 AND score <= 100),
  matched_json TEXT NOT NULL,
  missing_json TEXT NOT NULL,
  confidence REAL NOT NULL CHECK (confidence >= 0 AND confidence <= 1),
  rubric_version TEXT NOT NULL,
  evaluated_at TEXT NOT NULL,
  PRIMARY KEY (tenant_id, job_id),
  FOREIGN KEY (tenant_id, job_id) REFERENCES jobs(tenant_id, job_id)
);
CREATE INDEX IF NOT EXISTS job_scores_queue ON job_scores(tenant_id, score DESC);
