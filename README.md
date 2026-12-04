# Career Agent

A self-hosted job-search workspace. Discover jobs from public boards, review fit and eligibility, prepare drafts, and track application progress in a private dashboard or local CLI.

Career Agent supports Greenhouse, Lever, and Ashby public boards. It uses rules for scoring and requires a human decision before recording an approval. It does not submit applications or send email. Setup uses standard tools and the commands below. An AI coding assistant is unnecessary.

## Choose your setup

| Feature | Prerequisites | Cost |
| --- | --- | --- |
| Local CLI, SQLite, sample jobs, and local review UI | Git and Python 3.11+ | Runs offline without an account |
| Hosted dashboard, private queue, and scheduled scanning | Cloudflare account, Workers and D1, Node.js 22+, npm, and Python 3.11+ for owner setup | Workers and D1 free plans can cover small personal deployments within their limits |
| Hosted cover letters, tailored resumes, and interview prep | Google AI Studio Gemini API key, a supported model, and your own resume JSON | Optional. Eligible models have free quotas that vary by model and region |
| Gmail job-alert ingestion | Gmail account, Google Cloud project with Gmail API enabled, Desktop OAuth client, and an OS credential store | Optional. This is a local read-only integration |

Check the current [Workers limits](https://developers.cloudflare.com/workers/platform/limits/), [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/), [Gemini pricing](https://ai.google.dev/gemini-api/docs/pricing), and [Gmail quickstart](https://developers.google.com/workspace/gmail/api/quickstart/python).

## 1. Try the local workflow

Clone this repository and open its root. Create a virtual environment and activate it.

```sh
python -m venv .venv
```

On macOS/Linux run `source .venv/bin/activate`. In Windows PowerShell run `.\.venv\Scripts\Activate.ps1`. Then run:

```sh
python -m pip install -e ".[dev]"
python -m pytest -q
career-agent init
career-agent import-jobs examples/jobs.json --source manual-example
career-agent score --roles "Automation Engineer"
career-agent queue --threshold 0
career-agent review-server
```

Open the localhost URL printed by the review server. The included data is synthetic. The installed `job-hunt-agent` command also works.

## 2. Deploy the dashboard to Cloudflare

1. Sign in with `npx wrangler@4 login`.
2. Copy `wrangler.example.toml` to `wrangler.toml` (`cp` on macOS/Linux or `Copy-Item` in PowerShell).
3. Run `npx wrangler@4 d1 create career-agent`. Paste the returned database ID into the private `wrangler.toml`, replacing the zero UUID. If you use a different database name, update both the config and commands below.
4. Apply the migrations and deploy from this repository root:

   ```sh
   npx wrangler@4 d1 migrations apply career-agent --remote
   npx wrangler@4 deploy
   ```

5. Generate a bootstrap secret with `python -c "import secrets; print(secrets.token_urlsafe(32))"`. Store it privately and paste it into the interactive prompt from `npx wrangler@4 secret put JARVIS_BOOTSTRAP_TOKEN`.
6. Use the exact HTTPS origin printed by Wrangler in the following command. The script prompts privately for the bootstrap secret and owner email. It prints a seven-day session token.

   ```sh
   python scripts/owner_session.py bootstrap https://YOUR-WORKER.YOUR-SUBDOMAIN.workers.dev
   ```

7. Store the session token in your password manager. Open your Worker URL and enter it in the dashboard. The **Workspace controls** panel lets you add official public boards, then run **Scan public boards**. Configured boards also scan every six hours. Your queue is empty until you add sources or import jobs.
8. Remove the one-time bootstrap secret with `npx wrangler@4 secret delete JARVIS_BOOTSTRAP_TOKEN`. To issue a replacement session after expiry or logout, run `python scripts/owner_session.py renew career-agent` from the deployment project. Supply the same `--tenant` and `--user` if you used custom IDs. This requires your Wrangler account and uses only the token hash in D1.

For a deployment check, open `/api/health` on your Worker and confirm that both values are `ok`. An unauthenticated request to `/api/jobs/queue` should return HTTP 401. The dashboard works on the Workers-provided HTTPS URL without buying a domain.

## 3. Enable Gemini drafting (optional)

1. Create your own [Gemini API key](https://ai.google.dev/gemini-api/docs/api-key) and run `npx wrangler@4 secret put GEMINI_API_KEY`. Paste the key at the prompt.
2. Copy [the example resume](examples/master_resume.example.json) to a file outside the repository. Replace its contents with verified facts and leave unnecessary contact fields blank. Run `npx wrangler@4 secret put JARVIS_MASTER_RESUME_JSON` and paste the JSON as a single line. Keep the example untouched.
3. If the default model is unavailable to your key, set `GEMINI_MODEL` under `[vars]` in your private Wrangler config to a supported text model and redeploy. The model needs structured JSON output for resume selection. Check [available models](https://ai.google.dev/gemini-api/docs/models) and free-tier eligibility.
4. In a job card, open **Show full details**, choose a material type, and select **Generate material**. Review the result before using it. **Email preview** displays the saved cover letter locally in the dashboard.

When you generate hosted material, the Worker sends the listing and configured resume JSON to Gemini. Review [Google’s terms and data handling](https://ai.google.dev/gemini-api/terms) before entering real data. You can keep Gemini disabled and use local drafting. A busy provider or exhausted quota leaves the draft unsaved.

## 4. Connect Gmail for local job alerts (optional)

Enable the Gmail API in your Google Cloud project, configure OAuth consent, and add your mailbox as a test user if your project is in testing. Create a **Desktop app** OAuth client and store its downloaded JSON outside this repository. Refer to the [Gmail Python quickstart](https://developers.google.com/workspace/gmail/api/quickstart/python).

```sh
python -m pip install -e ".[gmail]"
career-agent profile-init my-profile --master-resume /path/to/your-resume.json
career-agent --profile my-profile gmail-authorize --credentials /path/to/your-oauth-client.json
career-agent --profile my-profile gmail-status
career-agent --profile my-profile gmail-scan-alerts
```

The browser consent flow requests `gmail.readonly`. An OS keyring stores the token locally. The OAuth client, mailbox, and local SQLite database are separate from your hosted Worker. Use `career-agent --profile my-profile gmail-disconnect` to remove the local credential.

## Project layout

- `src/job_hunt_agent/` builds the local CLI, scoring, storage, and review workflow.
- `deploy/cloudflare/` contains the Worker API. `deploy/web/` contains the dashboard. `deploy/migrations/` contains D1 migrations.
- `examples/` contains synthetic jobs and a resume schema example.
- `scripts/` contains account setup, smoke checks, and an optional local-to-hosted job import.
- `tests/` covers the local workflow and hosted contracts.

Keep private resumes, database files, OAuth JSON, API keys, session tokens, production configuration, and generated drafts outside version control. Tests use synthetic fixtures. A software license has not been selected.
