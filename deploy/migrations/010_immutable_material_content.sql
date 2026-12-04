-- A generated material's content identity is immutable. Status may transition
-- through review/approval, but the artifact and its provenance cannot change.
CREATE TRIGGER IF NOT EXISTS material_versions_content_no_update
  BEFORE UPDATE ON material_versions
  WHEN NEW.tenant_id != OLD.tenant_id
    OR NEW.material_id != OLD.material_id
    OR NEW.job_id != OLD.job_id
    OR NEW.material_type != OLD.material_type
    OR NEW.version_no != OLD.version_no
    OR NEW.content_hash != OLD.content_hash
    OR NEW.content != OLD.content
    OR NEW.generated_at != OLD.generated_at
  BEGIN SELECT RAISE(ABORT, 'material content identity is immutable'); END;
CREATE TRIGGER IF NOT EXISTS material_versions_no_delete
  BEFORE DELETE ON material_versions BEGIN SELECT RAISE(ABORT, 'material versions are immutable'); END;
