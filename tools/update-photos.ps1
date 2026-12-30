# Rebuilds public/photos.json: one freely licensed photo per species, from Wikipedia and Wikimedia Commons.
# Stores links and credits only; the pictures themselves stay on Wikimedia's servers, except the ones in photo-picks.json.
$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$public = Join-Path (Split-Path $PSScriptRoot) 'public'
$list = [IO.File]::ReadAllText("$public\hummingbirds.json") | ConvertFrom-Json

function Invoke-Wiki($site, $query) {
    $query.format = 'json'; $query.formatversion = '2'; $query.action = 'query'
    $body = ($query.GetEnumerator() | ForEach-Object { "$($_.Key)=$([Uri]::EscapeDataString($_.Value))" }) -join '&'
    for ($try = 1; ; $try++) {
        $client = [Net.WebClient]::new()
        $client.Encoding = [Text.Encoding]::UTF8
        $client.Headers['User-Agent'] = 'hummingbird-map-photo-list/1.0'
        try {
            $text = $client.DownloadString("https://$site/w/api.php?$body")
            Start-Sleep -Seconds 2
            return ($text | ConvertFrom-Json).query
        }
        catch {
            $response = ($_.Exception.GetBaseException() -as [Net.WebException]).Response
            if (-not $response -or [int]$response.StatusCode -ne 429 -or $try -ge 5) { throw }
            $wait = 0
            [void][int]::TryParse($response.Headers['Retry-After'], [ref]$wait)
            $wait = [Math]::Min([Math]::Max($wait, 10), 120)
            Write-Host "Asked to slow down; waiting $wait s"
            Start-Sleep -Seconds $wait
        }
        finally { $client.Dispose() }
    }
}
function ConvertTo-Plain($html) { ([Net.WebUtility]::HtmlDecode(($html -replace '<[^>]+>', ' ')) -replace '\s+', ' ').Trim() }

# Species -> lead photo on Wikipedia. Scientific names redirect to the right article.
$fileOf = @{}
for ($i = 0; $i -lt $list.Count; $i += 50) {
    $batch = $list[$i..([Math]::Min($i + 49, $list.Count - 1))]
    foreach ($field in 'sci', 'name') {
        $todo = @($batch | Where-Object { -not $fileOf[$_.code] })
        if (-not $todo) { continue }
        $r = Invoke-Wiki 'en.wikipedia.org' @{ titles = ($todo.$field -join '|'); redirects = '1'; prop = 'pageimages'; piprop = 'name'; pilicense = 'free'; pilimit = '50' }
        $to = @{}
        foreach ($n in @($r.normalized) + @($r.redirects)) { if ($n) { $to[$n.from] = $n.to } }
        $image = @{}
        foreach ($p in $r.pages) { if ($p.pageimage) { $image[$p.title] = $p.pageimage } }
        foreach ($s in $todo) {
            $title = $s.$field
            for ($hop = 0; $hop -lt 3 -and $to[$title]; $hop++) { $title = $to[$title] }
            if ($image[$title]) { $fileOf[$s.code] = $image[$title] }
        }
    }
}

# Chosen by hand: Wikipedia's photo cuts off the tail.
$fileOf['coshum'] = 'Costas_Hummingbird_male_RWD.jpg'

# Photo -> address, author and licence, from Commons.
$info = @{}
$files = @($fileOf.Values | Sort-Object -Unique)
for ($i = 0; $i -lt $files.Count; $i += 50) {
    $titles = ($files[$i..([Math]::Min($i + 49, $files.Count - 1))] | ForEach-Object { "File:$_" }) -join '|'
    $r = Invoke-Wiki 'commons.wikimedia.org' @{ titles = $titles; prop = 'imageinfo'; iiprop = 'url|extmetadata'; iiurlwidth = '500'; iiextmetadatafilter = 'Artist|LicenseShortName|LicenseUrl' }
    foreach ($p in $r.pages) { if ($p.imageinfo) { $info[($p.title -replace '^File:' -replace ' ', '_')] = $p.imageinfo[0] } }
}

# Real photos chosen by hand where Wikipedia has a drawing, a stuffed bird or a map. Their pictures are in public/photos. null: no photo to be had.
$picks = [IO.File]::ReadAllText("$PSScriptRoot\photo-picks.json") | ConvertFrom-Json
$out = [ordered]@{}
foreach ($s in $list) {
    if ($picks.PSObject.Properties[$s.code]) {
        if ($picks.($s.code)) { $out[$s.code] = @($picks.($s.code)) }
        continue
    }
    $x = if ($fileOf[$s.code]) { $info[($fileOf[$s.code] -replace ' ', '_')] }
    if (-not $x) { continue }
    $by = ConvertTo-Plain $x.extmetadata.Artist.value
    if ($by.Length -gt 70) { $by = $by.Substring(0, 67) + '...' }
    # Order: picture, page with full credit, author, licence. public/birds.js reads the same order.
    $out[$s.code] = @(($x.thumburl -replace '\?utm_.*'), $x.descriptionurl, $by, $x.extmetadata.LicenseShortName.value)
}
$text = "{`n" + (($out.GetEnumerator() | ForEach-Object { "`"$($_.Key)`":$(ConvertTo-Json @($_.Value) -Compress)" }) -join ",`n") + "`n}"
[IO.File]::WriteAllText("$public\photos.json", $text, [Text.UTF8Encoding]::new($false))
"$($out.Count) of $($list.Count) species have a photo"
