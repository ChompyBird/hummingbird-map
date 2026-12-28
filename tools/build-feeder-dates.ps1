# Turns eBird sightings downloaded from GBIF into public/feeder-dates.json: one smooth surface of arrival dates, and
# where feeders can stay up all year. Nothing else goes into the dates: no published dates and no hand-set points.
#
#   powershell -ExecutionPolicy Bypass -File tools\build-feeder-dates.ps1 -Counts usa.csv -Americas americas.csv -Check
#
# Counts: the tab-separated file that tools/gbif-request.sql gives. Americas: the one from gbif-request-americas.sql.
# How: for each species, find the smooth surface where the first 1% (Share) of spring sightings come before it,
# everywhere. Busy areas get local detail and quiet ones borrow from further away. A place's date is that of its
# earliest regular species. Where some birds stay all winter, that misleads, so along the Gulf and southern Atlantic
# coasts, and in Mexico, the date is instead when migrants start to climb out of the late-winter dip, among all birds
# reported. The first birds come about HeadStart days before the average, which is when feeders should be out.
# -Check prints the result beside published dates (published-dates.txt), only to compare.
param([Parameter(Mandatory)][string]$Counts, [Parameter(Mandatory)][string]$Americas, [string]$Out, [double]$Share = 0.01, [int]$HeadStart = 10, [switch]$Check)
$ErrorActionPreference = 'Stop'
$site = Join-Path (Split-Path $PSScriptRoot) 'public'
if (-not $Out) { $Out = Join-Path $site 'feeder-dates.json' }
Add-Type -Path (Join-Path $PSScriptRoot 'feeder-dates.cs'), (Join-Path $PSScriptRoot 'feeder-edges.cs'), (Join-Path $PSScriptRoot 'feeder-seasons.cs')

$data = [Dates]::Read((Resolve-Path $Counts))
foreach ($name in [Dates]::Names) { "$name $($data[$name].Count) sightings" }
$which = New-Object 'int[,]' 77, 198
$usual = [Dates]::Build($data, $Share, $which)
$outlines = [IO.File]::ReadAllText((Join-Path $site 'states.json')) | ConvertFrom-Json
$lower48 = New-Object 'Collections.Generic.List[double[][]]'
foreach ($area in $outlines.PSObject.Properties) {
  if ($area.Name -notlike 'US-*' -or $area.Name -eq 'US-AK') { continue }
  foreach ($ring in $area.Value) { $lower48.Add([double[][]]@($ring | ForEach-Object { , [double[]]$_ })) }
}
$home48 = [Edges]::Within($lower48)
$shown = [Edges]::Shown($data, $home48)
[Seasons]::Read((Resolve-Path $Americas))
"$([Seasons]::Total) sightings in all the Americas"
$usual = [Seasons]::Coasts($usual, $home48)
$early = $usual.Clone()
for ($r = 0; $r -lt 77; $r++) { for ($c = 0; $c -lt 198; $c++) { $early[$r, $c] -= $HeadStart } }
$stays = [Seasons]::AllYear(-57, -150, 239, 236)
# Southern South America: rows north from 57 S to 20 S, columns east from 78 W to 48 W.
$southern = [Seasons]::Southern(-57, -78, 75, 61)
$southRows = foreach ($grid in $southern) {
  $most = if ([object]::ReferenceEquals($grid, $southern[2])) { 9 } else { 1 }
  , @(for ($r = 0; $r -lt 75; $r++) { '[' + (@(for ($c = 0; $c -lt 61; $c++) { $v = $grid[$r, $c] * $most; [int][Math]::Round($v) }) -join ',') + ']' })
}
$rowsOut = foreach ($grid in $early, $usual) {
  , @(for ($r = 0; $r -lt 77; $r++) { '[' + (@(for ($c = 0; $c -lt 198; $c++) { $v = $grid[$r, $c]; [int][Math]::Round($v) }) -join ',') + ']' })
}
$quoted = foreach ($lines in $shown, $stays) { ($lines | ForEach-Object { '"' + $_ + '"' }) -join ",`n" }
$text = '{"south":24,"west":-150,"early":[' + ($rowsOut[0] -join ",`n") + '],"usual":[' + ($rowsOut[1] -join ",`n") +
  '],"shown":[' + $quoted[0] + '],"stays":{"south":-57,"west":-150,"rows":[' + $quoted[1] + ']},"southern":{"south":-57,"west":-78,"usual":[' + ($southRows[0] -join ",`n") + '],"gone":[' + ($southRows[1] -join ",`n") + '],"shown":[' + ($southRows[2] -join ",`n") + ']}}'
[IO.File]::WriteAllText([IO.Path]::GetFullPath($Out), $text, (New-Object Text.UTF8Encoding $false))
"wrote $Out, $($text.Length) bytes"

if ($Check) {
  function Show-Date($day) { ([datetime]'2027-01-01').AddDays([Math]::Round($day) - 1).ToString('MMM d') }
  foreach ($line in [IO.File]::ReadAllLines((Join-Path $PSScriptRoot 'published-dates.txt'))) {
    $name, $lat, $lng, $said = $line -split '\|'
    '{0,-18} {1,-7} {2,-7} published: {3}' -f $name, (Show-Date ([Dates]::At($early, $lat, $lng))), (Show-Date ([Dates]::At($usual, $lat, $lng))), $said
  }
}
