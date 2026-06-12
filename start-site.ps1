$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$port = 4173
$url = "http://127.0.0.1:$port/index.html?v=consumer-flow-2"

Set-Location $root

$existing = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
if ($existing) {
  Write-Host "Squad Tactic Lab is already running at $url"
  Start-Process $url
  return
}

$bundledPython = Join-Path $env:USERPROFILE ".cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe"
if (Test-Path $bundledPython) {
  $python = $bundledPython
} else {
  $python = "python"
}

Write-Host "Starting Squad Tactic Lab at $url"
Write-Host "Keep this window open while testing the website."
Start-Process $url
& $python -m http.server $port --bind 127.0.0.1
