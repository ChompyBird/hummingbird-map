using System; using System.Collections.Generic; using System.Globalization; using System.IO; using System.Linq; using System.Text; using System.Threading.Tasks;
// Where and when each hummingbird normally occurs, from bird reports on half-degree squares.
// Counts days, not reports: a crowd visiting one lost bird adds no more than a single visitor would.
public static class Usual {
  const int South = -57, West = -170, Rows = 241, Cols = 281;
  static readonly CultureInfo I = CultureInfo.InvariantCulture;
  static ulong[][] birded = new ulong[Rows * Cols][];
  public static Dictionary<string, Dictionary<int, ulong[]>> Seen = new Dictionary<string, Dictionary<int, ulong[]>>();
  static void Mark(ulong[] days, int d) { days[d >> 6] |= 1UL << (d & 63); }
  static int Ones(ulong v) { int n = 0; while (v != 0) { v &= v - 1; n++; } return n; }
  public static void Read(string file) {
    bool head = true;
    foreach (var line in File.ReadLines(file)) {
      if (head) { head = false; continue; }
      var p = line.Split('\t'); int r = (int)Math.Round((double.Parse(p[1], I) - South) * 2), c = (int)Math.Round((double.Parse(p[2], I) - West) * 2);
      if (r < 0 || c < 0 || r >= Rows || c >= Cols) continue;
      int month = int.Parse(p[3]), date = int.Parse(p[4]); if (month == 2 && date == 29) date = 28;
      int d = new DateTime(2027, month, date).DayOfYear - 1, i = r * Cols + c;
      if (birded[i] == null) birded[i] = new ulong[6]; Mark(birded[i], d);
      if (p[0] == "all other birds" || p[0] == "") continue;
      Dictionary<int, ulong[]> cells; if (!Seen.TryGetValue(p[0], out cells)) Seen[p[0]] = cells = new Dictionary<int, ulong[]>();
      ulong[] days; if (!cells.TryGetValue(i, out days)) cells[i] = days = new ulong[6]; Mark(days, d);
    }
    // Days of each month, with half a month either side.
    for (int m = 0; m < 12; m++) { window[m] = new ulong[6]; int from = new DateTime(2027, m + 1, 1).DayOfYear - 1; for (int k = -15; k < 46; k++) Mark(window[m], (from + k + 365) % 365); }
  }
  static ulong[][] window = new ulong[12][];
  static int In(ulong[] days, int m) { int n = 0; for (int k = 0; k < 6; k++) n += Ones(days[k] & window[m][k]); return n; }
  // Each one-degree square, by its corner: birding days within about 100 miles, for each month.
  static float[][] effort;
  const int BigRows = 121, BigCols = 141;
  static IEnumerable<int> Around(int R, int C) {
    double lat = South + R + 0.5, k = Math.Cos(lat * Math.PI / 180), mr = R * 2 + 1, mc = C * 2 + 1; int w = (int)Math.Ceiling(3 / k);
    for (int r = (int)mr - 3; r <= mr + 3; r++) for (int c = (int)mc - w; c <= mc + w; c++) {
      double y = r - mr, x = (c - mc) * k; if (r < 0 || c < 0 || r >= Rows || c >= Cols || y * y + x * x > 9.2) continue; yield return r * Cols + c;
    }
  }
  // Lines of "species, south, west, months": a 12-bit mask, January lowest, of the months it is usual in that square.
  // "*" marks squares and months with too little birding to tell. `least`: the share of its best areas' rate that is usual.
  public static List<string> Build(double least, int enough) {
    var o = new List<string>(); effort = new float[BigRows * BigCols][]; var near = new int[BigRows * BigCols][];
    Parallel.For(0, BigRows, new ParallelOptions { MaxDegreeOfParallelism = 4 }, R => { for (int C = 0; C < BigCols; C++) {
      var list = Around(R, C).Where(i => birded[i] != null).ToArray(); near[R * BigCols + C] = list; var e = new float[12];
      foreach (int i in list) for (int m = 0; m < 12; m++) e[m] += In(birded[i], m); effort[R * BigCols + C] = e;
    } });
    for (int q = 0; q < effort.Length; q++) { int mask = 0; for (int m = 0; m < 12; m++) if (effort[q][m] < enough) mask |= 1 << m; if (near[q].Length > 0 && mask != 0) o.Add(Line("*", q, mask)); }
    var parts = new Dictionary<string, List<string>>();
    Parallel.ForEach(Seen, new ParallelOptions { MaxDegreeOfParallelism = 4 }, pair => {
      var months = pair.Value.ToDictionary(x => x.Key, x => Enumerable.Range(0, 12).Select(m => In(x.Value, m)).ToArray());
      var squares = new HashSet<int>(); foreach (int i in pair.Value.Keys) { int R = i / Cols / 2, C = i % Cols / 2; for (int a = -2; a <= 2; a++) for (int b = -5; b <= 5; b++) if (R + a >= 0 && R + a < BigRows && C + b >= 0 && C + b < BigCols) squares.Add((R + a) * BigCols + C + b); }
      var rate = new Dictionary<int, double[]>(); var best = new List<double>();
      foreach (int q in squares) {
        var v = new double[12]; foreach (int i in near[q]) { int[] n; if (months.TryGetValue(i, out n)) for (int m = 0; m < 12; m++) v[m] += n[m]; }
        for (int m = 0; m < 12; m++) v[m] = effort[q][m] > 0 ? v[m] / Math.Max(effort[q][m], enough) : 0; if (v.Max() > 0) { rate[q] = v; best.Add(v.Max()); }
      }
      if (best.Count == 0) return; best.Sort(); double core = best[(int)(best.Count * 0.9)]; var mine = new List<string>();
      // South of the USA dozens of species overlap and few edges are well known, so only clear strays count there.
      var masks = new Dictionary<int, int>(); foreach (var q in rate) { int mask = 0; double bar = (South + q.Key / BigCols >= 25 ? least : least / 5) * core; for (int m = 0; m < 12; m++) if (q.Value[m] >= bar) mask |= 1 << m; masks[q.Key] = mask; }
      foreach (int q in rate.Keys.OrderBy(x => x)) {
        int mask = masks[q]; // a gap with usual squares on several sides is usual too
        for (int m = 0; m < 12; m++) { int n = 0, v; for (int a = -1; a <= 1; a++) for (int b = -1; b <= 1; b++) if (masks.TryGetValue(q + a * BigCols + b, out v) && (v >> m & 1) == 1) n++; if (n >= 3) mask |= 1 << m; }
        // South of the USA, a bird at home here for part of the year is not out of season in a month it has been seen in before.
        if (mask != 0 && South + q / BigCols < 25) for (int m = 0; m < 12; m++) if (rate[q][m] * Math.Max(effort[q][m], enough) >= 1.5) mask |= 1 << m;
        if (mask != 0) mine.Add(Line(pair.Key, q, mask));
      }
      lock (parts) parts[pair.Key] = mine;
    });
    foreach (var p in parts.OrderBy(x => x.Key, StringComparer.Ordinal)) o.AddRange(p.Value);
    return o;
  }
  static string Line(string who, int q, int mask) { return who + "\t" + (South + q / BigCols) + "\t" + (West + q % BigCols) + "\t" + mask; }
}