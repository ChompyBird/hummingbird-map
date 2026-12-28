# Rebuilds public/hummingbirds.json from the eBird taxonomy (no API key needed).
# eBird revises its taxonomy about once a year; re-run this afterwards.
$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
Add-Type -AssemblyName System.Web.Extensions

$client = New-Object Net.WebClient
$client.Encoding = [Text.Encoding]::UTF8
$raw = $client.DownloadString('https://api.ebird.org/v2/ref/taxonomy/ebird?fmt=json&cat=species')

$json = New-Object Web.Script.Serialization.JavaScriptSerializer
$json.MaxJsonLength = [int]::MaxValue
$rows = foreach ($s in $json.DeserializeObject($raw)) {
    if ($s['familyCode'] -eq 'trochi1') {
        '  ' + $json.Serialize([ordered]@{ code = $s['speciesCode']; name = $s['comName']; sci = $s['sciName'] })
    }
}
if (@($rows).Count -lt 300) { throw "Only $(@($rows).Count) hummingbirds found; leaving the existing file alone." }

$out = Join-Path $PSScriptRoot '..\public\hummingbirds.json'
[IO.Directory]::CreateDirectory((Split-Path $out)) | Out-Null
[IO.File]::WriteAllText($out, "[`n" + ($rows -join ",`n") + "`n]`n", (New-Object Text.UTF8Encoding $false))
"Wrote $(@($rows).Count) species."
