param(
  [switch]$Prod
)

$ErrorActionPreference = "Stop"

$deployArgs = @("netlify", "deploy", "--dir=.")
if ($Prod) {
  $deployArgs += "--prod"
}

Write-Host "Deploying FM26 Squad Tactic Lab to Netlify..."
Write-Host "Command: npx $($deployArgs -join ' ')"
npx @deployArgs

