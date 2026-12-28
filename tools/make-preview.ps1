# Draws public/preview.png, the picture shown when someone shares a link, from tools/preview-card.html.
# Needs the local server running (start.cmd) and Microsoft Edge. Only needed again after changing the card.
#   powershell -ExecutionPolicy Bypass -File tools\make-preview.ps1
param([int]$Port = 8787)
$ErrorActionPreference = 'Stop'
$site = Join-Path (Split-Path $PSScriptRoot) 'public'
$edge = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe", "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe" | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $edge) { throw 'Microsoft Edge was not found.' }
$page = Join-Path $site 'preview-card.html'   # served from the site only while the picture is taken
$out = Join-Path $site 'preview.png'
$fresh = Join-Path $env:TEMP "preview-$PID.png"
$user = Join-Path $env:TEMP "preview-edge-$PID"
Copy-Item (Join-Path $PSScriptRoot 'preview-card.html') $page
try {
  $run = Start-Process $edge -PassThru -WindowStyle Hidden -ArgumentList '--headless=new', '--disable-gpu', '--no-first-run', '--hide-scrollbars',
    "--user-data-dir=`"$user`"", '--window-size=1200,630', '--virtual-time-budget=20000', "--screenshot=`"$fresh`"", "http://localhost:$Port/preview-card.html"
  if (-not $run.WaitForExit(60000)) { $run.Kill(); throw 'Edge took too long.' }
  if (-not (Test-Path $fresh)) { throw 'Edge did not make a picture. Is the local server running?' }
  Move-Item $fresh $out -Force
}
finally {
  Remove-Item $page
  Remove-Item $user -Recurse -Force -ErrorAction SilentlyContinue
}
Add-Type -AssemblyName System.Drawing
$image = [Drawing.Image]::FromFile($out)
"wrote $out, $($image.Width) x $($image.Height), $([Math]::Round((Get-Item $out).Length / 1KB)) KB"
$image.Dispose()
