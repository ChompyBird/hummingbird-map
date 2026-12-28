# Writes public/areas.json: the extent of each US state and county and each Canadian province, so a search can show all of it.
# Input is the outlines already in public/ (states.json and counties/, Natural Earth, public domain).
#   powershell -ExecutionPolicy Bypass -File tools\update-areas.ps1
$ErrorActionPreference = 'Stop'
Add-Type -ReferencedAssemblies System.Web.Extensions -TypeDefinition @'
using System; using System.IO; using System.Text; using System.Linq; using System.Collections; using System.Collections.Generic; using System.Globalization; using System.Web.Script.Serialization;
public static class Areas {
  static double[] Box(object rings) {
    var b = new double[] { 999, 999, -999, -999 };
    foreach (IEnumerable ring in (IEnumerable)rings) foreach (IList p in ring) {
      double x = Convert.ToDouble(p[0]), y = Convert.ToDouble(p[1]);
      b[0] = Math.Min(b[0], x); b[1] = Math.Min(b[1], y); b[2] = Math.Max(b[2], x); b[3] = Math.Max(b[3], y);
    }
    return b;
  }
  static string Text(double[] b) { return string.Join(",", b.Select(v => v.ToString("0.##", CultureInfo.InvariantCulture))); }
  public static string Run(string site) {
    var json = new JavaScriptSerializer { MaxJsonLength = int.MaxValue };
    // Outlines that are missing, cut short in the far north, or cross the 180 degree line.
    var boxes = new SortedDictionary<string, double[]>(StringComparer.Ordinal);
    foreach (var pair in (Dictionary<string, object>)json.DeserializeObject(File.ReadAllText(Path.Combine(site, "states.json"))))
      if (pair.Key.Contains("-")) boxes[pair.Key] = Box(pair.Value);
    boxes["US-AK"] = new double[] { -170, 54.5, -130, 71.4 };
    boxes["US-HI"] = new double[] { -160.3, 18.9, -154.8, 22.3 };
    boxes["CA-YT"] = new double[] { -141, 60, -123.8, 69.7 };
    boxes["CA-NT"] = new double[] { -136.5, 60, -102, 78.8 };
    boxes["CA-NU"] = new double[] { -120.7, 52, -61, 83.2 };
    int counties = 0; var lines = new List<string>();
    foreach (var state in boxes) {
      string file = Path.Combine(site, "counties", state.Key.Substring(3) + ".json"); var parts = new List<string>();
      if (state.Key.StartsWith("US-") && File.Exists(file)) foreach (object[] county in (object[])json.DeserializeObject(File.ReadAllText(file))) {
        var b = Box(county[1]); counties++;
        if (b[2] - b[0] > 180) b = new double[] { -180, b[1], -160, b[3] }; // the Aleutians
        parts.Add("[" + json.Serialize(county[0]) + "," + Text(b) + "]");
      }
      lines.Add("\"" + state.Key + "\":{\"box\":[" + Text(state.Value) + "],\"counties\":[" + string.Join(",", parts) + "]}");
    }
    File.WriteAllText(Path.Combine(site, "areas.json"), "{" + string.Join(",\n", lines) + "}\n", new UTF8Encoding(false));
    return boxes.Count + " states and provinces, " + counties + " counties";
  }
}
'@
$site = Join-Path (Split-Path $PSScriptRoot) 'public'
[Areas]::Run($site)
"wrote areas.json, $([Math]::Round((Get-Item (Join-Path $site 'areas.json')).Length / 1KB)) KB"
