// The spring arrival map on a state page. It fills in by itself: collect.ps1 notes the first report of each species in each
// county (data/spring-YEAR.json), and this draws whatever there is so far on a copy of the page's own county map.
import { asDate, ramp, span } from "./counties.js";

const box = document.getElementById("spring"), page = JSON.parse(document.getElementById("spring-facts").textContent);
const { code, name, kind, birds, usual, past } = page; // birds: { rthhum: "Ruby-throated Hummingbird" }, usual: { "Barton County": { rthhum: 109 } }
const find = (part) => box.querySelector(`.spring-${part}`);
const NOT_YET = "#e4eae7", NONE = "#b3beb9", END = 171; // June 20, the last day of spring
const counties = Object.keys(page.counties), tracked = counties.filter((c) => usual[c]);
const dayOf = (date) => { const [, m, d] = date.split("-").map(Number); return Math.round((Date.UTC(2027, m - 1, m === 2 ? Math.min(d, 28) : d) - Date.UTC(2027, 0, 0)) / 86400000); };
const read = async (file) => { const res = await fetch(new URL(`data/${file}`, import.meta.url), { cache: "no-cache" }); return res.ok ? res.json() : null; };
const make = (tag, text, props = {}) => Object.assign(document.createElement(tag), text === undefined ? {} : { textContent: text }, props);
const short = (n) => span(n, n);

// The same date ranges all season, so a county keeps its color: from a little before the earliest usual date in the state to
// a few weeks after the latest, in slices of five days, ten days or half a month.
const days = tracked.flatMap((c) => Object.values(usual[c])), low = Math.min(...days) - 5, high = Math.min(END, Math.max(...days) + 22);
let starts;
for (const parts of [[1, 6, 11, 16, 21, 26], [1, 11, 21], [1, 16]]) {
  starts = [2, 3, 4, 5, 6].flatMap((m) => parts.map((d) => dayOf(`2027-${m}-${d}`))).filter((d) => d <= high);
  starts = starts.filter((d, i) => !(starts[i + 1] <= low));
  if (starts.length <= 7) break;
}
starts = starts.slice(0, 7);
const bands = starts.map((from, i) => {
  const next = starts[i + 1], share = i / Math.max(1, starts.length - 1);
  return { from: i ? from : 0, color: ramp(0.06 + 0.9 * share), dark: share > 0.5, label: next === undefined ? `${short(from)} or later` : i ? span(from, next - 1) : `${short(next - 1)} or earlier` };
});
const bandOf = (day) => bands.findLast((b) => day >= b.from);

// Which spring to show: the one under way, from the day the state's first birds could be back. Until then, the last one there is.
// Past years built into the page (tools/build-past-spring.ps1) cover only some species, listed in `only`.
const now = new Date(), today = dayOf(`${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`);
const index = await read("index.json").catch(() => null);
const seasons = new Map(Object.entries(past ?? {}).map(([y, { only, counties }]) => [Number(y), { only, states: { [code]: counties } }]));
for (const file of await Promise.all((index?.spring ?? []).map((year) => read(`spring-${year}.json`).then((s) => [year, s]).catch(() => [year, null])))) {
  if (file[1]?.states?.[code]) seasons.set(file[0], file[1]);
}
const next = now.getFullYear() + (today > END ? 1 : 0), open = Math.max(32, Math.min(...days) - 24); // as in tools/spring-arrivals.cs
let year = today >= open && today <= END ? next : [...seasons.keys()].sort().at(-1) ?? next, chosen = "";

const over = () => now.getFullYear() > year || (now.getFullYear() === year && today > END);
const seen = (county) => seasons.get(year)?.states[code][county] ?? {};
const only = () => seasons.get(year)?.only; // the species a past year has dates for
const expects = (county) => Object.keys(usual[county] ?? {}).filter((b) => !chosen || b === chosen);
const wanted = (county) => expects(county).filter((b) => !only() || only().includes(b));
function first(county) { // { day, birds } or null
  const own = wanted(county).filter((b) => seen(county)[b]).map((b) => [dayOf(seen(county)[b]), b]);
  if (!own.length) return null;
  const day = Math.min(...own.map(([d]) => d));
  return { day, birds: own.filter(([d]) => d === day).map(([, b]) => b) };
}
const waiting = () => only() ? "no date" : over() ? "no spring report" : "not reported yet";
function describe(county) {
  const own = wanted(county);
  if (!own.length && expects(county).length) return `${county}: no date for ${year}`;
  if (!own.length) return `${county}: ${chosen ? `${birds[chosen]} is not a usual spring arrival here` : "no spring arrivals to expect. Some stay all year, or they are rarely seen in spring"}`;
  return `${county}: ${own.sort((a, b) => (seen(county)[a] ?? "9").localeCompare(seen(county)[b] ?? "9")).map((b) => `${birds[b]} ${seen(county)[b] ? short(dayOf(seen(county)[b])) : waiting()}`).join(", ")}`;
}

// The map, copied from the one of average dates. Washington, DC has none.
const source = document.querySelector(".map svg"), svg = source?.cloneNode(true), shapes = new Map(), labels = new Map();
let kept = null, outline;
if (svg) {
  svg.querySelector(".on")?.remove();
  for (const path of svg.querySelectorAll("path[data-name]")) {
    const county = path.dataset.name;
    shapes.set(county, path);
    path.onpointerenter = () => { if (!kept) point(county); };
    path.onclick = () => { kept = kept === county ? null : county; point(county); };
  }
  for (const text of svg.querySelectorAll("text[data-name]")) labels.set(text.dataset.name, text);
  outline = document.createElementNS("http://www.w3.org/2000/svg", "path");
  outline.classList.add("on");
  shapes.values().next().value.parentNode.append(outline);
  find("map").append(svg);
  const numbers = document.querySelector(".numbered");
  if (numbers) find("map").after(numbers.cloneNode(true));
  find("picked").hidden = false;
}
function point(county) {
  outline.setAttribute("d", shapes.get(county).getAttribute("d"));
  outline.classList.toggle("kept", kept === county);
  find("county").textContent = describe(county);
}

const buttons = (part, list, pick) => {
  const row = find(part);
  row.replaceChildren(...list.map(([value, text]) => make("button", text, { type: "button", onclick: () => { pick(value); draw(); }, value })));
  row.hidden = list.length < 2;
};
const own = () => Object.keys(birds).filter((b) => !only() || only().includes(b));
function species() { // the buttons for the year shown
  const list = own();
  if (!list.includes(chosen)) chosen = "";
  buttons("birds", list.length > 1 ? [["", "First of any kind"], ...list.map((b) => [b, birds[b].replace(/ Hummingbird$/, "")])] : [], (v) => { chosen = v; });
}
species();
buttons("years", [...new Set([...seasons.keys(), next])].sort().map((y) => [y, String(y)]), (v) => { year = v; species(); });

let key = [];
function draw() {
  for (const [part, value] of [["birds", chosen], ["years", String(year)]]) for (const b of find(part).children) b.setAttribute("aria-pressed", b.value === value);
  const all = counties.map((county) => ({ county, wanted: expects(county).length > 0, first: first(county) }));
  const expected = all.filter((c) => c.wanted), found = expected.filter((c) => c.first).sort((a, b) => a.first.day - b.first.day || a.county.localeCompare(b.county));
  for (const { county, wanted, first } of all) {
    const band = first && bandOf(first.day);
    shapes.get(county)?.setAttribute("fill", band?.color ?? (wanted ? NOT_YET : NONE));
    labels.get(county)?.classList.toggle("light", !!band?.dark);
  }
  key = bands.filter((b) => !over() || found.some((c) => bandOf(c.first.day) === b)).map(({ color, label }) => [color, label]);
  if (expected.length > found.length) key.push([NOT_YET, only() ? "No date" : over() ? "No spring report" : "Not reported yet"]);
  if (all.length > expected.length) key.push([NONE, chosen ? "Not a usual spring arrival" : "Here all year, or rare in spring"]);
  if (svg) {
    find("key").replaceChildren(...key.map(([color, label]) => { const item = make("span"), swatch = make("i"); swatch.style.background = color; item.append(swatch, label); return item; }));
    svg.setAttribute("aria-label", `Map of ${name}: first spring reports in ${year}. The dates are in the list below.`);
    if (kept) point(kept);
  }

  box.querySelector("h2").textContent = found.length && over() ? `When hummingbirds arrived in ${name} in spring ${year}` : `Spring ${year}: hummingbirds arriving in ${name}`;
  const many = `${found.length} of ${expected.length} ${kind[1]}`, begin = () => Math.min(...expected.flatMap(({ county }) => wanted(county).map((b) => usual[county][b])));
  const who = (c) => `${c.county} on ${short(c.first.day)}`;
  find("now").textContent = !found.length ? (over() ? `There were no spring reports in ${year}.` : `No spring reports yet. ${chosen ? `The first ${birds[chosen]}s` : "The first ones"} usually turn up in ${name} around ${short(begin())}.`)
    : svg ? `${over() ? "Reported in" : "So far, reported in"} ${many}. First: ${who(found[0])}.${found.length > 1 ? ` Latest: ${who(found.at(-1))}.` : ""}` : `${describe(found[0].county)}.`;

  find("rough").hidden = !only();
  const table = find("table"), list = chosen ? [chosen] : own();
  const row = (cells, tag) => { const tr = make("tr"); tr.append(...cells.map((c) => make(tag, c))); return tr; };
  const head = make("thead"), body = make("tbody");
  head.append(row([kind[0][0].toUpperCase() + kind[0].slice(1), ...list.map((b) => birds[b])], "th"));
  body.append(...found.map(({ county }) => row([county, ...list.map((b) => (seen(county)[b] ? short(dayOf(seen(county)[b])) : ""))], "td")));
  table.replaceChildren(head, body);
  find("list").hidden = !found.length || !svg;
  find("save").hidden = !found.length || !svg;
}

// The map as a picture, drawn when asked for, so it is always up to date.
async function picture() {
  const WIDE = 1600, EDGE = 40, TOP = 150, font = (size, weight = 400) => `${weight} ${size}px "Segoe UI", system-ui, sans-serif`;
  const { width: w, height: h } = svg.viewBox.baseVal, scale = Math.min((WIDE - 2 * EDGE) / w, 1200 / h), wide = w * scale, high = h * scale;
  const copy = svg.cloneNode(true), style = document.createElementNS("http://www.w3.org/2000/svg", "style");
  copy.querySelector(".on")?.remove();
  copy.setAttribute("width", wide);
  copy.setAttribute("height", high);
  copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  style.textContent = 'path{stroke:#fff;stroke-width:1}text{font-family:"Segoe UI",system-ui,sans-serif;text-anchor:middle;fill:#17302b}text.light{fill:#fff}rect{fill:#fff;stroke:#17302b;stroke-width:.6}line{stroke:#17302b}circle{fill:#17302b}';
  copy.prepend(style);
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`;
  await image.decode();
  const canvas = make("canvas"), g = canvas.getContext("2d");
  // Things in rows that fit, each row centered: first the numbered counties, then the colors.
  const rows = (items, size, gap, extra) => {
    g.font = font(size);
    const out = [];
    for (const item of items) {
      const long = g.measureText(item[1]).width + extra, last = out.at(-1);
      if (last && last.long + gap + long <= WIDE - 2 * EDGE) { last.items.push([item, last.long + gap]); last.long += gap + long; } else out.push({ long, items: [[item, 0]] });
    }
    return out;
  };
  const numbers = rows([...(find("map").nextElementSibling?.matches(".numbered") ? find("map").nextElementSibling.children : [])].map((n) => [null, n.textContent]), 22, 24, 0), colors = rows(key, 25, 34, 48);
  const under = TOP + high + 40;
  canvas.width = WIDE;
  canvas.height = Math.round(under + numbers.length * 32 + 20 + colors.length * 42 + 90);
  g.fillStyle = "#fff";
  g.fillRect(0, 0, WIDE, canvas.height);
  g.drawImage(image, (WIDE - wide) / 2, TOP, wide, high);
  g.fillStyle = "#17302b";
  g.font = font(46, 700);
  g.fillText(over() ? `When hummingbirds arrived in ${name}, spring ${year}` : `Hummingbirds arriving in ${name}, spring ${year}`, EDGE, 70, WIDE - 2 * EDGE);
  g.font = font(26);
  g.fillStyle = "#55706a";
  g.fillText(`First ${chosen ? birds[chosen] : "hummingbird"} reported to eBird in each ${kind[0]}${only() ? ". Dates near a border can belong to the next one over" : over() ? "" : `, as of ${now.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}`}`, EDGE, 112);
  const lay = (list, top, step, size, swatch) => list.forEach(({ items, long }, i) => { for (const [[color, text], x] of items) {
    const left = (WIDE - long) / 2 + x, y = top + i * step;
    if (swatch) { g.fillStyle = color; g.beginPath(); g.roundRect(left, y - 19, 36, 22, 5); g.fill(); }
    g.fillStyle = "#17302b";
    g.font = font(size);
    g.fillText(text, left + (swatch ? 46 : 0), y);
  } });
  lay(numbers, under, 32, 22, false);
  lay(colors, under + numbers.length * 32 + 20, 42, 25, true);
  g.fillStyle = "#55706a";
  g.font = font(22);
  g.fillText(only() ? "Map: Hummingbird Map. Dates worked out from the eBird Observation Dataset, Cornell Lab of Ornithology (CC BY 4.0), via GBIF.org." : "Map: Hummingbird Map. Derived from eBird.org data, Cornell Lab of Ornithology. Non-commercial use only.", EDGE, canvas.height - 28);
  return new Promise((done) => canvas.toBlob(done, "image/png"));
}
find("save").onclick = async () => {
  const link = make("a", "", { href: URL.createObjectURL(await picture()), download: `${name.toLowerCase().replace(/[^a-z]+/g, "-")}-hummingbird-arrivals-${year}${chosen ? `-${birds[chosen].toLowerCase().replace(/[^a-z]+/g, "-")}` : ""}.png` });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
};

draw();
box.hidden = false;