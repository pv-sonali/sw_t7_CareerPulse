$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $PSScriptRoot
$composeFile = Join-Path $projectRoot "docker-compose.yml"
$compose = @("compose", "--project-directory", $projectRoot, "--file", $composeFile)

& docker @compose up -d mongodb
if ($LASTEXITCODE -ne 0) {
  throw "Could not start MongoDB for user initialization."
}

$deadline = (Get-Date).AddSeconds(120)
$ready = $false
while ((Get-Date) -lt $deadline) {
  & docker @compose exec -T mongodb mongosh --quiet --eval "if (db.adminCommand('ping').ok !== 1) quit(1)"
  if ($LASTEXITCODE -eq 0) {
    $ready = $true
    break
  }
  Start-Sleep -Seconds 2
}
if (-not $ready) {
  throw "MongoDB did not become ready within 120 seconds."
}

& docker @compose exec -T mongodb mongosh --quiet --file /docker-entrypoint-initdb.d/01-initialize-users.js
if ($LASTEXITCODE -ne 0) {
  throw "MongoDB user initialization failed. The persistent database volume was not removed."
}

& docker @compose up -d --build
if ($LASTEXITCODE -ne 0) {
  throw "MongoDB users were initialized, but the application stack did not start."
}

Write-Output "MongoDB users initialized and application stack started."
