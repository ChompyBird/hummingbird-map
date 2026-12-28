// Place lookup and distances. Lookups use OpenStreetMap's free Nominatim service, whose rules are:
// only on a deliberate search (never while typing), at most one a second, remember answers, show credit.
const remembered = new Map();
let lastLookup = 0;

export async function findPlaces(text, bounds) {
  const key = text.trim().toLowerCase();
  if (remembered.has(key)) return remembered.get(key);
  const wait = lastLookup + 1100 - Date.now();
  lastLookup = Date.now() + Math.max(0, wait);
  if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));

  const query = new URLSearchParams({ q: text, format: "jsonv2", limit: "5" });
  // Prefer matches near the current view without ruling out the rest of the world.
  const [w, s, e, n] = bounds;
  if (w >= -180 && e <= 180) query.set("viewbox", [w, n, e, s].map((v) => v.toFixed(2)).join());
  const res = await fetch(`https://nominatim.openstreetmap.org/search?${query}`);
  if (!res.ok) throw new Error(`Place search: ${res.status}`);
  // "Wichita, Kansas" means the city, not Wichita County, unless a county was asked for.
  const later = (p) => p.addresstype === "county" && !/\b(county|parish|co\.?)\b/i.test(text);
  const results = (await res.json()).sort((a, b) => later(a) - later(b));
  const places = results.map((p) => ({ name: p.display_name, lat: Number(p.lat), lng: Number(p.lon) }));
  remembered.set(key, places);
  return places;
}

// Suggestions while typing come from our own list of towns (GeoNames), largest first, so nothing is sent anywhere.
let towns;
export const loadTowns = () => (towns ??= fetch("towns.json").then((res) => {
  if (!res.ok) throw new Error(res.status);
  return res.json();
}).catch(() => { towns = undefined; return null; })); // searching still works without them

const rad = Math.PI / 180;
export function kilometers(a, b) {
  const h = Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lng - a.lng) * rad) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

const usesMiles = /-(US|GB|LR|MM)$/i.test(navigator.language);
export function formatDistance(km) {
  const n = usesMiles ? km / 1.609344 : km;
  return `${n < 10 ? n.toFixed(1) : Math.round(n).toLocaleString()} ${usesMiles ? "mi" : "km"}`;
}

// The closest sighting of each species, nearest first.
export function closestBySpecies(place, bySpecies) {
  const found = [];
  for (const [code, sightings] of bySpecies) {
    let best, bestKm = Infinity;
    for (const s of sightings) {
      const km = kilometers(place, s);
      if (km < bestKm) { bestKm = km; best = s; }
    }
    if (best) found.push({ code, sighting: best, km: bestKm });
  }
  return found.sort((a, b) => a.km - b.km);
}
