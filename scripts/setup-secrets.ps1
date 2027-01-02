$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $PSScriptRoot
$secretsDirectory = Join-Path $projectRoot "secrets"
$secretNames = @(
  "jwt_secret.txt",
  "mongo_uri.txt",
  "mongo_root_username.txt",
  "mongo_root_password.txt",
  "mongo_app_username.txt",
  "mongo_app_password.txt"
)

New-Item -ItemType Directory -Path $secretsDirectory -Force | Out-Null
$existingFiles = @($secretNames | Where-Object {
  Test-Path (Join-Path $secretsDirectory $_)
})
if ($existingFiles.Count -gt 0) {
  throw "Refusing to overwrite existing secret files: $($existingFiles -join ', '). Rotate them deliberately first."
}

function New-RandomHex([int]$byteCount) {
  $bytes = New-Object byte[] $byteCount
  $random = [System.Security.Cryptography.RandomNumberGenerator]::Create()
  try {
    $random.GetBytes($bytes)
  } finally {
    $random.Dispose()
  }
  return ([BitConverter]::ToString($bytes) -replace "-", "").ToLowerInvariant()
}

$rootUsername = "careerpulse_admin"
$rootPassword = New-RandomHex 32
$appUsername = "careerpulse_app"
$appPassword = New-RandomHex 32
$mongoUri = "mongodb://${appUsername}:${appPassword}@mongodb:27017/careerpulse?authSource=careerpulse"

$secrets = @{
  "jwt_secret.txt" = New-RandomHex 64
  "mongo_uri.txt" = $mongoUri
  "mongo_root_username.txt" = $rootUsername
  "mongo_root_password.txt" = $rootPassword
  "mongo_app_username.txt" = $appUsername
  "mongo_app_password.txt" = $appPassword
}

foreach ($name in $secretNames) {
  Set-Content -Path (Join-Path $secretsDirectory $name) -Value $secrets[$name] -NoNewline -Encoding ascii
}

$smtpPasswordPath = Join-Path $secretsDirectory "smtp_password.txt"
if (-not (Test-Path $smtpPasswordPath)) {
  Set-Content -Path $smtpPasswordPath -Value "" -NoNewline -Encoding ascii
}

Write-Output "Created file-backed Docker secrets in $secretsDirectory. Keep them private and do not commit them."
Write-Output "Add your SMTP provider password to smtp_password.txt before using password reset email."
