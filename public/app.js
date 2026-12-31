import { BASES, loadStyle } from "./basemap.js";
import { BIRD, birdLinks, birdPage, COLORS, FRAMING, WHOLE, loadBirdPages, loadPhotos } from "./birds.js";
import { countyDates, countyMap, describe, hint, loadCounties, shortDates, STATES, zones } from "./counties.js";
import { CORNERS, OVERLAYS, feederAdvice, inside, loadFeeders, loadLand, overlayPicture, stateAt, usualSpecies, YEAR_ROUND_COLOR } from "./feeders.js";
import { countryPage } from "./country-links.js";
import { homeland, lang, local, locale, num, t } from "./lang.js";
import { closestBySpecies, findPlaces, formatDistance, loadAreas, loadTowns, loadWorldTowns } from "./places.js";
import { sampleSightings } from "./sample.js";
import { thin } from "./thin.js";
import { gather, UNUSUAL } from "./visitors.js";

const CHECK_MINUTES = 5; // how often an open page looks for newer data

// For searching: ignores case, accents and punctuation.
const plain = (text) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};
const getJson = async (url) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return res.json();
};
// The address keeps the map position, background, period and any short list of species, so a link reopens the same map.
const linked = Object.fromEntries(location.hash.slice(1).split("&").map((part) => part.split("=")));
function remember(name, value) {
  const parts = location.hash.slice(1).split("&").filter((part) => part && !part.startsWith(`${name}=`));
  if (value) parts.push(`${name}=${value}`);
  history.replaceState(history.state, "", `${location.pathname}${location.search}${parts.length ? `#${parts.join("&")}` : ""}`);
}
let base = Object.hasOwn(BASES, linked.base) ? linked.base : "light";
// Light or dark was set in index.html. Only the plain map has a dark version.
const isDark = () => document.documentElement.dataset.theme === "dark";
const darkMap = () => isDark() && base === "light";

// The collector writes these files in the background. The page never contacts eBird.
const getIndex = () => getJson("data/index.json").catch(() => ({ state: "starting", regions: {} }));

// Ask for the USA straight away, alongside everything else the page needs. The Spanish map does not open on it.
let firstUsa = lang === "en" ? getJson("data/US.json").catch(() => null) : null;
let indexRequest = getIndex();

const [speciesList, regions, style, localNames] = await Promise.all([getJson("hummingbirds.json"), getJson("regions.json"), loadStyle(base, darkMap()),
  lang === "en" ? {} : getJson(`names-${lang}.json`).catch(() => ({}))]);
// Spanish names as used in the visitor's own country where eBird has them. Most Spanish readers in the USA are used to Mexico's.
const ownNames = localNames[homeland === "US" ? "MX" : homeland] ?? {};
const species = new Map(speciesList.map((s, i) => [s.code, {
  ...s,
  english: s.name,
  name: ownNames[s.code] ?? localNames[lang]?.[s.code] ?? s.name,
  short: ownNames[s.code] ?? localNames[lang]?.[s.code] ?? s.name.replace(/ Hummingbird$/, ""),
  // Golden-angle hues spread the remaining species out; the popup always gives the name.
  color: COLORS[s.code] || `hsl(${Math.round((i * 137.5) % 360)} ${[75, 55, 85][i % 3]}% ${[38, 50, 30][(i >> 1) % 3]}%)`,
}]));

const countryNames = lang === "en" ? null : new Intl.DisplayNames([lang], { type: "region" });
const countries = new Map(regions.flatMap((g) => g.countries.map(([code, name, box]) => [code, { english: name, name: !countryNames ? name : code === "BQ" ? t(name) : countryNames.of(code), box }])));
const active = new Set(countries.keys());
const hidden = new Set();
const data = new Map();   // country -> Map(species code -> sightings)
const versions = new Map(); // country -> collection time of the data shown
const loading = new Map();  // country -> promise, while its file is being fetched
const failed = new Set();   // countries whose file could not be read
let index = { state: "starting", regions: {} };
let days = [3, 7, 14, 30].includes(Number(linked.days)) ? Number(linked.days) : 14;
const linkedSpecies = (linked.species ?? "").split(",").filter((code) => species.has(code));
if (linkedSpecies.length) for (const code of species.keys()) if (!linkedSpecies.includes(code)) hidden.add(code);
let sample = false;
loadBirdPages(lang);

/* ---------- Map ---------- */

const small = matchMedia("(max-width: 640px)").matches;
const USA = [[-125, 24], [-66, 50]]; // contiguous states
// Where the map opens: the USA, or in another language the visitor's own country if their browser names one, or else where the
// language is spoken: Mexico to Colombia, Brazil, or eastern Canada to French Guiana.
const HOME = lang === "en" ? USA : homeland !== "US" && countries.has(homeland) ? [countries.get(homeland).box.slice(0, 2), countries.get(homeland).box.slice(2)] : { es: [[-117, 1], [-66, 32]], pt: [[-74, -34], [-34, 6]], fr: [[-96, 2], [-48, 53]] }[lang];
const clearOfPanel = {
  padding: small ? { top: 20, right: 10, bottom: 146, left: 10 } : { top: 20, right: 20, bottom: 40, left: 364 },
};
// The space around whatever panels are showing now, so a view can be centred in the open part of the map.
function openSpace() {
  const w = innerWidth, h = innerHeight, gap = 12, pad = { top: 10, right: 10, bottom: 40, left: 10 };
  const area = (p) => Math.max(0, w - p.left - p.right) * Math.max(0, h - p.top - p.bottom);
  for (const id of small ? ["panel", "finder"] : ["panel", "feeder-key", "layers", "finder"]) {
    const box = $(id).getBoundingClientRect();
    if (!box.width || !box.height) continue;
    // Give up whichever side costs the least map.
    const sides = { left: box.right, right: w - box.left, top: box.bottom, bottom: h - box.top };
    const best = Object.keys(sides).map((side) => ({ ...pad, [side]: Math.max(pad[side], sides[side] + gap) })).sort((a, b) => area(b) - area(a))[0];
    if (w - best.left - best.right >= 180 && h - best.top - best.bottom >= 120) Object.assign(pad, best);
  }
  return { padding: pad };
}
const map = new maplibregl.Map({
  container: "map",
  style,
  hash: "map",
  bounds: HOME,
  fitBoundsOptions: clearOfPanel,
  locale: { "NavigationControl.ZoomIn": t("Zoom in"), "NavigationControl.ZoomOut": t("Zoom out"), "Popup.Close": t("Close"), "AttributionControl.ToggleAttribution": t("Map credits"), "Map.Title": t("Map of hummingbird sightings") },
  maxZoom: 19,
  dragRotate: false,
  pitchWithRotate: false,
  fadeDuration: 0,
  refreshExpiredTiles: false,
  attributionControl: { compact: true, customAttribution: t("Sightings") + ': <a href="https://ebird.org" target="_blank" rel="noopener">eBird.org</a>' },
});
map.touchZoomRotate.disableRotation();
map.scrollZoom.setWheelZoomRate(1 / 300);
map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "bottom-right");
// The pages about one state and one species.
const statePage = (name) => `states/${name.toLowerCase().replace(/ /g, "-")}/`;
const pageLink = (href, text) => el("a", { className: "page", href, textContent: text });
class HomeControl {
  onAdd() {
    const button = el("button", { type: "button", className: "home", title: lang === "en" ? "Back to the USA" : t("Back to the start"), ariaLabel: lang === "en" ? "Back to the USA" : t("Back to the start"), textContent: lang === "en" ? "USA" : t("Start") });
    if (lang !== "en") button.classList.add("word");
    button.onclick = () => map.fitBounds(HOME, openSpace());
    return (this.node = el("div", { className: "maplibregl-ctrl maplibregl-ctrl-group" }, button));
  }
  onRemove() { this.node.remove(); }
}
map.addControl(new HomeControl(), "bottom-right");

const MOON = "M21 14.5A9 9 0 0 1 9.5 3a9 9 0 1 0 11.5 11.5z";
const SUN = "M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM11 1h2v3h-2zM11 20h2v3h-2zM1 11h3v2H1zM20 11h3v2h-3zM3.5 4.9l1.4-1.4L7 5.6 5.6 7zM17 18.4l1.4-1.4 2.1 2.1-1.4 1.4zM3.5 19.1 5.6 17 7 18.4l-2.1 2.1zM17 5.6l2.1-2.1 1.4 1.4L18.4 7z";
class ThemeControl {
  onAdd() {
    this.button = el("button", { type: "button", className: "theme" });
    this.button.onclick = () => setTheme(isDark() ? "light" : "dark", true);
    this.draw();
    return (this.node = el("div", { className: "maplibregl-ctrl maplibregl-ctrl-group" }, this.button));
  }
  draw() {
    const text = isDark() ? t("Switch to light mode") : t("Switch to dark mode");
    this.button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${isDark() ? SUN : MOON}"/></svg>`;
    this.button.title = this.button.ariaLabel = text;
  }
  onRemove() { this.node.remove(); }
}
const themeControl = new ThemeControl();
map.addControl(themeControl, "bottom-right");
// The languages, and on the English map the pages by country, open from one button.
const languages = $("languages");
class LanguageControl {
  onAdd() {
    this.button = el("button", { type: "button", className: "theme globe", title: languages.ariaLabel, ariaLabel: languages.ariaLabel, ariaExpanded: "false" });
    this.button.setAttribute("aria-controls", "languages");
    this.button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"/></svg>';
    this.button.onclick = () => this.open(languages.hidden);
    return (this.node = el("div", { className: "maplibregl-ctrl maplibregl-ctrl-group" }, this.button));
  }
  open(open) {
    languages.hidden = !open;
    this.button.ariaExpanded = String(open);
    if (!open) return;
    // Beside the button, above everything else on the map.
    const at = this.button.getBoundingClientRect();
    languages.style.right = `${innerWidth - at.left + 8}px`;
    languages.style.top = `${Math.max(8, Math.min(at.top, innerHeight - languages.offsetHeight - 8))}px`;
    languages.querySelector("a").focus({ focusVisible: false });
  }
  onRemove() { this.node.remove(); }
}
const languageControl = new LanguageControl();
map.addControl(languageControl, "bottom-right");
// The way to thank the site's maker: a cup at the end of the panel, under the species.
{
  const text = t("Buy Avery a coffee"), link = el("a", { className: "coffee", href: "https://buymeacoffee.com/averymcnelly", target: "_blank", rel: "noopener", title: text, ariaLabel: text });
  link.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10.500h1.500a2.500 2.500 0 0 1 0 5H17M8 3v3M12.500 3v3"/></svg>';
  document.querySelector("#panel footer .open-report").after(link);
}
for (const link of languages.querySelectorAll(".language")) {
  if (link.lang === lang) link.setAttribute("aria-current", "page");
  // The other language opens on the same view, and is kept for the next visit.
  link.onclick = (e) => {
    try { localStorage.setItem("language", link.lang); } catch { /* the browser's language then decides again */ }
    if (link.lang === lang) { e.preventDefault(); languageControl.open(false); languageControl.button.focus(); }
    else link.href = link.getAttribute("href").split("#")[0] + location.hash;
  };
}
languages.onkeydown = (e) => { if (e.key === "Escape") { languageControl.open(false); languageControl.button.focus(); } };
languages.addEventListener("focusout", (e) => { if (e.relatedTarget && !languages.contains(e.relatedTarget) && e.relatedTarget !== languageControl.button) languageControl.open(false); });
document.addEventListener("pointerdown", (e) => { if (!languages.hidden && !languages.contains(e.target) && !languageControl.button.contains(e.target)) languageControl.open(false); });
addEventListener("resize", () => languageControl.open(false));
const deviceDark = matchMedia("(prefers-color-scheme: dark)");
function setTheme(theme, chosen) {
  const before = darkMap();
  document.documentElement.dataset.theme = theme;
  themeControl.draw();
  // A choice that matches the device is not kept, so the site goes on following it.
  if (chosen) try {
    if ((theme === "dark") === deviceDark.matches) localStorage.removeItem("theme"); else localStorage.setItem("theme", theme);
  } catch { /* the choice then lasts for this visit */ }
  if (darkMap() !== before) changeBase();
}
deviceDark.onchange = () => {
  let chosen = null;
  try { chosen = localStorage.getItem("theme"); } catch { /* none kept */ }
  if (!chosen) setTheme(deviceDark.matches ? "dark" : "light");
};

const canHover = matchMedia("(hover: hover)").matches;

function birdSvg(color) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 64 64");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("class", "bird");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", BIRD);
  path.setAttribute("fill", color);
  svg.append(path);
  return svg;
}

// Unusual visitors sit in a white circle.
function birdImage(color, unusual) {
  const size = 80;
  const canvas = Object.assign(document.createElement("canvas"), { width: size, height: size });
  const g = canvas.getContext("2d");
  if (unusual) {
    g.arc(size / 2, size / 2, 36, 0, 2 * Math.PI);
    g.fillStyle = "#fff";
    g.fill();
    g.lineWidth = 6;
    g.strokeStyle = "#17302b";
    g.stroke();
  }
  const width = unusual ? 55 : 68;
  g.translate((size - width) / 2, (size - width) / 2);
  g.scale(width / 64, width / 64);
  const path = new Path2D(BIRD);
  g.lineJoin = "round";
  g.lineWidth = 7;
  g.strokeStyle = "#fff";
  g.stroke(path);
  g.fillStyle = color;
  g.fill(path);
  return g.getImageData(0, 0, size, size);
}

// Seamless diagonal lines for land without hummingbirds.
function hatchImage() {
  const size = 16;
  const g = Object.assign(document.createElement("canvas"), { width: size, height: size }).getContext("2d");
  g.fillStyle = darkMap() ? "#1b2421" : "#e6e9e6";
  g.fillRect(0, 0, size, size);
  g.strokeStyle = darkMap() ? "#2b3733" : "#d3d9d5";
  g.lineWidth = 2.5;
  for (const x of [-size, 0, size]) { g.moveTo(x - 2, size + 2); g.lineTo(x + size + 2, -2); }
  g.stroke();
  return g.getImageData(0, 0, size, size);
}

const sized = (n) => ["*", n, ["get", "scale"]];
// Runs at the start and again whenever the background map changes.
// "style.load" comes earlier than "load", which waits for every map tile.
map.on("style.load", () => {
  map.addImage("hatch", hatchImage(), { pixelRatio: 2 });
  map.addSource("birds", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
  // Up close each bird carries its name, so color is never the only way to tell them apart. Names use a font the map
  // has already loaded, and give way where there is no room.
  const font = map.getStyle().layers.find((l) => l.id === "label_city" || l.id === "label_town")?.layout["text-font"];
  const light = darkMap() || base === "aerial";
  map.addLayer({
    id: "birds",
    type: "symbol",
    source: "birds",
    layout: {
      "icon-image": ["get", "icon"],
      "icon-size": ["interpolate", ["linear"], ["zoom"], 0.5, sized(0.28), 2, sized(0.42), 5, sized(0.56), 10, sized(0.8)],
      "icon-allow-overlap": true,
      "icon-ignore-placement": false, // town names make way for birds
      "icon-padding": 0,
      "symbol-sort-key": ["get", "order"], // rarer species draw on top
    },
  }, map.getLayer("label_state") ? "label_state" : undefined); // city, state and country names stay readable above
  // Being under the birds, names are placed after all of them, so a name never covers a bird or lands beside the wrong one.
  if (font) map.addLayer({
    id: "bird-names", type: "symbol", source: "birds", minzoom: 8,
    layout: {
      "text-field": ["get", "name"], "text-font": font, "text-size": 12, "text-padding": 3, "text-max-width": 8,
      "text-variable-anchor": ["left", "right"], "text-radial-offset": ["interpolate", ["linear"], ["zoom"], 8, 1.15, 10, 1.4], "text-justify": "auto",
    },
    paint: { "text-color": light ? "#ffffff" : "#17302b", "text-halo-color": light ? "rgba(10,20,17,.9)" : "rgba(255,255,255,.95)", "text-halo-width": 1.6 },
  }, "birds");
  drawMap();
  drawOverlay();
});

{
  const tip = $("tip");
  map.on("mousemove", "birds", (e) => {
    const m = markers[e.features[0].properties.index];
    if (!m) return;
    map.getCanvas().style.cursor = "pointer";
    const n = m.members.length;
    tip.replaceChildren(birdSvg(species.get(m.code).color), `${species.get(m.code).name}${n > 1 ? `, ${t("{n} locations", { n: num(n) })}` : ""}${m.unusual ? `. ${t(UNUSUAL)}` : ""}`);
    tip.hidden = false;
    // Flip to the left near the right edge so the name is never cut off.
    const left = e.point.x + 14 + tip.offsetWidth > innerWidth ? e.point.x - 14 - tip.offsetWidth : e.point.x + 14;
    tip.style.transform = `translate(${left}px, ${e.point.y + 14}px)`;
  });
  const hideTip = () => { tip.hidden = true; map.getCanvas().style.cursor = ""; };
  map.on("mouseleave", "birds", hideTip);
  map.on("movestart", hideTip);
  map.on("click", (e) => {
    if (!map.getLayer("birds")) return; // the map is still opening or changing
    const { x, y } = e.point;
    if (small) putAway(); // tapping the map puts away whatever is open over it
    const hits = map.queryRenderedFeatures([[x - 4, y - 4], [x + 4, y + 4]], { layers: ["birds"] });
    if (hits.length) openPopup([...new Set(hits.map((h) => h.properties.index))].map((i) => markers[i]).filter(Boolean));
  });
  // The southern date ranges join the legend only when the south is on screen.
  const southern = () => $("feeder-key").classList.toggle("with-south", map.getBounds().getSouth() < -27);
  map.on("moveend", () => { draw(); loadInView(); southern(); });
  southern();
}

let baseRequest = 0;
async function changeBase() {
  const request = ++baseRequest;
  const next = await loadStyle(base, darkMap());
  if (request === baseRequest) map.setStyle(next, { diff: false }); // ignore all but the last choice
}
$("bases").append(...Object.entries(BASES).map(([kind, label]) => {
  const input = el("input", { type: "radio", name: "base", value: kind, checked: kind === base });
  input.onchange = () => {
    base = kind;
    remember("base", kind === "light" ? "" : kind);
    changeBase();
  };
  return el("label", {}, input, el("span", { textContent: t(label) }));
}));

// Overlays showing when feeders should go out and when the first birds arrive, one at a time. Their data is read only
// when first needed.
let overlay = Object.keys(OVERLAYS).find((kind) => linked[kind] === "1") ?? "";
let feeders = null;
const pictures = {};
const openCounties = el("button", { id: "open-state", type: "button", textContent: t("See county maps by state") });
function showOverlayKey() {
  for (const kind of Object.keys(OVERLAYS)) $(`${kind}-on`).checked = overlay === kind;
  $("feeder-key").hidden = !overlay;
  if (!overlay) return;
  const { title, all, north, south } = OVERLAYS[overlay];
  $("feeder-key").replaceChildren(el("p", { textContent: t(title) }), el("ul", {}, ...[{ color: YEAR_ROUND_COLOR, label: all }, ...north, ...south].map(({ color, label, south }) => {
    const swatch = el("span", { className: "swatch" });
    swatch.style.background = color;
    return el("li", { className: south ? "south" : "" }, swatch, t(label));
  })), el("p", { className: "where", textContent: t("Search your town or address for its exact dates. They can vary by a week or two depending on weather.") }), openCounties, pageLink("states/", t("All dates by state")));
}
// The same picture lightened as pale land would, so its colors look alike on the dark map.
function onDark(picture) {
  const canvas = Object.assign(document.createElement("canvas"), { width: picture.width, height: picture.height });
  const g = canvas.getContext("2d");
  g.drawImage(picture, 0, 0);
  g.globalCompositeOperation = "source-atop";
  g.fillStyle = "rgb(247 247 243 / .28)";
  g.fillRect(0, 0, canvas.width, canvas.height);
  return canvas;
}
async function drawOverlay() {
  showOverlayKey();
  const kind = overlay;
  if (kind && !pictures[kind]) {
    try {
      const [loaded, land] = await Promise.all([loadFeeders(), loadLand()]);
      feeders = loaded;
      if (overlay !== kind) return; // switched while loading
      pictures[kind] ??= overlayPicture(kind, feeders, land);
    } catch {
      if (overlay === kind) { overlay = ""; showOverlayKey(); }
      return;
    }
  }
  if (!map.getLayer("birds")) return; // the background is changing; this runs again when it is ready
  for (const other of Object.keys(OVERLAYS)) if (map.getLayer(other)) map.setLayoutProperty(other, "visibility", other === kind ? "visible" : "none");
  if (!kind || map.getLayer(kind)) return;
  map.addSource(kind, { type: "canvas", canvas: darkMap() ? onDark(pictures[kind]) : pictures[kind], coordinates: CORNERS, animate: false });
  // Under the water where there is any, so coastlines stay crisp; always under roads and names.
  const below = map.getLayer("water") ? "water" : map.getStyle().layers.find((l) => l.type === "line")?.id;
  map.addLayer({ id: kind, type: "raster", source: kind, paint: { "raster-opacity": darkMap() ? 0.92 : 0.72, "raster-fade-duration": 0 } }, below ?? "birds");
}
for (const kind of Object.keys(OVERLAYS)) {
  $(`${kind}-on`).onchange = (e) => {
    overlay = e.target.checked ? kind : "";
    for (const each of Object.keys(OVERLAYS)) remember(each, overlay === each ? "1" : "");
    drawOverlay();
  };
}
openCounties.onclick = () => openState((found && feeders && stateAt(feeders, found)) || linked.state || "KS");

// A popup with one state's arrival dates, county by county.
for (const [code, name] of Object.entries(STATES)) $("state-pick").append(el("option", { value: code, textContent: name }));
$("state-pick").onchange = (e) => openState(e.target.value);
let stateRequest = 0;
async function openState(code) {
  const request = ++stateRequest, name = STATES[code];
  $("state-pick").value = code;
  if (!$("state").open) $("state").showModal();
  try {
    const [loaded, outlines] = await Promise.all([loadFeeders(), loadCounties(code)]);
    if (request !== stateRequest) return; // another state was chosen meanwhile
    feeders = loaded;
    const counties = outlines.map((county) => countyDates(feeders.dates, county)).sort((a, b) => a.name.localeCompare(b.name));
    const groups = zones(counties);
    const line = el("p", { className: "county", textContent: t("Point at or tap a county for its dates.") });
    const tip = el("p", { className: "where hint", textContent: t(hint(false)) });
    const map = countyMap(groups, found && stateAt(feeders, found) === code ? found : null, (county, kept) => { line.textContent = describe(county); tip.textContent = t(hint(kept)); });
    map.setAttribute("aria-label", t("{name} by county. The dates are listed under the map.", { name }));
    const row = (tag, ...cells) => el("tr", {}, ...cells.map((cell) => el(tag, {}, cell)));
    const key = el("table", { className: "zones" }, el("thead", {}, row("th", t("Put feeders out by"), t("Average first arrival"))), el("tbody", {}, ...groups.map(({ color, label, usual }) => {
      const swatch = el("span", { className: "swatch" });
      swatch.style.background = color;
      return el("tr", {}, el("td", {}, swatch, label), el("td", { textContent: usual }));
    })));
    const small = el("p", { className: "numbered", hidden: !map.numbered.length }, ...map.numbered.map((text) => el("span", { textContent: text })));
    $("state-body").replaceChildren(map, small, line, tip, key,
      el("p", { className: "where", textContent: t("Each county shows its average, worked out from past sightings. Search your town on the main map for its own dates. They can vary by a week or two depending on weather.") }),
      el("details", {}, el("summary", { textContent: t("List every county") }), el("table", {}, el("thead", {}, row("th", t("County"), t("Feeders out by"), t("Average arrival"))),
        el("tbody", {}, ...counties.map((county) => row("td", county.name, ...shortDates(county)))))));
    const page = statePage(name);
    $("state-body").append(el("p", { className: "more" }, pageLink(page, t("Full {name} page", { name })),
      ...(counties.length > 1 ? [el("a", { href: `${page}#use-map`, textContent: t("Use this map on your own site") })] : [])));
    $("state-body").scrollTop = 0;
  } catch {
    if (request === stateRequest) $("state-body").replaceChildren(el("p", { textContent: t("The county map could not be loaded. Please try again.") }));
  }
}
// Pointing at a legend row fades every other species on the map.
function spotlight(name, value) {
  if (!map.getLayer("birds")) return;
  const opacity = name ? ["case", ["==", ["get", name], value], 1, 0.12] : 1;
  map.setPaintProperty("birds", "icon-opacity", opacity);
  if (map.getLayer("bird-names")) map.setPaintProperty("bird-names", "text-opacity", opacity);
}

function openPopup(hits, opener) {
  $("tip").hidden = true;
  const box = el("div");
  let grouped = false;
  for (const m of hits.slice(0, 8)) {
    const s = species.get(m.code);
    const latest = m.members.reduce((a, b) => (b.date > a.date ? b : a));
    const many = m.members.length > 1;
    grouped ||= many;
    const item = el("div", { className: "sighting", style: `--c: ${s.color}` },
      el("h3", {}, birdSvg(s.color), s.name),
      el("p", { className: "sci", textContent: s.sci }));
    if (m.unusual) item.append(el("p", { className: "unusual", textContent: t(UNUSUAL) }));
    if (many) item.append(el("p", { textContent: t(m.unusual ? "{n} separate visitors around here. Latest:" : "{n} locations around here. Latest:", { n: num(m.members.length) }) }));
    item.append(
      el("p", { textContent: `${formatDate(latest.date)}${latest.count ? `, ${seenCount(latest.count)}` : ""}` }),
      el("p", { textContent: latest.place || t("Personal location (approximate)") }));
    if (latest.spots?.length > 1) {
      item.append(el("p", { textContent: t("Nearby reports are shown as one bird here. It may be a single bird that many people have gone to see.") }),
        el("details", {}, el("summary", { textContent: t("All {n} reports of it", { n: latest.spots.length }) }), el("ul", {}, ...latest.spots.map((s) => {
          const text = `${formatDate(s.date.slice(0, 10))}, ${s.place || t("personal location")}`;
          return el("li", {}, s.checklist ? el("a", { href: `https://ebird.org/checklist/${encodeURIComponent(s.checklist)}`, target: "_blank", rel: "noopener", textContent: text }) : text);
        }))));
    }
    const about = el("button", { type: "button", className: "zoom", textContent: t("Photo and info") });
    about.onclick = () => openBirds(s.name, [["", [[m.code, ""]]]]);
    item.append(about);
    item.append(...monthMaps(m.code));
    if (latest.place) {
      const here = el("button", { type: "button", className: "zoom", textContent: t("All species seen here") });
      here.onclick = () => { popup.remove(); showHotspot(latest); };
      item.append(here);
    }
    if (latest.checklist) {
      item.append(el("p", {}, el("a", {
        href: `https://ebird.org/checklist/${encodeURIComponent(latest.checklist)}`,
        target: "_blank", rel: "noopener", textContent: t("View checklist on eBird"),
      })));
    }
    box.append(item);
  }
  const at = [hits[0].lng, hits[0].lat];
  const popup = new maplibregl.Popup({ maxWidth: "290px" }).setLngLat(at).setDOMContent(box);
  if ((grouped || hits.length > 8) && map.getZoom() < 15) {
    const zoom = el("button", { type: "button", className: "zoom", textContent: t("Zoom in to separate them") });
    zoom.onclick = () => { popup.remove(); map.easeTo({ center: at, zoom: map.getZoom() + 2.5 }); };
    box.append(zoom);
  }
  popup.addTo(map);
  shownPopup = popup;
  // Escape closes it, and focus goes back to where it was opened from.
  const node = popup.getElement();
  node.onkeydown = (e) => { if (e.key === "Escape") popup.remove(); };
  popup.on("close", () => { if (document.activeElement === document.body || node.contains(document.activeElement)) (opener ?? map.getCanvas()).focus({ preventScroll: true }); });
}

/* ---------- The list of sightings in view ---------- */

let shownPopup = null;
const seenCount = (n) => t(Number(n) === 1 ? "1 seen" : "{n} seen", { n });
let listed = [], listEnd = 0;
function fillList() {
  const visible = viewTest(), order = $("list-sort").value;
  const newest = (a, b) => b.sighting.date.localeCompare(a.sighting.date);
  listed = [...selected].filter(([code]) => !hidden.has(code)).flatMap(([code, sightings]) => sightings.filter(visible).map((sighting) => ({ code, sighting })));
  listed.sort(order === "species" ? (a, b) => species.get(a.code).name.localeCompare(species.get(b.code).name) || newest(a, b)
    : order === "unusual" ? (a, b) => !!b.sighting.unusual - !!a.sighting.unusual || newest(a, b) : newest);
  $("list-rows").replaceChildren();
  listEnd = 0;
  moreRows();
}
function moreRows() {
  const next = listed.slice(listEnd, listEnd + 100).map(({ code, sighting }) => {
    const s = species.get(code), reports = sighting.spots?.length ?? 1;
    const go = el("button", { type: "button", textContent: t("Show on map"), ariaLabel: t("Show this {name} on the map", s) });
    go.onclick = () => {
      $("list").close();
      if (small) setCollapsed(true);
      const at = [sighting.lng, sighting.lat];
      map.fitBounds([at, at], { ...openSpace(), maxZoom: Math.max(map.getZoom(), 9) });
      openPopup([{ code, members: [sighting], unusual: !!sighting.unusual, lng: sighting.lng, lat: sighting.lat }], $(small ? "collapse" : "open-list"));
    };
    const links = el("p", { className: "links" }, go);
    if (sighting.checklist) links.append(el("a", { href: `https://ebird.org/checklist/${encodeURIComponent(sighting.checklist)}`, target: "_blank", rel: "noopener", textContent: t("eBird checklist"), ariaLabel: t("eBird checklist for this {name}", s) }));
    return el("li", {}, birdSvg(s.color),
      el("p", {}, el("b", { textContent: s.name }), sighting.unusual ? `. ${t(UNUSUAL)}` : ""),
      el("p", { className: "where", textContent: `${formatDate(sighting.date)}${sighting.count ? `, ${seenCount(sighting.count)}` : ""}${reports > 1 ? `, ${t("{n} reports", { n: reports })}` : ""}. ${sighting.place || t("Personal location (approximate)")}` }),
      links);
  });
  $("list-rows").append(...next);
  listEnd += next.length;
  $("list-more").hidden = listEnd >= listed.length;
  $("list-count").textContent = !listed.length ? t("No sightings in this area and period.")
    : `${t("Showing {n} of {all}.", { n: num(listEnd), all: num(listed.length) })}${listEnd < listed.length ? ` ${t("Zoom in or show fewer species for a shorter list.")}` : ""}`;
  return next[0];
}
$("open-list").onclick = () => { fillList(); $("list").showModal(); };
$("list-sort").onchange = fillList;
$("list-more").onclick = () => moreRows()?.querySelector("button").focus(); // carry on from the first new one
$("skip").onclick = (e) => { e.preventDefault(); setCollapsed(false); $("open-list").focus(); };

// eBird gives local time with no zone, so format it as written.
function formatDate(text) {
  const [day, time] = text.split(" ");
  const label = new Date(`${day}T12:00`).toLocaleDateString(locale, { month: "short", day: "numeric", year: "numeric" });
  return time ? `${label}, ${time}` : label;
}

/* ---------- Loading ---------- */

// The world repeats sideways, so the view can sit past 180 degrees either way.
// Returns a test for whether a point is in view, plus "pad" extra screens on each side.
function viewTest(pad = 0) {
  const b = map.getBounds();
  const width = b.getEast() - b.getWest(), height = b.getNorth() - b.getSouth();
  const w = b.getWest() - pad * width, span = width * (1 + 2 * pad);
  const s = b.getSouth() - pad * height, n = b.getNorth() + pad * height;
  return (p) => p.lat >= s && p.lat <= n && (((p.lng - w) % 360) + 360) % 360 <= span;
}

function inView([w, s, e, n]) {
  const b = map.getBounds();
  return s < b.getNorth() && n > b.getSouth() &&
    [-720, -360, 0, 360, 720].some((turn) => w + turn < b.getEast() && e + turn > b.getWest());
}

// Precompute map position (0..1 Web Mercator) so grouping is quick.
function place(sightings) {
  for (const s of sightings) {
    const sin = Math.sin((s.lat * Math.PI) / 180);
    s.x = s.lng / 360 + 0.5;
    s.y = 0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI);
  }
  return sightings;
}

const unpack = (file) => new Map(Object.entries(file.species).map(([code, rows]) => [code,
  place(rows.map(([lat, lng, place, date, count, checklist, unusual]) => ({ lat, lng, place, date, count, checklist, unusual })))]));

// Reads the saved file for each country on screen that is new or has been updated.
async function loadInView(everywhere = false) {
  const wanted = [...countries].filter(([code, { box }]) =>
    active.has(code) && !loading.has(code) && (everywhere || inView(box)) &&
    (sample ? !data.has(code) : index.regions[code] && index.regions[code] !== versions.get(code)));
  for (const [code] of wanted) loading.set(code, loadCountry(code));
  await Promise.all(loading.values());
}

async function loadCountry(code) {
  await null; // let the caller record this request first
  try {
    if (sample) {
      data.set(code, new Map([...sampleSightings(code)].map(([c, s]) => [c, place(s)])));
    } else {
      let file = null;
      if (code === "US") {
        file = await firstUsa;
        firstUsa = null; // later refreshes read the file again
      }
      file ??= await getJson(`data/${code}.json`);
      data.set(code, unpack(file));
      versions.set(code, file.updated);
    }
    failed.delete(code);
  } catch { failed.add(code); }
  loading.delete(code);
  scheduleRefresh();
}

// Searches look everywhere, not just at what is on screen.
async function loadEverywhere() {
  await indexRequest; // only pending while the page opens
  await loadInView(true);
  refresh();
}

// Looks for newer files. Checks more often while the first collection is under way.
async function checkForUpdates() {
  index = await (indexRequest ?? getIndex());
  indexRequest = null;
  const hadSample = sample;
  sample = index.state === "no_key" && !Object.keys(index.regions).length;
  if (hadSample && !sample) data.clear();
  drawStatus();
  await loadInView();
  const complete = [...countries.keys()].every((code) => index.regions[code]);
  setTimeout(checkForUpdates, complete ? CHECK_MINUTES * 60000 : 20000);
}
/* ---------- Drawing ---------- */

let selected = new Map(); // species code -> sightings that pass the filters, hidden species included
let levels = new Map();   // zoom level -> grouped markers
let markers = [];
let refreshTimer;
let cutoff = ""; // the earliest day shown

function scheduleRefresh() {
  refreshTimer ??= setTimeout(refresh, 30); // gathers files that arrive together
}

// Re-applies the filters. Call after data, dates, countries or species change.
function refresh() {
  clearTimeout(refreshTimer);
  refreshTimer = undefined;
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);
  cutoff = cutoffDate.toLocaleDateString("en-CA"); // YYYY-MM-DD, compares as text

  selected = new Map();
  for (const country of active) {
    for (const [code, sightings] of data.get(country) ?? []) {
      const recent = sightings.filter((s) => s.date >= cutoff);
      if (recent.length) selected.set(code, (selected.get(code) ?? []).concat(recent));
    }
  }
  for (const [code, sightings] of selected) selected.set(code, gather(sightings));
  levels = new Map();
  const shown = [...species.keys()].filter((code) => !hidden.has(code));
  remember("species", shown.length && shown.length <= 40 ? shown.join(",") : "");
  draw();
  if (found) drawPlace();
}

// Redraws for the current view. Cheap: grouping is reused until the zoom level changes.
function draw() {
  drawMap();
  drawLegend();
  drawStatus();
}

function drawMap() {
  const source = map.getSource("birds");
  if (!source) return;
  const level = Math.floor(map.getZoom() * 2) / 2;
  if (!levels.has(level)) {
    // Visitors are grouped apart from the rest, so they never add to a marker for birds that belong there.
    const groups = [...selected].filter(([code]) => !hidden.has(code)).flatMap(([code, sightings]) => [
      [code, sightings.filter((s) => !s.unusual)], [`${code}!`, sightings.filter((s) => s.unusual)]]).filter(([, list]) => list.length);
    levels.set(level, thin(groups, level).map((m) => ({ ...m, icon: m.code, code: m.code.replace("!", ""), unusual: m.code.endsWith("!") })));
  }
  markers = levels.get(level);

  // Only send the map what is on screen, plus one screen on every side for panning.
  const near = viewTest(1);
  const features = [];
  markers.forEach((m, index) => {
    if (!near(m)) return;
    if (!map.hasImage(m.icon)) map.addImage(m.icon, birdImage(species.get(m.code).color, m.unusual), { pixelRatio: 2 });
    features.push({
      type: "Feature",
      geometry: { type: "Point", coordinates: [m.lng, m.lat] },
      properties: { code: m.code, name: species.get(m.code).short, icon: m.icon, unusual: m.unusual, index, order: m.order, scale: Math.min(1.7, 0.92 + Math.log10(m.members.length) / 3.5) },
    });
  });
  source.setData({ type: "FeatureCollection", features });
}

let inViewTotals = { sightings: 0, species: 0 };

function drawLegend() {
  const query = plain($("search").value);
  const visible = viewTest();
  inViewTotals = { sightings: 0, species: 0 };
  const rows = [];
  let visitors = false;
  for (const [code, sightings] of selected) {
    let count = 0;
    for (const p of sightings) if (visible(p)) { count++; if (p.unusual && !hidden.has(code)) visitors = true; }
    if (count && !hidden.has(code)) { inViewTotals.sightings += count; inViewTotals.species++; }
    const info = species.get(code);
    // Searching looks beyond the current view.
    if (query ? plain(`${info.name} ${info.english} ${info.sci}`).includes(query) : count) rows.push({ ...info, count: query ? sightings.length : count });
  }
  rows.sort((a, z) => z.count - a.count || a.name.localeCompare(z.name));

  $("visitor-key").hidden = !visitors;
  $("legend-title").textContent = query ? t("Matching species") : t("Species in view");

  // Rows are rebuilt, so put keyboard focus back where it was.
  const focused = document.activeElement?.dataset?.focus;
  $("legend").replaceChildren(...rows.map((s) => {
    const box = el("input", { type: "checkbox", checked: !hidden.has(s.code), ariaLabel: s.name });
    box.dataset.focus = `box-${s.code}`;
    box.onchange = () => { box.checked ? hidden.delete(s.code) : hidden.add(s.code); refresh(); };
    const only = el("button", { type: "button", textContent: t("Only"), ariaLabel: t("Show only {name}", s) });
    only.dataset.focus = `only-${s.code}`;
    only.onclick = () => showOnly(s.code);
    const row = el("li", { className: hidden.has(s.code) ? "off" : "", style: `--c: ${s.color}` },
      el("label", { title: `${s.name} (${s.sci})` }, box, birdSvg(s.color),
        el("span", { className: "name", textContent: s.short }),
        el("span", { className: "count", textContent: num(s.count) })),
      only);
    if (canHover && !hidden.has(s.code)) row.onmouseenter = () => spotlight("code", s.code);
    if (!hidden.has(s.code)) row.addEventListener("focusin", (e) => { if (e.target.matches(":focus-visible")) spotlight("code", s.code); });
    return row;
  }));
  if (focused) document.querySelector(`[data-focus="${focused}"]`)?.focus();

  $("empty").hidden = rows.length > 0;
  $("empty").textContent = loading.size || index.state === "starting" ? t("Loading sightings…")
    : !active.size ? t("Choose a country to see its hummingbirds.")
    : query ? loading.size ? t("Searching…") : t("No recent sightings match that name.") : t("No sightings in this area and period.");
}

// Shows one species, moving the map only if none of its sightings are on screen.
function showOnly(code) {
  for (const other of species.keys()) hidden.add(other);
  hidden.delete(code);
  refresh();
  const sightings = selected.get(code) ?? [];
  if (!sightings.length || sightings.some(viewTest())) return;
  const box = new maplibregl.LngLatBounds();
  for (const s of sightings) box.extend([s.lng, s.lat]);
  map.fitBounds(box, { ...openSpace(), maxZoom: 9 });
}

// Every species again, on the map and in the list, so a search that narrowed the list ends too.
function showAll() {
  hidden.clear();
  $("search").value = "";
  refresh();
}

function ago(time) {
  const minutes = Math.max(0, Math.round((Date.now() - new Date(time)) / 60000));
  if (minutes < 2) return t("just now");
  if (minutes < 90) return t("{n} minutes ago", { n: minutes });
  const hours = Math.round(minutes / 60);
  return hours < 48 ? t("{n} hours ago", { n: hours }) : t("{n} days ago", { n: Math.round(hours / 24) });
}

function drawStatus() {
  const { sightings, species: kinds } = inViewTotals;
  $("status").replaceChildren(...(!data.size && !failed.size ? [t("Loading sightings…")]
    : [el("b", { textContent: num(sightings) }), ` ${t(sightings === 1 ? "sighting, {n} species in view" : "sightings, {n} species in view", { n: kinds })}${sample ? ` ${t("(sample data)")}` : ""}`]));

  const times = [...versions].filter(([code]) => active.has(code) && inView(countries.get(code).box)).map(([, time]) => time).sort();
  $("updated").hidden = !times.length;
  if (times.length) $("updated").textContent = t("Updated {when}", { when: ago(times.includes(versions.get("US")) ? versions.get("US") : times.at(-1)) });

  const pending = sample ? [] : [...countries].filter(([code, { box }]) => active.has(code) && !index.regions[code] && inView(box));
  const message = sample ? t("Sample data, not real sightings. Add an eBird API key to load live ones.")
    : index.state === "key_rejected" ? t("eBird rejected the API key, so sightings are not updating.")
    : index.state === "starting" ? ""
    : failed.size ? t("Some sightings could not be loaded. Trying again shortly.")
    : pending.length ? t("Still collecting {what}. They will appear on their own.", { what: pending.length === 1 ? pending[0][1].name : t("{n} countries in this area", { n: pending.length }) }) : "";
  $("notice").hidden = !message;
  $("notice").textContent = message;
  $("places-summary").textContent = active.size === countries.size ? t("all")
    : active.size > 2 ? t("{n} of {all}", { n: active.size, all: countries.size })
    : [...active].map((c) => countries.get(c).name).join(", ") || t("none");
}

/* ---------- Finding a place ---------- */

// { name, lat, lng, others } for the place searched for. One shown whole also has { kind, box, code }, where kind is
// "country", "state" or "area" (a county, park and so on).
let found = null;
let cardAway = false; // the card was closed to see the map, but the place is still marked
const pin = new maplibregl.Marker({ color: "#17302b" });
const ring = new maplibregl.Marker({ element: el("div", { className: "ring" }) });

function placeMessage(text) {
  $("place-result").replaceChildren(el("p", { textContent: text }));
  $("place-result").hidden = false;
}

function showCard(away = false) {
  cardAway = away;
  $("place-result").hidden = away;
  $("place-reopen").hidden = !away;
  if (away) $("place-reopen").querySelector("span").textContent = found?.name.split(", ")[0] ?? "";
  scrollCue();
}
// A round arrow on the edge of the card while there is more below.
function scrollCue() {
  const card = $("place-result");
  $("more-below").hidden = card.hidden || card.scrollHeight - card.clientHeight - card.scrollTop < 16;
}
$("place-result").onscroll = scrollCue;
new ResizeObserver(scrollCue).observe($("place-result"));
new MutationObserver(scrollCue).observe($("place-result"), { childList: true, attributes: true, attributeFilter: ["hidden"] });
$("more-below").onclick = () => $("place-result").scrollBy({ top: $("place-result").clientHeight * 0.8, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
$("place-reopen").onclick = () => { showCard(); if (small) setCollapsed(true); };
// Phones: the card, the map layers and the open panel cover the map, so they give way to it.
function putAway() {
  setLayers(false);
  setCollapsed(true);
  if ($("place-result").hidden) return;
  if (found) showCard(true); else $("place-result").hidden = true;
}

function clearPlace() {
  found = null;
  cardAway = false;
  $("place-reopen").hidden = true;
  pin.remove();
  ring.remove();
  $("place-result").hidden = true;
}

const closest = () => closestBySpecies(found, [...selected].filter(([code]) => !hidden.has(code)));

let arrivals = null; // first spring reports by area, noted by the collector
async function loadArrivals() {
  const year = index.arrivals?.at(-1);
  if (year && !sample) arrivals = { year, areas: await getJson(`data/arrivals-${year}.json`).catch(() => null) };
}

// Shows all of an area in the open part of the map: beside the card on wide screens, under it on others.
function showArea([w, s, e, n]) {
  const beside = innerWidth > 1270;
  const pad = beside ? { top: 76, right: 70, bottom: 40, left: $("finder").getBoundingClientRect().right + 16 }
    : { top: $("finder-form").getBoundingClientRect().bottom + 16 + innerHeight * 0.44, right: 20, bottom: small ? 160 : 60, left: small ? 20 : 370 };
  pad.top = Math.max(10, Math.min(pad.top, innerHeight - pad.bottom - 120));
  map.fitBounds([[w, s], [e, n]], { padding: pad, maxZoom: 12, maxDuration: 2500 });
}

async function goToPlace(target) {
  shownPopup?.remove();
  found = target;
  cardAway = false;
  $("place-reopen").hidden = true;
  if (small) { setLayers(false); setCollapsed(true); }
  if (target.kind) {
    pin.remove();
    if (target.kind === "country" && countries.has(target.code) && !active.has(target.code)) {
      active.add(target.code);
      countryBoxes.get(target.code).checked = true;
    }
    showArea(target.box);
  } else pin.setLngLat([target.lng, target.lat]).addTo(map);
  ring.remove();
  target.away ??= await awayFrom(target);
  if (found !== target) return; // another search took over
  if (target.away) {
    drawPlace();
    if (!target.kind) frame();
    return;
  }
  placeMessage(t("Finding the closest sightings…"));
  await Promise.all([loadEverywhere(), loadFeeders().then((f) => { feeders = f; }, () => {}), loadPhotos().then((p) => { photos = p; })]);
  if (found !== target) return; // another search took over
  await loadArrivals();
  if (found !== target) return;
  drawPlace();
  if (!target.kind) frame(closest()[0]);
}

// Where there are no hummingbirds, what to say and which birds to suggest instead. False elsewhere.
let lookalike;
async function awayFrom({ lat, lng, kind, code, country, ...rest }) {
  const surely = kind === "country" ? countries.has(code) && code !== "FK" : lng > -135 && lng < -34 && lat > -50 && lat < 60 && !(lng < -88 && lat < 2);
  if (surely) return false;
  try {
    const list = await import("./lookalikes.js");
    lookalike = list.lookalike;
    return list.awayFromHummingbirds({ lat, lng, kind, code, country }, countries) ?? false;
  } catch { return false; }
}
const AWAY = {
  away: "Hummingbirds are not native to this area. They live only in the Americas.",
  island: "Hummingbirds are not native to these islands. They live on the mainland of the Americas and in the Caribbean.",
  north: "Hummingbirds rarely come this far north. In the Americas they live as far up as Alaska's south coast.",
};
function awaySection() {
  const { message, place, codes } = found.away, birds = codes.map((code) => lookalike(code, place));
  const link = (href, text) => el("a", { href, target: "_blank", rel: "noopener", textContent: text });
  const back = el("button", { type: "button", className: "wide", textContent: t("Show me where hummingbirds live") });
  back.onclick = () => { $("place").value = ""; clearPlace(); map.fitBounds([[-128, -40], [-34, 52]], openSpace()); };
  return [el("p", { className: "big", textContent: t(AWAY[message]) }),
    ...(birds.length ? [el("h3", { textContent: t("The closest thing to a hummingbird here") })] : []),
    el("ul", { className: "alike" }, ...birds.map(({ name, text, link: [site, href], photo: [src, page, author, licence], hold }) => {
      const picture = el("span", { className: "photo" }), img = el("img", { alt: "", decoding: "async", referrerPolicy: "no-referrer", src });
      img.style.objectPosition = hold;
      img.onerror = () => img.remove();
      picture.append(img);
      return el("li", {}, picture, el("div", {}, el("h4", {}, name), el("p", { textContent: text }),
        el("p", { className: "links" }, link(href, t("More on {site}", { site }))),
        el("p", { className: "credit" }, `${t("Photo")}: `, link(page, `${author}, ${licence}`))));
    })), back];
}

// Centers on the place, zoomed out just far enough to include the given sighting.
function frame(nearest) {
  const card = $("finder").getBoundingClientRect();
  const beside = innerWidth > 1270; // room to keep the map clear of the results card
  const left = small ? 10 : beside ? card.right : 364, right = innerWidth - 60;
  const top = beside ? 70 : card.bottom, bottom = innerHeight - (small ? 160 : 40);
  const view = { center: [found.lng, found.lat], zoom: 9, offset: [(left + right - innerWidth) / 2, (top + bottom - innerHeight) / 2] };
  ring.remove();
  if (nearest) {
    const [a, b] = place([{ lat: found.lat, lng: found.lng }, { lat: nearest.sighting.lat, lng: nearest.sighting.lng }]);
    const across = Math.abs(a.x - b.x), dx = Math.min(across, 1 - across), dy = Math.abs(a.y - b.y);
    const fit = (space, distance) => Math.log2(Math.max(40, space / 2 - 30) / (512 * Math.max(distance, 1e-9)));
    view.zoom = Math.max(0, Math.min(13, fit(right - left, dx), fit(bottom - top, dy)));
    ring.setLngLat([nearest.sighting.lng, nearest.sighting.lat]).addTo(map);
  }
  map.flyTo({ ...view, maxDuration: 2500 });
}

/* ---------- Bird photos ---------- */

let photos = {};
const birdPhoto = (code, size) => {
  const [src] = photos[code] ?? [];
  const frame = el("span", { className: "photo" });
  frame.append(birdSvg(species.get(code).color)); // shows through until the photo arrives, or if it cannot
  if (src) {
    const img = el("img", { alt: size === "large" ? species.get(code).name : "", loading: "lazy", decoding: "async", referrerPolicy: "no-referrer", src });
    if (size !== "large" && WHOLE[code]) Object.assign(img.style, { objectFit: "contain", background: WHOLE[code] });
    else if (size !== "large") img.style.objectPosition = FRAMING[code] ?? "";
    img.onerror = () => img.remove();
    frame.append(img);
  }
  return frame;
};

// Opens the photo popup. Sections are [heading, [[species code, note], ...]].
async function openBirds(title, sections, note = "") {
  photos = await loadPhotos();
  const codes = [...new Set(sections.flatMap(([, birds]) => birds.map(([code]) => code)))];
  $("birds-title").textContent = title;
  const filter = el("button", { type: "button", className: "primary", textContent: codes.length === 1 ? t("Show only this bird on the map") : t("Show only these on the map") });
  filter.onclick = () => {
    for (const code of species.keys()) hidden.add(code);
    for (const code of codes) hidden.delete(code);
    $("birds").close();
    refresh();
  };
  const all = el("button", { type: "button", textContent: t("Show all species"), hidden: !hidden.size });
  all.onclick = () => { $("birds").close(); showAll(); };
  $("birds-body").replaceChildren(
    ...(note ? [el("p", { textContent: note })] : []),
    el("p", { className: "actions" }, filter, all),
    ...sections.filter(([, birds]) => birds.length).flatMap(([heading, birds]) => [
      ...(heading ? [el("h3", { textContent: heading })] : []),
      el("ul", { className: "gallery" }, ...birds.map(([code, text]) => {
        const s = species.get(code);
        const [, page, author, licence] = photos[code] ?? [];
        const link = ([label, href]) => el("a", { href, target: "_blank", rel: "noopener", textContent: label });
        const card = el("li", {}, birdPhoto(code, "large"),
          el("h4", {}, birdSvg(s.color), s.name), el("p", { className: "sci", textContent: s.sci }));
        if (text) card.append(el("p", { textContent: text }));
        card.style.setProperty("--c", s.color);
        if (lang !== "en") card.append(el("p", { className: "sci", lang: "en", textContent: s.english }));
        card.append(...monthMaps(code));
        card.append(el("p", { className: "links" }, ...birdLinks(s).map(link)));
        if (page) card.append(el("p", { className: "credit" }, `${t("Photo")}: `, link([[author, licence].filter(Boolean).join(", "), page])));
        return card;
      })),
    ]));
  if (!$("birds").open) $("birds").showModal();
  $("birds-body").scrollTop = 0;
}

// A link to the species' own page, which is in English for birds of the USA only.
function monthMaps(code) {
  const page = birdPage(code);
  return page ? [pageLink(page, t(page.startsWith(lang === "en" ? "species/" : `${lang}/`) ? "Month-by-month maps" : "Month-by-month maps in English"))] : [];
}

const AREA_KM = 161; // 100 miles
// What to expect around the searched place: usual species first, then anything else reported lately.
function likelyBirds() {
  const everything = new Map();
  for (const bySpecies of data.values()) {
    for (const [code, sightings] of bySpecies) everything.set(code, (everything.get(code) ?? []).concat(sightings));
  }
  const seen = new Map(closestBySpecies(found, everything).filter((n) => n.km <= AREA_KM).map((n) => [n.code, n]));
  const usual = feeders ? usualSpecies(feeders, found) : [];
  const settled = new Set(closestBySpecies(found, [...everything].map(([code, list]) => [code, list.filter((s) => !s.unusual)])).filter((n) => n.km <= AREA_KM).map((n) => n.code));
  const others = [...seen.keys()].filter((code) => !usual.includes(code));
  const note = (code) => seen.has(code)
    ? t("Seen {far} away on {date}", { far: formatDistance(seen.get(code).km), date: formatDate(seen.get(code).sighting.date.slice(0, 10)) }) : t("Not reported nearby in the last 30 days");
  return {
    usual: usual.sort((a, b) => (seen.get(a)?.km ?? 1e9) - (seen.get(b)?.km ?? 1e9)).map((code) => [code, note(code)]),
    also: others.filter((code) => settled.has(code)).map((code) => [code, note(code)]),
    visitors: others.filter((code) => !settled.has(code)).map((code) => [code, note(code)]),
  };
}

// The birds to show in the place card: photos of the three most likely, and a way to see the rest.
function likelySection(first) {
  const { usual, also, visitors } = likelyBirds();
  const total = usual.length + also.length;
  if (!total) return [];
  const codes = [...new Set([...first, ...[...usual, ...also].map(([code]) => code)])].slice(0, 3);
  const [title] = found.name.split(", ");
  const open = el("button", { type: "button", className: "wide", textContent: total === 1 ? t("Photo and info") : t("See all {n} likely hummingbirds", { n: total }) });
  open.onclick = () => openBirds(found.name === t("Your location") ? t("Hummingbirds near you") : t("Hummingbirds near {place}", { place: title }), [
    [t("Usual here at some time of year"), usual],
    [t(usual.length ? "Also reported within {far} in the last 30 days" : "Reported within {far} in the last 30 days", { far: formatDistance(AREA_KM) }), also],
    [t("Unusual visitors within {far} in the last 30 days", { far: formatDistance(AREA_KM) }), visitors],
  ], usual.length ? t("Usual species come from published state and province lists. Reports come from eBird.") : "");
  return [el("h3", { textContent: t("Most likely hummingbirds") }), el("div", { className: "thumbs" }, ...codes.map((code) => {
    const s = species.get(code);
    const pick = el("button", { type: "button", title: t("Photo and info: {name}", s) }, birdPhoto(code), s.short);
    pick.onclick = () => openBirds(s.name, [["", [[code, [...usual, ...also].find(([c]) => c === code)?.[1] ?? ""]]]]);
    return pick;
  })), open];
}

const FEEDER = "M8 2h8v2.5h-1.6V6H17l1 9.5a2 2 0 0 1-2 2.2h-2.6V20h3v2H7.600v-2h3v-2.300H8a2 2 0 0 1-2-2.200L7 6h2.600V4.500H8z";
function feederTitle(text = t("Your feeders")) {
  const title = el("h3", { className: "feeders" });
  title.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${FEEDER}"/></svg>`;
  title.append(text);
  return title;
}
const NEARBY_KM = 40;
function feederSection() {
  if (!feeders) return [];
  const title = feederTitle();
  const advice = feederAdvice(feeders, found, new Date(), arrivals);
  if (!advice) return [title, el("p", { textContent: t("Hummingbirds are rarely or only irregularly reported in this area, so there are no feeder dates.") })];
  const names = (codes) => new Intl.ListFormat(lang, { type: "disjunction" }).format(codes.map((c) => species.get(c).name));
  const seen = closestBySpecies(found, selected).filter((n) => n.km <= NEARBY_KM); // hidden species count too
  const nearby = seen.length ? [el("p", { textContent:
    `${t("Seen within {far} in the last {days} days: {birds}", { far: formatDistance(NEARBY_KM), days, birds: seen.slice(0, 3).map((n) => species.get(n.code).short).join(", ") })}${advice.yearRound ? "" : `. ${t("A feeder could get visitors now")}`}.` })] : [];
  if (advice.yearRound) {
    return [title, el("p", { className: "big", textContent: t("Keep a feeder up all year") }),
      el("p", { textContent: advice.more ? t("Some hummingbirds stay here all winter. The spring arrivals join them around {when}.", { when: advice.more }) : t("Hummingbirds are usually around here all year.") }), ...nearby];
  }
  const state = stateAt(feeders, found);
  const counties = state ? [el("button", { type: "button", className: "wide", textContent: t("{name} county map", { name: STATES[state] }), onclick: () => openState(state) }), pageLink(statePage(STATES[state]), t("Full {name} page", { name: STATES[state] }))] : [];
  const fact = (label, value) => [el("dt", { textContent: label }), el("dd", { textContent: value })];
  const likely = advice.species.length ? fact(t("Likely first"), names(advice.species)) : [];
  const source = [el("p", { className: "where", textContent: t("Worked out from past sightings around here. Dates can vary by a week or two depending on weather.") })];
  return [title, el("p", { className: "big", textContent: advice.now }),
    el("dl", {}, ...fact(t("Put out by"), advice.out), ...fact(t("First arrival"), advice.arrival),
      ...(advice.reported ? fact(t("Reported"), t("First seen around here {date} ({name})", { date: advice.reported.date, name: species.get(advice.reported.code).short })) : []),
      ...likely, ...fact(t("Take down"), t("Around {when}", { when: advice.takeDown }))),
    ...nearby, ...source, ...counties];
}

// Recent sightings inside a searched country or state, most reported species first, or null where its outline is not known.
function sightingsIn({ kind, code, box: [w, s, e, n] }) {
  let from = data.get(code), within = () => true;
  if (kind === "state") {
    const outline = feeders?.outlines[code];
    if (!outline) return null;
    from = data.get(code.slice(0, 2));
    within = (p) => p.lng >= w && p.lng <= e && p.lat >= s && p.lat <= n && inside(outline, p.lng, p.lat);
  }
  if (!from) return null;
  return [...from].map(([species, list]) => [species, gather(list.filter((p) => p.date >= cutoff && within(p))).length])
    .filter(([, count]) => count).sort((a, b) => b[1] - a[1]);
}

// A country or state is too big for one set of feeder dates, so its card says what is being seen there instead.
function areaCard(title) {
  const state = found.code?.match(/^US-(..)$/)?.[1], known = STATES[state];
  const card = [], birds = sightingsIn(found);

  if (birds?.length) {
    const total = birds.reduce((sum, [, count]) => sum + count, 0);
    card.push(el("h3", { textContent: t(total === 1 ? "1 sighting, last {days} days" : "{n} sightings of {kinds} species, last {days} days", { n: num(total), kinds: birds.length, days }) }),
      el("ul", {}, ...birds.slice(0, 5).map(([code, count]) => {
        const go = el("button", { type: "button", title: t("Photo and info: {name}", species.get(code)) }, birdSvg(species.get(code).color),
          el("span", { className: "name", textContent: species.get(code).short }), el("span", { className: "count", textContent: num(count) }));
        go.onclick = () => openBirds(species.get(code).name, [["", [[code, ""]]]]);
        return el("li", {}, go);
      })));
    const all = el("button", { type: "button", className: "wide", textContent: birds.length === 1 ? t("Photo and info") : t("See all {n} with photos", { n: birds.length }) });
    all.onclick = () => openBirds(t("Hummingbirds in {place}", { place: title }), [[t("Reported in the last {days} days, most reported first", { days }), birds.map(([code, count]) => [code, t(count === 1 ? "1 sighting" : "{n} sightings", { n: num(count) })])]]);
    card.push(all);
  } else if (birds) card.push(el("p", { textContent: t("No sightings in the last {days} days.", { days }) }));
  const page = found.kind === "country" && (found.code === "US" ? { href: "states/", english: true } : countryPage(found.code, lang));
  if (page) card.push(pageLink(page.href, page.href.includes("islands") ? t("Hummingbirds of the smaller islands") : t(page.english ? "Full {name} page" : "Full page about {name}", { name: title })));
  card.push(feederTitle(), el("p", { textContent: t("Dates vary across {place}. Search a town or address for its exact dates.", { place: title }) }));
  if (known) card.push(el("button", { type: "button", className: "wide", textContent: t("{name} county map", { name: known }), onclick: () => openState(state) }), pageLink(statePage(known), t("Full {name} page", { name: known })));
  return card;
}

function drawPlace() {
  const near = closest();
  const [title, ...rest] = found.name.split(", ");
  const close = el("button", { type: "button", textContent: t("Clear") });
  close.onclick = () => { $("place").value = ""; clearPlace(); };
  const card = [el("div", { className: "row-head" }, el("h2", { textContent: title }), close)];
  if (rest.length) card.push(el("p", { className: "where", textContent: rest.join(", ") }));
  if (found.away) return finishCard([...card, ...awaySection()]);
  if (found.kind === "country" || found.kind === "state") return finishCard([...card, ...areaCard(title)]);
  const advice = feeders && feederAdvice(feeders, found);
  card.push(...feederSection(), ...likelySection(advice && !advice.yearRound ? advice.species : []));
  if (hidden.size) {
    const all = el("button", { type: "button", className: "wide", textContent: t("Some species are hidden. Show all") });
    all.onclick = showAll;
    card.push(all);
  }
  if (near.length) {
    card.push(el("h3", { textContent: t("Closest sightings, last {days} days", { days }) }), el("ul", {}, ...near.slice(0, 5).map((n) => {
      const s = species.get(n.code);
      const go = el("button", { type: "button", title: t("Show the closest {name}", s) }, birdSvg(s.color),
        el("span", { className: "name" }, s.short, ...(n.sighting.unusual ? [el("small", { textContent: ` ${t("unusual here")}` })] : [])),
        el("span", { className: "count", textContent: formatDistance(n.km) }));
      go.onclick = () => frame(n);
      return el("li", {}, go);
    })));
  } else {
    card.push(el("p", { textContent: t("No sightings match your current filters.") }));
  }
  finishCard(card);
}

function finishCard(card) {
  if (found.others?.length) {
    card.push(el("details", {}, el("summary", { textContent: t("Not the right place?") }), ...found.others.map((other) => {
      const pick = el("button", { type: "button", textContent: other.name });
      pick.onclick = () => goToPlace({ ...other, others: [found, ...found.others].filter((p) => p.name !== other.name) });
      return pick;
    })));
  }
  $("place-result").replaceChildren(...card);
  showCard(cardAway);
}

// Every hummingbird species reported at one place, whatever filters are set.
function showHotspot({ lat, lng, place: name }) {
  searches++; // drop any place search still running
  clearPlace();
  const here = new Map(); // species -> its latest sighting at this place
  for (const bySpecies of data.values()) {
    for (const [code, sightings] of bySpecies) {
      for (const s of sightings) {
        if (s.lat === lat && s.lng === lng && !(here.get(code)?.date >= s.date)) here.set(code, s);
      }
    }
  }
  const rows = [...here].sort(([, a], [, b]) => (a.date < b.date ? 1 : -1));
  const close = el("button", { type: "button", textContent: t("Clear") });
  close.onclick = clearPlace;
  const photos = el("button", { type: "button", className: "wide", textContent: t("See photos of these") });
  photos.onclick = () => openBirds(name, [[t("Reported here in the last 30 days"), rows.map(([code, s]) => [code, t("Latest: {date}", { date: formatDate(s.date.slice(0, 10)) })])]]);
  $("place-result").replaceChildren(
    el("div", { className: "row-head" }, el("h2", { textContent: name }), close), photos,
    el("p", { className: "where", textContent: t("{n} hummingbird species reported here in the last 30 days, latest sighting of each", { n: rows.length }) }),
    el("ul", { className: "here" }, ...rows.map(([code, s]) => {
      const info = [birdSvg(species.get(code).color), el("span", { className: "name", textContent: species.get(code).short }),
        el("span", { className: "count", textContent: `${formatDate(s.date.slice(0, 10))}${s.count ? `, ${seenCount(s.count)}` : ""}` })];
      return el("li", {}, s.checklist
        ? el("a", { href: `https://ebird.org/checklist/${encodeURIComponent(s.checklist)}`, target: "_blank", rel: "noopener", title: t("View checklist on eBird") }, ...info)
        : el("span", {}, ...info));
    })));
  $("place-result").hidden = false;
  $("place-result").scrollTop = 0;
  ring.setLngLat([lng, lat]).addTo(map);
}

let searches = 0;

// Towns and states matching what is typed so far. Choosing a town goes straight there; anything else can still be searched for.
const PROVINCES = { AB: "Alberta", BC: "British Columbia", MB: "Manitoba", NB: "New Brunswick", NL: "Newfoundland and Labrador", NS: "Nova Scotia", NT: "Northwest Territories", NU: "Nunavut", ON: "Ontario", PE: "Prince Edward Island", QC: "Quebec", SK: "Saskatchewan", YT: "Yukon" };
// "St. Louis" and "Saint Louis" are the same to a search.
const townKey = (text) => plain(text).replace(/^(st|ste|ft|mt) /, (_, short) => ({ st: "saint ", ste: "sainte ", ft: "fort ", mt: "mount " })[short]);
const AREA_NAMES = { US: { ...STATES, HI: "Hawaii" }, CA: Object.fromEntries(Object.entries(PROVINCES).map(([code, name]) => [code, local(name)])) };
let townList = null, offered = [], chosen = -1;
async function readTowns() {
  if (townList) return;
  const [file, extents, world] = await Promise.all([loadTowns(), loadAreas(), loadWorldTowns()]);
  if (!file || townList) return;
  const describeArea = (area) => {
    const [country, part] = area.split("-"), name = countries.get(country)?.name ?? country, state = AREA_NAMES[country]?.[part];
    const label = [state, name].filter(Boolean).join(", ");
    return { state, label, ends: [state ?? name, part ?? "", label].map(plain) };
  };
  const whole = (kind, code, name, label, box, rest) => ({ kind, code, name, label, box, key: plain(name), ends: [plain(label)], lat: (box[1] + box[3]) / 2, lng: (box[0] + box[2]) / 2, ...rest });
  const areas = file.areas.map(describeArea);
  // Of counties sharing a name, the one with the largest town goes first.
  const byArea = file.areas.map(() => []);
  file.towns.forEach(([, area, lat, lng], i) => byArea[area].push([i, lat, lng]));
  const largest = (code, [w, s, e, n]) => byArea[file.areas.indexOf(code)]?.find(([, lat, lng]) => lat >= s && lat <= n && lng >= w && lng <= e)?.[0] ?? file.towns.length;
  // Countries without hummingbirds are looked up when chosen. Their larger towns are here too, or "Sydney" would be the one
  // in Nova Scotia; world-towns.json says where each fits among the towns of the Americas.
  const abroad = new Intl.DisplayNames([lang], { type: "region" }), english = new Intl.DisplayNames(["en"], { type: "region" });
  // Countries, then states and provinces, then towns, largest first, with those in the USA moved up. Counties come after
  // the bigger towns: "Wichita" is nearly always the city and not Wichita County.
  townList = [
    ...[...countries].map(([code, { name, box }]) => whole("country", code, name, t("Country"), code === "US" ? USA.flat() : box, { rank: code === "US" ? -4 : -3, ends: [], also: [plain(countries.get(code).english), ...(code !== "US" ? [] : lang === "en" ? ["usa", "us", "united states of america", "america"] : ["usa", "eeuu", "ee uu", "eua"])] })),
    ...Object.entries(extents ?? {}).flatMap(([code, { box, counties }]) => {
      const { state, label, ends } = describeArea(code), [country] = code.split("-");
      return [whole("state", code, state, countries.get(country).name, box, { rank: country === "US" ? -2 : -1, ...(country === "CA" && { also: [plain(PROVINCES[code.split("-")[1]])] }) }),
        // Cities that count as their own county are already in the list of towns.
        ...counties.filter(([name]) => !/ City$| of Columbia$/.test(name)).map(([name, ...box]) => whole("area", undefined, name, label, box, { rank: 600 + largest(code, box) / 1e6, ends }))];
    }),
    ...(world?.countries ?? []).map((country) => ({ name: abroad.of(country), label: t("Country"), key: plain(abroad.of(country)), also: [plain(english.of(country)), ...(country === "GB" ? ["uk", "england", "great britain"] : [])], ends: [], rank: 250, lookUp: country })),
    ...(world?.towns ?? []).map(([name, country, lat, lng, rank]) => ({ name, label: abroad.of(world.countries[country]), key: townKey(name), ends: [plain(abroad.of(world.countries[country])), plain(english.of(world.countries[country]))], rank, lat, lng, country: world.countries[country] })),
    ...file.towns.map(([name, area, lat, lng], i) => ({ name, label: areas[area].label, key: townKey(name), rank: file.areas[area].startsWith("US-") ? i / 5 : i, ends: areas[area].ends, lat, lng })),
  ].sort((a, b) => a.rank - b.rank);
}
function closeSuggestions() {
  offered = [];
  chosen = -1;
  $("suggestions").hidden = true;
  $("place").setAttribute("aria-expanded", false);
  $("place").removeAttribute("aria-activedescendant");
}
// "Australia" typed in full is the country and not the town in Cuba, but "Georgia" is the state first.
const wholeName = (town, query) => Boolean(town.lookUp && (town.key === query || town.also.includes(query)));
const countriesFirst = (list, query) => list.sort((a, b) => (b.kind === "state") - (a.kind === "state") || wholeName(b, query) - wholeName(a, query));
async function suggest() {
  const typed = $("place").value, query = townKey(typed);
  if (query.length < 2) return closeSuggestions();
  await readTowns();
  if ($("place").value !== typed || document.activeElement !== $("place")) return;
  // "wich", "wichita k" and "wichita, kansas" all find Wichita.
  const matches = (t) => t.key.startsWith(query) || (query.startsWith(`${t.key} `) && t.ends.some((end) => end && end.startsWith(query.slice(t.key.length + 1))));
  const found = [], labels = new Set();
  for (const town of townList ?? []) {
    if (!(matches(town) || town.also?.includes(query)) || labels.has(`${town.name}, ${town.label}`)) continue;
    labels.add(`${town.name}, ${town.label}`);
    if (found.length < 6) found.push(town); else if (wholeName(town, query)) found[5] = town;
  }
  if (!found.length) return closeSuggestions();
  if (found.some((town) => wholeName(town, query))) countriesFirst(found, query);
  offered = found;
  chosen = -1;
  $("place").removeAttribute("aria-activedescendant");
  $("suggestions").replaceChildren(...found.map((town, i) => {
    const row = el("li", { id: `suggestion-${i}`, role: "option", ariaSelected: "false" }, town.name, " ", el("small", { textContent: town.label }));
    row.onpointerdown = (e) => e.preventDefault(); // keeps the box focused, so the list is still there for the click
    row.onclick = () => choose(town);
    return row;
  }));
  $("suggestions").hidden = false;
  $("place").setAttribute("aria-expanded", true);
}
const asPlace = ({ name, label, lat, lng, kind, code, box, country }) => ({ name: kind === "country" ? name : `${name}, ${label}`, lat, lng, country, ...(kind && { kind, code, box }) });
function choose(town, others) {
  if (town.lookUp) {
    $("place").value = town.name;
    closeSuggestions();
    $("place").blur();
    return lookUp(town.name, others, town.lookUp);
  }
  const target = asPlace(town);
  $("place").value = target.name;
  closeSuggestions();
  $("place").blur();
  searches++; // drop any place search still running
  goToPlace({ ...target, others });
}
// Places on our own lists with exactly the name typed, best first: "Kansas" is the state, "Toronto" the city in Ontario.
function namesakes(text) {
  const query = townKey(text), names = new Set();
  return countriesFirst((townList ?? []).filter((t) => (t.key === query || t.also?.includes(query) || (query.startsWith(`${t.key} `) && t.ends.some((end) => end && query === `${t.key} ${end}`)))
    && !names.has(asPlace(t).name) && names.add(asPlace(t).name)), query);
}
$("place").onfocus = readTowns;
$("place").oninput = suggest;
$("place").onblur = closeSuggestions;
$("place").onkeydown = (e) => {
  if (!offered.length) return;
  if (e.key === "Escape") { e.preventDefault(); closeSuggestions(); }
  else if (e.key === "Enter" && chosen >= 0) { e.preventDefault(); choose(offered[chosen]); }
  else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    const steps = offered.length + 1; // one stop is the box itself, with nothing chosen
    chosen = ((chosen + 1 + (e.key === "ArrowDown" ? 1 : -1) + steps) % steps) - 1;
    [...$("suggestions").children].forEach((row, i) => { row.ariaSelected = String(i === chosen); });
    if (chosen < 0) $("place").removeAttribute("aria-activedescendant"); else $("place").setAttribute("aria-activedescendant", `suggestion-${chosen}`);
  }
};

$("finder-form").onsubmit = async (e) => {
  e.preventDefault();
  closeSuggestions();
  const text = $("place").value.trim();
  if (!text) return clearPlace();
  $("place").blur(); // closes the phone keyboard
  const search = ++searches;
  await readTowns();
  if (search !== searches) return;
  const [known, ...rest] = namesakes(text);
  if (known) return choose(known, rest.filter((town) => !town.lookUp).slice(0, 5).map(asPlace));
  lookUp(text);
};
// Finds a place that is not on our lists. An island country chosen by name keeps its own code: the search says New Caledonia
// is France, and Norfolk Island is Australia.
async function lookUp(text, namesakes = [], country) {
  const search = ++searches;
  clearPlace();
  placeMessage(t("Searching…"));
  loadEverywhere(); // read the saved sightings while the lookup runs
  try {
    const b = map.getBounds();
    const [first, ...others] = await findPlaces(text, [b.getWest(), b.getSouth(), b.getEast(), b.getNorth()]);
    if (search !== searches) return;
    if (first) await goToPlace({ ...first, ...(country && { country }), others: [...namesakes, ...others].slice(0, 5) });
    else placeMessage(t("No place found with that name. Try adding a state or country."));
  } catch {
    if (search === searches) placeMessage(t("Place search is not available right now. Try again in a minute."));
  }
}

$("near-me").onclick = () => {
  const search = ++searches;
  clearPlace();
  if (!navigator.geolocation) return placeMessage(t("This browser cannot share your location. Search for your town instead."));
  placeMessage(t("Finding your location…"));
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => { if (search === searches) goToPlace({ name: t("Your location"), lat: coords.latitude, lng: coords.longitude }); },
    () => { if (search === searches) placeMessage(t("Your location is not available. Allow it in the browser, or search for your town.")); },
    { timeout: 15000, maximumAge: 300000 });
};

/* ---------- Controls ---------- */

for (const dialog of document.querySelectorAll("dialog")) {
  dialog.querySelector(".close").onclick = () => dialog.close();
  // A click outside the box closes it, but not a drag that began inside, such as selecting text.
  let outside = false;
  dialog.onpointerdown = (e) => { outside = e.target === dialog; };
  dialog.onclick = (e) => { if (outside && e.target === dialog) dialog.close(); };
}
for (const button of document.querySelectorAll(".open-report")) button.onclick = () => {
  $("help").close();
  if (!$("report-thanks").hidden) { $("report-thanks").hidden = true; $("report-form").hidden = false; }
  $("report-error").textContent = "";
  $("report").showModal();
  $("report-about").focus();
};
if (location.search === "?report") { // the link on the About page
  history.replaceState(history.state, "", location.pathname + location.hash);
  document.querySelector(".open-report").click();
}
$("report-about").onchange = () => { $("report-ebird").hidden = $("report-about").value !== "sightings"; };
$("report-form").onsubmit = async (e) => {
  e.preventDefault();
  const send = $("report-send"), error = $("report-error");
  if (send.disabled) return;
  error.textContent = "";
  if (!$("report-message").value.trim()) { error.textContent = t("Please say what happened."); $("report-message").focus(); return; }
  send.disabled = true;
  send.textContent = t("Sending…");
  const more = $("report-view").checked;
  try {
    const answer = await fetch("api/report", {
      method: "POST", headers: { "Content-Type": "application/json" }, signal: AbortSignal.timeout(15000),
      body: JSON.stringify({
        about: $("report-about").value, message: $("report-message").value, website: $("report-website").value,
        view: more ? location.hash : "", browser: more ? navigator.userAgent : "",
      }),
    });
    if (answer.status === 429) error.textContent = t("We have had a lot of reports today. Please try again tomorrow. Your message is still here.");
    else if (!answer.ok) throw new Error(`HTTP ${answer.status}`);
    else {
      $("report-form").reset();
      $("report-ebird").hidden = true;
      $("report-form").hidden = true;
      $("report-thanks").hidden = false;
      $("report-thanks").focus();
    }
  } catch { error.textContent = t("Your report could not be sent. Your message is still here, so please try again in a little while."); }
  send.disabled = false;
  send.textContent = t("Send report");
};
// Birds hovering in the panel's header, as on the other pages.
$("flock").append(...["#ff7fb6", "#f0b429", "#7fd6c2"].map((color) => birdSvg(color)));
$("open-help").onclick = () => $("help").showModal();
$("layers-toggle").onclick = () => setLayers(!$("layers").classList.contains("open"));
function setLayers(open) {
  $("layers").classList.toggle("open", open);
  $("layers-toggle").ariaExpanded = String(open);
}
$("help-search").onclick = () => { $("help").close(); $("place").focus(); };
$("help-near").onclick = () => { $("help").close(); $("near-me").click(); };

$("share").onclick = async () => {
  try {
    await navigator.clipboard.writeText(location.href);
    $("share").textContent = t("Copied");
  } catch { $("share").textContent = t("Copy it from the address bar"); }
  setTimeout(() => { $("share").textContent = t("Copy link"); }, 2500);
};
// A different map link opened in this same tab.
addEventListener("hashchange", () => location.reload());

const countryBoxes = new Map();
for (const { group, countries: list } of regions) {
  $("regions").append(el("h3", { textContent: t(group) }), el("div", {}, ...list.map(([code, english]) => [code, english, countries.get(code).name]).sort((a, b) => lang === "en" ? 0 : a[2].localeCompare(b[2], lang)).map(([code, english, name]) => {
    const box = el("input", { type: "checkbox", checked: true });
    box.onchange = () => { box.checked ? active.add(code) : active.delete(code); refresh(); loadInView(); };
    countryBoxes.set(code, box);
    const go = el("button", { type: "button", textContent: t("Go"), ariaLabel: t("Go to {name}", { name }) });
    go.onclick = () => goToCountry(code);
    const row = el("div", { className: "country" }, el("label", {}, box, name), go);
    row.dataset.name = plain(`${name} ${english}`);
    row.dataset.code = code;
    return row;
  })));
}
const setCountries = (test) => {
  for (const [code, box] of countryBoxes) {
    box.checked = test(code);
    box.checked ? active.add(code) : active.delete(code);
  }
  refresh();
  loadInView();
};
$("all-countries").onclick = () => setCountries(() => true);
$("usa-only").onclick = () => setCountries((code) => code === "US");

function goToCountry(code) {
  if (!active.has(code)) {
    active.add(code);
    countryBoxes.get(code).checked = true;
    refresh();
  }
  if (small) setCollapsed(true);
  const [w, s, e, n] = countries.get(code).box;
  map.fitBounds(code === "US" ? USA : [[w, s], [e, n]], { ...openSpace(), maxZoom: 11 });
}
const countryRows = [...document.querySelectorAll(".country")];
$("country-search").oninput = () => {
  const query = plain($("country-search").value);
  if (query) $("places").open = true;
  for (const row of countryRows) row.hidden = !row.dataset.name.includes(query);
  for (const list of $("regions").querySelectorAll(":scope > div")) {
    list.hidden = list.previousElementSibling.hidden = [...list.children].every((row) => row.hidden);
  }
  $("no-country").hidden = countryRows.some((row) => !row.hidden);
};
$("country-search").onkeydown = (e) => {
  const first = countryRows.find((row) => !row.hidden);
  if (e.key === "Enter" && plain(e.target.value) && first) goToCountry(first.dataset.code);
};

document.querySelector(`#days input[value="${days}"]`).checked = true;
$("days").onchange = (e) => { days = Number(e.target.value); remember("days", days === 14 ? "" : days); refresh(); };
$("search").oninput = drawLegend;
$("search").onfocus = loadEverywhere; // so species outside the current view can be found
$("search").onkeydown = (e) => { if (e.key === "Enter" && plain(e.target.value)) $("legend").querySelector("button")?.click(); };
$("legend").onmouseleave = $("visitor-key").onmouseleave = () => spotlight(null);
$("legend").addEventListener("focusout", () => spotlight(null));
if (canHover) $("visitor-key").onmouseenter = () => spotlight("unusual", true);
$("show-all").onclick = showAll;
$("hide-all").onclick = () => { for (const code of species.keys()) hidden.add(code); refresh(); };

{
  // Phones: the bar at the bottom opens with a tap anywhere on it or a drag up, and closes with a drag down.
  const bar = document.querySelector("#panel header");
  let from = null, dragged = false;
  bar.onpointerdown = (e) => { from = small ? e.clientY : null; dragged = false; };
  addEventListener("pointermove", (e) => { // anywhere, since a quick drag leaves the bar at once
    if (from === null || Math.abs(e.clientY - from) < 18) return;
    setCollapsed(e.clientY > from);
    from = null;
    dragged = true;
  });
  addEventListener("pointercancel", () => { from = null; });
  addEventListener("pointerup", () => { from = null; });
  bar.addEventListener("click", (e) => {
    if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; } // the end of a drag is not a press
    else if (small && !e.target.closest("button, a")) setCollapsed(!$("panel").classList.contains("collapsed"));
  }, true);
}
function setCollapsed(on) {
  if (small && !on) { setLayers(false); if (found && !$("place-result").hidden) showCard(true); }
  $("panel").classList.toggle("collapsed", on);
  $("collapse").textContent = on ? t("Show") : t("Hide");
  $("collapse").ariaExpanded = String(!on);
}
$("collapse").onclick = () => setCollapsed(!$("panel").classList.contains("collapsed"));
if (small) {
  setCollapsed(true);
  // The map credits start open and would cover a phone, so they fold into their "i" button once there was time to read them.
  setTimeout(() => { const credits = document.querySelector(".maplibregl-ctrl-attrib"); credits?.classList.remove("maplibregl-compact-show"); credits?.removeAttribute("open"); }, 6000);
}

checkForUpdates();

// The state pages link here for a town search.
// With a town typed there, it is searched for at once, first in the state whose page it came from.
// A link to one bird with no view of its own, as on the country pages, opens on that bird's sightings.
async function goToLinkedSpecies() {
  const from = countries.get(linked.in)?.box;
  remember("in", "");
  let moved = false;
  map.on("movestart", (e) => { if (e.originalEvent) moved = true; });
  await loadEverywhere();
  const sightings = () => linkedSpecies.flatMap((code) => selected.get(code) ?? []);
  if (!sightings().length && days < 30) {
    const before = days;
    days = 30;
    refresh();
    if (!sightings().length) { days = before; refresh(); }
    else { remember("days", days); $("days").querySelector(`[value="${days}"]`).checked = true; }
  }
  if (moved || found) return; // the visitor is already looking elsewhere
  const all = sightings(), usual = all.filter((s) => !s.unusual), box = new maplibregl.LngLatBounds();
  for (const s of usual.length ? usual : all) box.extend([s.lng, s.lat]); // strays would stretch the view
  if (box.isEmpty() && from) { box.extend(from.slice(0, 2)); box.extend(from.slice(2)); } // none lately: the country the link was on
  if (!box.isEmpty()) map.fitBounds(box, { ...openSpace(), maxZoom: 8, animate: false });
}
if (linkedSpecies.length && !linked.map && !linked.find) goToLinkedSpecies();
if (linked.find) {
  const words = (name) => { try { return decodeURIComponent(linked[name] ?? "").trim(); } catch { return ""; } };
  const text = words("find"), near = words("near");
  remember("find", "");
  remember("near", "");
  if (text === "1" || !text) $("place").focus();
  else {
    await readTowns();
    $("place").value = /^\d{5}$/.test(text) ? `${text}, ${[...countries.values()].some(({ name }) => plain(name) === plain(near)) ? near : "USA"}` : near && namesakes(`${text} ${near}`).length ? `${text}, ${near}` : text;
    $("finder-form").requestSubmit();
  }
}
