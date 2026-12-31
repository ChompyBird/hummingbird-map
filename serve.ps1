# Local server. Needs nothing installed beyond Windows PowerShell.
# Serves /public, and runs collect.ps1 in the background to keep public/data fresh.
# -NoCollect serves the saved files only.
param([int]$Port = 8787, [switch]$NoCollect)
$ErrorActionPreference = 'Stop'

$public = Join-Path $PSScriptRoot 'public'
$utf8 = New-Object Text.UTF8Encoding $false
$types = @{
    '.html' = 'text/html; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'
    '.css' = 'text/css; charset=utf-8'; '.json' = 'application/json; charset=utf-8'; '.svg' = 'image/svg+xml'; '.png' = 'image/png'; '.webp' = 'image/webp'; '.ico' = 'image/x-icon'; '.webmanifest' = 'application/manifest+json'
}
function Send-Bytes($response, [int]$status, [string]$type, [byte[]]$bytes) {
    $response.StatusCode = $status
    $response.ContentType = $type
    $response.Headers['Cache-Control'] = 'no-store'
    $response.ContentLength64 = $bytes.Length
    $response.OutputStream.Write($bytes, 0, $bytes.Length)
}
function Send-Json($response, [int]$status, [string]$text) {
    Send-Bytes $response $status 'application/json; charset=utf-8' $utf8.GetBytes($text)
}

# Problem reports. Online, worker.js does this; here each report is added to reports.txt, one line each.
function Save-Report($request, $response) {
    if ($request.Headers['Origin'] -ne "http://localhost:$Port") { return Send-Json $response 403 '{"error":"wrong_site"}' }
    if ($request.ContentLength64 -le 0 -or $request.ContentLength64 -gt 12000) { return Send-Json $response 413 '{"error":"too_long"}' }
    $reader = New-Object IO.StreamReader $request.InputStream, $utf8
    try { $sent = $reader.ReadToEnd() | ConvertFrom-Json } catch { return Send-Json $response 400 '{"error":"not_json"}' }
    if (-not $sent.website) {
        if (-not "$($sent.message)".Trim()) { return Send-Json $response 400 '{"error":"empty"}' }
        $line = [ordered]@{ sent = [DateTime]::UtcNow.ToString('s') + 'Z'; about = "$($sent.about)"; message = "$($sent.message)".Trim(); view = "$($sent.view)"; browser = "$($sent.browser)" } | ConvertTo-Json -Compress
        [IO.File]::AppendAllText((Join-Path $PSScriptRoot 'reports.txt'), "$line`r`n", $utf8)
    }
    Send-Json $response 200 '{"ok":true}'
}

$listener = New-Object Net.HttpListener
$listener.Prefixes.Add("http://localhost:$Port/")
$listener.Start()
Write-Host "Hummingbird map: http://localhost:$Port  (Ctrl+C to stop)"
# A second PowerShell thread, so collecting never holds up the page. It stops with the server.
if (-not $NoCollect) {
    $collector = [PowerShell]::Create()
    [void]$collector.AddScript([IO.File]::ReadAllText((Join-Path $PSScriptRoot 'collect.ps1'))).AddParameter('Root', $PSScriptRoot)
    $running = $collector.BeginInvoke()
}
try {
    while ($listener.IsListening) {
        $pending = $listener.GetContextAsync()
        while (-not $pending.Wait(200)) {   # short waits keep Ctrl+C responsive
            if ($running -and $running.IsCompleted) {
                Write-Host "The collector stopped: $($collector.InvocationStateInfo.Reason.Message)"
                $running = $null
            }
        }
        $request = $pending.Result.Request
        $response = $pending.Result.Response
        try {
            $path = $request.Url.AbsolutePath
            if ($request.HttpMethod -eq 'HEAD') { $response.StatusCode = 200 }
            elseif ($request.HttpMethod -eq 'POST' -and $path -eq '/api/report') { Save-Report $request $response }
            elseif ($request.HttpMethod -ne 'GET') { Send-Json $response 405 '{"error":"method_not_allowed"}' }
            else {
                if ($path.EndsWith('/')) { $path += 'index.html' }
                $full = [IO.Path]::GetFullPath((Join-Path $public ([Uri]::UnescapeDataString($path))))
                if ($full.StartsWith("$public\") -and (Test-Path -LiteralPath $full -PathType Leaf)) {
                    $type = $types[[IO.Path]::GetExtension($full)]
                    if (-not $type) { $type = 'application/octet-stream' }
                    Send-Bytes $response 200 $type ([IO.File]::ReadAllBytes($full))
                }
                elseif ("$($request.Headers['Accept'])" -match 'text/html' -and (Test-Path "$public\404.html")) { Send-Bytes $response 404 $types['.html'] ([IO.File]::ReadAllBytes("$public\404.html")) }
                else { Send-Json $response 404 '{"error":"not_found"}' }
            }
        }
        catch { Write-Host "Request error: $($_.Exception.Message)" }
        finally { try { $response.Close() } catch { } }
    }
}
finally { $listener.Close() }
