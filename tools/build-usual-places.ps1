# Writes tools/usual-places.txt: where, and in which months, each hummingbird normally occurs. collect.ps1 uses it to
# mark sightings that are out of place. Americas: the file that tools/gbif-request-americas.sql gives.
#   powershell -ExecutionPolicy Bypass -File tools\build-usual-places.ps1 -Americas americas.csv
# Usual means seen on at least `Least` as many of the birding days as in the species' best areas
# (a fifth of that south of the USA).
param([Parameter(Mandatory)][string]$Americas, [double]$Least = 0.15, [int]$Enough = 150)
$ErrorActionPreference = 'Stop'
Add-Type -Path (Join-Path $PSScriptRoot 'usual-places.cs')
$birds = [IO.File]::ReadAllText((Join-Path (Split-Path $PSScriptRoot) 'public\hummingbirds.json')) | ConvertFrom-Json
[Usual]::Read((Resolve-Path $Americas))
# GBIF files some species under another genus, so fall back on the second half of the name where only one bird has it.
$byEnd = @{}; foreach ($name in [Usual]::Seen.Keys) { $end = $name.Split(' ')[-1]; $byEnd[$end] = @($byEnd[$end]) + $name | Where-Object { $_ } }
$codes = @{ '*' = '*' }
foreach ($bird in $birds) { if ([Usual]::Seen.ContainsKey($bird.sci)) { $codes[$bird.sci] = $bird.code } }
$unknown = foreach ($bird in $birds) {
  if ($codes.ContainsKey($bird.sci)) { continue }
  $same = @($byEnd[$bird.sci.Split(' ')[-1]] | Where-Object { $_ -and -not $codes.ContainsKey($_) })
  if ($same.Count -eq 1) { $codes[$same[0]] = $bird.code } else { $bird.code; "$($bird.code)`t0`t0`t-1" }
}
$lines = New-Object 'Collections.Generic.List[string]'
foreach ($line in [Usual]::Build($Least, $Enough)) { $name, $rest = $line.Split([char[]]"`t", 2); if ($codes[$name]) { $lines.Add($codes[$name] + "`t" + $rest) } }
foreach ($line in $unknown) { if ($line.Contains("`t")) { $lines.Add($line) } } # never marked: too little is known
$out = Join-Path $PSScriptRoot 'usual-places.txt'
[IO.File]::WriteAllText($out, ($lines -join "`n"), (New-Object Text.UTF8Encoding $false))
"wrote $out, $($lines.Count) lines; no information for: $(($unknown | Where-Object { -not $_.Contains("`t") }) -join ', ')"