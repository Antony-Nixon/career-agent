(function () {
  const style = document.createElement('style');
  style.textContent = '.review-details{font-size:.9rem;line-height:1.45;margin-top:10px;padding:10px 0;border-top:1px solid #edf2f7}.review-details .job-meta{color:#486581;margin:8px 0 4px}.review-details .job-score{margin:6px 0;color:#102a43}.review-details .job-eligibility{margin:6px 0;padding:8px 10px;border-left:3px solid #ba3b3b;background:#fff5f5;color:#8a2020;font-size:.82rem}.review-details .job-status{font-size:.82rem;color:#486581;margin:4px 0}.review-details .job-summary{color:#627d98;margin:0 0 10px;max-width:68ch}.review-details .job-terms{font-size:.82rem;color:#627d98}.details-button,.evidence-button,.timeline-button,.material-button{padding:7px 10px;border:1px solid #bcccdc;border-radius:9px;background:#f8fafc;color:#102a43;margin:4px 6px 4px 0;font-size:.8rem;cursor:pointer}.details-button:hover,.evidence-button:hover,.timeline-button:hover,.material-button:hover{background:#eaf2fb}.material-type,.application-status-note,.evidence-review-note{padding:7px;border:1px solid #bcccdc;border-radius:9px;color:#102a43;background:white;font-size:.8rem}.application-status-note,.evidence-review-note{width:min(100%,360px);margin:4px 6px 4px 0}.job-full-detail,.evidence-review,.material-review{margin:8px 0;padding:10px;border-left:3px solid #2f80ed;background:#f8fafc;border-radius:0 8px 8px 0}.job-full-detail p,.evidence-review p,.material-review p{margin:4px 0;font-size:.82rem;color:#486581}.job-full-detail .description{white-space:pre-wrap;color:#334e68}.evidence-review>div{padding:8px 0;border-bottom:1px solid #d9e2ec}.evidence-review a{font-size:.8rem;color:#2f80ed}.evidence-review button,.approve-material{padding:5px 8px;margin:3px;border:1px solid #bcccdc;border-radius:7px;background:white;color:#334e68;font-size:.75rem;cursor:pointer}.material-review pre{white-space:pre-wrap;font:inherit;font-size:.82rem;color:#334e68;max-height:260px;overflow:auto}.timeline{margin-top:8px;border-left:2px solid #d9e2ec;padding-left:10px}.timeline div{font-size:.82rem;margin:6px 0}.timeline small{display:block;color:#829ab1}.timeline em{display:block;color:#486581;font-style:normal;margin-top:2px}';
  document.head.appendChild(style);
  const controlsStyle = document.createElement('style');
  controlsStyle.textContent = `.review-details .review-actions{display:grid;gap:12px;margin:16px 0}.review-details .action-panel{min-width:0;padding:14px;border:1px solid #d9e2ec;border-radius:14px;background:#f8fbff}.review-details .action-panel h3{margin:0 0 4px;font-size:.88rem;color:#102a43}.review-details .action-panel .action-help{margin:0 0 12px;font-size:.78rem;color:#627d98}.review-details .action-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.review-details .action-row>*{margin:0}.review-details .action-row button{min-height:40px;padding:9px 12px}.review-details .action-row select{min-height:40px;min-width:0;padding:8px 12px}.review-details .material-button{background:#164b75;color:#fff;border-color:#164b75}.review-details .action-row .saved-materials-button{background:#fff;color:#164b75;border:1px solid #bcccdc}.review-details .application-status-note{width:100%;max-width:none}.review-details .material-review,.review-details .saved-materials{min-width:0;overflow-wrap:anywhere}.review-details .material-review pre,.review-details .saved-materials pre{white-space:pre-wrap;overflow-wrap:anywhere;font:inherit;font-size:.85rem;line-height:1.65;background:#fff;border:1px solid #d9e2ec;border-radius:10px;padding:16px;max-height:420px;overflow:auto}.review-details .action-message{color:#8a2020;background:#fff5f5;border-left:3px solid #ba3b3b;padding:10px;border-radius:6px}@media(max-width:600px){.review-details .action-row{display:grid;grid-template-columns:1fr 1fr}.review-details .action-row>*{width:100%}.review-details .material-type{grid-column:1/-1}.review-details .action-row .application-status-type{grid-column:1/-1}.review-details .action-panel{padding:12px}}@media(max-width:380px){.review-details .action-row{grid-template-columns:1fr}}`;
  document.head.appendChild(controlsStyle);
  const getToken = () => sessionStorage.getItem('jarvis_session_token') || '';
  const escapeHtml = value => String(value || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function summarizeRole(description) {
    const section = /(?:^|\s)(?:what you(?:['’]ll| will) do|key responsibilities|your responsibilities|responsibilities|what you(?:['’]ll| will) bring|what we(?:['’]re| are) looking for|minimum qualifications|qualifications|requirements|about us|benefits|compensation)(?=\s|:|$)/gi;
    const duty = /^(?:you\s*(?:(?:['’]ll)|will)\s+)?(?:build|design|develop|implement|manage|lead|deliver|maintain|own|support|automate|operate|create|analy[sz]e|partner|document|drive|work|improve|integrate|collaborate|configure|deploy|troubleshoot)\b/i;
    const skill = /\b(?:years?\s+(?:of\s+)?experience|experience (?:with|in)|proficiency|proficient|required|must have|hands-on|strong (?:knowledge|skills|understanding|SQL))\b/i;
    const generic = /\b(?:we (?:are|were) (?:a|an|the|hiring)|our mission|we use|trusted by|equal opportunity|accommodations|privacy policy|salary range|fully remote|remote and global|across the Americas|we offer|we believe|we(?:['’]re| are) looking)\b/i;
    const text = String(description || '').replace(/\p{Extended_Pictographic}/gu, ' ');
    const sections = text.replace(section, match => '\n\n' + match.trim() + ': ').split(/\n\n+/);
    const candidates = {Role: new Set(), Requirements: new Set()};
    for (const part of sections) {
      const heading = part.match(/^[^:]{3,45}:/)?.[0] || '';
      if (/^(?:about us|benefits|compensation)/i.test(heading)) continue;
      const inRequirements = /bring|looking for|qualifications|requirements/i.test(heading);
      const inResponsibilities = /you.+ do|responsibilities/i.test(heading);
      const body = inRequirements || inResponsibilities ? part.slice(heading.length).replace(/^\s*:+/, '') : part;
      const lines = body.split(/\n|\s[•●]\s|(?<=[.!?])\s+(?=[A-Z])|;\s+/);
      for (const line of lines) {
        const passage = line.replace(/^[\s•*–-]+/, '').replace(/\s+/g, ' ').trim();
        if (generic.test(passage) || passage.length < 22) continue;
        const label = skill.test(passage) || inRequirements ? 'Requirements' : duty.test(passage) || inResponsibilities ? 'Role' : null;
        if (!label) continue;
        const concise = passage.replace(/^you\s*(?:(?:['’]ll)|will)\s+/i, '');
        const clause = concise.length <= 145 ? concise : concise.split(/,\s+|\s+\b(?:while|so that)\b/i)[0];
        if (clause.length < 22 || clause.length > 145) continue;
        candidates[label].add(clause[0].toUpperCase() + clause.slice(1).replace(/[.!]+$/, ''));
      }
    }
    const [role, secondRole, thirdRole] = [...candidates.Role].slice(0, 3).map(line => ['Role', line]);
    const [requirement, secondRequirement, thirdRequirement] = [...candidates.Requirements].slice(0, 3).map(line => ['Requirements', line]);
    return [role, requirement, secondRole, secondRequirement, thirdRole, thirdRequirement]
      .filter(Boolean).slice(0, 3);
  }
  function formatDescription(description) {
    const headings = [
      ['Role overview', /job summary|role overview|about the role|position overview|the opportunity/i],
      ['Responsibilities', /key responsibilities|primary responsibilities|your responsibilities|responsibilities|what you(?:['’]ll| will) (?:do|own|lead)/i],
      ['Requirements', /minimum qualifications|required qualifications|minimum requirements|qualifications|what you(?:['’]ll| will) bring|what we(?:['’]re| are) looking for|requirements/i],
      ['Preferred qualifications', /preferred qualifications|preferred requirements|nice to have|bonus points/i],
      ['About the company', /about us|about the company|who we are/i],
      ['Benefits and compensation', /benefits and compensation|compensation and benefits|what we offer|perks and benefits|benefits|salary range|compensation/i],
      ['Hiring process', /hiring process|interview process|how to apply/i],
      ['Equal opportunity', /equal employment opportunity|equal opportunity statement|equal opportunity employer/i],
    ];
    // Match headings at structural boundaries or when the source uses standalone uppercase headings.
    const headingPattern = new RegExp(`(^|[.!?][ \\t]+|\\n+|[ \\t]+)(${headings.map(([, pattern]) => pattern.source).join('|')})(?=\\s|:|$)`, 'gi');
    const source = description.replace(/\r\n?/g, '\n').replace(/\p{Extended_Pictographic}/gu, '').trim();
    const sections = [];
    let label = 'Overview';
    let start = 0;
    for (const match of source.matchAll(headingPattern)) {
      const [, boundary, heading] = match;
      const suffix = source.slice(match.index + match[0].length);
      if (/^equal opportunity employer$/i.test(heading) && !/^\s*:/.test(suffix)) continue;
      const titleCase = heading[0] === heading[0].toUpperCase();
      const uppercase = heading === heading.toUpperCase();
      const colon = /^\s*:/.test(suffix);
      const lineStart = !boundary || boundary.includes('\n');
      const sentenceBoundary = /^[.!?]/.test(boundary);
      if (!lineStart && !uppercase && !(titleCase && (colon || sentenceBoundary)) && !colon) continue;
      sections.push([label, source.slice(start, match.index + boundary.length)]);
      label = headings.find(([, pattern]) => pattern.test(heading))[0];
      start = match.index + match[0].length;
    }
    sections.push([label, source.slice(start)]);
    const sentenceBoundary = /(?<!\b(?:e\.g|i\.e|Mr|Ms|Dr|U\.S|U\.K|etc))(?<=[.!?])\s+(?=[A-Z0-9])/i;
    const markup = sections.map(([heading, section]) => {
      const text = section.replace(/^\s*[:–—-]?\s*/, '').trim();
      if (!text) return '';
      const lines = text.split(/\n+|\s[•●▪]\s*|\s+-\s+(?=[A-Z0-9])/).flatMap(line => {
        const clean = line.replace(/^\s*[•●▪-]\s+/, '').trim();
        return clean.split(sentenceBoundary).map(item => item.trim()).filter(Boolean);
      });
      const groups = [{title: '', bullets: []}];
      for (const line of lines) {
        if (/^[A-Z][A-Z0-9 &/–-]{5,64}$/.test(line) && / /.test(line)) {
          groups.push({title: line, bullets: []});
        } else {
          groups.at(-1).bullets.push(line);
        }
      }
      const body = groups.map(({title, bullets}) =>
        (title ? `<h4>${escapeHtml(title)}</h4>` : '') +
        (bullets.length ? `<ul>${bullets.map(line => `<li>${escapeHtml(line)}</li>`).join('')}</ul>` : '')
      ).join('');
      return `<section class="description-section"><h3>${escapeHtml(heading)}</h3>${body}</section>`;
    }).join('');
    return markup || '<p>No description supplied.</p>';
  }
  const enhance = ({detail: jobs}) => {
    const token = getToken();
    if (!token) return;
    const cards = new Map(Array.from(document.querySelectorAll('.job-card'), card => [card.dataset.jobId, card]));
    jobs.forEach(job => {
      const card = cards.get(job.job_id);
      if (!card || card.querySelector('.review-details')) return;
      const meta = [job.location, job.work_mode, job.employment_type]
        .filter(Boolean)
        .filter((value, index, values) => values.findIndex(other => other.toLowerCase() === value.toLowerCase()) === index)
        .map(value => value.replace(/^fulltime$/i, 'Full-time'))
        .join(' · ');
      const summary = summarizeRole(job.description);
      const numericScore = job.score == null ? NaN : Number(job.score);
      const numericConfidence = job.confidence == null ? NaN : Number(job.confidence);
      const score = Number.isFinite(numericScore) ? `${Math.round(numericScore)}/100` : 'Not scored yet';
      const confidence = Number.isFinite(numericConfidence) ? ` · ${Math.round(numericConfidence * 100)}% confidence` : '';
      let matched = [];
      let missing = [];
      let eligibility = [];
      try { matched = JSON.parse(job.matched_json || '[]'); missing = JSON.parse(job.missing_json || '[]'); eligibility = JSON.parse(job.eligibility_json || '[]'); } catch (_) {}
      const details = document.createElement('div');
      details.className = 'review-details';
      details.innerHTML = `<p class="job-meta"><b>${escapeHtml(meta)}</b></p><p class="job-score"><b>Triage score: ${escapeHtml(score)}</b>${escapeHtml(confidence)}</p>${eligibility.length ? `<p class="job-eligibility"><b>Eligibility flags:</b> ${escapeHtml(eligibility.join(' · '))}</p>` : ''}<p class="job-status">Application: ${escapeHtml(job.application_status || 'not started')}${job.application_updated_at ? ' · updated ' + escapeHtml(job.application_updated_at) : ''}</p><p class="job-status">Evidence: ${escapeHtml(job.evidence_count ?? 0)} · Materials: ${escapeHtml(job.material_count ?? 0)}</p>${summary.length ? `<ul class="job-summary">${summary.map(([label, line]) => `<li><b>${escapeHtml(label)}</b> · ${escapeHtml(line)}</li>`).join('')}</ul>` : '<p class="job-summary">See full details for the role description.</p>'}<p class="job-terms">Matched: ${escapeHtml(matched.join(', ') || 'none')} · Missing target terms: ${escapeHtml(missing.join(', ') || 'none')}</p><button class="details-button" type="button">Show full details</button><button class="evidence-button" type="button">Show evidence</button><select class="material-type" aria-label="Material type"><option value="cover_letter">Cover letter</option><option value="tailored_resume">Tailored resume</option><option value="interview_prep">Interview prep</option></select><button class="material-button" type="button">Generate material</button><button class="saved-materials-button" type="button">View saved materials</button><select class="application-status-type" aria-label="Application status"><option value="review_required">Review required</option><option value="draft_ready">Draft ready</option><option value="approved">Approved</option><option value="submitted">Submitted</option><option value="interview">Interview</option><option value="rejected">Rejected</option><option value="withdrawn">Withdrawn</option></select><input class="application-status-note" aria-label="Reason for application status" maxlength="2000" placeholder="Optional reason for this status"><button class="application-status-button" type="button">Record status</button><button class="timeline-button" type="button">Show timeline</button><div class="job-full-detail" hidden></div><div class="evidence-review" hidden></div><div class="material-review" hidden></div><div class="saved-materials" hidden></div><div class="timeline" hidden></div>`;
      const decisionStatus = details.querySelector('.job-status');
      if (decisionStatus) decisionStatus.textContent = `Decision: ${job.decision || 'pending'} · ${decisionStatus.textContent}`;
      if (job.decision_note) { const note = document.createElement('p'); note.className = 'job-status'; note.textContent = `Decision note: ${job.decision_note}`; details.insertBefore(note, details.querySelector('.job-summary')); }
      const fullButton = details.querySelector('.details-button');
      const fullDetail = details.querySelector('.job-full-detail');
      fullButton.setAttribute('aria-haspopup', 'dialog');
      fullButton.onclick = async () => {
        dialog.showModal();
        if (!fullDetail.hidden) return;
        const render = full => {
          const description = typeof full.description === 'string' ? full.description : '';
          fullDetail.innerHTML = `<p><b>Location:</b> ${escapeHtml(full.location || 'not specified')} · <b>Work mode:</b> ${escapeHtml(full.work_mode || 'not specified')} · <b>Employment:</b> ${escapeHtml(full.employment_type || 'not specified')}</p><p><b>Retrieved:</b> ${escapeHtml(full.retrieved_at || 'not specified')}</p><div class="description">${formatDescription(description)}</div>`;
          fullDetail.hidden = false;
        };
        render(job);
        try {
          const response = await fetch('/api/jobs/' + encodeURIComponent(job.job_id), {headers: {Authorization: 'Bearer ' + token}});
          if (response.ok) {
            const {job: full} = await response.json();
            if (full) render(full);
          }
        } catch {
          // Keep the full description already available from the queue.
        }
      };
      const materialButton = details.querySelector('.material-button');
      const materialType = details.querySelector('.material-type');
      const materialReview = details.querySelector('.material-review');
      const downloadResume = async (materialId, button) => {
        button.disabled = true;
        try {
          const response = await fetch('/api/materials/' + encodeURIComponent(materialId) + '/download', {headers: {Authorization: 'Bearer ' + token}});
          if (!response.ok) throw new Error('Download failed');
          const url = URL.createObjectURL(await response.blob());
          const link = document.createElement('a'); link.href = url; link.download = 'tailored-resume.pdf'; document.body.appendChild(link); link.click(); link.remove();
          setTimeout(() => URL.revokeObjectURL(url), 30000);
        } catch (_) { button.textContent = 'Download failed; retry'; }
        finally { button.disabled = false; }
      };
      const emailButton = document.createElement('button'); emailButton.className = 'material-button'; emailButton.type = 'button'; emailButton.textContent = 'Preview email draft'; details.insertBefore(emailButton, details.querySelector('.saved-materials-button'));
      const dialog = document.createElement('dialog');
      dialog.className = 'job-dialog';
      const headingId = `job-dialog-${encodeURIComponent(job.job_id)}`;
      dialog.setAttribute('aria-labelledby', headingId);
      dialog.innerHTML = `<div class="job-dialog-heading"><div><h2 id="${escapeHtml(headingId)}">${escapeHtml(job.title)}</h2><p class="job-company">${escapeHtml(job.company_name)}</p></div><button type="button" class="job-dialog-close" autofocus aria-label="Close job details">×</button></div><div class="job-dialog-body"></div>`;
      dialog.querySelector('.job-dialog-close').onclick = () => dialog.close();
      const actionArea = document.createElement('div'); actionArea.className = 'review-actions';
      const panel = (heading, selectors) => {
        const section = document.createElement('section');
        section.className = 'action-panel';
        section.innerHTML = `<h3>${heading}</h3><div class="action-row"></div>`;
        section.querySelector('.action-row').append(...selectors.map(selector => details.querySelector(selector)));
        actionArea.appendChild(section);
        return section;
      };
      panel('Evidence & timeline', ['.evidence-button', '.timeline-button']);
      emailButton.classList.add('secondary-action');
      emailButton.textContent = 'Email preview';
      const savedButton = details.querySelector('.saved-materials-button');
      savedButton.textContent = 'Saved drafts';
      const draftPanel = panel('Application drafts', ['.material-type', '.material-button:not(.secondary-action)', '.saved-materials-button', '.secondary-action']);
      draftPanel.append(materialReview, details.querySelector('.saved-materials'));
      const statusPanel = panel('Application progress', ['.application-status-type', '.application-status-button']);
      statusPanel.appendChild(details.querySelector('.application-status-note'));
      const listing = document.createElement('div');
      listing.append(fullDetail, ...details.querySelectorAll('.job-status, .job-terms'));
      const jobTools = document.createElement('div');
      jobTools.append(actionArea, ...details.querySelectorAll('.evidence-review, .timeline'));
      dialog.querySelector('.job-dialog-body').append(listing, jobTools);
      details.appendChild(dialog);
      emailButton.onclick = async () => { emailButton.disabled = true; try { const response = await fetch('/api/jobs/' + encodeURIComponent(job.job_id) + '/email-draft', {headers: {Authorization: 'Bearer ' + token}}); const draft = response.ok ? await response.json() : {}; if (!draft.subject) { emailButton.textContent = 'Email preview unavailable'; return; } materialReview.innerHTML = `<p><b>Review-required email preview</b> · sending disabled · recipient empty</p><p><b>Subject:</b> ${escapeHtml(draft.subject)}</p><pre>${escapeHtml(draft.body)}</pre><button class="copy-email-button" type="button">Copy email draft</button>`; materialReview.hidden = false; materialReview.querySelector('.copy-email-button').onclick = async () => { try { await navigator.clipboard.writeText(`Subject: ${draft.subject}\n\n${draft.body}`); materialReview.querySelector('.copy-email-button').textContent = 'Copied locally'; } catch (_) { materialReview.querySelector('.copy-email-button').textContent = 'Copy unavailable'; } }; } catch (_) { emailButton.textContent = 'Email preview unavailable'; } finally { emailButton.disabled = false; } };
      materialButton.onclick = async () => {
        materialButton.disabled = true;
        materialReview.classList.remove('action-message');
        materialReview.setAttribute('role', 'status');
        materialReview.textContent = 'Generating draft…';
        materialReview.hidden = false;
        try {
          const response = await fetch('/api/jobs/' + encodeURIComponent(job.job_id) + '/materials/generate', {method: 'POST', headers: {'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json'}, body: JSON.stringify({material_type: materialType.value})});
          const result = await response.json().catch(() => ({}));
          const material = result.material;
          if (!response.ok || !material) { materialReview.classList.add('action-message'); materialReview.textContent = result.error || `Draft generation failed (HTTP ${response.status}). Please try again; if it continues, the hosted service needs checking.`; materialReview.hidden = false; return; }
          materialReview.classList.remove('action-message');
          materialReview.innerHTML = `<p><b>Review-required draft v${escapeHtml(material.version_no)}</b> · hash ${escapeHtml(material.content_hash)}</p><pre>${escapeHtml(material.content)}</pre>${material.material_type === 'tailored_resume' ? '<button class="download-resume" type="button">Download resume PDF</button>' : ''}<button class="approve-material" type="button">Approve this exact draft</button>`;
          materialReview.hidden = false;
          const downloadButton = materialReview.querySelector('.download-resume');
          if (downloadButton) downloadButton.onclick = () => downloadResume(material.material_id, downloadButton);
          materialReview.querySelector('.approve-material').onclick = async () => {
            try { const approved = await fetch('/api/materials/' + encodeURIComponent(material.material_id) + '/approve', {method: 'POST', headers: {Authorization: 'Bearer ' + token}}); materialReview.querySelector('.approve-material').textContent = approved.ok ? 'Approved exact draft' : 'Approval failed'; } catch (_) { materialReview.querySelector('.approve-material').textContent = 'Approval unavailable; retry'; }
          };
        } catch (error) {
          materialReview.classList.add('action-message');
          materialReview.textContent = 'Draft generation failed safely. Check the session and try again.';
          materialReview.hidden = false;
        } finally { materialButton.disabled = false; }
      };
      const evidenceButton = details.querySelector('.evidence-button');
      const evidenceReview = details.querySelector('.evidence-review');
      evidenceButton.onclick = async () => {
        if (!evidenceReview.hidden) { evidenceReview.hidden = true; evidenceButton.textContent = 'Show evidence'; return; }
        let result = {evidence: []};
        try { const response = await fetch('/api/jobs/' + encodeURIComponent(job.job_id) + '/evidence', {headers: {Authorization: 'Bearer ' + token}}); result = response.ok ? await response.json() : result; } catch (_) { evidenceReview.innerHTML = '<p>Evidence could not be loaded. Check the session and try again.</p>'; evidenceReview.hidden = false; return; }
        evidenceReview.innerHTML = (result.evidence || []).map(item => `<div><p><b>${escapeHtml(item.evidence_type)}</b> · ${escapeHtml(item.decision || 'unreviewed')}</p><a href="${escapeHtml(item.source_url)}" target="_blank" rel="noreferrer">Open evidence source</a><p>${escapeHtml(item.content_excerpt.slice(0, 600))}</p><input class="evidence-review-note" aria-label="Reason for evidence decision" maxlength="2000" placeholder="Optional review reason"><button data-evidence="${escapeHtml(item.evidence_id)}" data-evidence-decision="approved">Approve evidence</button><button data-evidence="${escapeHtml(item.evidence_id)}" data-evidence-decision="deferred">Defer evidence</button><button data-evidence="${escapeHtml(item.evidence_id)}" data-evidence-decision="rejected">Reject evidence</button></div>`).join('') || '<p>No hosted evidence captured.</p>';
        evidenceReview.querySelectorAll('[data-evidence-decision]').forEach(button => button.onclick = async () => { const decision = button.dataset.evidenceDecision; const note = button.parentElement.querySelector('.evidence-review-note').value.slice(0, 2000); const saved = await fetch('/api/evidence/' + encodeURIComponent(button.dataset.evidence) + '/decision', {method: 'POST', headers: {'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json'}, body: JSON.stringify({decision, note})}); if (saved.ok) button.parentElement.querySelector('p').innerHTML = `<b>evidence</b> · ${escapeHtml(decision)}${note ? ' · ' + escapeHtml(note) : ''}`; });
        evidenceReview.hidden = false; evidenceButton.textContent = 'Hide evidence';
      };
      const applicationStatusButton = details.querySelector('.application-status-button');
      const applicationStatusType = details.querySelector('.application-status-type');
      const applicationStatusNote = details.querySelector('.application-status-note');
      applicationStatusButton.onclick = async () => {
        applicationStatusButton.disabled = true;
        const response = await fetch('/api/jobs/' + encodeURIComponent(job.job_id) + '/application', {method: 'POST', headers: {'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json'}, body: JSON.stringify({status: applicationStatusType.value, note: applicationStatusNote.value.slice(0, 2000)})});
        const result = response.ok ? {} : await response.json().catch(() => ({}));
        applicationStatusButton.textContent = response.ok ? 'Status recorded' : (result.error || 'Status update failed');
        applicationStatusButton.disabled = false;
      };
      const savedMaterialsButton = details.querySelector('.saved-materials-button');
      const savedMaterials = details.querySelector('.saved-materials');
      savedMaterialsButton.onclick = async () => {
        if (!savedMaterials.hidden) { savedMaterials.hidden = true; savedMaterialsButton.textContent = 'View saved materials'; return; }
        try { const response = await fetch('/api/jobs/' + encodeURIComponent(job.job_id) + '/materials', {headers: {Authorization: 'Bearer ' + token}}); const result = response.ok ? await response.json() : {materials: []}; savedMaterials.innerHTML = (result.materials || []).map(item => `<div><b>${escapeHtml(item.material_type)} v${escapeHtml(item.version_no)}</b> · ${escapeHtml(item.status)} · ${escapeHtml(item.content_hash)}<pre>${escapeHtml(item.content)}</pre>${item.material_type === 'tailored_resume' ? `<button class="download-resume" data-material-id="${escapeHtml(item.material_id)}" type="button">Download resume PDF</button>` : ''}</div>`).join('') || '<p>No saved materials.</p>'; savedMaterials.querySelectorAll('.download-resume').forEach(button => button.onclick = () => downloadResume(button.dataset.materialId, button)); } catch (_) { savedMaterials.innerHTML = '<p>Saved materials could not be loaded.</p>'; }
        savedMaterials.hidden = false; savedMaterialsButton.textContent = 'Hide saved materials';
      };
      const link = card.querySelector('a');
      if (link) card.insertBefore(details, link.closest('footer'));
      const timelineButton = details.querySelector('.timeline-button');
      const timeline = details.querySelector('.timeline');
      timelineButton.onclick = async () => {
        if (!timeline.hidden) { timeline.hidden = true; timelineButton.textContent = 'Show timeline'; return; }
        const events = await fetch('/api/jobs/' + encodeURIComponent(job.job_id) + '/timeline', {headers: {Authorization: 'Bearer ' + token}}).then(r => r.ok ? r.json() : {events: []}).catch(() => ({events: []}));
        timeline.innerHTML = (events.events || []).map(event => { let payload = ''; try { const parsed = JSON.parse(event.payload_json || '{}'); payload = Object.entries(parsed).map(([key, value]) => `${key}: ${value}`).join(' · '); } catch (_) {} return `<div><b>${escapeHtml(event.event_type)}</b><small>${escapeHtml(event.occurred_at)} · actor ${escapeHtml(event.actor_id || 'system')}</small>${payload ? `<em>${escapeHtml(payload)}</em>` : ''}</div>`; }).join('') || '<div>No events recorded.</div>';
        timeline.hidden = false; timelineButton.textContent = 'Hide timeline';
      };
    });
  };
  window.addEventListener('jarvis:queue-rendered', enhance);
})();
