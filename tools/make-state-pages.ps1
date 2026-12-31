# Writes public/states (a page of dates for each state, and a list) and public/species (a page of monthly maps for each
# common species, and a list), public/countries, es, pt and fr (pages about countries, and the map in other languages), from
# tools/state-pages.html, species-pages.js, country-pages.js and map-local.js.
# Needs the local server running (start.cmd) and Microsoft Edge. Run it again after feeder-dates.json changes.
#   powershell -ExecutionPolicy Bypass -File tools\make-state-pages.ps1
# Also public/about and public/404.html, from about-page.js.
# -States makes only the state pages, the About page and the 404 page. -Countries makes only the country pages and the maps in other languages, which is quicker.
param([int]$Port = 8787, [switch]$Countries, [switch]$States)
$ErrorActionPreference = 'Stop'
$site = Join-Path (Split-Path $PSScriptRoot) 'public'
$edge = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe", "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe" | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $edge) { throw 'Microsoft Edge was not found.' }
$build = Join-Path $site '_build'   # served from the site only while this runs
$dump = Join-Path $env:TEMP "state-pages-$PID.txt"
$user = Join-Path $env:TEMP "state-pages-edge-$PID"
[void][IO.Directory]::CreateDirectory($build)
foreach ($part in 'state-pages.html', 'page-parts.js', 'about-page.js', 'insets.js', 'species-pages.js', 'country-pages.js', 'region-pages.js', 'country-list.js', 'country-birds.js', 'map-local.js', 'map-es.js', 'map-pt.js', 'map-fr.js', 'species-months.json', 'country-species.json', 'spring-windows.txt', 'spring-2025.txt') { Copy-Item (Join-Path $PSScriptRoot $part) $build }
try {
  $run = Start-Process $edge -PassThru -WindowStyle Hidden -RedirectStandardOutput $dump -RedirectStandardError "$dump.log" -ArgumentList '--headless=new', '--disable-gpu', '--no-first-run',
    "--user-data-dir=`"$user`"", '--virtual-time-budget=60000', '--dump-dom', "http://localhost:$Port/_build/state-pages.html$(if ($Countries) { '?countries' } elseif ($States) { '?states' })"
  if (-not $run.WaitForExit(280000)) { $run.Kill(); throw 'Edge took too long.' }
  # Edge can hold on to the file for a moment after it stops.
  for ($try = 1; ; $try++) {
    try { $text = [IO.File]::ReadAllText($dump); break } catch { if ($try -ge 40) { throw }; Start-Sleep -Milliseconds 250 }
  }
  if ($text -match '>(FAILED [^<]+)<') { throw $Matches[1] }
  if ($text -notmatch '>BEGIN([A-Za-z0-9+/=]+)END<') { throw 'No pages were made. Is the local server running?' }
}
finally {
  Remove-Item $build -Recurse
  Remove-Item $dump, "$dump.log", $user -Recurse -Force -ErrorAction SilentlyContinue
}
$zip = New-Object IO.Compression.GZipStream (New-Object IO.MemoryStream (, [Convert]::FromBase64String($Matches[1]))), ([IO.Compression.CompressionMode]::Decompress)
$reader = New-Object IO.StreamReader $zip, ([Text.Encoding]::UTF8)
Add-Type -AssemblyName System.Web.Extensions
$json = New-Object Web.Script.Serialization.JavaScriptSerializer
$json.MaxJsonLength = [int]::MaxValue
$files = $json.DeserializeObject($reader.ReadToEnd())
# Pages for 49 states (Hawaii has no wild hummingbirds), Washington DC and the list, and a picture for each of the 49.
# Pages for 14 species, 12 maps each, and their list. Pages for the other countries, some with a map.
if ($files.Count -lt $(if ($Countries) { 80 } elseif ($States) { 150 } else { 1900 })) { throw "Expected more than $($files.Count) files." }
$bytes = 0
foreach ($name in $files.Keys) {
  $file = Join-Path $site $name
  [void][IO.Directory]::CreateDirectory((Split-Path $file))
  if ($name -match '\.(png|jpg|webp)$') { [IO.File]::WriteAllBytes($file, [Convert]::FromBase64String($files[$name].Split(',')[1])) }
  else { [IO.File]::WriteAllText($file, $files[$name], (New-Object Text.UTF8Encoding $false)) }
  $bytes += (Get-Item $file).Length
}
"wrote $($files.Count) files, $([Math]::Round($bytes / 1MB, 1)) MB"
