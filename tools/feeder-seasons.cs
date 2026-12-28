using System; using System.Collections.Generic; using System.IO; using System.Globalization; using System.Threading.Tasks;
// How common hummingbirds are through the year, anywhere in the Americas: hummingbird reports as a share of all bird
// reports, so that busy and quiet birding seasons do not matter.
public class Season {
  public double Low;     // the quietest eight weeks as a share of the busiest eight
  public double Peak;    // hummingbirds among all birds in the busiest eight weeks
  public double Effort;  // bird reports used
  public double Reach;   // how far they stretch, in degrees
  public double Arrival; // day of the year when numbers start to climb, or NaN
  public double[] Curve; // the smoothed share for each day
}
public static class Seasons {
  public const int South = -57, West = -170, Rows = 241, Cols = 281; public const double Step = 0.5;
  static float[][] hum = new float[Rows * Cols][], all = new float[Rows * Cols][], come = new float[Rows * Cols][];
  public static double Total;
  public static void Read(string file) {
    var inv = CultureInfo.InvariantCulture; bool head = true;
    foreach (var line in File.ReadLines(file)) {
      if (head) { head = false; continue; }
      var p = line.Split('\t'); int r = (int)Math.Round((double.Parse(p[1], inv) - South) * 2), c = (int)Math.Round((double.Parse(p[2], inv) - West) * 2);
      if (r < 0 || c < 0 || r >= Rows || c >= Cols) continue;
      int month = int.Parse(p[3]), date = int.Parse(p[4]); if (month == 2 && date == 29) date = 28;
      int day = new DateTime(2027, month, date).DayOfYear - 1, i = r * Cols + c; float n = float.Parse(p[5], inv);
      if (all[i] == null) { all[i] = new float[365]; hum[i] = new float[365]; come[i] = new float[365]; }
      all[i][day] += n; if (p[0] != "all other birds") { hum[i][day] += n; Total += n; }
      if (p[0] == "Archilochus colubris" || p[0] == "Archilochus alexandri" || p[0] == "Selasphorus platycercus") come[i][day] += n; // they leave for the winter
    }
  }
  // Average of a yearly series around each day, wrapping at New Year.
  static double[] Around(double[] v, int half) {
    var o = new double[365]; double sum = 0; for (int k = -half; k <= half; k++) sum += v[(k + 365) % 365];
    for (int d = 0; d < 365; d++) { o[d] = sum; sum += v[(d + half + 1) % 365] - v[(d - half + 365) % 365]; }
    return o;
  }
  // When migrants arrive where a few of them also winter. Winter birds mostly leave before the migrants come, so their
  // share dips in late winter and then climbs: the arrival is the start of the climb out of that dip.
  // Gives {arrival, winter level as a share of the spring peak}, or null where there is too little to go on.
  public static double[] Spring(double lat, double lng) {
    double total; var s = Curve(come, lat, lng, 60000, out total); if (s == null) return null;
    double winter = 0, peak = 0; for (int d = 9; d < 46; d++) winter += s[d] / 37; for (int d = 75; d < 166; d++) peak = Math.Max(peak, s[d]);
    var calm = Around(s, 7); double dip = double.MaxValue; int from = 0;
    for (int d = 31; d < 91; d++) if (calm[d] / 15 <= dip) { dip = calm[d] / 15; from = d; }
    if (peak < 0.002 || dip > 0.6 * peak) return null;
    double bar = dip + (0.1 + 0.1 * dip / peak) * (peak - dip); int run = 0;
    for (int d = from; d < 160; d++) { run = s[d] > bar ? run + 1 : 0; if (run == 7) return new[] { d - 6 + 1.0, winter / peak }; }
    return null;
  }  static double[] Curve(float[][] which, double lat, double lng, double want, out double total) {
    double k = Math.Cos(lat * Math.PI / 180); int r0 = (int)Math.Round((lat - South) * 2), c0 = (int)Math.Round((lng - West) * 2);
    var h = new double[365]; var a = new double[365]; total = 0;
    for (double reach = 0.45; ; reach *= 1.4) {
      Array.Clear(h, 0, 365); Array.Clear(a, 0, 365); total = 0; int dr = (int)Math.Ceiling(reach * 4), dc = (int)Math.Ceiling(reach * 4 / k);
      for (int r = Math.Max(0, r0 - dr); r <= Math.Min(Rows - 1, r0 + dr); r++) for (int c = Math.Max(0, c0 - dc); c <= Math.Min(Cols - 1, c0 + dc); c++) {
        int i = r * Cols + c; if (all[i] == null) continue;
        double dy = South + r * Step - lat, dx = (West + c * Step - lng) * k, w = Math.Exp(-(dy * dy + dx * dx) / (2 * reach * reach)); if (w < 0.13) continue;
        for (int d = 0; d < 365; d++) { h[d] += w * which[i][d]; a[d] += w * all[i][d]; }
      }
      for (int d = 0; d < 365; d++) total += a[d];
      if (total >= want || reach > 1.6) break;
    }
    if (total < want / 4) return null;
    var h1 = Around(h, 4); var a1 = Around(a, 4); var s = new double[365]; for (int d = 0; d < 365; d++) s[d] = h1[d] / (a1[d] + total / 5000);
    return s;
  }
  public static Season At(double lat, double lng, double want, double rise) {
    double k = Math.Cos(lat * Math.PI / 180); int r0 = (int)Math.Round((lat - South) * 2), c0 = (int)Math.Round((lng - West) * 2);
    var h = new double[365]; var a = new double[365]; double reach = 0.45, total = 0;
    for (; ; reach *= 1.4) {
      Array.Clear(h, 0, 365); Array.Clear(a, 0, 365); total = 0; int dr = (int)Math.Ceiling(reach * 4), dc = (int)Math.Ceiling(reach * 4 / k);
      for (int r = Math.Max(0, r0 - dr); r <= Math.Min(Rows - 1, r0 + dr); r++) for (int c = Math.Max(0, c0 - dc); c <= Math.Min(Cols - 1, c0 + dc); c++) {
        int i = r * Cols + c; if (all[i] == null) continue;
        double dy = South + r * Step - lat, dx = (West + c * Step - lng) * k, w = Math.Exp(-(dy * dy + dx * dx) / (2 * reach * reach)); if (w < 0.13) continue;
        for (int d = 0; d < 365; d++) { h[d] += w * hum[i][d]; a[d] += w * all[i][d]; }
      }
      for (int d = 0; d < 365; d++) total += a[d];
      if (total >= want || reach > 1.6) break;
    }
    var s = new Season { Effort = total, Reach = reach, Arrival = double.NaN }; if (total < want / 40) { s.Low = double.NaN; return s; }
    var h8 = Around(h, 28); var a8 = Around(a, 28); double low = 9, peak = 0; int quiet = 0;
    for (int d = 0; d < 365; d++) { double v = h8[d] / (a8[d] + total / 5000); if (v < low) { low = v; quiet = d; } peak = Math.Max(peak, v); }
    s.Peak = peak; s.Low = peak > 0 ? low / peak : double.NaN;
    var h1 = Around(h, 4); var a1 = Around(a, 4); s.Curve = new double[365]; for (int d = 0; d < 365; d++) s.Curve[d] = h1[d] / (a1[d] + total / 5000);
    // Climbing: the share stays above the quiet level by `rise` of the way to the peak for a week.
    double bar = low + rise * (peak - low); int run = 0;
    for (int d = quiet; d < quiet + 300; d++) { run = s.Curve[d % 365] > bar ? run + 1 : 0; if (run == 7) { s.Arrival = (d - 6) % 365 + 1; break; } }
    return s;
  }

  // South of about 46 S one hummingbird, the Green-backed Firecrown, lives thinly but regularly from the Chilean fjords to
  // Cape Horn, far too thinly for the rules above, while the dry plains to the east have practically none.
  // Gives {share of birds in the warm half of the year, share in winter, day they come back, day most have left}.
  public static double[] Thin(double lat, double lng) {
    double k = Math.Cos(lat * Math.PI / 180); int r0 = (int)Math.Round((lat - South) * 2), c0 = (int)Math.Round((lng - West) * 2);
    var h = new double[365]; var a = new double[365]; double warm = double.NaN, cold = double.NaN;
    for (double reach = 0.45; reach < 4; reach *= 1.35) {
      Array.Clear(h, 0, 365); Array.Clear(a, 0, 365); int dr = (int)Math.Ceiling(reach * 4), dc = (int)Math.Ceiling(reach * 4 / k);
      for (int r = Math.Max(0, r0 - dr); r <= Math.Min(Rows - 1, r0 + dr); r++) for (int c = Math.Max(0, c0 - dc); c <= Math.Min(Cols - 1, c0 + dc); c++) {
        int i = r * Cols + c; if (all[i] == null) continue;
        double dy = South + r * Step - lat, dx = (West + c * Step - lng) * k, w = Math.Exp(-(dy * dy + dx * dx) / (2 * reach * reach)); if (w < 0.13) continue;
        for (int d = 0; d < 365; d++) { h[d] += w * hum[i][d]; a[d] += w * all[i][d]; }
      }
      double hw = 0, aw = 0, hc = 0, ac = 0, spring = 0; for (int d = 0; d < 365; d++) { if (d >= 151 && d < 243) { hc += h[d]; ac += a[d]; } else { hw += h[d]; aw += a[d]; } if (d >= 212 && d < 335) spring += h[d]; }
      if (double.IsNaN(warm)) { if (aw < 1500 && reach < 1.6) continue; if (aw < 200) return null; warm = hw / aw; }
      if (double.IsNaN(cold) && ac >= 3000) cold = hw > 0 ? warm * (hc / ac) / (hw / aw) : 0; // both halves of the year from the same area
      if (warm < 0.0001) return new[] { warm, 0, double.NaN, double.NaN };
      if (double.IsNaN(cold) || spring < 25) continue; // dates need more birds, so look further out
      return new[] { warm, cold, Passes(h, a, 196, 0.1), Passes(h, a, 15, 0.9) };
    }
    return new[] { warm, double.IsNaN(cold) ? 0 : cold, double.NaN, double.NaN };
  }
  const double ThinSouth = -46;
  static double Regular(double share) { return Ease((share - 0.00015) / 0.00025); }
  static double lng(int west, int c) { return west + c * Step; }
  // The day by which `part` of the birds of the half year from day `from` have been seen, evened out for birding effort.
  static double Passes(double[] h, double[] a, int from, double part) {
    var h1 = Around(h, 7); var a1 = Around(a, 7); double all = 0, sum = 0; for (int d = 0; d < 365; d++) all += a1[d] / 365;
    for (int go = 0; go < 2; go++) { double so = 0; for (int d = from; d < from + 181; d++) { so += h1[d % 365] / (a1[d % 365] + all / 10); if (go == 1 && so >= part * sum) return d + 1; } sum = so; }
    return double.NaN;
  }
  static double Ease(double t) { t = Math.Max(0, Math.Min(1, t)); return t * t * (3 - 2 * t); }
  static readonly ParallelOptions Threads = new ParallelOptions { MaxDegreeOfParallelism = 4 };

  // Replaces dates in `usual` with Spring's where wintering birds would mislead the first method (the Gulf and
  // southern Atlantic coasts) and in Mexico, blending into the rest.
  public static double[,] Coasts(double[,] usual, bool[,] usa) {
    int rows = Dates.Rows, cols = Dates.Cols; var day = new double[rows, cols]; var weight = new double[rows, cols]; var none = new double[rows, cols];
    Parallel.For(0, rows, Threads, r => {
      for (int c = 0; c < cols; c++) {
        double lat = Dates.South + r * Dates.Step, lng = Dates.West + c * Dates.Step; day[r, c] = weight[r, c] = double.NaN;
        bool mexico = lat <= 32 && lng > -112 && lng < -97 && !usa[r, c]; if (!mexico && (lng < -103 || lat > 38.5)) { weight[r, c] = 0; continue; }
        var spring = Spring(lat, lng); if (spring == null) continue;
        day[r, c] = spring[0]; weight[r, c] = mexico ? 1 : Ease((spring[1] - 0.005) / 0.04);
      }
    });
    day = Dates.Smooth(day, usual, 1.3); weight = Dates.Smooth(weight, none, 1.0); var o = new double[rows, cols];
    for (int r = 0; r < rows; r++) for (int c = 0; c < cols; c++) o[r, c] = usual[r, c] + weight[r, c] * (day[r, c] - usual[r, c]);
    return Dates.Smooth(o, o, 0.7);
  }

  // Where feeders can stay up all year, 0 to 9: where hummingbirds are still fairly common at the leanest time.
  // North of the tropics that is winter; elsewhere it is whichever eight weeks are quietest.
  public static string[] AllYear(int south, int west, int rows, int cols) {
    var v = new double[rows, cols];
    Parallel.For(0, rows, Threads, r => {
      for (int c = 0; c < cols; c++) {
        double lat = south + r * Step;
        if (lat <= ThinSouth) { var t = lng(west, c) > -78 && lng(west, c) < -60 ? Thin(lat, lng(west, c)) : new double[4]; v[r, c] = t == null ? double.NaN : Regular(t[0]) * Ease((t[1] / Math.Max(t[0], 1e-9) - 0.15) / 0.15); continue; }
        var s = At(lat, west + c * Step, 20000, 0.1); if (double.IsNaN(s.Low) || (lat > -25 && lat < 20 && s.Effort < 100000)) { v[r, c] = double.NaN; continue; }
        double lean = s.Low * s.Peak;
        if (lat > 23) {
          double winter = 0; for (int d = 334; d < 416; d++) winter += s.Curve[d % 365] / 82;
          v[r, c] = Ease((winter / s.Peak - 0.15) / 0.15) * Ease((winter - 0.0003) / 0.0007); // a real share of the summer numbers
        } else v[r, c] = Ease((lean - 0.001) / 0.0015);
      }
    });
    // Places nobody reports from take the average of their neighbours.
    for (int pass = 0; pass < 60; pass++) {
      var n = (double[,])v.Clone(); bool gaps = false;
      for (int r = 0; r < rows; r++) for (int c = 0; c < cols; c++) {
        if (!double.IsNaN(v[r, c])) continue; double t = 0, w = 0;
        for (int a = Math.Max(0, r - 1); a <= Math.Min(rows - 1, r + 1); a++) for (int b = Math.Max(0, c - 1); b <= Math.Min(cols - 1, c + 1); b++) if (!double.IsNaN(v[a, b])) { t += v[a, b]; w++; }
        if (w > 0) n[r, c] = t / w; else gaps = true;
      }
      v = n; if (!gaps) break;
    }
    var o = new string[rows];
    for (int r = 0; r < rows; r++) {
      var line = new char[cols];
      for (int c = 0; c < cols; c++) {
        double t = 0, w = 0;
        for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++) { int a = r + i, b = c + j; if (a < 0 || b < 0 || a >= rows || b >= cols || double.IsNaN(v[a, b])) continue; double e = Math.Exp(-(i * i + j * j) / 1.0); t += e * v[a, b]; w += e; }
        line[c] = (char)('0' + (int)Math.Round(9 * (w > 0 ? t / w : 0)));
      }
      o[r] = new string(line);
    }
    return o;
  }

  // Southern South America, where hummingbirds leave for the southern winter: day of the year they come back, the day
  // they are gone again, and 0 to 9 for how firmly that applies. Rows run north from `south`, columns east from `west`.
  public static double[][,] Southern(int south, int west, int rows, int cols) {
    var back = new double[rows, cols]; var gone = new double[rows, cols]; var firm = new double[rows, cols];
    Parallel.For(0, rows, Threads, r => {
      for (int c = 0; c < cols; c++) {
        double lat = south + r * Step; back[r, c] = gone[r, c] = double.NaN; if (lat > -27) continue;
        if (lat <= ThinSouth) {
          var t = Thin(lat, west + c * Step); if (t == null) { firm[r, c] = double.NaN; continue; }
          firm[r, c] = Regular(t[0]); if (firm[r, c] > 0) { back[r, c] = t[2]; gone[r, c] = t[3] > 0 && t[3] < 15 ? t[3] + 365 : t[3]; } continue;
        }
        var s = At(lat, west + c * Step, 20000, 0.1); if (double.IsNaN(s.Low)) { firm[r, c] = double.NaN; continue; }
        var calm = Around(s.Curve, 7); double dip = double.MaxValue, peak = 0, warm = 0; int from = 0;
        for (int d = 166; d < 274; d++) if (calm[d] / 15 <= dip) { dip = calm[d] / 15; from = d; }
        for (int d = 304; d < 425; d++) { peak = Math.Max(peak, calm[d % 365] / 15); warm += s.Curve[d % 365] / 121; }
        if (s.Low * s.Peak > 0.00175) { firm[r, c] = 1; continue; } // all year
        if (peak < 0.002 || dip > 0.25 * peak) continue;
        double bar = dip + 0.15 * (peak - dip); int run = 0;
        for (int d = from; d < 345; d++) { run = s.Curve[d] > bar ? run + 1 : 0; if (run == 7) { back[r, c] = d - 5; break; } }
        run = 0; double low = dip + 0.2 * (peak - dip); for (int d = 60; d < 215; d++) { run = s.Curve[d] < low ? run + 1 : 0; if (run == 7) { gone[r, c] = d - 5; break; } }
        if (!double.IsNaN(back[r, c]) && !double.IsNaN(gone[r, c])) firm[r, c] = Ease((warm - 0.002) / 0.003);
      }
    });
    return new[] { Soft(back, 1.6), Soft(gone, 1.6), Soft(firm, 0.8) };
  }
  static double[,] Soft(double[,] v, double width) {
    int rows = v.GetLength(0), cols = v.GetLength(1); var o = new double[rows, cols];
    for (int r = 0; r < rows; r++) for (int c = 0; c < cols; c++) {
      double t = 0, w = 0; // looks further out only where nothing is near
      for (double reach = width; w == 0 && reach < 60; reach *= 2) { int n = (int)Math.Ceiling(reach * 3);
        for (int a = Math.Max(0, r - n); a <= Math.Min(rows - 1, r + n); a++) for (int b = Math.Max(0, c - n); b <= Math.Min(cols - 1, c + n); b++) {
          if (double.IsNaN(v[a, b])) continue; double e = Math.Exp(-((a - r) * (a - r) + (b - c) * (b - c)) / (2 * reach * reach)); t += e * v[a, b]; w += e;
        } }
      o[r, c] = w > 0 ? t / w : 0;
    }
    return o;
  }
}