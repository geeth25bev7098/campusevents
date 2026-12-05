param(
  [int]$Port = 8080,
  [string]$DbUrl = $env:DB_URL,
  [string]$DbUser = $env:DB_USERNAME,
  [string]$DbPassword = $env:DB_PASSWORD,
  [string]$GoogleClientId = $env:GOOGLE_CLIENT_ID
)

$javaExe = "C:\Program Files\Java\jdk-25\bin\java.exe"
if (-not (Test-Path $javaExe)) {
  $javaCmd = Get-Command java -ErrorAction SilentlyContinue
  if ($javaCmd) {
    $javaExe = $javaCmd.Source
  } else {
    Write-Error "Java runtime not found."
    exit 1
  }
}

$jarPath = Join-Path $PSScriptRoot "target\campus-events-1.0.0.jar"
if (-not (Test-Path $jarPath)) {
  Write-Error "Executable JAR not found at $jarPath. Run Maven package first."
  exit 1
}

$env:PORT = "$Port"
if ($DbUrl)          { $env:DB_URL = $DbUrl }
if ($DbUser)         { $env:DB_USERNAME = $DbUser }
if ($DbPassword)     { $env:DB_PASSWORD = $DbPassword }
if ($GoogleClientId) { $env:GOOGLE_CLIENT_ID = $GoogleClientId }

Write-Host "Starting VIT AP Campus Events (Spring Boot + MySQL) on http://localhost:$Port ..."
& $javaExe -jar $jarPath
