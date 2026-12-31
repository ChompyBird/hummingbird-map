# Collects sightings from eBird, slowly and in the background, into public/data.
# Visitors only ever read those files, so nobody waits for eBird.
# serve.ps1 runs this continuously. Use -Once to refresh whatever is due and then stop.
param(
    [string]$Root = $PSScriptRoot,
    [string]$Upstream = 'https://api.ebird.org/v2',
    [int]$GapMs = 10000,
    [int]$OtherHours = 24,   # how often countries other than the USA and Canada refresh
    [int]$MaxMinutes = 0,    # with -Once: start no new country after this long (0 = no limit)
    [switch]$Once,
    [switch]$Remark          # only mark unusual sightings again in the saved files, without asking eBird, then stop
)
$stopAt = if ($MaxMinutes) { [DateTime]::UtcNow.AddMinutes($MaxMinutes) } else { [DateTime]::MaxValue }
$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
Add-Type -AssemblyName System.Web.Extensions

$public = Join-Path $Root 'public'
$dataDir = Join-Path $public 'data'
[IO.Directory]::CreateDirectory($dataDir) | Out-Null
$utf8 = [Text.UTF8Encoding]::new($false)
$json = [Web.Script.Serialization.JavaScriptSerializer]::new()
$json.MaxJsonLength = [int]::MaxValue

# eBird lets derived data be passed on only with the same terms attached, so every file carries them.
$terms = 'Derived from eBird.org data, Cornell Lab of Ornithology. Non-commercial use only, under the eBird Data Access Terms of Use: https://www.birds.cornell.edu/home/ebird-data-access-terms-of-use'

$speciesCodes = @{}
foreach ($s in $json.DeserializeObject([IO.File]::ReadAllText("$public\hummingbirds.json"))) { $speciesCodes[$s['code']] = $true }
$regions = foreach ($g in $json.DeserializeObject([IO.File]::ReadAllText("$public\regions.json"))) {
    foreach ($c in $g['countries']) { $c[0] }
}

function Write-Log($text) { [Console]::WriteLine("$(Get-Date -Format 'HH:mm:ss') $text") }

function Get-ApiKey {
    if ($env:EBIRD_API_KEY) { return $env:EBIRD_API_KEY }
    $file = Join-Path $Root '.dev.vars'
    if (Test-Path $file) {
        foreach ($line in [IO.File]::ReadAllLines($file)) {
            if ($line -match '^\s*EBIRD_API_KEY\s*=\s*"?([^"\s]+)') { return $Matches[1] }
        }
    }
}

# Swap the finished file in, so a visitor never sees half of one.
function Save-File($name, [string]$text) {
    $file = Join-Path $dataDir $name
    [IO.File]::WriteAllText("$file.tmp", $text, $utf8)
    for ($try = 1; ; $try++) {
        try {
            if (Test-Path $file) { [IO.File]::Replace("$file.tmp", $file, [NullString]::Value) } else { [IO.File]::Move("$file.tmp", $file) }
            return
        }
        catch { if ($try -ge 20) { throw }; Start-Sleep -Milliseconds 100 }
    }
}

# Marks sightings that are out of place, from tools/usual-places.txt. A seventh value is added to the row:
# 1 if the species is not usual in that area at all, 2 if it is but not at that time of year.
$usual = @{}
$usualFile = Join-Path $Root 'tools\usual-places.txt'
if (Test-Path $usualFile) { foreach ($line in [IO.File]::ReadAllLines($usualFile)) { $p = $line.Split("`t"); $usual["$($p[0]) $($p[1]) $($p[2])"] = [int]$p[3] } }
function Get-Mark($code, $row) {
    if (-not $usual.Count -or $usual["$code 0 0"] -eq -1) { return 0 }
    $square = "$([int][Math]::Floor([double]$row[0])) $([int][Math]::Floor([double]$row[1]))"
    $month = 1 -shl ([int]([string]$row[3]).Substring(5, 2) - 1)
    $here = [int]$usual["$code $square"]
    if (($here -band $month) -or ([int]$usual["* $square"] -band $month)) { return 0 }
    if ($here) { 2 } else { 1 }
}
function Set-Marks($species) {
    foreach ($code in @($species.Keys)) {
        $species[$code] = [object[]]@(foreach ($row in $species[$code]) {
            $mark = Get-Mark $code $row
            , [object[]]@(@($row[0..5]) + $(if ($mark) { $mark }))
        })
    }
}

$updated = @{}   # region -> UTC time of its last collection
$indexFile = Join-Path $dataDir 'index.json'
if (Test-Path $indexFile) {
    $old = $json.DeserializeObject([IO.File]::ReadAllText($indexFile))
    foreach ($r in $old['regions'].Keys) { $updated[$r] = $old['regions'][$r] }
}
$lastIndex = ''
function Save-Index($state) {
    [int[]]$years = @(Get-ChildItem $dataDir -Filter 'arrivals-*.json' | ForEach-Object { [int]($_.BaseName -replace '\D') } | Sort-Object)
    [int[]]$springs = @(Get-ChildItem $dataDir -Filter 'spring-*.json' | ForEach-Object { [int]($_.BaseName -replace '\D') } | Sort-Object)
    $text = $json.Serialize(@{ terms = $terms; state = $state; regions = $updated; arrivals = $years; spring = $springs })
    if ($text -ne $script:lastIndex) { Save-File 'index.json' $text; $script:lastIndex = $text }
}

# eBird does not publish its limit, so find it: slow down when told to, then ease back gradually.
$script:gap = $GapMs

# Waits out "too many requests"; any other failure is thrown for the caller.
function Get-Ebird($path, $key) {
    for ($wait = 10; ; $wait = [Math]::Min($wait * 2, 60)) {
        $client = [Net.WebClient]::new()
        $client.Encoding = $utf8
        $client.Headers['x-ebirdapitoken'] = $key
        try {
            $text = $client.DownloadString("$Upstream/data/obs/$path")
            Start-Sleep -Milliseconds ([int]$script:gap)
            $script:gap = [Math]::Max($GapMs, $script:gap * 0.98)
            return , $json.DeserializeObject($text)
        }
        catch {
            $web = $_.Exception.GetBaseException() -as [Net.WebException]
            $status = if ($web -and $web.Response) { [int]$web.Response.StatusCode } else { 0 }
            if ($status -in 401, 403) { throw 'key_rejected' }
            if ($status -ne 429) { throw "ebird_unavailable (HTTP $status)" }
            $after = 0
            [void][int]::TryParse($web.Response.Headers['Retry-After'], [ref]$after)
            $pause = if ($after -gt 0) { [Math]::Min($after, 300) } else { $wait }
            $script:gap = [Math]::Min($script:gap * 1.5, 60000)
            Write-Log "eBird asked us to slow down; waiting $pause s, then one request every $([Math]::Round($script:gap / 1000, 1)) s"
            Start-Sleep -Seconds $pause
        }
        finally { $client.Dispose() }
    }
}

# Notes when each species was first reported in each one-degree square in each half month from February to June.
# This needs no extra requests. Over time it gives real local arrival dates for the feeder advice.
function Save-Arrivals($species) {
    $years = @{}
    foreach ($code in $species.Keys) {
        foreach ($row in $species[$code]) {
            $day = ([string]$row[3]).Substring(0, 10)
            $month = [int]$day.Substring(5, 2)
            if ($month -lt 2 -or $month -gt 6) { continue }
            $year = $day.Substring(0, 4)
            if (-not $years[$year]) {
                $file = Join-Path $dataDir "arrivals-$year.json"
                $years[$year] = @{ changed = $false; areas = if (Test-Path $file) { $json.DeserializeObject([IO.File]::ReadAllText($file)) } else { [Collections.Generic.Dictionary[string, object]]::new() } }
            }
            $areas = $years[$year].areas
            $area = "$([Math]::Floor([double]$row[0])),$([Math]::Floor([double]$row[1]))"
            if (-not $areas.ContainsKey($area)) { $areas[$area] = [Collections.Generic.Dictionary[string, object]]::new() }
            $half = { param($d) $d.Substring(0, 7) + [int]([int]$d.Substring(8, 2) -gt 15) }
            $known = if ($areas[$area].ContainsKey($code)) { @($areas[$area][$code]) } else { @() }
            $same = $known | Where-Object { (& $half $_) -eq (& $half $day) }
            if ($same -and $same -le $day) { continue }
            $areas[$area][$code] = [string[]]@(@($known | Where-Object { $_ -ne $same }) + $day | Sort-Object)
            $years[$year].changed = $true
        }
    }
    foreach ($year in $years.Keys) { if ($years[$year].changed) { Save-File "arrivals-$year.json" $json.Serialize($years[$year].areas) } }
}

# The first spring report of each species in each US county, for the arrival maps on the state pages. tools/spring-arrivals.cs
# has the rules. These build up through the spring and eBird cannot give them again later, so keep the files.
$canNote = $false
try {
    Add-Type -Path (Join-Path $Root 'tools\spring-arrivals.cs') -ReferencedAssemblies System.Web.Extensions, System.Core
    $canNote = $true
}
catch { Write-Log "spring arrivals are off: $_" }
function Save-Spring {
    foreach ($year in [Arrivals]::Years()) {
        $file = Join-Path $dataDir "spring-$year.json"
        $saved = if (Test-Path $file) { $json.DeserializeObject([IO.File]::ReadAllText($file)) } else { [Collections.Generic.Dictionary[string, object]]::new() }
        if (-not [Arrivals]::AddTo($saved, $year)) { continue }
        $saved['terms'] = $terms
        $saved['updated'] = [DateTime]::UtcNow.ToString('yyyy-MM-ddTHH:mm:ssZ')
        Save-File "spring-$year.json" $json.Serialize($saved)
    }
}

function Update-Region($region, $key) {
    $noting = $canNote -and $region -eq 'US'
    if ($noting) {
        try { [Arrivals]::Load((Join-Path $public 'counties'), (Join-Path $Root 'tools\spring-windows.txt')) }
        catch { Write-Log "spring arrivals not noted: $_"; $noting = $false }
    }
    $species = @{}
    $file = Join-Path $dataDir "$region.json"
    $previous = if (Test-Path $file) { $json.DeserializeObject([IO.File]::ReadAllText($file)) } else { $null }

    $codes = foreach ($o in (Get-Ebird "$region/recent?back=30" $key)) { if ($speciesCodes[$o['speciesCode']]) { $o['speciesCode'] } }
    foreach ($code in @($codes | Select-Object -Unique)) {
        try { $rows = Get-Ebird "$region/recent/${code}?back=30" $key }
        catch {
            if ("$_" -match 'key_rejected') { throw }
            Write-Log "$region/$code failed: $_"
            if ($previous -and $previous['species'].ContainsKey($code)) { $species["$code"] = $previous['species'][$code] }
            continue
        }
        $list = [Collections.ArrayList]::new()
        foreach ($o in $rows) {
            # Personal locations are often home addresses: drop the name and round to about 1 km.
            $private = $o['locationPrivate'] -eq $true
            $lat = [double]$o['lat']; $lng = [double]$o['lng']
            if ($noting) { [Arrivals]::Note($code, $lat, $lng, $o['obsDt']) } # before rounding, so the county is right
            $digits = if ($private) { 2 } else { 5 }
            $place = if ($private) { $null } else { $o['locName'] }
            # Order: lat, lng, place, date, count, checklist, then a mark if unusual. public/app.js reads the same order.
            [void]$list.Add([object[]]@([Math]::Round($lat, $digits), [Math]::Round($lng, $digits), $place, $o['obsDt'], $o['howMany'], $o['subId']))
        }
        if ($list.Count) { $species["$code"] = $list }
    }
    Set-Marks $species
    $now = [DateTime]::UtcNow.ToString('yyyy-MM-ddTHH:mm:ssZ')
    Save-File "$region.json" $json.Serialize(@{ terms = $terms; updated = $now; species = $species })
    $updated["$region"] = $now
    if ($region -in 'US', 'CA') {
        try { Save-Arrivals $species } catch { Write-Log "arrival dates not saved: $_" } # sightings matter more
    }
    if ($noting) { try { Save-Spring } catch { Write-Log "spring arrivals not saved: $_" } }
    Write-Log "$region updated, $($species.Count) species"
}

if ($Remark) {
    foreach ($region in $regions) {
        $file = Join-Path $dataDir "$region.json"
        if (-not (Test-Path $file)) { continue }
        $saved = $json.DeserializeObject([IO.File]::ReadAllText($file))
        Set-Marks $saved['species']
        Save-File "$region.json" $json.Serialize($saved)
    }
    return
}

$retryAt = @{}
while ($true) {
    $key = Get-ApiKey
    if (-not $key) {
        Save-Index 'no_key'
        if ($Once) { throw 'No EBIRD_API_KEY set.' }
        Start-Sleep -Seconds 5
        continue
    }

    # Never-collected countries first, in list order, then whichever is most overdue.
    # The USA refreshes every hour and goes ahead of the rest when due. Canada refreshes every 6 hours, everywhere else
    # once a day unless told otherwise.
    $next = $null; $most = 0
    foreach ($r in $regions) {
        if ($retryAt[$r] -and [DateTime]::UtcNow -lt $retryAt[$r]) { continue }
        # An hourly -Once run starts less than an hour after the last one finished, so there the USA counts as due sooner.
        $hours = if ($r -eq 'US') { if ($Once) { 0.5 } else { 1 } } elseif ($r -eq 'CA') { 6 } else { $OtherHours }
        $late = if ($updated[$r]) { ([DateTime]::UtcNow - [DateTimeOffset]::Parse($updated[$r]).UtcDateTime).TotalHours - $hours } else { 1e6 }
        if ($r -eq 'US' -and $late -gt 0) { $late += 1e5 }
        if ($late -gt $most) { $next = $r; $most = $late }
    }
    if (-not $next -or [DateTime]::UtcNow -ge $stopAt) {
        Save-Index 'ok'
        if ($Once) { return }
        Start-Sleep -Seconds 60
        continue
    }
    try {
        Update-Region $next $key
        Save-Index 'ok'
    }
    catch {
        Write-Log "$next failed: $_"
        $retryAt[$next] = [DateTime]::UtcNow.AddMinutes(15)
        if ("$_" -match 'key_rejected') {
            Save-Index 'key_rejected'
            if ($Once) { throw }
            Start-Sleep -Seconds 60
            $retryAt.Clear()
        }
        else { Start-Sleep -Seconds 5 }
    }
}
