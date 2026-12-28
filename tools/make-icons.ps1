# Writes the logo, browser icon and app icons in public/ from the drawing in tools/icons.html.
# Needs the local server running and Microsoft Edge. Only needed again after changing the drawing.
#   powershell -ExecutionPolicy Bypass -File tools\make-icons.ps1
param([int]$Port = 8787)
$ErrorActionPreference = 'Stop'
$site = Join-Path (Split-Path $PSScriptRoot) 'public'
$edge = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe", "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe" | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $edge) { throw 'Microsoft Edge was not found.' }
$page = Join-Path $site '_icons.html'   # served from the site only while this runs
$dump = Join-Path $env:TEMP "icons-$PID.txt"
$user = Join-Path $env:TEMP "icons-edge-$PID"
Copy-Item (Join-Path $PSScriptRoot 'icons.html') $page
try {
  $run = Start-Process $edge -PassThru -WindowStyle Hidden -RedirectStandardOutput $dump -RedirectStandardError "$dump.log" -ArgumentList '--headless=new', '--disable-gpu', '--no-first-run',
    "--user-data-dir=`"$user`"", '--virtual-time-budget=20000', '--dump-dom', "http://localhost:$Port/_icons.html"
  if (-not $run.WaitForExit(60000)) { $run.Kill(); throw 'Edge took too long.' }
  # Edge can hold on to the file for a moment after it stops.
  for ($try = 1; ; $try++) {
    try { $text = [IO.File]::ReadAllText($dump); break } catch { if ($try -ge 40) { throw }; Start-Sleep -Milliseconds 250 }
  }
  if ($text -notmatch '>BEGIN(\{.+\})END<') { throw 'No icons were made. Is the local server running?' }
}
finally {
  Remove-Item $page
  Remove-Item $dump, "$dump.log", $user -Recurse -Force -ErrorAction SilentlyContinue
}
$made = $Matches[1] | ConvertFrom-Json
foreach ($file in $made.files.PSObject.Properties) { [IO.File]::WriteAllBytes((Join-Path $site $file.Name), [Convert]::FromBase64String($file.Value)) }

# favicon.ico holds three PNG pictures: a header, one 16-byte entry each, then the pictures.
$pictures = @(foreach ($one in $made.ico) { , [Convert]::FromBase64String($one) })
$sizes = 16, 32, 48
$stream = New-Object IO.MemoryStream
$writer = New-Object IO.BinaryWriter $stream
foreach ($n in 0, 1, 3) { $writer.Write([uint16]$n) }
$offset = 6 + 16 * 3
for ($i = 0; $i -lt 3; $i++) {
  foreach ($b in $sizes[$i], $sizes[$i], 0, 0) { $writer.Write([byte]$b) }
  $writer.Write([uint16]1); $writer.Write([uint16]32)
  $writer.Write([uint32]$pictures[$i].Length); $writer.Write([uint32]$offset)
  $offset += $pictures[$i].Length
}
foreach ($picture in $pictures) { $writer.Write([byte[]]$picture) }
[IO.File]::WriteAllBytes((Join-Path $site 'favicon.ico'), $stream.ToArray())
"wrote $(@($made.files.PSObject.Properties).Count + 1) files"
