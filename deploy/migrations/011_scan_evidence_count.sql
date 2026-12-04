-- Persist provenance capture totals for both manual and scheduled scan history.
ALTER TABLE scan_runs ADD COLUMN evidence_count INTEGER NOT NULL DEFAULT 0;
