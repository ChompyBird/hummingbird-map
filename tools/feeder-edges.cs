using System; using System.Collections.Generic; using System.Threading.Tasks;
// Where the feeder overlay is shown. Each answer is a grid of digits, 0 (not at all) to 9 (fully).
public static class Edges {
  static bool Inside(double[][] ring, double lng, double lat) {
    bool hit = false;
    for (int i = 0, j = ring.Length - 1; i < ring.Length; j = i++) {
      double[] a = ring[i], b = ring[j];
      if ((a[1] > lat) != (b[1] > lat) && lng < (b[0] - a[0]) * (lat - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }
  static double Ease(double t) { t = Math.Max(0, Math.Min(1, t)); return t * t * (3 - 2 * t); }
  static char Digit(double share) { return (char)('0' + (int)Math.Round(9 * share)); }

  // Grid points inside any of the outlines.
  public static bool[,] Within(List<double[][]> outlines) {
    var o = new bool[Dates.Rows, Dates.Cols];
    for (int r = 0; r < Dates.Rows; r++) for (int c = 0; c < Dates.Cols; c++) foreach (var ring in outlines) if (Inside(ring, Dates.West + c * Dates.Step, Dates.South + r * Dates.Step)) { o[r, c] = true; break; }
    return o;
  }

  // Dates: all of the lower 48 and northern Mexico, fading out where spring sightings run out to the north.
  public static string[] Shown(Dictionary<string, Species> data, bool[,] home) {
    int rows = Dates.Rows, cols = Dates.Cols; double step = Dates.Step; var o = new string[rows];
    Parallel.For(0, rows, new ParallelOptions { MaxDegreeOfParallelism = 4 }, r => {
      var line = new char[cols]; double lat = Dates.South + r * step, k = Math.Cos(lat * Math.PI / 180);
      for (int c = 0; c < cols; c++) {
        double nearest = 9, sum = 0;
        for (int i = -5; i <= 5; i++) for (int j = -9; j <= 9; j++) {
          int a = r + i, b = c + j;
          if (a >= 0 && b >= 0 && a < rows && b < cols && home[a, b]) nearest = Math.Min(nearest, Math.Sqrt(i * i + j * j * k * k) * step);
        }
        foreach (var name in Dates.Names) foreach (var place in Dates.Near(data[name], lat, Dates.West + c * step, 3)) {
          double n = 0; for (int d = 41; d < 182; d++) n += data[name].Days[place.Value][d];
          sum += Math.Exp(-place.Key * place.Key / 1.6) * n;
        }
        double lng = Dates.West + c * step, seen = Ease((Math.Log10(sum + 0.01) - 0.2) / 1.3);
        if (lng > -139 && lng < -120) seen *= Ease((60.5 - lat) / 1.5); // Yukon has too few sightings for its own dates
        if (lat > 45 && lng > -124 && lng < -56) seen = Math.Max(seen, Ease((52.5 - lat) / 1.5)); // no holes in the southern prairies
        if (lat <= 32 && lng > -118 && lng < -96) seen = 1;
        line[c] = Digit(Math.Max(Ease((2.4 - nearest) / 1.7), seen));
      }
      o[r] = new string(line);
    });
    return o;
  }
}
