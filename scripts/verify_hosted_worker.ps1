param(
  [Parameter(Mandatory=$true)][string]$ApiBase,
  [Parameter(Mandatory = $true)][string]$SessionToken
)

$ErrorActionPreference = 'Stop'
$base = $ApiBase.TrimEnd('/')
function Get-HostedRead($uri) {
  for ($attempt = 1; $attempt -le 3; $attempt++) {
    try { return Invoke-WebRequest -Uri $uri -Method Get -TimeoutSec 20 -ErrorAction Stop }
    catch { if ($attempt -eq 3) { throw }; Start-Sleep -Seconds $attempt }
  }
}

# This is a read-only deployment smoke check. The token is accepted as an
# argument, never written to disk, and is not included in output.
$page = Get-HostedRead ($base + '/')
if ($page.StatusCode -ne 200) { throw "Hosted PWA returned HTTP $($page.StatusCode)." }
$details = Get-HostedRead ($base + '/review-details.js')
if ($details.StatusCode -ne 200) { throw "Review details asset returned HTTP $($details.StatusCode)." }
$health = Invoke-RestMethod -Uri ($base + '/api/health') -Method Get -TimeoutSec 20
if ($health.status -ne 'ok' -or $health.database -ne 'ok') { throw 'Hosted health endpoint or D1 database did not report ok.' }

$unauthorized = $null
try { Invoke-WebRequest -Uri ($base + '/api/jobs/queue') -Method Get -TimeoutSec 20 -ErrorAction Stop | Out-Null }
catch { $unauthorized = $_.Exception.Response.StatusCode.value__ }
if ($null -eq $unauthorized) { throw 'Unauthenticated queue request unexpectedly succeeded.' }
if ($unauthorized -ne 401) { throw "Unauthenticated queue request returned HTTP $unauthorized instead of 401." }

$headers = @{ Authorization = "Bearer $SessionToken" }
$queue = Invoke-RestMethod -Uri ($base + '/api/jobs/queue') -Headers $headers -Method Get -TimeoutSec 20
$applications = Invoke-RestMethod -Uri ($base + '/api/application-status') -Headers $headers -Method Get -TimeoutSec 20

Write-Output "Hosted PWA: HTTP $($page.StatusCode)"
Write-Output "Review details asset: HTTP $($details.StatusCode)"
Write-Output 'Hosted health: ok (D1: ok)'
Write-Output 'Unauthenticated queue: HTTP 401 (protected)'
Write-Output "Review queue: $(@($queue.jobs).Count) jobs"
Write-Output "Application cases: $($applications.total)"
Write-Output 'Read-only hosted smoke check passed.'
