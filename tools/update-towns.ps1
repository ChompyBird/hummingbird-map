# Writes public/towns.json, the towns suggested while typing in the place search, largest first, and public/world-towns.json,
# the capitals and larger towns of countries without hummingbirds: [name, country, lat, lng, place among those in towns.json].
# Input is cities500.txt from https://download.geonames.org/export/dump/cities500.zip (GeoNames, CC BY 4.0).
#   powershell -ExecutionPolicy Bypass -File tools\update-towns.ps1 -Data C:\path\to\cities500.txt
param([Parameter(Mandatory)][string]$Data)
$ErrorActionPreference = 'Stop'
Add-Type -TypeDefinition @'
using System; using System.IO; using System.Text; using System.Linq; using System.Collections.Generic; using System.Globalization;
public static class Towns {
  static readonly Dictionary<string, string> Provinces = new Dictionary<string, string> { {"01","AB"},{"02","BC"},{"03","MB"},{"04","NB"},{"05","NL"},{"07","NS"},{"08","ON"},{"09","PE"},{"10","QC"},{"11","SK"},{"12","YT"},{"13","NT"},{"14","NU"} };
  static string Text(string s) { return "\"" + s.Replace("\\", "\\\\").Replace("\"", "\\\"") + "\""; }
  public static string Run(string input, string output, string[] countries) {
    var wanted = new HashSet<string>(countries); var skip = new HashSet<string> { "PPLX", "PPLH", "PPLQ", "PPLW" };
    var towns = new List<Tuple<long, string>>(); var areas = new List<string>(); var seen = new HashSet<string>();
    foreach (var line in File.ReadLines(input)) {
      var p = line.Split('\t'); long people = long.Parse(p[14]);
      if (!wanted.Contains(p[8]) || skip.Contains(p[7])) continue;
      bool near = p[8] == "US" || p[8] == "CA";
      if (people < (near ? 500 : 5000)) continue;
      string part = p[8] == "US" ? p[10] : "", area;
      if (p[8] == "CA") Provinces.TryGetValue(p[10], out part);
      area = near ? p[8] + "-" + part : p[8];
      int at = areas.IndexOf(area); if (at < 0) { at = areas.Count; areas.Add(area); }
      double lat = double.Parse(p[4], CultureInfo.InvariantCulture), lng = double.Parse(p[5], CultureInfo.InvariantCulture);
      towns.Add(Tuple.Create(people, "[" + Text(p[1]) + "," + at + "," + lat.ToString("0.##", CultureInfo.InvariantCulture) + "," + lng.ToString("0.##", CultureInfo.InvariantCulture) + "]"));
    }
    File.WriteAllText(output, "{\"areas\":[" + string.Join(",", areas.Select(Text)) + "],\n\"towns\":[" + string.Join(",\n", towns.OrderByDescending(t => t.Item1).Select(t => t.Item2)) + "]}\n", new UTF8Encoding(false));
    return towns.Count + " towns in " + areas.Count + " states, provinces and countries";
  }
  public static string World(string input, string output, string[] countries) {
    var wanted = new HashSet<string>(countries); var skip = new HashSet<string> { "PPLX", "PPLH", "PPLQ", "PPLW" };
    var here = new List<long>(); var towns = new List<string[]>(); var codes = new SortedSet<string>(StringComparer.Ordinal);
    foreach (var line in File.ReadLines(input)) {
      var p = line.Split('\t'); long people = long.Parse(p[14]);
      if (skip.Contains(p[7])) continue;
      if (wanted.Contains(p[8])) { if (people >= (p[8] == "US" || p[8] == "CA" ? 500 : 5000)) here.Add(people); continue; }
      codes.Add(p[8]);
      if (people >= 200000 || p[7] == "PPLC") towns.Add(p);
    }
    here.Sort(); var list = codes.ToList();
    Func<string, string> number = s => double.Parse(s, CultureInfo.InvariantCulture).ToString("0.##", CultureInfo.InvariantCulture);
    // A town abroad goes among those of the Americas with a quarter of its people, so near ones come first unless they are far smaller.
    var rows = towns.OrderByDescending(p => long.Parse(p[14])).Select(p => { int at = here.BinarySearch(long.Parse(p[14]) / 4); if (at < 0) at = ~at;
      return "[" + Text(p[1]) + "," + list.IndexOf(p[8]) + "," + number(p[4]) + "," + number(p[5]) + "," + (here.Count - at) + "]"; });
    File.WriteAllText(output, "{\"countries\":[" + string.Join(",", list.Select(Text)) + "],\n\"towns\":[" + string.Join(",\n", rows) + "]}\n", new UTF8Encoding(false));
    return towns.Count + " towns in " + list.Count + " other countries";
  }
}
'@
$site = Join-Path (Split-Path $PSScriptRoot) 'public'
$regions = [IO.File]::ReadAllText((Join-Path $site 'regions.json')) | ConvertFrom-Json
$countries = foreach ($region in $regions) { foreach ($country in $region.countries) { $country[0] } }
$out = Join-Path $site 'towns.json'
[Towns]::Run((Resolve-Path $Data).Path, $out, $countries)
[Towns]::World((Resolve-Path $Data).Path, (Join-Path $site 'world-towns.json'), $countries)
"wrote $out, $([Math]::Round((Get-Item $out).Length / 1KB)) KB"
