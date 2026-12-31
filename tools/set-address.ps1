# Puts the site's full web address where search engines and shared links need it: tags in every page, robots.txt and sitemap.xml.
# Only the publishing step runs this, on its own copy.
#   tools\set-address.ps1 -Address https://example.com
param([Parameter(Mandatory)][string]$Address, [string]$Site = (Join-Path (Split-Path $PSScriptRoot) 'public'))
$ErrorActionPreference = 'Stop'
$utf8 = New-Object Text.UTF8Encoding $false
$Address = $Address.Trim().TrimEnd('/')
if ($Address -notmatch '^https://[a-z0-9.-]+$') { throw "SITE_URL should look like https://example.com, not '$Address'." }
$about = [ordered]@{ '@context' = 'https://schema.org'; '@type' = 'WebSite'; name = 'Hummingbird Map'; url = "$Address/" } | ConvertTo-Json -Compress
$pages = @(Get-Item (Join-Path $Site 'index.html')) + @(Get-ChildItem (Join-Path $Site 'about'), (Join-Path $Site 'states'), (Join-Path $Site 'species'), (Join-Path $Site 'countries'), (Join-Path $Site 'es'), (Join-Path $Site 'pt'), (Join-Path $Site 'fr') -Filter 'index.html' -Recurse | Sort-Object FullName)
$root = (Get-Item $Site).FullName.TrimEnd('\')
$links = foreach ($page in $pages) {
    $link = $Address + $page.DirectoryName.Substring($root.Length).Replace('\', '/') + '/'
    $text = [IO.File]::ReadAllText($page.FullName)
    $old = [regex]::Match($text, '<meta property="og:image" content="(?:\.\./)*(states/[a-z-]+/preview\.jpg|preview\.png)">')
    if (-not $old.Success) { throw "The preview tag was not found in $($page.FullName)." }
    $new = "<link rel=`"canonical`" href=`"$link`">`n<meta property=`"og:url`" content=`"$link`">`n<meta property=`"og:image`" content=`"$Address/$($old.Groups[1].Value)`">"
    # Links between the languages of a page have to be full addresses.
    $text = [regex]::Replace($text, '(<link rel="alternate" hreflang="[a-z-]+" href=")(?:\.\./)*', "`${1}$Address/")
    # The path to the page, which search results can show above its title.
    $trail = [regex]::Match($text, '<nav class="crumbs[^>]*>(?:<span>)?(.*?)</(?:span|nav)>').Groups[1].Value
    if ($trail) {
        $n = 0
        $steps = foreach ($step in $trail -split ' / ') {
            $n++
            $item = [ordered]@{ '@type' = 'ListItem'; position = $n; name = [Net.WebUtility]::HtmlDecode(($step -replace '<[^>]+>')) }
            if ($step -match 'href="([^"]*)"') { $item.item = [Uri]::new([Uri]$link, $Matches[1]).AbsoluteUri }
            $item
        }
        $path = [ordered]@{ '@context' = 'https://schema.org'; '@type' = 'BreadcrumbList'; itemListElement = @($steps) } | ConvertTo-Json -Compress -Depth 4
        $new += "`n<script type=`"application/ld+json`">$path</script>"
    }
    if ($link -eq "$Address/") { $new += "`n<script type=`"application/ld+json`">$about</script>" }
    [IO.File]::WriteAllText($page.FullName, $text.Replace($old.Value, $new), $utf8)
    $link
}
[IO.File]::WriteAllText((Join-Path $Site 'robots.txt'), "User-agent: *`nAllow: /`n`nSitemap: $Address/sitemap.xml`n", $utf8)
$urls = ($links | ForEach-Object { "  <url><loc>$_</loc></url>" }) -join "`n"
[IO.File]::WriteAllText((Join-Path $Site 'sitemap.xml'), "<?xml version=`"1.0`" encoding=`"UTF-8`"?>`n<urlset xmlns=`"http://www.sitemaps.org/schemas/sitemap/0.9`">`n$urls`n</urlset>`n", $utf8)
"Web address set to $Address on $($pages.Count) pages"
