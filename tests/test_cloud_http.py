import json
import sqlite3
from pathlib import Path

from job_hunt_agent.cloud_auth import SessionStore
from job_hunt_agent.cloud_http import CloudApi


def setup_db():
    db = sqlite3.connect(":memory:")
    db.row_factory = sqlite3.Row
    db.executescript(Path("deploy/migrations/001_cloud_foundation.sql").read_text())
    db.execute("INSERT INTO tenants VALUES ('t1', 'now', 'active')")
    db.execute("INSERT INTO users VALUES ('u1', 't1', 'a@example.com', 'now')")
    db.commit()
    token = SessionStore(db).issue("u1", "t1")
    return db, {"authorization": f"Bearer {token}"}


def test_api_requires_auth_and_scopes_job_routes():
    db, headers = setup_db()
    api = CloudApi(db)
    assert api.handle("GET", "/api/jobs", {}).status == 401
    payload = {"job_id":"j1","title":"Automation Engineer","company_name":"Example","source_name":"fixture","source_url":"https://example.com/j1","description":"Python","raw_content_hash":"abc"}
    created = api.handle("POST", "/api/jobs", headers, json.dumps(payload).encode())
    assert created.status == 201
    jobs = api.handle("GET", "/api/jobs", headers)
    assert jobs.body["jobs"][0]["job_id"] == "j1"
    timeline = api.handle("GET", "/api/jobs/j1/timeline", headers)
    assert timeline.body["events"][0]["event_type"] == "discovered"


def test_api_rejects_invalid_json():
    db, headers = setup_db()
    assert CloudApi(db).handle("POST", "/api/jobs", headers, b"not-json").status == 400
