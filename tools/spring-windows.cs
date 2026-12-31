using System; using System.Collections.Generic; using System.IO; using System.Linq; using System.Globalization; using System.Text; using System.Threading.Tasks;
// For each US county: which hummingbirds come back there in spring, and the day of the year they usually start to.
// Everything is a share of all birds reported, so busy and quiet birding seasons do not matter.
public static class Spring {
  const double South = 23, West = -170; const int Rows = 90, Cols = 215; // half-degree squares
  static readonly CultureInfo Inv = CultureInfo.InvariantCulture;
  // Names on GBIF and codes on eBird of the species that come back in spring. Anna's never leaves, and Allen's is back in January.
  public static readonly Dictionary<string, string> Codes = new Dictionary<string, string> {
    {"Archilochus colubris","rthhum"},{"Archilochus alexandri","bkchum"},{"Calypte costae","coshum"},{"Selasphorus rufus","rufhum"},
    {"Selasphorus platycercus","brthum"},{"Selasphorus calliope","calhum"},{"Cynanthus latirostris","brbhum"},{"Amazilia yucatanensis","bubhum"},
    {"Eugenes fulgens","maghum1"},{"Leucolia violiceps","vichum"},{"Lampornis clemenciae","buthum"},{"Calothorax lucifer","luchum"} };
  static float[][] all = new float[Rows * Cols][]; static Dictionary<string, float[][]> birds = new Dictionary<string, float[][]>();
  public static void Read(string file) {
    foreach (var code in Codes.Values) birds[code] = new float[Rows * Cols][];
    foreach (var line in File.ReadLines(file).Skip(1)) {
      var p = line.Split('\t'); int r = (int)Math.Round((double.Parse(p[1], Inv) - South) * 2), c = (int)Math.Round((double.Parse(p[2], Inv) - West) * 2);
      if (r < 0 || c < 0 || r >= Rows || c >= Cols) continue;
      int month = int.Parse(p[3]), date = int.Parse(p[4]); if (month == 2 && date == 29) date = 28;
      int day = new DateTime(2027, month, date).DayOfYear - 1, i = r * Cols + c; float n = float.Parse(p[5], Inv); string code;
      Add(all, i, day, n); if (Codes.TryGetValue(p[0], out code)) Add(birds[code], i, day, n);
    }
  }
  static void Add(float[][] to, int i, int day, float n) { if (to[i] == null) to[i] = new float[365]; to[i][day] += n; }
  static double[] Around(double[] v, int half) { // sums around each day, wrapping at New Year
    var o = new double[365]; double sum = 0; for (int k = -half; k <= half; k++) sum += v[(k + 365) % 365];
    for (int d = 0; d < 365; d++) { o[d] = sum; sum += v[(d + half + 1) % 365] - v[(d - half + 365) % 365]; }
    return o;
  }
  // The day the species usually starts to arrive, or 0 where it is scarce in spring or stays for the winter.
  public static int Arrival(string code, double lat, double lng, double scarce, double stays) {
    double k = Math.Cos(lat * Math.PI / 180); int r0 = (int)Math.Round((lat - South) * 2), c0 = (int)Math.Round((lng - West) * 2);
    var h = new double[365]; var a = new double[365]; double total = 0, count = 0;
    for (double reach = 0.35; ; reach *= 1.4) {
      Array.Clear(h, 0, 365); Array.Clear(a, 0, 365); total = count = 0; int dr = (int)Math.Ceiling(reach * 4), dc = (int)Math.Ceiling(reach * 4 / k);
      for (int r = Math.Max(0, r0 - dr); r <= Math.Min(Rows - 1, r0 + dr); r++) for (int c = Math.Max(0, c0 - dc); c <= Math.Min(Cols - 1, c0 + dc); c++) {
        int i = r * Cols + c; if (all[i] == null) continue;
        double dy = South + r / 2.0 - lat, dx = (West + c / 2.0 - lng) * k, w = Math.Exp(-(dy * dy + dx * dx) / (2 * reach * reach)); if (w < 0.13) continue;
        var own = birds[code][i]; for (int d = 0; d < 365; d++) { a[d] += w * all[i][d]; if (own != null) h[d] += w * own[d]; }
      }
      for (int d = 0; d < 365; d++) total += a[d]; for (int d = 45; d < 151; d++) count += h[d];
      if ((total >= 60000 && count >= 150) || reach > 1.2) break;
    }
    if (count < 15) return 0;
    double[] h1 = Around(h, 4), a1 = Around(a, 4), s = new double[365]; for (int d = 0; d < 365; d++) s[d] = h1[d] / (a1[d] + total / 5000);
    var calm = Around(s, 7); double winter = 0, peak = 0, dip = double.MaxValue; int from = 0;
    for (int d = 334; d < 385; d++) winter += s[d % 365] / 51; for (int d = 59; d < 151; d++) peak = Math.Max(peak, calm[d] / 15);
    for (int d = 0; d < 91; d++) if (calm[d] / 15 <= dip) { dip = calm[d] / 15; from = d; }
    if (peak < scarce || winter > stays * peak) return 0;
    double bar = dip + (0.1 + 0.1 * dip / peak) * (peak - dip); int run = 0;
    for (int d = from; d < 160; d++) { run = s[d] > bar ? run + 1 : 0; if (run == 7) return d - 5; }
    return 0;
  }
}
