import sqlite3
from pathlib import Path

from job_hunt_agent.cloud_schema import AppendOnlyLedger, LifecycleEvent


def connection(tmp_path: Path) -> sqlite3.Connection:
    db = sqlite3.connect(tmp_path / "cloud.db")
    db.row_factory = sqlite3.Row
    db.executescript(Path("deploy/migrations/001_cloud_foundation.sql").read_text())
    db.execute("INSERT INTO tenants VALUES ('t1', '2026-01-01T00:00:00+00:00', 'active')")
    db.commit()
    return db


def test_ledger_is_tenant_scoped_and_ordered(tmp_path):
    db = connection(tmp_path)
    ledger = AppendOnlyLedger(db)
    ledger.append(LifecycleEvent("t1", "u1", "discovered", "job", "j1", {"source": "ashby"}))
    ledger.append(LifecycleEvent("t1", "u1", "presented", "job", "j1", {"confidence": 0.8}))
    rows = ledger.for_subject("t1", "job", "j1")
    assert [row["event_type"] for row in rows] == ["discovered", "presented"]
    assert rows[0]["payload_json"] == '{"source":"ashby"}'


def test_ledger_rejects_mutation_and_invalid_ids(tmp_path):
    db = connection(tmp_path)
    ledger = AppendOnlyLedger(db)
    try:
        ledger.append(LifecycleEvent("../other", "u1", "x", "job", "j1", {}))
        raise AssertionError("invalid tenant id should fail")
    except ValueError:
        pass
    event_id = ledger.append(LifecycleEvent("t1", "u1", "x", "job", "j1", {}))
    try:
        db.execute("DELETE FROM lifecycle_events WHERE sequence_no = ?", (event_id,))
        raise AssertionError("ledger deletion should fail")
    except sqlite3.IntegrityError:
        pass
