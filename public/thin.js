// Groups sightings of one species that would overlap on screen into a single marker.
// Every marker sits on a real sighting, and every species always keeps at least one.

const SAME = 27;  // px between two icons of one species
const OTHER = 19; // px preferred between icons of different species

export function thin(bySpecies, zoom) {
  const world = 512 * 2 ** zoom;
  const cell = SAME / world;
  const width = Math.ceil(1 / cell) + 1;
  const key = (x, y) => Math.floor(y / cell) * width + Math.floor(x / cell);
  const same2 = cell ** 2;
  const other2 = (OTHER / world) ** 2;

  const all = new Map(); // grid cell -> markers of every species
  const put = (grid, m) => {
    const k = key(m.x, m.y);
    const list = grid.get(k);
    if (list) list.push(m); else grid.set(k, [m]);
  };
  const nearest = (grid, x, y, limit2) => {
    let best, bestD = limit2;
    const k = key(x, y);
    for (let row = -width; row <= width; row += width) {
      for (let col = -1; col <= 1; col++) {
        const list = grid.get(k + row + col);
        if (!list) continue;
        for (const m of list) {
          const d = (m.x - x) ** 2 + (m.y - y) ** 2;
          if (d < bestD) { bestD = d; best = m; }
        }
      }
    }
    return best;
  };

  const markers = [];
  // Rare species choose their spots first; common ones fit around them.
  const ordered = [...bySpecies].sort((a, b) => a[1].length - b[1].length);
  ordered.forEach(([code, sightings], rank) => {
    const own = new Map();
    const placed = new Set();
    for (const avoidOthers of [true, false]) {
      for (const s of sightings) {
        if (placed.has(s) || nearest(own, s.x, s.y, same2)) continue;
        if (avoidOthers && nearest(all, s.x, s.y, other2)) continue;
        const m = { code, x: s.x, y: s.y, lng: s.lng, lat: s.lat, order: -rank, members: [s] };
        placed.add(s);
        put(own, m);
        markers.push(m);
      }
    }
    for (const s of sightings) if (!placed.has(s)) nearest(own, s.x, s.y, same2).members.push(s);
    for (const list of own.values()) for (const m of list) put(all, m);
  });
  return markers;
}
