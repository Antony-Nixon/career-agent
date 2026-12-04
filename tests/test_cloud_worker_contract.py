from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
WORKER = (ROOT / "deploy" / "cloudflare" / "worker.js").read_text(encoding="utf-8")
FOUNDATION = (ROOT / "deploy" / "migrations" / "001_cloud_foundation.sql").read_text(encoding="utf-8")


def test_worker_keeps_sensitive_routes_authenticated_and_tenant_scoped():
    assert "const user = await identity(request, env);" in WORKER
    assert "WHERE j.tenant_id = ?" in WORKER
    assert "WHERE tenant_id = ? AND job_id = ?" in WORKER
    assert "UPDATE sessions SET revoked_at" in WORKER
    assert "scheme.toLowerCase() !== 'bearer'" in WORKER
    assert "bootstrapAllowed(request)" in WORKER
    assert "too many bootstrap attempts" in WORKER
    assert "bootstrapAttempts.delete(bucketKey)" in WORKER
    assert "bodyLimitFor" in WORKER
    assert "request body too large" in WORKER
    assert "{ error: 'request body too large' }, 413" in WORKER
    assert "SELECT 1 AS ok" in WORKER
    assert "database: 'unavailable'" in WORKER


def test_hosted_sensitive_tables_keep_explicit_tenant_predicates():
    sensitive_snippets = [
        "FROM jobs WHERE tenant_id = ?",
        "FROM job_evidence WHERE tenant_id = ?",
        "FROM material_versions WHERE tenant_id = ?",
        "FROM application_cases WHERE tenant_id = ?",
        "FROM scan_runs WHERE tenant_id = ?",
        "FROM source_catalog WHERE tenant_id = ?",
        "FROM lifecycle_events WHERE tenant_id = ?",
    ]
    for snippet in sensitive_snippets:
        assert snippet in WORKER, snippet
    assert "WHERE j.tenant_id = ?" in WORKER
    assert "WHERE e.tenant_id = ?" in WORKER


def test_public_scanner_supports_approved_ats_and_records_scan_runs():
    migration = (ROOT / "deploy" / "migrations" / "007_public_source_catalog.sql").read_text(encoding="utf-8")
    wrangler = (ROOT / "wrangler.example.toml").read_text(encoding="utf-8")
    assert "provider IN ('greenhouse', 'lever', 'ashby')" in migration
    assert "CREATE TABLE IF NOT EXISTS scan_runs" in migration
    assert "boards-api.greenhouse.io" in WORKER
    assert "api.lever.co" in WORKER
    assert "api.ashbyhq.com" in WORKER
    assert "attempt < 2" in WORKER
    assert "new AbortController()" in WORKER
    assert "controller.abort(), 20000" in WORKER
    assert "signal: controller.signal" in WORKER
    assert "returned HTTP" in WORKER
    assert "async scheduled" in WORKER
    assert "0 */6 * * *" in wrangler
    assert "POST' && url.pathname === '/api/scans/run'" in WORKER
    assert "scan already in progress" in WORKER
    assert "scanInProgress(env, tenant.tenant_id)" in WORKER
    assert "let imported = 0;" in WORKER
    assert "known.add(job.job_id)" in WORKER
    assert "imported_count = ?, evidence_count = ?, status" in WORKER
    assert "stale scan recovered after timeout" in WORKER
    assert "30 * 60 * 1000" in WORKER
    assert "url.pathname === '/api/source-catalog'" in WORKER
    assert "FROM source_catalog WHERE tenant_id = ?" in WORKER
    assert "invalid public board catalog entry" in WORKER
    assert "[A-Za-z0-9_-]{1,50}" in WORKER
    assert "POST' && url.pathname === '/api/source-catalog'" in WORKER
    assert "source-catalog\\/[^/]+\\/disable" in WORKER


def test_scoring_flags_hard_public_listing_constraints():
    migration = (ROOT / "deploy" / "migrations" / "012_score_eligibility_flags.sql").read_text(encoding="utf-8")
    assert "eligibility_json" in migration
    assert "Location restricted to Brazil" in WORKER
    assert "Senior or leadership scope" in WORKER
    assert "Role family outside current automation/RevOps target" in WORKER
    assert "Unverified placeholder source" in WORKER
    assert "(?:[a-z0-9-]+\\.)*example\\.com" in WORKER
    assert "cloud-keyword-v3-calibrated" in WORKER
    assert "Requires 3–5+ years of experience" in WORKER
    assert "cloud-keyword-v3-calibrated" in WORKER
    assert "s.eligibility_json" in WORKER


def test_owner_can_recalibrate_existing_scores_without_importing_jobs():
    page = (ROOT / "deploy" / "web" / "index.html").read_text(encoding="utf-8")
    assert "recalibrateTenantScores" in WORKER
    assert "scores_recalibrated" in WORKER
    assert "'/api/scoring/recalibrate'" in WORKER
    assert "id=\"recalibrate\"" in page
    assert "'/api/scoring/recalibrate'" in page
    assert "ON CONFLICT(tenant_id, job_id) DO UPDATE SET score = excluded.score" in WORKER
    assert "sample?.score" in page


def test_worker_preserves_consequential_approval_gate():
    assert "input.status === 'submitted'" in WORKER
    assert "decision.decision !== 'approved'" in WORKER
    assert "submitted requires an approved job decision" in WORKER


def test_worker_records_bounded_application_status_reason_in_timeline():
    assert "const note = typeof input.note === 'string' ? input.note.slice(0, 2000) : ''" in WORKER
    assert "JSON.stringify({ status: input.status, note })" in WORKER
    assert "status: input.status, note, recorded: true" in WORKER


def test_scheduled_scans_capture_duplicate_safe_public_evidence():
    assert "const evidenceIds = []" in WORKER
    assert "FROM job_evidence WHERE tenant_id = ? AND evidence_id IN" in WORKER
    assert "INSERT OR IGNORE INTO job_evidence" in WORKER
    assert "evidence_captured" in WORKER
    assert "scheduled: true" in WORKER


def test_manual_evidence_import_rejects_hash_mismatch():
    assert "const computedHash = await contentHash(item.content_excerpt)" in WORKER
    assert "evidence content hash mismatch" in WORKER
    assert "const hash = computedHash" in WORKER


def test_evidence_review_reason_is_preserved_in_timeline_event():
    assert "const note = typeof input.note === 'string' ? input.note.slice(0, 2000) : ''" in WORKER
    assert "JSON.stringify({ evidence_id: evidenceId, decision: input.decision, note, content_hash: evidence.content_hash })" in WORKER
    assert "evidence_id: evidenceId, decision: input.decision, note, recorded: true" in WORKER


def test_worker_only_appends_lifecycle_events():
    assert "INSERT INTO lifecycle_events" in WORKER
    assert "UPDATE lifecycle_events" not in WORKER
    assert "DELETE FROM lifecycle_events" not in WORKER
    assert "lifecycle_events_no_update" in FOUNDATION
    assert "lifecycle_events_no_delete" in FOUNDATION


def test_worker_queue_returns_read_only_review_metadata():
    assert "matched_json" in WORKER
    assert "missing_json" in WORKER
    assert "application_status" in WORKER
    assert "d.note AS decision_note" in WORKER
    assert "j.job_id ASC LIMIT ? OFFSET ?" in WORKER
    assert "existingIds.add(job.job_id)" in WORKER
    assert "return json({ imported, received: input.jobs.length }, 201);" in WORKER
    assert "!validJobId(job.job_id)" in WORKER
    assert "!/^https?:\\/\\//i.test(job.source_url)" in WORKER
    assert "job.description.length > 50000" in WORKER
    assert "const jobId = decodeURIComponent(url.pathname.split('/')[3]);" in WORKER
    assert "decisions require a note" in WORKER
    assert "JSON.stringify({ decision: input.decision, note })" in WORKER


def test_worker_normalizes_d1_application_counts_before_summing():
    assert "Number(row.count) || 0" in WORKER
    assert "Number(count)" in WORKER


def test_review_timeline_renders_event_payloads_without_raw_html_injection():
    details = (ROOT / "deploy" / "web" / "review-details.js").read_text(encoding="utf-8")
    assert "JSON.parse(event.payload_json" in details
    assert "escapeHtml(payload)" in details


def test_review_cards_offer_read_only_full_job_details():
    details = (ROOT / "deploy" / "web" / "review-details.js").read_text(encoding="utf-8")
    assert "Decision: ${job.decision || 'pending'}" in details
    assert "Decision note: ${job.decision_note}" in details
    assert "Show full details" in details
    assert "fetch('/api/jobs/' + encodeURIComponent(job.job_id)" in details
    assert "full.location" in details
    assert "formatDescription(description)" in details
    assert "escapeHtml(line)" in details
    assert "Generate material" in details
    assert "Approve this exact draft" in details
    assert "materials/generate" in details
    assert "tailored_resume" in details
    assert "interview_prep" in details
    assert "Show evidence" in details
    assert "evidence-review" in details
    assert "evidence-decision" in details
    assert "application-status-type" in details
    assert "application-status-button" in details
    assert "/application'" in details
    assert "result.error || 'Status update failed'" in details
    assert "Evidence could not be loaded" in details
    assert ".catch(() => ({events: []}))" in details
    assert "Draft generation failed safely" in details
    assert "Approval unavailable; retry" in details
    assert "Email preview" in details
    assert "/email-draft" in details
    assert "sending disabled" in details
    assert "Copy email draft" in details
    assert "application-status-note" in details
    assert "note: applicationStatusNote.value.slice(0, 2000)" in details
    assert "evidence-review-note" in details
    assert "body: JSON.stringify({decision, note})" in details
    assert "Evidence: ${escapeHtml(job.evidence_count ?? 0)}" in details
    assert "Materials: ${escapeHtml(job.material_count ?? 0)}" in details
    assert "navigator.clipboard.writeText" in details
    assert "Saved drafts" in details
    assert "'/api/jobs/' + encodeURIComponent(job.job_id) + '/materials'" in details
    assert "const getToken = () => sessionStorage.getItem('jarvis_session_token') || ''" in details
    assert "if (!token) return;" in details
    assert "const enhance = ({detail: jobs})" in details


def test_worker_exposes_tenant_scoped_evidence_and_material_counts():
    assert "AS evidence_count" in WORKER
    assert "AS material_count" in WORKER
    assert "e.tenant_id = j.tenant_id AND e.job_id = j.job_id" in WORKER
    assert "m.tenant_id = j.tenant_id AND m.job_id = j.job_id" in WORKER


def test_scan_summary_and_dashboard_report_evidence_capture():
    page = (ROOT / "deploy" / "web" / "index.html").read_text(encoding="utf-8")
    assert "evidence_captured" in WORKER
    assert "evidence captured" in page


def test_scan_history_persists_per_board_evidence_count():
    migration = (ROOT / "deploy" / "migrations" / "011_scan_evidence_count.sql").read_text(encoding="utf-8")
    assert "ALTER TABLE scan_runs ADD COLUMN evidence_count" in migration
    assert "let captured = 0" in WORKER
    assert "evidence_count = ?" in WORKER
    assert "SELECT scan_id, provider, board, started_at, completed_at, fetched_count, imported_count, evidence_count" in WORKER
    assert "scan.evidence_count || 0" in (ROOT / "deploy" / "web" / "index.html").read_text(encoding="utf-8")


def test_source_disable_records_append_only_control_event():
    assert "SELECT enabled FROM source_catalog WHERE tenant_id = ? AND source_id = ?" in WORKER
    assert "UPDATE source_catalog SET enabled = 0" in WORKER
    assert "source_disabled" in WORKER
    assert "'source', sourceId" in WORKER
    assert "if (Number(prior.enabled) === 1)" in WORKER


def test_source_enable_records_only_catalog_state_transitions():
    assert "SELECT enabled FROM source_catalog WHERE tenant_id = ? AND source_id = ?" in WORKER
    assert "source_enabled" in WORKER
    assert "if (!prior || Number(prior.enabled) !== 1)" in WORKER


def test_worker_accepts_scanner_job_ids_without_relaxing_other_identifiers():
    assert "const validJobId = value => typeof value === 'string' && /^[a-z0-9][a-z0-9:_-]{1,127}$/i.test(value);" in WORKER
    assert "!validJobId(job.job_id)" in WORKER
    assert "!validJobId(item.job_id)" in WORKER
    assert "!validId(item.evidence_id)" in WORKER


def test_dashboard_exposes_read_only_application_pipeline():
    page = (ROOT / "deploy" / "web" / "index.html").read_text(encoding="utf-8")
    manifest = (ROOT / "deploy" / "web" / "manifest.webmanifest").read_text(encoding="utf-8")
    assert 'mobile-web-app-capable' in page
    assert 'apple-mobile-web-app-capable' in page
    assert 'icon.svg' in manifest
    assert (ROOT / "deploy" / "web" / "icon.svg").exists()
    assert 'aria-label="application pipeline"' in page
    assert "async function loadPipeline()" in page
    assert "apiBase+'/api/jobs'" in page
    assert "job.application_status" in page
    assert "Read-only lifecycle view" in page
    assert "document.querySelector('#pipeline').innerHTML='<p class=\"muted\">Connect privately" in page
    assert "apiBase+'/api/scans/run'" in page
    assert "Scan public boards" in page
    assert "apiBase+'/api/source-catalog'" in page
    assert "apiBase+'/api/scans'" in page
    assert "PUBLIC SCANS" in page
    assert "Hosted private workspace ready" in page
    assert "scan.error_message" in page
    assert "Scan partially complete" in page
    assert "result.failures" in page
    assert "catalog-provider" in page
    assert "catalog-add" in page
    assert "apiBase+'/api/source-catalog'" in page
    assert "catalog-chip" in page
    assert "data-disable-source" in page
    assert "#scan-status').textContent='Connect privately" in page
    assert "catalog-form" in page
    assert 'id="connect-status" class="muted" aria-live="polite"' in page
    assert 'id="scan-status" class="muted" aria-live="polite"' in page
    assert 'id="catalog-list" class="muted" aria-live="polite"' in page
    assert "Worker + D1 healthy" in page
    assert "Checking hosted health" in page
    assert "controller.abort(), 8000" in page
    assert "include-decided" in page
    assert "jarvis_include_decided" in page
    assert "include_decided=true" in page


def test_review_details_refreshes_scores_after_recalibration():
    page = (ROOT / "deploy" / "web" / "index.html").read_text(encoding="utf-8")
    details = (ROOT / "deploy" / "web" / "review-details.js").read_text(encoding="utf-8")
    assert "fetch(apiBase + '/api/jobs/queue?' + params, {headers, cache: 'no-store'})" in page
    assert "detail: jobs" in page
    assert "addEventListener('jarvis:queue-rendered', enhance)" in details
    assert "/api/jobs/queue" not in details


def test_worker_job_detail_and_timeline_are_consistent_for_unknown_jobs():
    assert "s.matched_json" in WORKER
    assert "a.status AS application_status" in WORKER
    assert "if (!job) return json({ error: 'job not found' }, 404);" in WORKER
    assert "ORDER BY sequence_no DESC LIMIT 200" in WORKER
    assert "truncated: result.results.length === 200" in WORKER


def test_decided_queue_revisit_is_opt_in():
    assert "url.searchParams.get('include_decided') === 'true'" in WORKER
    assert "include_decided=true" in (ROOT / "deploy" / "web" / "index.html").read_text(encoding="utf-8")


def test_phase_two_evidence_and_material_routes_are_tenant_scoped_and_review_gated():
    migration = (ROOT / "deploy" / "migrations" / "005_hosted_evidence_materials.sql").read_text(encoding="utf-8")
    assert "CREATE TABLE IF NOT EXISTS job_evidence" in migration
    assert "CREATE TABLE IF NOT EXISTS material_versions" in migration
    assert "CREATE TABLE IF NOT EXISTS material_approvals" in migration
    assert "content_hash" in migration
    assert "INSERT OR IGNORE INTO material_approvals" in WORKER
    assert "material_generated" in WORKER
    assert "evidence_captured" in WORKER
    assert "knownEvidence" in WORKER
    assert "if (!knownEvidence.has(item.evidence_id))" in WORKER
    assert "knownEvidence.add(item.evidence_id)" in WORKER
    assert "WHERE tenant_id = ? AND material_id = ?" in WORKER
    assert "material_type" in WORKER
    approval_integrity = (ROOT / "deploy" / "migrations" / "008_immutable_material_approvals.sql").read_text(encoding="utf-8")
    assert "material_approvals_no_update" in approval_integrity
    assert "material_approvals_no_delete" in approval_integrity
    evidence_integrity = (ROOT / "deploy" / "migrations" / "009_immutable_hosted_evidence.sql").read_text(encoding="utf-8")
    assert "job_evidence_no_update" in evidence_integrity
    assert "job_evidence_no_delete" in evidence_integrity
    material_integrity = (ROOT / "deploy" / "migrations" / "010_immutable_material_content.sql").read_text(encoding="utf-8")
    assert "material_versions_content_no_update" in material_integrity
    assert "material_versions_no_delete" in material_integrity
    review = (ROOT / "deploy" / "migrations" / "006_hosted_evidence_review.sql").read_text(encoding="utf-8")
    assert "CREATE TABLE IF NOT EXISTS evidence_reviews" in review
    assert "evidence_reviewed" in WORKER
    assert "invalid evidence decision" in WORKER
    assert "r.decision" in WORKER
    assert "email-draft" in WORKER
    assert "send_enabled: false" in WORKER
    assert "to: null" in WORKER


def test_hosted_smoke_check_is_read_only_and_does_not_persist_token():
    smoke = (ROOT / "scripts" / "verify_hosted_worker.ps1").read_text(encoding="utf-8")
    assert "Invoke-WebRequest" in smoke
    assert "Invoke-RestMethod" in smoke
    assert "-Method Post" not in smoke
    assert "Set-Content" not in smoke
    assert "Out-File" not in smoke
    assert "review-details.js" in smoke
    assert "/api/health" in smoke
    assert "health.status -ne 'ok'" in smoke
    assert "health.database -ne 'ok'" in smoke
    assert "Unauthenticated queue request unexpectedly succeeded" in smoke
    assert "instead of 401" in smoke
    assert "-TimeoutSec 20" in smoke
    assert "function Get-HostedRead" in smoke
    assert "-le 3" in smoke


def test_public_import_script_retries_transient_failures_without_persisting_token():
    script = (ROOT / "scripts" / "import_public_jobs.ps1").read_text(encoding="utf-8")
    assert "for ($attempt = 1; $attempt -le 3; $attempt++)" in script
    assert "Start-Sleep -Seconds $attempt" in script
    assert "-ne 429" in script
    assert "-TimeoutSec 30" in script
    assert "No local jobs to import." in script
    assert "Set-Content" not in script
    assert "Out-File" not in script


def test_private_profile_and_database_paths_are_ignored():
    ignore = (ROOT / ".gitignore").read_text(encoding="utf-8")
    assert "private/" in ignore
    assert "*.db" in ignore
    assert "*.sqlite" in ignore
    assert ".env" in ignore
