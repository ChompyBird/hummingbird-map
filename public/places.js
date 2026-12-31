// Place lookup and distances. Lookups use OpenStreetMap's free Nominatim service, whose rules are:
// only on a deliberate search (never while typing), at most one a second, remember answers, show credit.
import { lang, locale } from "./lang.js";

const remembered = new Map();
let lastLookup = 0;

// Searches for these show the birds around a point. Anything else that is large, such as a county or a park, is shown whole.
const POINTS = /^(city|town|village|hamlet|suburb|borough|quarter|neighbourhood|postcode|road|house|building|amenity|shop)/;
const kindOf = (p, box) => p.addresstype === "country" ? "country"
  : /^(state|province|territory|region)$/.test(p.addresstype) ? "state"
  : !POINTS.test(p.addresstype) && kilometers({ lat: box[1], lng: box[0] }, { lat: box[3], lng: box[2] }) > 40 ? "area" : "";

export async function findPlaces(text, bounds) {
  const key = text.trim().toLowerCase();
  if (remembered.has(key)) return remembered.get(key);
  const wait = lastLookup + 1100 - Date.now();
  lastLookup = Date.now() + Math.max(0, wait);
  if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));

  const query = new URLSearchParams({ q: text, format: "jsonv2", limit: "5", addressdetails: "1", ...(lang !== "en" && { "accept-language": lang }) });
  // Prefer matches near the current view without ruling out the rest of the world.
  const [w, s, e, n] = bounds;
  if (w >= -180 && e <= 180) query.set("viewbox", [w, n, e, s].map((v) => v.toFixed(2)).join());
  const res = await fetch(`https://nominatim.openstreetmap.org/search?${query}`);
  if (!res.ok) throw new Error(`Place search: ${res.status}`);
  const found = (await res.json()).map((p) => {
    const [south, north, west, east] = p.boundingbox.map(Number), box = [west, south, east, north], kind = kindOf(p, box);
    // Near matches come first, so a hamlet called Kansas beat the state whenever Bolivia was on screen: countries go
    // first, then states. "Wichita, Kansas" means the city, not Wichita County, unless a county was asked for.
    // The sea around New Caledonia is listed before the island itself, so stretches of sea go last.
    const order = p.addresstype === "maritime" ? 4 : kind === "country" ? 0 : kind === "state" ? 1 : p.addresstype === "county" && !/\b(county|parish|co\.?)\b/i.test(text) ? 3 : 2;
    const code = kind === "country" ? p.address?.country_code?.toUpperCase() : kind === "state" ? p.address?.["ISO3166-2-lvl4"] : undefined;
    const area = p.address?.["ISO3166-2-lvl4"] ?? "", country = p.address?.country_code?.toUpperCase();
    return { order, name: p.display_name, lat: Number(p.lat), lng: Number(p.lon), country, ...(area === "US-HI" && { code: area }), ...(kind && { kind, box, code }) };
  }).sort((a, b) => a.order - b.order);
  remembered.set(key, found);
  return found;
}

// Suggestions while typing come from our own lists of towns (GeoNames) and of states and counties, so nothing is sent anywhere.
const reader = (file) => {
  let ready;
  return () => (ready ??= fetch(file).then((res) => {
    if (!res.ok) throw new Error(res.status);
    return res.json();
  }).catch(() => { ready = undefined; return null; })); // searching still works without them
};
export const loadTowns = reader("towns.json");
export const loadWorldTowns = reader("world-towns.json");
export const loadAreas = reader("areas.json");

const rad = Math.PI / 180;
export function kilometers(a, b) {
  const h = Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lng - a.lng) * rad) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

const usesMiles = /-(US|GB|LR|MM)$/i.test(navigator.language);
export function formatDistance(km) {
  const n = usesMiles ? km / 1.609344 : km;
  return `${n < 10 ? n.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) : Math.round(n).toLocaleString(locale)} ${usesMiles ? "mi" : "km"}`;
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
