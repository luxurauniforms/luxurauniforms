param(
  [int]$Port = 8080,
  [switch]$OpenBrowser,
  [switch]$Rebuild
)
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot
$exe = Join-Path $PSScriptRoot "bin\LuxuraServer.exe"
if ($Rebuild -or -not (Test-Path $exe)) {
  & (Join-Path $PSScriptRoot "scripts\build-server.ps1") -OutExe $exe
}
if ($OpenBrowser) {
  Start-Job -ScriptBlock {
    param($p)
    Start-Sleep -Seconds 2
    Start-Process "http://localhost:$p/ar/"
  } -ArgumentList $Port | Out-Null
}
& $exe --port $Port --root $PSScriptRoot
