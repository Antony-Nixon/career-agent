param(
  [Parameter(Mandatory=$true)][string]$SessionToken,
  [string]$Database = '',
  [Parameter(Mandatory=$true)][string]$ApiBase
)

$ErrorActionPreference = 'Stop'
$scriptRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
if ([string]::IsNullOrWhiteSpace($Database)) { $Database = Join-Path $scriptRoot '..\job_hunt_agent.db' }
$json = & python -c "import json,sqlite3,sys; db=sqlite3.connect(sys.argv[1]); db.row_factory=sqlite3.Row; cols={r[1] for r in db.execute('pragma table_info(jobs)')}; rows=db.execute('select * from jobs order by retrieved_at').fetchall(); print(json.dumps({'jobs':[{'job_id':r['job_id'],'title':r['title'],'company_name':r['company_name'],'source_name':r['source_name'],'source_url':r['source_url'],'description':r['description'],'raw_content_hash':r['raw_content_hash'],'created_at':r['retrieved_at'],'retrieved_at':r['retrieved_at'],'location':r['location'] if 'location' in cols else None,'work_mode':r['work_mode'] if 'work_mode' in cols else None,'employment_type':r['employment_type'] if 'employment_type' in cols else None} for r in rows]}))" $Database
if ($LASTEXITCODE -ne 0) { throw 'Could not read the local job database.' }
$payload = $json | ConvertFrom-Json
$headers = @{ Authorization = "Bearer $SessionToken"; 'Content-Type' = 'application/json' }
$imported = 0
if (-not $payload.jobs) { Write-Output 'No local jobs to import.'; exit 0 }
for ($i = 0; $i -lt $payload.jobs.Count; $i += 25) {
  $end = [Math]::Min($i + 24, $payload.jobs.Count - 1)
  $batch = @($payload.jobs[$i..$end])
  $body = @{ jobs = $batch } | ConvertTo-Json -Depth 12 -Compress
  $utf8Body = [System.Text.Encoding]::UTF8.GetBytes($body)
  $result = $null
  for ($attempt = 1; $attempt -le 3; $attempt++) {
    try {
      $result = Invoke-RestMethod -Uri "$ApiBase/api/jobs/import" -Method Post -Headers $headers -Body $utf8Body -TimeoutSec 30
      break
    } catch {
      $statusCode = $_.Exception.Response.StatusCode.value__
      if ($attempt -eq 3 -or ($statusCode -and $statusCode -lt 500 -and $statusCode -ne 429)) { throw }
      Start-Sleep -Seconds $attempt
    }
  }
  if ($null -eq $result -or $null -eq $result.imported) { throw 'Hosted import returned an invalid response.' }
  $imported += [int]$result.imported
  Write-Output "Submitted batch $([Math]::Floor($i / 25) + 1): $($batch.Count) records ($($result.imported) new)"
}
Write-Output "Import requests completed: $imported records"
