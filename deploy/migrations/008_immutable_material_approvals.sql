-- Material approvals are durable evidence of an owner's decision. They are
-- append-only at the database layer, matching lifecycle ledger protections.
CREATE TRIGGER IF NOT EXISTS material_approvals_no_update
  BEFORE UPDATE ON material_approvals BEGIN SELECT RAISE(ABORT, 'material approvals are immutable'); END;
CREATE TRIGGER IF NOT EXISTS material_approvals_no_delete
  BEFORE DELETE ON material_approvals BEGIN SELECT RAISE(ABORT, 'material approvals are immutable'); END;
