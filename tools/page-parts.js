// Pieces shared by the state and species pages. state-pages.html and species-pages.js use them; see make-state-pages.ps1.
import { BIRD, COLORS, FRAMING, WHOLE } from "/birds.js";

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const FEEDER = "M8 2h8v2.500h-1.600V6H17l1 9.500a2 2 0 0 1-2 2.200h-2.600V20h3v2H7.600v-2h3v-2.300H8a2 2 0 0 1-2-2.200L7 6h2.600V4.500H8z";
export const ICONS = {
  feeder: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${FEEDER}"/></svg>`,
  bird: `<svg viewBox="0 0 64 64" aria-hidden="true"><path fill="currentColor" d="${BIRD}"/></svg>`,
  moon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M21 14.500A9 9 0 0 1 9.500 3a9 9 0 1 0 11.500 11.500z"/></svg>',
};
export const bird = (color) => `<svg class="mini" viewBox="0 0 64 64" aria-hidden="true"><path fill="${color}" d="${BIRD}"/></svg>`;

// The bar at the top of every page.
// Pages in another language link to the others in it: the dates by state and the species pages are in English.
export const BRAND = { en: "Hummingbird Map", es: "Mapa de colibríes", pt: "Mapa de beija-flores", fr: "Carte des colibris" };
export const LANGUAGES = { en: "English", es: "Español", pt: "Português", fr: "Français" };
const BAR = { es: ["Ir al contenido", "Principal", "paises", "Países", "Abrir el mapa", "Especies"], pt: ["Ir para o conteúdo", "Principal", "brasil", "Brasil", "Abrir o mapa", "Espécies"], fr: ["Aller au contenu", "Principal", "pays", "Pays", "Ouvrir la carte", "Espèces"] };
// `species` is where its Species link goes: a page about a country links to the birds of its region.
export const SPECIES = { en: "species/", es: "es/especies/", pt: "pt/especies/", fr: "fr/especes/" };
export const top = (up, lang = "en", species = SPECIES[lang]) => BAR[lang] ? `<a class="skip" href="#main">${BAR[lang][0]}</a>
<header class="top"><div class="wrap"><a class="brand" href="${up}${lang}/">${BRAND[lang]}</a>
<nav aria-label="${BAR[lang][1]}"><a href="${up}${lang}/${BAR[lang][2]}/">${BAR[lang][3]}</a><a href="${up}${species}">${BAR[lang][5]}</a></nav>
<a class="cta small" href="${up}${lang}/">${BAR[lang][4]}</a></div></header>` : `<a class="skip" href="#main">Skip to the page</a>
<header class="top"><div class="wrap"><a class="brand" href="${up}">Hummingbird Map</a>
<nav aria-label="Main"><a href="${up}states/">Dates<span> by state</span></a><a href="${up}${species}">Species</a><a href="${up}countries/">Countries</a></nav>
<a class="cta small" href="${up}">Open the map</a></div></header>`;

// The way to thank the site's maker: with words on the About page, a cup alone at the bottom right of every page.
const COFFEE = { en: "Buy Avery a coffee", es: "Invita a Avery a un café", pt: "Pague um café para o Avery", fr: "Offrir un café à Avery" };
export const coffee = (lang = "en", bare = false) => `<a class="coffee${bare ? `" title="${COFFEE[lang]}" aria-label="${COFFEE[lang]}` : ""}" href="https://buymeacoffee.com/averymcnelly" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10.500h1.500a2.500 2.500 0 0 1 0 5H17M8 3v3M12.500 3v3"/></svg>${bare ? "" : COFFEE[lang]}</a>`;

// "Hummingbird Map / Dates by state / Kansas"
export const crumbs = (up, steps) => `<nav class="crumbs" aria-label="Breadcrumb"><a href="${up}">Hummingbird Map</a>${steps.map(([text, href]) => ` / ${href ? `<a href="${href}">${esc(text)}</a>` : esc(text)}`).join("")}</nav>`;

// Takes a town straight to its dates and nearby birds on the map.
let forms = 0;
export const townSearch = (up, state = "") => {
  const id = `town-${++forms}`, city = state === "District of Columbia";
  return `<form class="town" action="${up}"${state && !city ? ` data-near="${esc(state)}"` : ""}><label for="${id}">Get the dates for your own ${city ? "address" : "town"}</label>
<div><input id="${id}" type="search" placeholder="${city ? "Your address or ZIP code" : state ? `Your town in ${esc(state)}` : "Your town or ZIP code"}" autocomplete="off" enterkeyhint="search"><button class="cta" type="submit">Show my dates</button></div></form>`;
};

export const hero = ({ trail, title, body, art }) => `<div class="hero"><div class="wrap">${trail}
<div class="hero-in"><div>
<h1>${esc(title)}</h1>
${body}
</div>${art}</div></div></div>`;

// The invitation to the map that ends every page.
export const invitation = (href, title, text, label) => `<section class="invite"><div class="flock" aria-hidden="true">${flock([["#ff7fb6", 6, 18, 54, 0], ["#f0b429", 17, 58, 38, 1], ["#7fd6c2", 80, 14, 44, 1], ["#ff9d5c", 90, 54, 60, 0]])}</div>
<h2>${esc(title)}</h2><p>${esc(text)}</p><a class="cta" href="${href}">${esc(label)}</a></section>`;
// Birds as [color, left %, top %, size, facing left].
const flock = (birds) => birds.map(([color, x, y, size, left], i) => `<span style="left:${x}%;top:${y}%;width:${size}px;animation-delay:${-0.7 * i}s"><svg viewBox="-4 -4 72 72"${left ? ' style="transform:scaleX(-1)"' : ""}><path fill="${color}" d="${BIRD}"/></svg></span>`).join("");

// An outline fitted into a box, with fewer points, as the "d" of a path.
const mercator = (lat) => (Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * 180) / Math.PI;
export function shape(rings, width, height, step = 1) {
  const points = rings.map((ring) => ring.map(([x, y]) => [x > 0 ? x - 360 : x, -mercator(y)]));
  const xs = points.flat().map((p) => p[0]), ys = points.flat().map((p) => p[1]);
  const [w, e, n, s] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)], scale = Math.min(width / (e - w), height / (s - n));
  const left = (width - (e - w) * scale) / 2, up = (height - (s - n) * scale) / 2, digits = step < 1 ? 1 : 0;
  return points.map((ring) => {
    const kept = [];
    for (const [x, y] of ring) {
      const at = [left + (x - w) * scale, up + (y - n) * scale].map((v) => Number((Math.round(v / step) * step).toFixed(digits))).join(" ");
      if (at !== kept.at(-1)) kept.push(at);
    }
    return kept.length > 3 ? `M${kept.join("L")}Z` : "";
  }).join("");
}

// A state's shape with the birds to expect there flying around it.
export function stateArt(rings, codes, colorOf = new Map()) { // colorOf: for birds without a color of their own in birds.js
  const spots = [[238, 8, 118, 0], [4, 150, 92, 1], [292, 176, 74, 0], [30, 18, 62, 0]];
  const colors = [...codes, ...["rthhum", "rufhum", "brbhum", "allhum"].filter((c) => !codes.includes(c))].slice(0, codes.length > 2 ? 4 : 3).map((c) => COLORS[c] ?? colorOf.get(c));
  return `<svg class="art" viewBox="0 0 400 290" aria-hidden="true"><path class="land" transform="translate(50 30)" d="${shape(rings, 300, 230)}"/><path class="trail" d="M20 280C90 230 60 170 150 176S230 120 262 84"/>
${colors.map((color, i) => { const [x, y, size, left] = spots[i]; return `<g transform="translate(${left ? x + size : x} ${y}) scale(${(left ? -1 : 1) * size / 64} ${size / 64})"><path class="fly" style="animation-delay:${-0.8 * i}s" fill="${color}" d="${BIRD}"/></g>`; }).join("")}</svg>`;
}
// A flight of birds in every color.
export const flightArt = (codes, colorOf = new Map()) => {
  const spots = [[250, 6, 104, 0], [150, 70, 84, 0], [292, 116, 74, 0], [62, 150, 72, 0], [196, 172, 62, 0], [8, 40, 54, 0], [116, 8, 48, 0], [330, 206, 50, 0], [104, 228, 46, 0], [10, 222, 40, 0]];
  return `<svg class="art" viewBox="0 0 400 290" aria-hidden="true"><path class="trail" d="M0 288C60 210 130 260 180 190S250 130 300 60"/>${codes.slice(0, spots.length).map((code, i) => { const [x, y, size] = spots[i]; return `<g transform="translate(${x} ${y}) scale(${size / 64})"><path class="fly" style="animation-delay:${-0.6 * i}s" fill="${COLORS[code] ?? colorOf.get(code)}" d="${BIRD}"/></g>`; }).join("")}</svg>`;
};

// A photo in a square with the whole bird in it.
export const framed = (code, photo, alt) => `<div class="pic"${WHOLE[code] ? ` style="background:${WHOLE[code]}"` : ""}>${photo ? `<img src="${esc(photo[0])}" alt="${esc(alt)}" loading="lazy" width="320" height="320" style="${WHOLE[code] ? "object-fit:contain" : `object-position:${FRAMING[code] ?? "50% 50%"}`}">` : bird(COLORS[code])}</div>`;

// A list that starts with a dozen rows, and opens or narrows on request. Every row is always in the page. Rows are [name, html].
// `words` replaces the English around it, for pages in another language.
export function longList(rows, one, many, className, words = { find: `Find ${one}`, start: "Start typing a name", all: `Show all ${rows.length} ${many}` }) {
  const long = rows.length > 15, id = `find-${className}`;
  return `<div class="long${long ? " short" : ""}"${words.less ? ` data-less="${esc(words.less)}" data-found="${esc(words.found)}" data-none="${esc(words.none)}"` : ""}>
${long ? `<div class="find"><label for="${id}">${esc(words.find)}</label><input id="${id}" type="search" placeholder="${esc(words.start)}" autocomplete="off"><span class="said" role="status"></span></div>\n` : ""}<ul class="${className}">
${rows.map(([name, html]) => `<li data-name="${esc(name)}">${html}</li>`).join("\n")}
</ul>
${long ? `<button class="more" type="button" aria-expanded="false" data-all="${esc(words.all)}">${esc(words.all)}</button>` : ""}</div>`;
}
