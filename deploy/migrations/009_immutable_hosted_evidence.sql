-- Captured public evidence is provenance. Preserve the original source,
-- excerpt, and content hash; later review belongs in evidence_reviews.
CREATE TRIGGER IF NOT EXISTS job_evidence_no_update
  BEFORE UPDATE ON job_evidence BEGIN SELECT RAISE(ABORT, 'captured evidence is immutable'); END;
CREATE TRIGGER IF NOT EXISTS job_evidence_no_delete
  BEFORE DELETE ON job_evidence BEGIN SELECT RAISE(ABORT, 'captured evidence is immutable'); END;
