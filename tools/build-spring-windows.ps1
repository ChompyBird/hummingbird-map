# Writes tools/spring-windows.txt: for each US county, the hummingbirds that come back there in spring and the day of the year
# they usually start to. collect.ps1 uses it to tell a spring arrival from a bird that stayed for the winter or strayed.
#   powershell -ExecutionPolicy Bypass -File tools\build-spring-windows.ps1 -Americas americas.csv
# Americas: the file that tools/gbif-request-americas.sql gives. A species is left out of a county where it is scarce in
# spring (below Scarce of all birds reported), where many stay for the winter (above Stays of the spring numbers), or where
# it is back before mid-February.
param([Parameter(Mandatory)][string]$Americas, [double]$Scarce = 0.0004, [double]$Stays = 0.15)
$ErrorActionPreference = 'Stop'
Add-Type -Path (Join-Path $PSScriptRoot 'spring-windows.cs')
[Spring]::Read((Resolve-Path $Americas))
$lines = New-Object 'Collections.Generic.List[string]'
foreach ($file in Get-ChildItem (Join-Path (Split-Path $PSScriptRoot) 'public\counties\*.json')) {
  foreach ($county in ([IO.File]::ReadAllText($file.FullName) | ConvertFrom-Json)) {
    $w = 999; $e = -999; $s = 999; $n = -999
    foreach ($ring in $county[1]) { foreach ($p in $ring) { if ($p[0] -lt $w) { $w = $p[0] }; if ($p[0] -gt $e) { $e = $p[0] }; if ($p[1] -lt $s) { $s = $p[1] }; if ($p[1] -gt $n) { $n = $p[1] } } }
    foreach ($code in [Spring]::Codes.Values) {
      $day = [Spring]::Arrival($code, ($s + $n) / 2, ($w + $e) / 2, $Scarce, $Stays)
      if ($day -ge 46) { $lines.Add("$($file.BaseName)`t$($county[0])`t$code`t$day") }
    }
  }
}
$out = Join-Path $PSScriptRoot 'spring-windows.txt'
[IO.File]::WriteAllText($out, ($lines -join "`n"), (New-Object Text.UTF8Encoding $false))
"wrote $out, $($lines.Count) lines"