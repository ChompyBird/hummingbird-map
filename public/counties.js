// County-by-county arrival maps, one state at a time. The dates are averages of the same surface as the main overlay.
// Outlines (counties/KS.json and so on): Natural Earth, public domain. Each county is [name, outlines].
import { BANDS, datesAt, inside, YEAR_ROUND_COLOR } from "./feeders.js";
import { lang, t } from "./lang.js";

export const STATES = {
  AL: "Alabama", AK: "Alaska", AZ: "Arizona", AR: "Arkansas", CA: "California", CO: "Colorado", CT: "Connecticut", DE: "Delaware",
  DC: "District of Columbia", FL: "Florida", GA: "Georgia", ID: "Idaho", IL: "Illinois", IN: "Indiana", IA: "Iowa", KS: "Kansas",
  KY: "Kentucky", LA: "Louisiana", ME: "Maine", MD: "Maryland", MA: "Massachusetts", MI: "Michigan", MN: "Minnesota", MS: "Mississippi",
  MO: "Missouri", MT: "Montana", NE: "Nebraska", NV: "Nevada", NH: "New Hampshire", NJ: "New Jersey", NM: "New Mexico", NY: "New York",
  NC: "North Carolina", ND: "North Dakota", OH: "Ohio", OK: "Oklahoma", OR: "Oregon", PA: "Pennsylvania", RI: "Rhode Island",
  SC: "South Carolina", SD: "South Dakota", TN: "Tennessee", TX: "Texas", UT: "Utah", VT: "Vermont", VA: "Virginia", WA: "Washington",
  WV: "West Virginia", WI: "Wisconsin", WY: "Wyoming",
};

const NO_DATES = "#dde3e0";
export const asDate = (day) => new Date(2027, 0, day); // days are counted in an ordinary year
const text = (day, month = "long") => asDate(day).toLocaleDateString(lang === "en" ? "en-US" : lang, { month, day: "numeric" });
export const day = (n) => text(n);
export const span = (a, b) => a === b ? text(a) : asDate(a).getMonth() === asDate(b).getMonth() ? (lang === "en" ? `${text(a)}–${asDate(b).getDate()}` : `${asDate(a).getDate()}–${text(b)}`) : `${text(a)} – ${text(b)}`;

const read = new Map();
export function loadCounties(state) {
  if (!read.has(state)) {
    read.set(state, fetch(`counties/${state}.json`).then((res) => { if (!res.ok) throw new Error(`${state}: ${res.status}`); return res.json(); })
      .catch((error) => { read.delete(state); throw error; }));
  }
  return read.get(state);
}

const boxOf = (rings) => rings.flat().reduce(([w, s, e, n], [x, y]) => [Math.min(w, x), Math.min(s, y), Math.max(e, x), Math.max(n, y)], [999, 999, -999, -999]);

// Averages over points spread across a county.
export function countyDates(dates, [name, rings]) {
  const [w, s, e, n] = boxOf(rings), points = [];
  for (let i = 0.5; i < 9; i++) for (let j = 0.5; j < 9; j++) {
    const lng = w + ((e - w) * i) / 9, lat = s + ((n - s) * j) / 9;
    if (inside(rings, lng, lat)) points.push(datesAt(dates, lng, lat));
  }
  if (!points.length) points.push(datesAt(dates, (w + e) / 2, (s + n) / 2));
  const mean = (key) => points.reduce((sum, p) => sum + p[key], 0) / points.length;
  const out = Math.round(mean("out"));
  return { name, rings, yearRound: mean("yearRound") >= 0.5, known: mean("shown") > 0.3, out, usual: Math.max(out + 1, Math.round(mean("usual"))) };
}

// The calendar slice a day falls in: five days long, or ten where a state spans many weeks.
function slice(day, long) {
  const date = asDate(day), size = long ? 10 : 5, last = long ? 2 : 5, part = Math.min(last, Math.floor((date.getDate() - 1) / size));
  const from = day - date.getDate() + 1 + part * size;
  return { from, to: part === last ? day - date.getDate() + new Date(2027, date.getMonth() + 1, 0).getDate() : from + size - 1 };
}

const stops = BANDS.map(({ color }) => [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16)));
export function ramp(share) {
  const at = share * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(at));
  return `rgb(${stops[i].map((v, k) => Math.round(v + (stops[i + 1][k] - v) * (at - i))).join(" ")})`;
}

// Groups counties by when feeders go out: [{ color, label, usual, counties }], earliest first.
export function zones(counties) {
  const dated = counties.filter((c) => c.known && !c.yearRound), found = [];
  const group = (long) => {
    const slices = new Map();
    for (const c of dated) {
      const { from, to } = slice(c.out, long);
      if (!slices.has(from)) slices.set(from, { from, to, counties: [] });
      slices.get(from).counties.push(c);
    }
    return [...slices.values()].sort((a, b) => a.from - b.from);
  };
  let slices = group(false);
  if (slices.length > 7) slices = group(true);
  slices.forEach(({ from, to, counties: own }, i) => found.push({
    color: ramp(slices.length === 1 ? 0.45 : 0.06 + (0.9 * i) / (slices.length - 1)), dark: slices.length > 1 && i / (slices.length - 1) > 0.5,
    label: span(from, to), usual: span(Math.min(...own.map((c) => c.usual)), Math.max(...own.map((c) => c.usual))), counties: own,
  }));
  const allYear = counties.filter((c) => c.yearRound), unknown = counties.filter((c) => !c.known && !c.yearRound);
  if (allYear.length) found.unshift({ color: YEAR_ROUND_COLOR, label: t("Up all year"), usual: t("Some birds are around all year"), counties: allYear });
  if (unknown.length) found.push({ color: NO_DATES, label: t("Rarely reported"), usual: "", counties: unknown });
  return found;
}

export const describe = (c) => c.yearRound ? t("{name}: keep a feeder up all year", c) : !c.known ? t("{name}: hummingbirds are rarely reported", c)
  : t("{name}: feeders out by {out}, average first arrival {usual}", { name: c.name, out: text(c.out), usual: text(c.usual) });
export const shortDates = (c) => c.yearRound ? [t("All year"), ""] : c.known ? [text(c.out), text(c.usual)] : [t("Rarely reported"), ""];

export const shortName = (name) => name.replace(/ (City and Borough|Census Area|Municipality|County|Parish|Borough)$/, "");

// Where a county's name goes: the spot inside the outline with the most room for it, on one line, on two, or turned on
// its side, as large as fits. If it would be too small to read, only the roomiest spot and its room are given.
const LARGEST = 10, SMALLEST = 6;
let pen;
function placeName(name, rings, frame) {
  pen ??= document.createElement("canvas").getContext("2d");
  pen.font = '100px "Segoe UI Variable Text", "Segoe UI", system-ui, sans-serif';
  const wide = (text) => pen.measureText(text).width / 100 + 0.35; // at a size of 1, with a little space at the ends
  // The outline as closely spaced points, so distance to it is quick to work out.
  const outline = [];
  for (const ring of rings) ring.forEach(([x, y], i) => {
    const [px, py] = ring[i ? i - 1 : ring.length - 1], steps = Math.max(1, Math.ceil(Math.hypot(x - px, y - py) / 2.5));
    for (let k = 1; k <= steps; k++) outline.push([px + ((x - px) * k) / steps, py + ((y - py) * k) / steps]);
  });
  const area = (ring) => Math.abs(ring.reduce((sum, [x, y], i) => { const [px, py] = ring[i ? i - 1 : ring.length - 1]; return sum + px * y - x * py; }, 0));
  const [w, n, e, s] = boxOf([rings.reduce((a, b) => (area(b) > area(a) ? b : a))]);
  const spots = [], across = 26;
  for (let i = 0.5; i < across; i++) for (let j = 0.5; j < across; j++) {
    const x = w + ((e - w) * i) / across, y = n + ((s - n) * j) / across;
    if (x > 0 && y > 0 && x < frame[0] && y < frame[1] && inside(rings, x, y)) spots.push([x, y]);
  }
  if (!spots.length) return { x: (w + e) / 2, y: (n + s) / 2, room: 0 };
  const middle = [0, 1].map((k) => spots.reduce((sum, p) => sum + p[k], 0) / spots.length);
  const breaks = [...name.matchAll(/[ -]/g)].map(({ index }) => [name.slice(0, index + (name[index] === "-" ? 1 : 0)), name.slice(index + 1)]);
  const halves = breaks.sort((a, b) => Math.max(wide(a[0]), wide(a[1])) - Math.max(wide(b[0]), wide(b[1])))[0];
  let best = null;
  for (const [lines, turned, worth] of [[[name], false, 1], ...(halves ? [[halves, false, 0.95]] : []), [[name], true, 0.75]]) {
    const long = Math.max(...lines.map(wide)) / 2, tall = (lines.length * 1.05 + 0.1) / 2;
    const [halfX, halfY] = turned ? [tall, long] : [long, tall];
    const fits = [];
    let most = 0;
    for (const [x, y] of spots) {
      let room = LARGEST * 1.25;
      for (const [ox, oy] of outline) {
        const near = Math.max(Math.abs(ox - x) / halfX, Math.abs(oy - y) / halfY);
        if (near < room) { room = near; if (room < most * 0.9) break; }
      }
      most = Math.max(most, room);
      fits.push({ x, y, room, off: Math.hypot(x - middle[0], y - middle[1]) });
    }
    // Of the roomiest spots, the one nearest the middle, unless that would shrink the name out of sight.
    const enough = Math.max(most * 0.9, Math.min(most, SMALLEST));
    const found = fits.filter(({ room }) => room >= enough).reduce((a, b) => (b.off < a.off ? b : a));
    const size = Math.min(LARGEST, found.room);
    if (size >= SMALLEST && (!best || size * worth > best.score)) best = { lines, turned, size, x: found.x, y: found.y, score: size * worth };
  }
  if (best) return best;
  let [x, y, room] = [0, 0, -1];
  for (const spot of spots) {
    const near = Math.min(...outline.map(([ox, oy]) => Math.hypot(ox - spot[0], oy - spot[1])));
    if (near > room) [x, y, room] = [...spot, near];
  }
  return { x, y, room };
}

// Pointing at a county shows it. Clicking keeps it, so passing over others changes nothing, until it is clicked again or
// another one is. The highlight is an outline drawn on top: moving the county itself would make the browser lose the click.
// states.js does the same on the state pages.
function selectable(path, show) {
  path.onpointerenter = path.onclick = ({ type }) => {
    const group = path.parentNode;
    let outline = group.querySelector(".on");
    if (type !== "click" && outline?.classList.contains("kept")) return;
    if (!outline) {
      outline = document.createElementNS("http://www.w3.org/2000/svg", "path");
      outline.classList.add("on");
      group.append(outline);
    }
    const again = outline.classList.contains("kept") && outline.getAttribute("d") === path.getAttribute("d");
    outline.setAttribute("d", path.getAttribute("d"));
    outline.classList.toggle("kept", type === "click" && !again);
    show(outline.classList.contains("kept"));
  };
}
export const hint = (kept, kind = "county") => kept ? "Selected. Click it again to let go." : `Click a ${kind} to keep it selected.`;

// The map itself, as an SVG. `place` is marked with a dot; `pick` hears which county is shown, and whether it was clicked.
export function countyMap(groups, place, pick) {
  const NS = "http://www.w3.org/2000/svg", WIDTH = 900;
  const make = (tag, props, parent) => { const node = document.createElementNS(NS, tag); for (const k in props) node.setAttribute(k, props[k]); parent?.append(node); return node; };
  const counties = groups.flatMap((g) => g.counties);
  const framed = counties.filter((c) => c.known || c.yearRound); // leaves out the far north of Alaska
  const [w, s, e, n] = boxOf((framed.length ? framed : counties).flatMap((c) => c.rings));
  const mercator = (lat) => (Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * 180) / Math.PI;
  const scale = Math.min((WIDTH - 8) / (e - w), 760 / (mercator(n) - mercator(s)));
  const X = (lng) => 4 + (lng - w) * scale, Y = (lat) => 4 + (mercator(n) - mercator(lat)) * scale;
  const width = (e - w) * scale + 8, height = (mercator(n) - mercator(s)) * scale + 8;
  const svg = make("svg", { viewBox: `0 0 ${width.toFixed(0)} ${height.toFixed(0)}`, role: "img" });
  const shapes = make("g", {}, svg), lines = make("g", { class: "names" }, svg), names = make("g", { class: "names" }, svg);
  const taken = [], tiny = []; // where names already are, and the counties without room for one
  for (const group of groups) for (const county of group.counties) {
    const path = make("path", {
      d: county.rings.map((ring) => `M${ring.map(([x, y]) => `${X(x).toFixed(1)} ${Y(y).toFixed(1)}`).join("L")}Z`).join(""),
      fill: group.color, "fill-rule": "evenodd",
    }, shapes);
    selectable(path, (kept) => pick(county, kept));
    if (!county.known && !county.yearRound && framed.length) { // Alaska's far north can lie outside the frame
      const box = boxOf(county.rings);
      if (box[0] > e || box[2] < w || box[1] > n || box[3] < s) continue;
    }
    const name = placeName(shortName(county.name), county.rings.map((ring) => ring.map(([x, y]) => [X(x), Y(y)])), [width, height]);
    if (!name.lines) { tiny.push({ name: shortName(county.name), ...name }); continue; }
    {
      const long = Math.max(...name.lines.map((line) => line.length)) * name.size * 0.27, tall = name.lines.length * name.size * 0.55;
      taken.push(name.turned ? [name.x - tall, name.y - long, name.x + tall, name.y + long] : [name.x - long, name.y - tall, name.x + long, name.y + tall]);
    }
    const node = make("text", { "font-size": name.size.toFixed(1), class: group.dark ? "light" : "", "data-name": county.name }, names);
    if (name.turned) node.setAttribute("transform", `rotate(-90 ${name.x.toFixed(1)} ${name.y.toFixed(1)})`);
    name.lines.forEach((line, i) => {
      const y = name.y + name.size * (0.35 + (i - (name.lines.length - 1) / 2) * 1.05);
      make("tspan", { x: name.x.toFixed(1), y: y.toFixed(1) }, node).textContent = line;
    });
  }
  // Counties too small for a name get a number, explained under the map. If even that does not fit, it goes beside the
  // county with a line to it, clear of the names.
  tiny.sort((a, b) => a.name.localeCompare(b.name)).forEach(({ x, y, room }, i) => {
    const wide = String(i + 1).length * 2.6 + 2.4, tall = 5;
    const clear = (cx, cy) => cx > wide && cy > tall && cx < width - wide && cy < height - tall
      && !taken.some(([l, t, r, b]) => cx + wide > l && cx - wide < r && cy + tall > t && cy - tall < b);
    let [cx, cy] = [x, y];
    search: if (room < 5 || !clear(x, y)) for (let away = 9; away < 90; away += 3) for (let turn = 0; turn < 24; turn++) {
      const at = [x + away * Math.cos((turn * Math.PI) / 12), y + away * Math.sin((turn * Math.PI) / 12)];
      if (clear(...at)) { [cx, cy] = at; break search; }
    }
    taken.push([cx - wide, cy - tall, cx + wide, cy + tall]);
    if (cx !== x || cy !== y) {
      make("line", { x1: x.toFixed(1), y1: y.toFixed(1), x2: cx.toFixed(1), y2: cy.toFixed(1) }, lines);
      make("circle", { cx: x.toFixed(1), cy: y.toFixed(1), r: 1.4 }, lines);
    }
    make("rect", { x: (cx - wide).toFixed(1), y: (cy - tall).toFixed(1), width: (wide * 2).toFixed(1), height: tall * 2, rx: 3 }, names);
    make("text", { x: cx.toFixed(1), y: (cy + 2.9).toFixed(1), "font-size": 8 }, names).textContent = i + 1;
  });
  svg.numbered = tiny.map((county, i) => `${i + 1} ${county.name}`);
  if (place) make("circle", { cx: X(place.lng), cy: Y(place.lat), r: 7, class: "here" }, svg);
  return svg;
}
