using System; using System.Collections.Generic; using System.IO; using System.Globalization; using System.Threading.Tasks;
// Sightings of one species: how many on each day of the year, for each quarter-degree square.
public class Species {
  public Dictionary<int, float[]> Cells = new Dictionary<int, float[]>(); public double Count;
  public List<double[]> Places = new List<double[]>(); public List<float[]> Days = new List<float[]>(); public List<int>[,] Bins = new List<int>[45, 110];
}
public static class Dates {
  public const double South = 24, West = -150, Step = 0.5; public const int Rows = 77, Cols = 198;
  static readonly CultureInfo Inv = CultureInfo.InvariantCulture;
  public static Dictionary<string, Species> Read(string file) {
    var all = new Dictionary<string, Species>(); bool head = true;
    foreach (var line in File.ReadLines(file)) {
      if (head) { head = false; continue; }
      var p = line.Split('\t'); double lat = double.Parse(p[1], Inv), lng = double.Parse(p[2], Inv);
      int month = int.Parse(p[4]), date = int.Parse(p[5]); if (month == 2 && date == 29) date = 28;
      if (lat < South || lat >= 68 || lng < West || lng >= -41) continue;
      Species s; if (!all.TryGetValue(p[0], out s)) all[p[0]] = s = new Species();
      int key = (int)Math.Round(lat * 4) * 10000 + (int)Math.Round((lng + 200) * 4); float[] days;
      if (!s.Cells.TryGetValue(key, out days)) {
        s.Cells[key] = days = new float[182]; int r = (int)(lat - South), c = (int)(lng - West);
        if (s.Bins[r, c] == null) s.Bins[r, c] = new List<int>();
        s.Bins[r, c].Add(s.Places.Count); s.Places.Add(new[] { lat, lng }); s.Days.Add(days);
      }
      float n = float.Parse(p[6], Inv); days[new DateTime(2027, month, date).DayOfYear] += n; s.Count += n;
    }
    return all;
  }
  // Western mountains run north to south, so birds there are compared up and down a valley before across a range.
  static double Across(double lat, double lng) { return Math.Cos(lat * Math.PI / 180) * (1 + 0.9 * Math.Max(0, Math.Min(1, (-103 - lng) / 6))); }
  public static double At(double[,] g, double lat, double lng) {
    double y = Math.Max(0, Math.Min(Rows - 1.001, (lat - South) / Step)), x = Math.Max(0, Math.Min(Cols - 1.001, (lng - West) / Step));
    int r = (int)y, c = (int)x; y -= r; x -= c;
    return (g[r, c] * (1 - x) + g[r, c + 1] * x) * (1 - y) + (g[r + 1, c] * (1 - x) + g[r + 1, c + 1] * x) * y;
  }
  public static List<KeyValuePair<double, int>> Near(Species s, double lat, double lng, double reach) {
    var found = new List<KeyValuePair<double, int>>(); double k = Across(lat, lng);
    int dr = (int)Math.Ceiling(reach), dc = (int)Math.Ceiling(reach / k), r0 = (int)(lat - South), c0 = (int)(lng - West);
    for (int r = Math.Max(0, r0 - dr); r <= Math.Min(44, r0 + dr); r++) for (int c = Math.Max(0, c0 - dc); c <= Math.Min(109, c0 + dc); c++) {
      if (s.Bins[r, c] == null) continue;
      foreach (int i in s.Bins[r, c]) { double dy = s.Places[i][0] - lat, dx = (s.Places[i][1] - lng) * k, d = Math.Sqrt(dy * dy + dx * dx); if (d <= reach) found.Add(new KeyValuePair<double, int>(d, i)); }
    }
    found.Sort((a, b) => a.Key.CompareTo(b.Key));
    return found;
  }
  // reach[r, c]: how far the nearest `want` sightings stretch, in degrees; 99 where there are too few.
  public static double[,] Fit(Species s, double share, double[,] start, int want, double least, double[,] reach) {
    var g = (double[,])start.Clone(); var near = new List<KeyValuePair<double, int>>[Rows, Cols];
    var threads = new ParallelOptions { MaxDegreeOfParallelism = 4 };
    var spring = new double[s.Places.Count]; for (int i = 0; i < spring.Length; i++) for (int d = 41; d < 182; d++) spring[i] += s.Days[i][d];
    Parallel.For(0, Rows, threads, r => {
      for (int c = 0; c < Cols; c++) {
        double lat = South + r * Step, lng = West + c * Step; reach[r, c] = 99;
        foreach (double look in new[] { 1.5, 4.0, 8.0 }) {
          var list = Near(s, lat, lng, look); double n = 0; int k = 0;
          while (k < list.Count && (n < want || list[k].Key < 2 * least)) n += spring[list[k++].Value];
          if (n < want && look < 8) continue;
          if (n >= want / 4) { near[r, c] = list.GetRange(0, k); reach[r, c] = Math.Max(least, n < want ? 8 : list[k - 1].Key / 2); }
          break;
        }
      }
    });
    for (int pass = 0; pass < 9; pass++) {
      var here = new double[s.Places.Count]; for (int i = 0; i < here.Length; i++) here[i] = At(g, s.Places[i][0], s.Places[i][1]);
      var next = new double[Rows, Cols];
      Parallel.For(0, Rows, threads, r => {
        var late = new double[320]; // sightings by quarter days after the surface, from 35 before to 45 after
        for (int c = 0; c < Cols; c++) {
          if (near[r, c] == null) { next[r, c] = double.NaN; continue; }
          Array.Clear(late, 0, 320); double h = reach[r, c], total = 0, daily = 0, from = Math.Max(-35, 41 - g[r, c]);
          foreach (var o in near[r, c]) {
            double w = Math.Exp(-o.Key * o.Key / (2 * h * h)); var days = s.Days[o.Value];
            for (int d = 1; d < 41; d++) daily += w * days[d] / 40; // wintering birds reported per day
            for (int d = 41; d < 182; d++) { if (days[d] == 0) continue; int b = (int)((d - here[o.Value] + 35) * 4); if (b >= 0 && b < 320) { late[b] += w * days[d]; total += w * days[d]; } }
          }
          total = Math.Max(total * 0.2, total - daily * (45 - from));
          double run = 0; int at = 0; for (; at < 319; at++) { run += late[at]; if (run - 1.2 * daily * Math.Max(0, at / 4.0 - 35 - from) >= share * total) break; }
          next[r, c] = g[r, c] + Math.Max(-12, Math.Min(12, (at / 4.0 - 35) * 0.8));
        }
      });
      g = Smooth(next, g, 0.9);
    }
    return g;
  }
  // Gaussian smoothing that skips unknown points; where nothing is near, keeps the fallback.
  public static double[,] Smooth(double[,] v, double[,] fallback, double width) {
    var o = new double[Rows, Cols]; int n = (int)Math.Ceiling(width * 3);
    for (int r = 0; r < Rows; r++) for (int c = 0; c < Cols; c++) {
      double t = 0, w = 0;
      for (int i = -n; i <= n; i++) for (int j = -n; j <= n; j++) {
        int a = r + i, b = c + j; if (a < 0 || b < 0 || a >= Rows || b >= Cols || double.IsNaN(v[a, b])) continue;
        double e = Math.Exp(-(i * i + j * j * 0.6) / (2 * width * width)); t += e * v[a, b]; w += e;
      }
      o[r, c] = w > 0 ? t / w : fallback[r, c];
    }
    return o;
  }
  public static double[,] Slope(double at35, double perDegree) {
    var g = new double[Rows, Cols];
    for (int r = 0; r < Rows; r++) for (int c = 0; c < Cols; c++) g[r, c] = at35 + (South + r * Step - 35) * perDegree;
    return g;
  }
  // Gives unknown points the average of their known neighbours, spreading outwards.
  public static double[,] Fill(double[,] v) {
    for (bool gaps = true; gaps; ) {
      gaps = false; var o = (double[,])v.Clone();
      for (int r = 0; r < Rows; r++) for (int c = 0; c < Cols; c++) {
        if (!double.IsNaN(v[r, c])) continue;
        double t = 0, n = 0;
        for (int a = Math.Max(0, r - 1); a <= Math.Min(Rows - 1, r + 1); a++) for (int b = Math.Max(0, c - 1); b <= Math.Min(Cols - 1, c + 1); b++) if (!double.IsNaN(v[a, b])) { t += v[a, b]; n++; }
        if (n > 0) o[r, c] = t / n; else gaps = true;
      }
      v = o;
    }
    return v;
  }
  // Spring sightings of a species within reach of every grid point.
  public static double[,] Local(Species s, double reach) {
    var o = new double[Rows, Cols];
    Parallel.For(0, Rows, new ParallelOptions { MaxDegreeOfParallelism = 4 }, r => {
      for (int c = 0; c < Cols; c++) foreach (var p in Near(s, South + r * Step, West + c * Step, reach)) for (int d = 32; d < 182; d++) o[r, c] += s.Days[p.Value][d];
    });
    return o;
  }
  // The earliest regular species at each point. A regular makes up 15% of the spring sightings around there.
  public static double[,] Earliest(double[][,] dates, double[][,] reach, double[][][,] local, int[,] which) {
    var o = new double[Rows, Cols];
    for (int r = 0; r < Rows; r++) for (int c = 0; c < Cols; c++) {
      o[r, c] = double.NaN; which[r, c] = -1; int ring = 0; double sum = 0;
      for (; ring < 3; ring++) { sum = 0; for (int i = 0; i < 4; i++) sum += local[ring][i][r, c]; if (sum >= 150 || ring == 2) break; }
      for (int i = 0; i < 4; i++) {
        if (sum < 1 || local[ring][i][r, c] < 0.15 * sum || reach[i][r, c] >= 99) continue;
        if (which[r, c] < 0 || dates[i][r, c] < o[r, c]) { o[r, c] = dates[i][r, c]; which[r, c] = i; }
      }
    }
    return o;
  }
  public static readonly string[] Names = { "Archilochus colubris", "Archilochus alexandri", "Selasphorus platycercus", "Selasphorus rufus" };
  // Dates at latitude 35 and days later per degree north: only a starting guess, the sightings decide.
  static readonly double[][] Guess = { new[] { 95, 3.2 }, new[] { 92, 2.6 }, new[] { 95, 2.4 }, new[] { 75, 2.4 } };
  static double[][][,] nearby;
  public static double[,] Build(Dictionary<string, Species> data, double share, int[,] which) {
    if (nearby == null) {
      nearby = new double[3][][,]; var rings = new[] { 0.75, 1.5, 4 };
      for (int k = 0; k < 3; k++) { nearby[k] = new double[4][,]; for (int i = 0; i < 4; i++) nearby[k][i] = Local(data[Names[i]], rings[k]); }
    }
    var dates = new double[4][,]; var reach = new double[4][,];
    for (int i = 0; i < 4; i++) { reach[i] = new double[Rows, Cols]; dates[i] = Fit(data[Names[i]], share, Slope(Guess[i][0], Guess[i][1]), 800, 0.45, reach[i]); }
    var first = Earliest(dates, reach, nearby, which);
    return Smooth(Fill(first), first, 1.0);
  }
}
