# Writes tools/spring-YEAR.txt: the first spring report of each species in each US county in a past year, which the state pages
# show until the next spring begins. Same rules as the live maps (tools/spring-arrivals.cs).
#   powershell -ExecutionPolicy Bypass -File tools\build-past-spring.ps1 -Reports counts.csv -Year 2025
# Reports: the file that tools/gbif-request.sql gives. It has four species, and places rounded to a quarter of a degree (within
# about 10 miles), so a date near a county line can belong to the county next door. The pages say so.
param([Parameter(Mandatory)][string]$Reports, [int]$Year = 2025)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Web.Extensions
Add-Type -Path (Join-Path $PSScriptRoot 'spring-arrivals.cs') -ReferencedAssemblies System.Web.Extensions, System.Core
Add-Type -TypeDefinition @'
using System; using System.Collections.Generic; using System.Globalization; using System.IO;
public static class PastSpring {
  static readonly Dictionary<string, string> Codes = new Dictionary<string, string> { {"Archilochus colubris","rthhum"}, {"Archilochus alexandri","bkchum"}, {"Selasphorus platycercus","brthum"}, {"Selasphorus rufus","rufhum"} };
  public static void Read(string file, int year, Action<string, double, double, string> note) {
    var inv = CultureInfo.InvariantCulture; string code;
    foreach (var line in File.ReadLines(file)) {
      var p = line.Split('\t'); if (p.Length < 7 || p[3] != year.ToString(inv) || !Codes.TryGetValue(p[0], out code)) continue;
      note(code, double.Parse(p[1], inv), double.Parse(p[2], inv), string.Format(inv, "{0}-{1:00}-{2:00}", year, int.Parse(p[4], inv), int.Parse(p[5], inv)));
    }
  }
}
'@
[Arrivals]::Load((Join-Path (Split-Path $PSScriptRoot) 'public\counties'), (Join-Path $PSScriptRoot 'spring-windows.txt'))
$note = [Delegate]::CreateDelegate([Action[string, double, double, string]], [Arrivals].GetMethod('Note'))
[PastSpring]::Read((Resolve-Path $Reports), $Year, $note)
$saved = New-Object 'Collections.Generic.Dictionary[string,object]'
[void][Arrivals]::AddTo($saved, "$Year")
$lines = New-Object 'Collections.Generic.List[string]'
foreach ($state in $saved['states'].GetEnumerator()) { foreach ($county in $state.Value.GetEnumerator()) { foreach ($bird in $county.Value.GetEnumerator()) {
  $lines.Add("$($state.Key)`t$($county.Key)`t$($bird.Key)`t$($bird.Value)")
} } }
$lines.Sort([StringComparer]::Ordinal)
$out = Join-Path $PSScriptRoot "spring-$Year.txt"
[IO.File]::WriteAllText($out, ($lines -join "`n"), (New-Object Text.UTF8Encoding $false))
"wrote $out, $($lines.Count) lines, $($saved['states'].Count) states"
