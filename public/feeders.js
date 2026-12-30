// When to put feeders out, and when the first hummingbird usually arrives.
//
// Everything comes from feeder-dates.json, worked out from eBird sightings downloaded from GBIF (see
// tools/build-feeder-dates.ps1). "early" is when the first birds come through, which is when feeders should be out;
// "usual" is an average first arrival. "shown" says how firmly the dates apply, fading out in the far north, and
// "stays" where hummingbirds are around all year, so feeders can stay up.
// Take-down times and species by state: birdzilla.com and, for Canada, Empress of Dirt and Journey North.

import { lang, locale, t } from "./lang.js";

// area: [take down, usual species]
const AREAS = {
  "US-AL": ["10-15", "rthhum"], "US-AR": ["10-15", "rthhum"],
  "US-AZ": ["10-25", "bkchum brthum"], "US-CA": ["10-15", "rufhum bkchum allhum"],
  "US-CO": ["9-15", "brthum bkchum"], "US-CT": ["10-5", "rthhum"],
  "US-DC": ["10-5", "rthhum"], "US-DE": ["10-5", "rthhum"],
  "US-FL": ["10-15", "rthhum"], "US-GA": ["10-15", "rthhum"],
  "US-IA": ["10-5", "rthhum"], "US-ID": ["9-15", "bkchum calhum rufhum"],
  "US-IL": ["10-5", "rthhum"], "US-IN": ["10-5", "rthhum"],
  "US-KS": ["10-15", "rthhum bkchum"], "US-KY": ["10-5", "rthhum"],
  "US-LA": ["10-15", "rthhum"], "US-MA": ["10-5", "rthhum"],
  "US-MD": ["10-5", "rthhum"], "US-ME": ["9-15", "rthhum"],
  "US-MI": ["10-5", "rthhum"], "US-MN": ["10-5", "rthhum"],
  "US-MO": ["10-5", "rthhum"], "US-MS": ["10-15", "rthhum"],
  "US-MT": ["8-28", "calhum rufhum bkchum"], "US-NC": ["10-15", "rthhum"],
  "US-ND": ["9-25", "rthhum"], "US-NE": ["10-5", "rthhum"],
  "US-NH": ["9-25", "rthhum"], "US-NJ": ["10-5", "rthhum"],
  "US-NM": ["10-25", "bkchum brthum"], "US-NV": ["10-15", "bkchum brthum"],
  "US-NY": ["10-5", "rthhum"], "US-OH": ["10-5", "rthhum"],
  "US-OK": ["10-15", "rthhum bkchum"], "US-OR": ["9-15", "rufhum"],
  "US-PA": ["10-5", "rthhum"], "US-RI": ["10-5", "rthhum"],
  "US-SC": ["10-15", "rthhum"], "US-SD": ["9-25", "rthhum"],
  "US-TN": ["10-5", "rthhum"], "US-TX": ["10-25", "rthhum bkchum"],
  "US-UT": ["9-25", "brthum bkchum"], "US-VA": ["10-15", "rthhum"],
  "US-VT": ["9-25", "rthhum"], "US-WA": ["9-15", "rufhum"],
  "US-WI": ["10-5", "rthhum"], "US-WV": ["10-5", "rthhum"],
  "US-WY": ["9-5", "brthum calhum rufhum"],
  "US-AK": ["8-25", "rufhum"],
  "CA-BC": ["9-15", "rufhum calhum"], "CA-AB": ["9-15", "rthhum rufhum calhum"],
  "CA-SK": ["9-15", "rthhum"], "CA-MB": ["9-15", "rthhum"],
  "CA-ON": ["9-25", "rthhum"], "CA-QC": ["9-25", "rthhum"],
  "CA-NB": ["9-25", "rthhum"], "CA-NS": ["9-25", "rthhum"], "CA-PE": ["9-25", "rthhum"],
  "CA-NL": ["9-25", "rthhum"],
  "MX": ["10-25", "bkchum brthum"], // only the seasonal north; elsewhere feeders stay up
};

// Other species usual at some time of year: residents, winter visitors and summer passers-by. Same sources.
const ALSO = {
  "US-AZ": "annhum coshum brbhum rufhum calhum", "US-CA": "annhum coshum", "US-CO": "rufhum calhum", "US-FL": "bkchum rufhum",
  "US-ID": "brthum", "US-KS": "rufhum", "US-LA": "rufhum bubhum", "US-MS": "rufhum", "US-MT": "brthum", "US-ND": "rufhum",
  "US-NE": "rufhum", "US-NM": "rufhum calhum annhum", "US-NV": "annhum coshum rufhum", "US-OK": "rufhum", "US-OR": "annhum bkchum",
  "US-SD": "rufhum", "US-TX": "bubhum rufhum", "US-UT": "rufhum calhum", "US-WA": "annhum bkchum", "CA-BC": "annhum",
};

export const YEAR_ROUND_COLOR = "#f0b429";
// Light to dark: earlier to later feeder dates.
export const BANDS = [
  { until: "2-28", color: "#eef5c9", label: "February" },
  { until: "3-15", color: "#b4dfae", label: "March 1–15" },
  { until: "3-31", color: "#62bfae", label: "March 16–31" },
  { until: "4-15", color: "#2f93b5", label: "April 1–15" },
  { until: "4-30", color: "#3a5fa6", label: "April 16–30" },
  { until: "12-31", color: "#3b2470", label: "May" },
];
// Southern South America, where spring starts in September.
export const SOUTH_BANDS = [
  { until: "8-31", color: "#f3b8bf", label: "August", south: true },
  { until: "9-15", color: "#dd7f9c", label: "Sept 1–15", south: true },
  { until: "9-30", color: "#b34a80", label: "Sept 16–30", south: true },
  { until: "12-31", color: "#74215c", label: "October", south: true },
];
// First arrivals run about ten days later. The same dates keep the same colors, with May split in two.
const ARRIVAL_BANDS = [
  { ...BANDS[0], label: "Late February" }, ...BANDS.slice(1, 5),
  { until: "5-15", color: BANDS[5].color, label: "May 1–15" },
  { until: "12-31", color: "#170b33", label: "May 16 or later" },
];
const SOUTH_ARRIVAL_BANDS = [...SOUTH_BANDS.slice(0, 3), { ...SOUTH_BANDS[3], label: "October or later" }];
// The two overlays: what the legend says, and the ranges north and south.
export const OVERLAYS = {
  feeders: { title: "Put feeders out by", all: "Up all year", north: BANDS, south: SOUTH_BANDS },
  arrivals: { title: "Average first arrival", all: "Here all year", north: ARRIVAL_BANDS, south: SOUTH_ARRIVAL_BANDS },
};
const dayOfYear = (text) => {
  const [month, day] = text.split("-").map(Number);
  return Math.round((Date.UTC(2027, month - 1, day) - Date.UTC(2027, 0, 0)) / 86400000);
};
const ends = (list) => list.map(({ until, color }) => ({ end: dayOfYear(until) + 0.5, rgb: [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16)) }));
// The color for a date. Within a quarter day of the next range the two mix, which keeps the edges smooth.
function shade(day, bands) {
  const i = bands.findIndex(({ end }) => day <= end);
  const over = (day - bands[i].end + 0.25) / 0.25;
  return over <= 0 || !bands[i + 1] ? bands[i].rgb : bands[i].rgb.map((v, k) => v + (bands[i + 1].rgb[k] - v) * over);
}
export function inside(rings, lng, lat) {
  let hit = false;
  for (const ring of rings) {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [x1, y1] = ring[i], [x2, y2] = ring[j];
      if (y1 > lat !== y2 > lat && lng < ((x2 - x1) * (lat - y1)) / (y2 - y1) + x1) hit = !hit;
    }
  }
  return hit;
}
let ready;
const read = async (file) => {
  const res = await fetch(file);
  if (!res.ok) throw new Error(`${file}: ${res.status}`);
  return res.json();
};
export const loadFeeders = () => (ready ??= Promise.all([read("states.json"), read("feeder-dates.json")])
  .then(([outlines, dates]) => ({ outlines, dates }))
  .catch((error) => { ready = undefined; throw error; }));

// The outlines of everywhere else in the Americas, needed only to draw the overlay.
export const loadLand = () => read("americas.json");

// A value at a place, blended smoothly from the half-degree grid around it, so the overlay and the advice always agree.
const pull = (t) => [(1 - t) ** 3 / 6, (3 * t ** 3 - 6 * t ** 2 + 4) / 6, (-3 * t ** 3 + 3 * t ** 2 + 3 * t + 1) / 6, t ** 3 / 6];
function blend(grid, south, west, lng, lat) {
  const y = (lat - south) * 2, x = (lng - west) * 2, r = Math.floor(y), c = Math.floor(x);
  const down = pull(y - r), across = pull(x - c), within = (n, size) => Math.max(0, Math.min(size - 1, n));
  let sum = 0;
  for (let i = 0; i < 4; i++) {
    const row = grid[within(r + i - 1, grid.length)];
    for (let j = 0; j < 4; j++) sum += down[i] * across[j] * row[within(c + j - 1, row.length)];
  }
  return sum;
}
const dateAt = (dates, kind, lng, lat) => blend(dates[kind], dates.south, dates.west, lng, lat);
// Both from 0 to 1. Alaska fades out towards Anchorage, where the grid ends.
// The grids stop in the middle of Alaska, so everything fades out well before their edges.
const ease = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const edge = (lng, lat) => (lng > -130 ? 1 : ease((lng + 149.5) / 7) * ease((61.8 - lat) / 3));
const shownAt = ({ shown, south, west }, lng, lat) => lat < south ? 0 : (blend(shown, south, west, lng, lat) / 9) * edge(lng, lat);
const staysAt = ({ stays }, lng, lat) => (blend(stays.rows, stays.south, stays.west, lng, lat) / 9) * edge(lng, lat);
// The same for the southern dates: "usual" is when hummingbirds come back, "gone" when most have left.
const HEAD_START = 10;
const southAt = ({ southern }, kind, lng, lat) => blend(southern[kind], southern.south, southern.west, lng, lat);
const southShown = (dates, lng, lat) => (lat > -20 || lng < -78 || lng > -48 ? 0 : southAt(dates, "shown", lng, lat) / 9);
const yearRound = (dates, lng, lat) => staysAt(dates, lng, lat) > 0.5;
const DAY = 86400000;
const near = (date) => t(date.getDate() <= 10 ? "early {month}" : date.getDate() <= 20 ? "mid-{month}" : "late {month}", { month: date.toLocaleDateString(lang === "en" ? "en-US" : lang, { month: "long" }) });
const exact = (date) => date.toLocaleDateString(locale, { month: "long", day: "numeric", year: "numeric" });
const short = (date) => date.toLocaleDateString(locale, { month: "long", day: "numeric" });
const between = (from, to) => t("{from} to {to}", { from: short(from), to: exact(to) });
const notYet = (wait) => wait === 1 ? t("Not yet: 1 day to go") : t("Not yet: {n} days to go", { n: wait });

// This spring's first report in the surrounding areas, ignoring birds that simply stayed for the winter.
// The collector files reports by one-degree square and half month: { "39,-83": { rthhum: ["2027-04-17", ...] } }
function firstReport(arrivals, { lng, lat }, codes, expected) {
  if (arrivals?.year !== expected.getFullYear() || !arrivals.areas) return null;
  const earliest = new Date(expected - 21 * DAY).toLocaleDateString("en-CA");
  let first = null;
  for (const [dy, dx] of [[0, 0], [0, 1], [0, -1], [1, 0], [-1, 0]]) {
    const area = arrivals.areas[`${Math.floor(lat) + dy},${Math.floor(lng) + dx}`] ?? {};
    for (const code of codes) {
      for (const date of area[code] ?? []) if (date >= earliest && (!first || date < first.date)) first = { date, code };
    }
  }
  return first && { code: first.code, date: short(new Date(`${first.date}T12:00`)) };
}

// The figures behind the county maps: days of the year, and shares from 0 to 1.
export const datesAt = (dates, lng, lat) => ({
  out: dateAt(dates, "early", lng, lat), usual: dateAt(dates, "usual", lng, lat), shown: shownAt(dates, lng, lat), yearRound: yearRound(dates, lng, lat) ? 1 : 0,
});
export const stateAt = (feeders, place) => areaAt(feeders, place)?.match(/^US-(..)$/)?.[1];

// The state or province a place is in, if it has feeder dates.
function areaAt({ outlines, dates }, { lng, lat }) {
  const covers = (l) => Object.keys(outlines).find((area) => AREAS[area] && inside(outlines[area], l, lat) && shownAt(dates, l, lat) > 0.3);
  return covers(lng) ?? covers(lng - 0.12) ?? covers(lng + 0.12); // shoreline towns can fall just outside
}

// Species usual around a place at some time of year. Empty where there are no dates.
export function usualSpecies(feeders, place) {
  const area = areaAt(feeders, place);
  return area && area !== "MX" ? `${AREAS[area][1]} ${ALSO[area] ?? ""}`.trim().split(" ") : [];
}

// For the state and country pages: when feeders usually come down, and the species to expect.
export const stateFacts = (code, country = "US") => {
  const area = `${country}-${code}`, [down, usual] = AREAS[area];
  return { down: dayOfYear(down), takeDown: near(new Date(2027, 0, dayOfYear(down))), usual: usual.split(" "), also: ALSO[area]?.split(" ") ?? [] };
};
// For the country pages: the days of the year for one place, north or south, or null where there are no dates.
export function placeDates(feeders, { lng, lat }) {
  const { dates } = feeders;
  if (yearRound(dates, lng, lat)) return { yearRound: true };
  if (southShown(dates, lng, lat) > 0.5) { const usual = Math.round(southAt(dates, "usual", lng, lat)); return { out: usual - HEAD_START, usual }; }
  if (!areaAt(feeders, { lng, lat })) return null;
  const out = Math.round(dateAt(dates, "early", lng, lat));
  return { out, usual: Math.max(out + 1, Math.round(dateAt(dates, "usual", lng, lat))) };
}

// Advice for one place, or null where there are no dates.
export function feederAdvice(feeders, { lng, lat }, today = new Date(), arrivals = null) {
  const { dates } = feeders, area = areaAt(feeders, { lng, lat });
  const stays = yearRound(dates, lng, lat);
  if (!area && !stays && southShown(dates, lng, lat) > 0.5) return southernAdvice(dates, lng, lat, today);
  if (!area || (stays && area === "MX")) return stays ? { yearRound: true, species: [] } : null;
  const [down, codes] = AREAS[area];
  const first = Math.round(dateAt(dates, "early", lng, lat)), arrives = Math.max(first + 1, Math.round(dateAt(dates, "usual", lng, lat)));
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const on = (year, day) => { // days are counted in an ordinary year, so leap years keep the same dates
    const date = new Date(2027, 0, day);
    return new Date(year, date.getMonth(), date.getDate());
  };
  let year = start.getFullYear();
  if (start > on(year, dayOfYear(down))) year++;
  const arrival = on(year, arrives), out = on(year, first), takeDown = on(year, dayOfYear(down));
  const wait = Math.round((out - start) / DAY);
  // On the Gulf and Atlantic coasts some birds stay all winter, but most still arrive in spring.
  if (stays) return { yearRound: true, species: codes.split(" "), more: lng > -98 && lat > 28 ? between(out, arrival) : null };
  const reported = firstReport(arrivals, { lng, lat }, codes.split(" "), arrival);
  return {
    species: codes.split(" "),
    out: exact(out),
    arrival: between(out, arrival),
    takeDown: near(takeDown),
    reported,
    now: reported && start < arrival ? t("They are early: put your feeders out now") : wait > 0 ? notYet(wait) : start <= arrival ? t("Put your feeders out now") : t("Keep your feeders up now"),
  };
}

// Down south the season runs over New Year: out around September, down in autumn the year after.
function southernAdvice(dates, lng, lat, today) {
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const back = Math.round(southAt(dates, "usual", lng, lat)), gone = Math.round(southAt(dates, "gone", lng, lat));
  let year = start.getFullYear();
  const down = (y) => new Date(y, 0, gone);
  if (start <= down(year)) year--; // still in the season that began last year
  const arrival = new Date(year, 0, back), out = new Date(year, 0, back - HEAD_START);
  const wait = Math.round((out - start) / DAY);
  return {
    species: [], out: exact(out), arrival: between(out, arrival), takeDown: near(down(year + 1)), reported: null,
    now: wait > 0 ? notYet(wait) : start <= arrival ? t("Put your feeders out now") : t("Keep your feeders up now"),
  };
}

// An overlay's picture ("feeders" or "arrivals"): date ranges and all-year areas on land, in map projection.
const WEST = -150, EAST = -34, SOUTH = -56, NORTH = 62;
export const CORNERS = [[WEST, NORTH], [EAST, NORTH], [EAST, SOUTH], [WEST, SOUTH]];
const mercator = (lat) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));

export function overlayPicture(kind, { outlines, dates }, land) {
  const bands = ends(OVERLAYS[kind].north), southBands = ends(OVERLAYS[kind].south), feeding = kind === "feeders";
  const width = 2600, top = mercator(NORTH), bottom = mercator(SOUTH);
  const height = Math.round((width * (top - bottom)) / (((EAST - WEST) * Math.PI) / 180));
  const X = (lng) => ((lng - WEST) / (EAST - WEST)) * width;
  const Y = (lat) => ((top - mercator(lat)) / (top - bottom)) * height;
  const latAt = (y) => (Math.atan(Math.exp(top - (y / height) * (top - bottom))) * 360) / Math.PI - 90;
  const canvas = Object.assign(document.createElement("canvas"), { width, height });
  const g = canvas.getContext("2d");
  // Work everything out on a coarse grid, then fill in between.
  const step = 8, cols = Math.ceil(width / step) + 2, rows = Math.ceil(height / step) + 2;
  const [day, shown, stays] = [0, 1, 2].map(() => new Float32Array(cols * rows));
  for (let r = 0, i = 0; r < rows; r++) {
    const lat = latAt(r * step);
    for (let c = 0; c < cols; c++, i++) {
      const lng = WEST + ((c * step) / width) * (EAST - WEST);
      const southern = lat < 0;
      shown[i] = southern ? southShown(dates, lng, lat) : shownAt(dates, lng, lat);
      stays[i] = staysAt(dates, lng, lat);
      day[i] = southern ? southAt(dates, "usual", lng, lat) - (feeding ? HEAD_START : 0) : dateAt(dates, feeding ? "early" : "usual", lng, lat);
    }
  }
  const yellow = [1, 3, 5].map((i) => parseInt(YEAR_ROUND_COLOR.slice(i, i + 2), 16));
  const image = g.createImageData(width, height), pixels = image.data;
  for (let y = 0; y < height; y++) {
    const r = Math.floor(y / step), fy = y / step - r, ranges = latAt(y) < 0 ? southBands : bands;
    for (let x = 0; x < width; x++) {
      const c = Math.floor(x / step), i = r * cols + c;
      const empty = (grid) => !grid[i] && !grid[i + 1] && !grid[i + cols] && !grid[i + cols + 1];
      if (empty(shown) && empty(stays)) { x = (c + 1) * step - 1; continue; }
      const fx = x / step - c, at = (y * width + x) * 4;
      const mix = (grid) => (grid[i] * (1 - fx) + grid[i + 1] * fx) * (1 - fy) + (grid[i + cols] * (1 - fx) + grid[i + cols + 1] * fx) * fy;
      const dated = mix(shown), all = mix(stays), rgb = dated ? shade(mix(day), ranges) : yellow, share = dated ? all / Math.max(all, dated) : 1;
      for (let k = 0; k < 3; k++) pixels[at + k] = rgb[k] + (yellow[k] - rgb[k]) * share * (dated ? all : 1);
      pixels[at + 3] = 255 * Math.max(dated, all);
    }
  }
  g.putImageData(image, 0, 0);
  // Keep only the land.
  const cut = Object.assign(document.createElement("canvas"), { width, height });
  const m = cut.getContext("2d");
  for (const rings of [...Object.values(outlines), ...Object.values(land)]) {
    const shape = new Path2D();
    for (const ring of rings) {
      ring.forEach(([lng, lat], i) => (i ? shape.lineTo(X(lng), Y(lat)) : shape.moveTo(X(lng), Y(lat))));
      shape.closePath();
    }
    m.fill(shape, "evenodd");
    m.stroke(shape); // closes the hairlines between neighbours
  }
  g.globalCompositeOperation = "destination-in";
  g.drawImage(cut, 0, 0);
  return canvas;
}
