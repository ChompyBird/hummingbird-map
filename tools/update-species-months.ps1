# Writes tools/species-months.json: how many reports of each common species, and of all birds, there are per half degree and month.
# Input is the GBIF download for the Americas (bird, lat, lng, month, day, n), the same one the southern dates come from.
#   powershell -ExecutionPolicy Bypass -File tools\update-species-months.ps1 -Data C:\path\to\americas.tsv
param([Parameter(Mandatory)][string]$Data)
$ErrorActionPreference = 'Stop'
Add-Type -TypeDefinition @'
using System; using System.IO; using System.Text; using System.Linq; using System.Collections.Generic; using System.Globalization;
public static class SpeciesMonths {
  // Species with more than 10,000 reports in the USA, by the names GBIF uses.
  static readonly Dictionary<string, string> Codes = new Dictionary<string, string> {
    {"Archilochus colubris","rthhum"},{"Archilochus alexandri","bkchum"},{"Calypte anna","annhum"},{"Calypte costae","coshum"},{"Selasphorus rufus","rufhum"},
    {"Selasphorus sasin","allhum"},{"Selasphorus platycercus","brthum"},{"Selasphorus calliope","calhum"},{"Cynanthus latirostris","brbhum"},{"Amazilia yucatanensis","bubhum"},
    {"Eugenes fulgens","maghum1"},{"Leucolia violiceps","vichum"},{"Lampornis clemenciae","buthum"},{"Calothorax lucifer","luchum"} };
  public static string Run(string input, string output) {
    var tables = new Dictionary<string, Dictionary<string, long[]>> { { "all", new Dictionary<string, long[]>() } };
    foreach (var code in Codes.Values) tables[code] = new Dictionary<string, long[]>();
    foreach (var line in File.ReadLines(input).Skip(1)) {
      var p = line.Split('\t');
      if (double.Parse(p[1], CultureInfo.InvariantCulture) < 5) continue;
      string place = p[1].Replace(".0", "") + "," + p[2].Replace(".0", ""), code;
      int month = int.Parse(p[3]) - 1; long n = long.Parse(p[5]);
      Add(tables["all"], place, month, n);
      if (Codes.TryGetValue(p[0], out code)) Add(tables[code], place, month, n);
    }
    var text = new StringBuilder("{");
    foreach (var table in tables) {
      if (text.Length > 1) text.Append(",\n");
      text.Append("\"" + table.Key + "\":{" + string.Join(",", table.Value.OrderBy(c => c.Key, StringComparer.Ordinal).Select(c => "\"" + c.Key + "\":[" + string.Join(",", c.Value) + "]")) + "}");
    }
    File.WriteAllText(output, text.Append("}\n").ToString(), new UTF8Encoding(false));
    return string.Join(", ", tables.Select(t => t.Key + " " + t.Value.Count));
  }
  static void Add(Dictionary<string, long[]> table, string place, int month, long n) {
    long[] months; if (!table.TryGetValue(place, out months)) table[place] = months = new long[12];
    months[month] += n;
  }
}
'@
$out = Join-Path $PSScriptRoot 'species-months.json'
[SpeciesMonths]::Run((Resolve-Path $Data).Path, $out)
"wrote $out, $([Math]::Round((Get-Item $out).Length / 1MB, 1)) MB"
