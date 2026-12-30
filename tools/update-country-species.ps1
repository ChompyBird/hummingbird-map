# Writes tools/country-species.json: reports of each hummingbird, and of all birds, per half degree and month inside a country,
# how many reports of each species there are in all of the Americas, and public/names-es.json, the Spanish names of each species in
# general and wherever a country has its own, with names-pt.json and names-fr.json (eBird taxonomy, no key needed).
# Input is the GBIF download for the Americas (bird, lat, lng, month, day, n), as its zip or the file in it.
#   powershell -ExecutionPolicy Bypass -File tools\update-country-species.ps1 -Data C:\path\to\americas.zip
# With -NamesOnly in place of -Data it only fetches the names again.
param([string]$Data, [switch]$NamesOnly, [string]$Countries = 'CA MX BZ GT HN SV NI CR PA CO VE EC PE BO BR PY UY AR CL GY SR GF TT CU JM HT DO PR BS TC KY VI VG AI MF SX BL BQ KN AG MS GP DM MQ LC VC BB GD AW CW')
$ErrorActionPreference = 'Stop'
$site = Join-Path (Split-Path $PSScriptRoot) 'public'
if (-not $NamesOnly) {
if (-not $Data) { throw 'Give the GBIF download with -Data, or use -NamesOnly.' }
Add-Type -ReferencedAssemblies System.IO.Compression, System.IO.Compression.FileSystem, System.Web.Extensions, System.Core -TypeDefinition @"
using System; using System.IO; using System.IO.Compression; using System.Linq; using System.Collections; using System.Collections.Generic; using System.Globalization; using System.Text;
public static class CountrySpecies {
  // Names GBIF uses that differ from eBird's.
  static readonly Dictionary<string, string> Renamed = new Dictionary<string, string> { {"Leucolia violiceps","Ramosomyia violiceps"},{"Leucolia viridifrons","Ramosomyia viridifrons"},
    {"Amazilia boucardi","Chrysuronia boucardi"},{"Clytolaema rubricauda","Heliodoxa rubricauda"},{"Calliphlox bryantae","Philodice bryantae"},{"Calliphlox mitchellii","Philodice mitchellii"} };
  // Islands so small or close that they share squares. A square no country has most of counts for each of these in it.
  static readonly string[] Small = "AI MF SX BL KN AG MS GP DM MQ LC VC BB GD VI VG TC KY".Split(' ');
  class Area { public List<double[][]> Rings; public double W = 999, S = 999, E = -999, N = -999; }
  static Area Outline(object o) {
    var a = new Area { Rings = new List<double[][]>() };
    foreach (object ring in (IEnumerable)o) a.Rings.Add(((IEnumerable)ring).Cast<object>().Select(p => ((IEnumerable)p).Cast<object>().Select(v => Convert.ToDouble(v, CultureInfo.InvariantCulture)).ToArray()).ToArray());
    foreach (var p in a.Rings.SelectMany(r => r)) { a.W = Math.Min(a.W, p[0]); a.E = Math.Max(a.E, p[0]); a.S = Math.Min(a.S, p[1]); a.N = Math.Max(a.N, p[1]); }
    return a;
  }
  static bool Inside(Area a, double x, double y) {
    if (x < a.W || x > a.E || y < a.S || y > a.N) return false;
    bool c = false;
    foreach (var r in a.Rings) for (int i = 0, j = r.Length - 1; i < r.Length; j = i++)
      if ((r[i][1] > y) != (r[j][1] > y) && x < (r[j][0] - r[i][0]) * (y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c;
    return c;
  }
  public static string Run(string input, string site, string output, string[] countries) {
    var json = new System.Web.Script.Serialization.JavaScriptSerializer { MaxJsonLength = int.MaxValue };
    var areas = new Dictionary<string, Area>();
    foreach (var file in new[] { "states.json", "americas.json" }) foreach (var pair in (Dictionary<string, object>)json.DeserializeObject(File.ReadAllText(Path.Combine(site, file)))) areas[pair.Key] = Outline(pair.Value);
    // The outline of France holds its parts of the Americas.
    var france = areas["FR"]; areas.Remove("FR");
    foreach (var part in new[] { "GF", "GP", "MQ" }) {
      var a = new Area { Rings = france.Rings.Where(r => (r[0][1] < 8 ? "GF" : r[0][1] < 15.3 ? "MQ" : "GP") == part).ToList() };
      foreach (var p in a.Rings.SelectMany(r => r)) { a.W = Math.Min(a.W, p[0]); a.E = Math.Max(a.E, p[0]); a.S = Math.Min(a.S, p[1]); a.N = Math.Max(a.N, p[1]); }
      areas[part] = a;
    }
    var codes = new Dictionary<string, string>();
    foreach (Dictionary<string, object> s in (object[])json.DeserializeObject(File.ReadAllText(Path.Combine(site, "hummingbirds.json")))) codes[(string)s["sci"]] = (string)s["code"];
    // The country a square belongs to: one that holds most of the land in it, or nearly all beside the USA, where there are far more reports.
    var owners = new Dictionary<string, string>();
    Func<string, double, double, string> owner = (key, lat, lng) => {
      string own; if (owners.TryGetValue(key, out own)) return own;
      var count = new Dictionary<string, int>(); int land = 0;
      var near = areas.Where(a => a.Value.W <= lng + .25 && a.Value.E >= lng - .25 && a.Value.S <= lat + .25 && a.Value.N >= lat - .25).ToList();
      for (int i = 0; i < 7; i++) for (int j = 0; j < 7; j++) foreach (var a in near) if (Inside(a.Value, lng - .25 + (i + .5) / 14, lat - .25 + (j + .5) / 14)) {
        string c = a.Key.Substring(0, 2); int n; count.TryGetValue(c, out n); count[c] = n + 1; land++; break; }
      own = count.Where(c => countries.Contains(c.Key) && c.Value >= land * (count.ContainsKey("US") ? 0.9 : 0.7)).Select(c => c.Key).FirstOrDefault() ?? string.Join(" ", count.Keys.Intersect(Small));
      return owners[key] = own;
    };
    var found = countries.ToDictionary(c => c, c => new Dictionary<string, Dictionary<string, long[]>>());
    var everywhere = new Dictionary<string, long>(); var unknown = new HashSet<string>();
    using (var zip = input.EndsWith(".zip", StringComparison.OrdinalIgnoreCase) ? ZipFile.OpenRead(input) : null)
    using (var reader = new StreamReader(zip != null ? zip.Entries.OrderByDescending(e => e.Length).First().Open() : File.OpenRead(input))) {
      reader.ReadLine(); string line;
      while ((line = reader.ReadLine()) != null) {
        var p = line.Split('\t'); long n = long.Parse(p[5]); string code = "all", sci;
        if (p[0] == "") continue;
        if (p[0] != "all other birds") {
          sci = Renamed.ContainsKey(p[0]) ? Renamed[p[0]] : p[0];
          if (!codes.TryGetValue(sci, out code)) { unknown.Add(p[0]); continue; }
          long t; everywhere.TryGetValue(code, out t); everywhere[code] = t + n;
        }
        string key = p[1].Replace(".0", "") + "," + p[2].Replace(".0", ""), own = owner(key, double.Parse(p[1], CultureInfo.InvariantCulture), double.Parse(p[2], CultureInfo.InvariantCulture));
        if (own == "") continue;
        int m = int.Parse(p[3]) - 1;
        foreach (var place in own.Split(' ')) foreach (var name in code == "all" ? new[] { "all" } : new[] { "all", code }) {
          Dictionary<string, long[]> cells; if (!found[place].TryGetValue(name, out cells)) found[place][name] = cells = new Dictionary<string, long[]>();
          long[] months; if (!cells.TryGetValue(key, out months)) cells[key] = months = new long[12];
          months[m] += n;
        }
      }
    }
    var text = new StringBuilder("{\n\"everywhere\":{" + string.Join(",", everywhere.Select(s => "\"" + s.Key + "\":" + s.Value)) + "}"); var said = new StringBuilder();
    foreach (var c in countries) {
      if (!found[c].ContainsKey("all")) { said.AppendLine(c + ": nothing"); continue; }
      text.Append(",\n\"" + c + "\":{");
      text.Append(string.Join(",\n", found[c].OrderByDescending(s => s.Value.Values.Sum(v => v.Sum())).Select(s => "\"" + s.Key + "\":{" + string.Join(",", s.Value.OrderBy(k => k.Key, StringComparer.Ordinal).Select(k => "\"" + k.Key + "\":[" + string.Join(",", k.Value) + "]")) + "}")) + "}");
      said.AppendLine(c + ": " + (found[c].Count - 1) + " species, " + found[c]["all"].Count + " squares");
    }
    File.WriteAllText(output, text + "\n}\n", new UTF8Encoding(false));
    return said + "names not matched: " + string.Join(", ", unknown);
  }
}
"@
$out = Join-Path $PSScriptRoot 'country-species.json'
[CountrySpecies]::Run((Resolve-Path $Data).Path, $site, $out, $Countries.Split(' '))
"wrote $out, $([Math]::Round((Get-Item $out).Length / 1KB)) KB"
}

[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
Add-Type -AssemblyName System.Web.Extensions
$json = New-Object Web.Script.Serialization.JavaScriptSerializer
$json.MaxJsonLength = [int]::MaxValue
$client = New-Object Net.WebClient
$client.Encoding = [Text.Encoding]::UTF8
$codes = @($json.DeserializeObject([IO.File]::ReadAllText((Join-Path $site 'hummingbirds.json'))) | ForEach-Object { $_['code'] })
function Read-Names($locale) { # in batches, unhurried: only the hummingbirds are asked for
  $names = [ordered]@{}
  for ($i = 0; $i -lt $codes.Count; $i += 130) {
    $some = $codes[$i..([Math]::Min($i + 129, $codes.Count - 1))] -join ','
    foreach ($s in $json.DeserializeObject($client.DownloadString("https://api.ebird.org/v2/ref/taxonomy/ebird?fmt=json&locale=$locale&species=$some"))) { $names[$s['speciesCode']] = $s['comName'] }
    Start-Sleep -Milliseconds 400
  }
  if ($names.Count -lt $codes.Count - 5) { throw "Only $($names.Count) names in $locale; leaving the existing file alone." }
  $names
}
$english = Read-Names 'en'; $general = Read-Names 'es'
$parts = @('"es":' + $json.Serialize($general))
foreach ($c in 'MX CR HN PA CU DO PR VE EC PE BO PY UY AR CL'.Split(' ')) {
  $own = [ordered]@{}; $names = Read-Names "es_$c"
  # Where a country has no name for a bird, eBird answers in English; the general Spanish name is better.
  foreach ($code in $names.Keys) { if ($names[$code] -cne $english[$code] -and $names[$code] -cne $general[$code]) { $own[$code] = $names[$code] } }
  $parts += "`"$c`":" + $json.Serialize($own)
  "$c has $($own.Count) names of its own"
}
[IO.File]::WriteAllText((Join-Path $site 'names-es.json'), "{`n" + ($parts -join ",`n") + "`n}`n", (New-Object Text.UTF8Encoding $false))
"wrote $($general.Count) Spanish names"

# French names are the same everywhere. Brazil's come in lower case, and in English for birds without one.
$french = Read-Names 'fr'; $brazil = Read-Names 'pt_BR'; $portuguese = [ordered]@{}
foreach ($code in $brazil.Keys) { if ($brazil[$code] -ine $english[$code]) { $portuguese[$code] = $brazil[$code].Substring(0, 1).ToUpper() + $brazil[$code].Substring(1) } }
foreach ($set in @(@('fr', $french), @('pt', $portuguese))) {
  [IO.File]::WriteAllText((Join-Path $site "names-$($set[0]).json"), "{`"$($set[0])`":" + $json.Serialize($set[1]) + "}`n", (New-Object Text.UTF8Encoding $false))
}
"wrote $($french.Count) French and $($portuguese.Count) Portuguese names"