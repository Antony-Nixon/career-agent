-- Persist public-listing eligibility warnings alongside deterministic scores.
ALTER TABLE job_scores ADD COLUMN eligibility_json TEXT NOT NULL DEFAULT '[]';
