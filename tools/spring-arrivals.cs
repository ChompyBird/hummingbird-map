using System; using System.Collections.Generic; using System.IO; using System.Linq; using System.Globalization; using System.Web.Script.Serialization;
// Notes the first spring report of each hummingbird in each US county, for collect.ps1.
//  - Only species that come back to that county in spring count, from tools/spring-windows.txt. An Anna's in Kansas does not.
//  - Only from `Early` days before they usually start to arrive until the last day of spring.
//  - A bird reported in January or February may have stayed for the winter, so later reports from around that spot do not count.
public static class Arrivals {
  const int Early = 24, LastDay = 171 /* June 20 */, Winter = 60; const double Spot = 0.05, Offshore = 0.15;
  class County { public string State, Name; public double[][][] Rings; public double W = 999, S = 999, E = -999, N = -999; public Dictionary<string, int> Days = new Dictionary<string, int>(); }
  static Dictionary<long, List<County>> squares; // counties by the one-degree squares they touch
  static readonly CultureInfo Inv = CultureInfo.InvariantCulture;
  static readonly List<object[]> noted = new List<object[]>();
  static long Square(double lat, double lng) { return (long)Math.Floor(lat) * 1000 + (long)Math.Floor(lng); }

  public static void Load(string counties, string windows) {
    noted.Clear(); if (squares != null) return;
    var json = new JavaScriptSerializer { MaxJsonLength = int.MaxValue }; var byName = new Dictionary<string, County>(); var found = new Dictionary<long, List<County>>();
    foreach (var file in Directory.GetFiles(counties, "*.json")) foreach (object[] item in (object[])json.DeserializeObject(File.ReadAllText(file))) {
      var c = new County { State = Path.GetFileNameWithoutExtension(file), Name = (string)item[0] };
      c.Rings = ((object[])item[1]).Select(ring => ((object[])ring).Select(p => ((object[])p).Select(v => Convert.ToDouble(v, Inv)).ToArray()).ToArray()).ToArray();
      foreach (var ring in c.Rings) foreach (var p in ring) { c.W = Math.Min(c.W, p[0]); c.E = Math.Max(c.E, p[0]); c.S = Math.Min(c.S, p[1]); c.N = Math.Max(c.N, p[1]); }
      byName[c.State + "\t" + c.Name] = c;
      for (double lat = Math.Floor(c.S - Offshore); lat <= c.N + Offshore; lat++) for (double lng = Math.Floor(c.W - Offshore); lng <= c.E + Offshore; lng++) {
        List<County> list; if (!found.TryGetValue(Square(lat, lng), out list)) found[Square(lat, lng)] = list = new List<County>(); list.Add(c);
      }
    }
    foreach (var line in File.ReadLines(windows)) { var p = line.Split('\t'); if (p.Length == 4) byName[p[0] + "\t" + p[1]].Days[p[2]] = int.Parse(p[3], Inv); }
    squares = found;
  }
  // The county a place is in or, just off a simplified coast, the nearest.
  static County At(double lat, double lng) {
    List<County> list; if (!squares.TryGetValue(Square(lat, lng), out list)) return null;
    foreach (var c in list) {
      if (lng < c.W || lng > c.E || lat < c.S || lat > c.N) continue; bool hit = false;
      foreach (var g in c.Rings) for (int i = 0, j = g.Length - 1; i < g.Length; j = i++)
        if (g[i][1] > lat != g[j][1] > lat && lng < (g[j][0] - g[i][0]) * (lat - g[i][1]) / (g[j][1] - g[i][1]) + g[i][0]) hit = !hit;
      if (hit) return c;
    }
    County best = null; double least = Offshore, k = Math.Cos(lat * Math.PI / 180);
    foreach (var c in list) foreach (var g in c.Rings) for (int i = 0, j = g.Length - 1; i < g.Length; j = i++) {
      double ax = (g[j][0] - lng) * k, ay = g[j][1] - lat, dx = (g[i][0] - g[j][0]) * k, dy = g[i][1] - g[j][1], len = dx * dx + dy * dy;
      double t = len > 0 ? Math.Max(0, Math.Min(1, -(ax * dx + ay * dy) / len)) : 0, d = Math.Sqrt((ax + t * dx) * (ax + t * dx) + (ay + t * dy) * (ay + t * dy));
      if (d < least) { least = d; best = c; }
    }
    return best;
  }
  public static string Where(double lat, double lng) { var c = At(lat, lng); return c == null ? "" : c.State + "|" + c.Name; }

  public static void Note(string code, double lat, double lng, string date) {
    int month = int.Parse(date.Substring(5, 2), Inv); if (month <= 6) noted.Add(new object[] { code, lat, lng, date.Substring(0, 10) });
  }
  public static string[] Years() { return noted.Select(n => ((string)n[3]).Substring(0, 4)).Distinct().ToArray(); }

  // Adds what was noted to one year's file: { states: { KS: { "Barton County": { rthhum: "2027-04-12" } } }, stayed: { rthhum: ["37.65,-97.3"] } }
  public static bool AddTo(Dictionary<string, object> saved, string year) {
    var states = Part(saved, "states"); var stayed = Part(saved, "stayed"); bool changed = false; var candidates = new List<object[]>(); var winter = new Dictionary<string, HashSet<string>>();
    foreach (var known in stayed) winter[known.Key] = new HashSet<string>(((System.Collections.IEnumerable)known.Value).Cast<object>().Select(v => (string)v));
    foreach (var n in noted) {
      string code = (string)n[0], date = (string)n[3]; if (date.Substring(0, 4) != year) continue;
      double lat = (double)n[1], lng = (double)n[2]; var c = At(lat, lng); int usual; if (c == null || !c.Days.TryGetValue(code, out usual)) continue;
      int m = int.Parse(date.Substring(5, 2), Inv), d = int.Parse(date.Substring(8, 2), Inv), day = new DateTime(2027, m, m == 2 && d == 29 ? 28 : d).DayOfYear, open = Math.Max(32, usual - Early);
      if (day >= open) { if (day <= LastDay) candidates.Add(new object[] { c, code, lat, lng, date }); }
      else if (day < Winter) { HashSet<string> spots; if (!winter.TryGetValue(code, out spots)) winter[code] = spots = new HashSet<string>(); if (spots.Add(Name(lat, lng, 0, 0))) changed = true; }
    }
    if (changed) foreach (var w in winter) stayed[w.Key] = w.Value.OrderBy(v => v, StringComparer.Ordinal).ToArray();
    foreach (var a in candidates) {
      var c = (County)a[0]; string code = (string)a[1], date = (string)a[4]; HashSet<string> spots; bool before = false;
      if (winter.TryGetValue(code, out spots)) for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) before |= spots.Contains(Name((double)a[2], (double)a[3], i, j));
      if (before) continue;
      var own = Part(Part(states, c.State), c.Name); object first;
      if (own.TryGetValue(code, out first) && string.CompareOrdinal((string)first, date) <= 0) continue;
      own[code] = date; changed = true;
    }
    return changed;
  }
  static string Name(double lat, double lng, int i, int j) { return ((Math.Round(lat / Spot) + i) * Spot).ToString("0.00", Inv) + "," + ((Math.Round(lng / Spot) + j) * Spot).ToString("0.00", Inv); }
  static Dictionary<string, object> Part(Dictionary<string, object> of, string name) {
    object part; if (!of.TryGetValue(name, out part)) of[name] = part = new Dictionary<string, object>(); return (Dictionary<string, object>)part;
  }
}