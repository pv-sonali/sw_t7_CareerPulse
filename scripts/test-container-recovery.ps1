param(
  [string]$BaseUrl = "http://localhost",
  [int]$TimeoutSeconds = 120
)

$ErrorActionPreference = "Stop"
$projectRoot = Split-Path -Parent $PSScriptRoot
$composeFile = Join-Path $projectRoot "docker-compose.yml"

function Invoke-Compose([string[]]$Arguments) {
  & docker compose --project-directory $projectRoot --file $composeFile @Arguments
  if ($LASTEXITCODE -ne 0) {
    throw "docker compose $($Arguments -join ' ') failed with exit code $LASTEXITCODE"
  }
}

function Wait-ForHealthyApi([string]$Phase) {
  $deadline = (Get-Date).AddSeconds($TimeoutSeconds)
  while ((Get-Date) -lt $deadline) {
    try {
      $response = Invoke-RestMethod -Uri "$BaseUrl/api/health" -TimeoutSec 3
      if ($response.status -eq "healthy" -and $response.database -eq "connected") {
        Write-Output "${Phase}: API and database are healthy."
        return
      }
    } catch {
      Start-Sleep -Seconds 2
      continue
    }
    Start-Sleep -Seconds 2
  }
  throw "${Phase}: API did not recover within $TimeoutSeconds seconds."
}

Wait-ForHealthyApi "Initial check"
$backendId = (& docker compose --project-directory $projectRoot --file $composeFile ps -q backend).Trim()
if (-not $backendId) {
  throw "The backend container is not running. Start the stack before running this check."
}

Invoke-Compose @("restart", "backend")
Wait-ForHealthyApi "Backend restart"
$restartCountBeforeCrash = [int](& docker inspect --format='{{.RestartCount}}' $backendId)

$childPids = (& docker exec $backendId cat /proc/1/task/1/children).Trim() -split '\s+'
if ($childPids.Count -ne 1 -or $childPids[0] -notmatch '^\d+$') {
  throw "Could not identify the backend process to exercise its restart policy."
}
$nodeProcessId = $childPids[0]
$processCommand = (& docker exec $backendId cat "/proc/$nodeProcessId/cmdline") -replace ([char]0), " "
if ($processCommand -notmatch "server\.js") {
  throw "The backend child process was not the expected Node.js server."
}
& docker exec $backendId node -e "process.kill($nodeProcessId,9)"
Wait-ForHealthyApi "Backend crash recovery"
$recoveredRestartCount = [int](& docker inspect --format='{{.RestartCount}}' $backendId)
if ($recoveredRestartCount -le $restartCountBeforeCrash) {
  throw "The backend became healthy without its Docker restart count increasing."
}
Write-Output "Backend automatic restart count: $restartCountBeforeCrash -> $recoveredRestartCount"

Invoke-Compose @("restart", "mongodb")
Wait-ForHealthyApi "MongoDB restart recovery"
Write-Output "Container restart and recovery checks passed."
