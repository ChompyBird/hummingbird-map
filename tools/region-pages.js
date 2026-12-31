// Makes the species pages for the countries outside the USA: one for each region (species/andes and so on) and one for each of its
// birds with twelve monthly maps, in the languages of its countries. country-pages.js runs this when all pages are made.
// The maps show the same thing as those in species-pages.js: reports of one species as a share of all bird reports.
import { COLORS } from "/birds.js";
import { bird as mini, BRAND, esc, flightArt, framed, hero, invitation, stateArt } from "/_build/page-parts.js";
import { ISLANDS } from "/_build/country-list.js";

// folder and name in each language that has a page. `in` is the name as it reads after "of" ("de", "do" and so on included where needed).
// French has no page for whole regions, only for the places where it is spoken.
export const REGIONS = {
  canada: { countries: ["CA"], en: ["species/canada/", "Canada", "Canada"], fr: ["fr/especes/canada/", "Canada", "du Canada"] },
  mexico: { countries: ["MX"], en: ["species/mexico/", "Mexico", "Mexico"], es: ["es/especies/mexico/", "México", "de México"] },
  central: { countries: ["GT", "BZ", "SV", "HN", "NI", "CR", "PA"], en: ["species/central-america/", "Central America", "Central America"], es: ["es/especies/centroamerica/", "Centroamérica", "de Centroamérica"] },
  caribbean: { countries: ["CU", "JM", "DO", "HT", "PR", "BS", "TT", "GP", "MQ", "MF", "XX"], en: ["species/caribbean/", "The Caribbean", "the Caribbean"], es: ["es/especies/caribe/", "El Caribe", "del Caribe"], fr: ["fr/especes/antilles/", "Haïti et les Antilles", "d'Haïti et des Antilles"] },
  andes: { countries: ["CO", "VE", "EC", "PE", "BO"], en: ["species/andes/", "The Andes", "the Andes, from Venezuela to Bolivia"], es: ["es/especies/andes/", "Los Andes", "de los Andes, de Venezuela a Bolivia"] },
  brazil: { countries: ["BR", "GY", "SR", "GF"], en: ["species/brazil-and-the-guianas/", "Brazil and the Guianas", "Brazil and the Guianas"], pt: ["pt/especies/", "Brasil", "do Brasil"], fr: ["fr/especes/guyane/", "Guyane", "de Guyane"] },
  south: { countries: ["AR", "CL", "UY", "PY"], en: ["species/southern-south-america/", "Southern South America", "southern South America"], es: ["es/especies/cono-sur/", "Cono Sur", "del Cono Sur"] },
};
const REGION_OF = new Map(Object.entries(REGIONS).flatMap(([id, r]) => r.countries.map((c) => [c, id])));
for (const code of Object.keys(ISLANDS)) if (!REGION_OF.has(code)) REGION_OF.set(code, "caribbean");
const INDEX = { en: "species/", es: "es/especies/", fr: "fr/especes/", pt: "pt/especies/" };
// Where "Species" at the top of a country's page goes: the birds of its region, with that country picked.
export function speciesLink(country, lang) {
  const region = REGIONS[REGION_OF.get(country)], own = region?.[lang];
  return !own ? INDEX[lang] : `${own[0]}${region.countries.filter((c) => c !== "XX").length > 1 && lang !== "pt" && own[0] !== "fr/especes/guyane/" ? `#${country in ISLANDS && lang !== "fr" ? "XX" : country}` : ""}`;
}

const LEVELS = [[0.15, [201, 227, 214]], [1.5, [98, 176, 160]], [6, [18, 97, 92]]];
const FILES = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const WORDS = {
  en: {
    title: (r) => `Hummingbirds of ${r}: Maps Month by Month`, h1: (r) => `Hummingbirds of ${r}, month by month`,
    description: (r, n) => `Month-by-month maps for ${n} hummingbirds of ${r}, with photos, the best months in each country and how to recognize them.`,
    lead: (n) => `Meet the ${n} hummingbirds you are most likely to come across here. Pick one to follow it through the year.`, map: "See recent sightings on the map", show: "Show the birds of", all: "All countries", islands: "Smaller islands",
    pages: "Every species, country by country", pagesNote: "The country pages list all the hummingbirds of each country, with the best places to see them.", others: "Hummingbirds of other regions", us: "United States", index: "Hummingbird species",
    birdTitle: (b) => `${b} Map: Where and When to See Them`, birdH1: (b) => `${b} map: where and when to see them`, birdDescription: (b) => `Month-by-month maps of where the ${b} is seen, with the best months in each country and how to recognize one.`,
    follow: "Follow them through the year", month: "Month", play: "Play the year", stop: "Stop", levels: ["Uncommon", "Regular", "Common"],
    note: "Worked out from reports in 2015–2025, as a share of all birds reported there that month. Blank areas can also mean that few people report birds there.",
    best: "Best months by country", bestNote: "Dark months are when it is reported most. Single birds can turn up elsewhere and at other times.", keys: ["Reported most", "Also reported"], twelve: "All twelve months", alt: (b) => `Map of where ${b}s are seen in {month}`,
    near: "Meet others from the same region", invite: (b) => `Where are ${b}s right now?`, inviteRegion: "Which ones are being seen now?", inviteText: "The map shows recent hummingbird sightings, reported by birdwatchers and refreshed through the day.", go: "See them on the map", more: "Learn more", photo: "Photo",
  },
  es: {
    title: (r) => `Colibríes ${r}: mapas mes a mes`, h1: (r) => `Colibríes ${r}, mes a mes`,
    description: (r, n) => `Mapas mes a mes de ${n} colibríes ${r}, con fotos, los mejores meses en cada país y cómo reconocerlos.`,
    lead: (n) => `Conoce los ${n} colibríes que es más fácil encontrar aquí. Elige uno para seguirlo durante el año.`, map: "Ver avistamientos recientes en el mapa", show: "Ver las aves de", all: "Todos los países",
    pages: "Todas las especies, país por país", pagesNote: "Las páginas de cada país incluyen todos sus colibríes y los mejores lugares para verlos.", others: "Colibríes de otras regiones", us: "Estados Unidos (en inglés)", index: "Especies de colibríes",
    birdTitle: (b) => `${b}: mapa y mejores meses para ver la especie`, birdH1: (b) => `${b}: dónde y cuándo se ve`, birdDescription: (b) => `Mapas mes a mes de dónde se ve ${b}, con los mejores meses en cada país y cómo reconocer la especie.`,
    follow: "Un año en el mapa", month: "Mes", play: "Ver el año", stop: "Parar", levels: ["Poco común", "Regular", "Común"],
    note: "Calculado con registros de 2015 a 2025, como parte de todas las aves registradas allí ese mes. Una zona en blanco también puede tener pocos observadores.",
    best: "Mejores meses por país", bestNote: "Los meses oscuros son cuando más se registra. Puede aparecer algún ejemplar en otros lugares y fechas.", keys: ["Más registros", "También se registra"], twelve: "Los doce meses", alt: (b) => `Mapa de dónde se ve ${b} en {month}`,
    near: "Otros colibríes de la misma región", invite: () => "¿Dónde se está viendo ahora?", inviteRegion: "¿Cuáles se están viendo ahora?", inviteText: "El mapa muestra avistamientos recientes, registrados por observadores de aves y actualizados durante el día.", go: "Ver en el mapa", more: "Más información", photo: "Foto",
    listTitle: "Especies de colibríes: mapas mes a mes por región", listH1: "Los colibríes, región por región", listText: "Mapas mes a mes de los colibríes de América, de México al Cono Sur, con fotos y los mejores meses para ver cada especie.", listLead: "Elige una región para conocer sus colibríes y seguirlos durante el año.",
  },
  pt: {
    title: (r) => `Beija-flores ${r}: mapas mês a mês`, h1: (r) => `Beija-flores ${r}, mês a mês`,
    description: (r, n) => `Mapas mês a mês de ${n} beija-flores ${r}, com fotos, os melhores meses e como reconhecê-los.`,
    lead: (n) => `Conheça ${n} beija-flores que vivem aqui. Escolha um para acompanhá-lo ao longo do ano.`, map: "Ver avistamentos recentes no mapa", show: "Ver as aves de", all: "Todos os países",
    pages: "Todas as espécies", pagesNote: "A página do Brasil traz todos os beija-flores do país e os melhores lugares para vê-los.", others: "Beija-flores de outras regiões (em inglês)", us: "", index: "Espécies de beija-flores",
    birdTitle: (b) => `${b}: mapa e melhores meses para ver a espécie`, birdH1: (b) => `${b}: onde e quando se vê`, birdDescription: (b) => `Mapas mês a mês de onde se vê ${b}, com os melhores meses e como reconhecer a espécie.`,
    follow: "Um ano no mapa", month: "Mês", play: "Ver o ano", stop: "Parar", levels: ["Pouco comum", "Regular", "Comum"],
    note: "Calculado com registros de 2015 a 2025, como parte de todas as aves registradas ali naquele mês. Uma área em branco também pode ter poucos observadores.",
    best: "Melhores meses por país", bestNote: "Os meses escuros são aqueles em que a espécie é mais registrada. Alguma ave pode aparecer em outros lugares e épocas.", keys: ["Mais registros", "Também registrada"], twelve: "Os doze meses", alt: (b) => `Mapa de onde se vê ${b} em {month}`,
    near: "Outros beija-flores do Brasil", invite: () => "Onde está sendo visto agora?", inviteRegion: "Quais estão sendo vistos agora?", inviteText: "O mapa mostra avistamentos recentes, registrados por observadores de aves e atualizados ao longo do dia.", go: "Ver no mapa", more: "Saiba mais", photo: "Foto",
  },
  fr: {
    title: (r) => `Colibris ${r} : cartes mois par mois`, h1: (r) => `Les colibris ${r}, mois par mois`,
    description: (r, n) => `Cartes mois par mois de ${n} colibris ${r}, avec photos, meilleurs mois et conseils pour les reconnaître.`,
    lead: (n) => `Découvrez ${n} colibris que vous pouvez voir ici. Choisissez-en un pour le suivre au fil de l'année.`, map: "Voir les observations récentes sur la carte", show: "Voir les oiseaux de", all: "Tous",
    pages: "Toutes les espèces, endroit par endroit", pagesNote: "Chaque page présente les colibris de l'endroit et où les voir.", others: "Colibris d'autres régions", us: "", index: "Espèces de colibris",
    birdTitle: (b) => `${b} : carte et meilleurs mois pour le voir`, birdH1: (b) => `${b} : où et quand le voir`, birdDescription: (b) => `Cartes mois par mois des endroits où l'on voit l'espèce ${b}, avec les meilleurs mois et comment la reconnaître.`,
    follow: "Une année sur la carte", month: "Mois", play: "Voir l'année", stop: "Arrêter", levels: ["Peu commun", "Régulier", "Commun"],
    note: "Calculé à partir des signalements de 2015 à 2025, comme part de tous les oiseaux signalés sur place ce mois-là. Une zone vide peut aussi avoir peu d'observateurs.",
    best: "Meilleurs mois par pays", bestNote: "Les mois foncés sont ceux où l'espèce est le plus signalée. Un oiseau isolé peut apparaître ailleurs et à d'autres moments.", keys: ["Surtout signalée", "Aussi signalée"], twelve: "Les douze mois", alt: (b) => `Carte des endroits où l'on voit l'espèce ${b} en {month}`,
    near: "D'autres colibris de la même région", invite: () => "Où le voit-on en ce moment ?", inviteRegion: "Lesquels voit-on en ce moment ?", inviteText: "La carte montre les observations récentes, signalées par des ornithologues amateurs et mises à jour au fil de la journée.", go: "Voir sur la carte", more: "En savoir plus", photo: "Photo\u00a0",
    listTitle: "Espèces de colibris : cartes mois par mois", listH1: "Les colibris, région par région", listText: "Cartes mois par mois des colibris du Canada, d'Haïti, des Antilles et de Guyane, avec photos et meilleurs mois.", listLead: "Choisissez une région pour découvrir ses colibris et les suivre au fil de l'année.",
  },
};

const mercator = (lat) => (Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * 180) / Math.PI;
const unmercator = (y) => (Math.atan(Math.exp((y * Math.PI) / 180)) * 360) / Math.PI - 90;
// Half-degree squares from Cape Horn to 65 degrees north and 170 to 34 degrees west.
const WEST = -170, SOUTH = -57, ACROSS = 273, UP = 245;
const at = (x, y) => y * ACROSS + x;
function add(table, cells, keep = () => true) {
  for (const [cell, months] of Object.entries(cells ?? {})) {
    const [lat, lng] = cell.split(",").map(Number), x = Math.round((lng - WEST) * 2), y = Math.round((lat - SOUTH) * 2);
    if (x >= 0 && x < ACROSS && y >= 0 && y < UP && keep(at(x, y))) months.forEach((n, m) => { table[at(x, y) * 12 + m] += n; });
  }
  return table;
}
const empty = () => new Float64Array(ACROSS * UP * 12);
// A month's reports per 1,000, blended with the squares around each one. Zero where there is too little to go on.
function shares(own, all, month) {
  const out = new Float32Array(ACROSS * UP);
  for (let y = 1; y < UP - 1; y++) for (let x = 1; x < ACROSS - 1; x++) {
    let n = 0, of = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) n += own[at(x + dx, y + dy) * 12 + month] * (dx || dy ? 0.25 : 1);
    if (n < 1.5) continue;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) of += all[at(x + dx, y + dy) * 12 + month] * (dx || dy ? 0.25 : 1);
    if (of >= 60) out[at(x, y)] = Math.min((n / of) * 1000, n < 6 ? LEVELS[1][0] - 0.01 : Infinity); // a few reports can be one lost bird
  }
  return out;
}

const W = 720;
// Twelve pictures of where a species is, fitted to the part of the world where it is regular.
function monthMaps(byMonth, outlines) {
  const box = (least) => {
    let [w, e, s, n, count] = [180, -180, 90, -90, 0];
    for (const share of byMonth) share.forEach((v, i) => {
      if (v < least) return;
      const x = WEST + (i % ACROSS) / 2, y = SOUTH + Math.floor(i / ACROSS) / 2;
      w = Math.min(w, x); e = Math.max(e, x); s = Math.min(s, y); n = Math.max(n, y); count++;
    });
    return count >= 6 ? [w, e, s, n] : null;
  };
  let bounds = box(LEVELS[1][0]) ?? box(LEVELS[0][0]) ?? box(1e-6);
  if (!bounds) return null;
  let [w, e, s, n] = bounds;
  [w, e, s, n] = [w - 2, e + 2, mercator(Math.max(-56.5, s - 1.6)), mercator(Math.min(64, n + 1.6))];
  const wide = Math.max(e - w, (n - s) * 1.05, 9), high = Math.max(n - s, wide / 1.5);
  const H = Math.round((W * high) / wide), scale = W / wide, left = (w + e) / 2 - wide / 2, top = (s + n) / 2 + high / 2;
  const X = (lng) => (lng - left) * scale, Y = (lat) => (top - mercator(lat)) * scale;
  const make = () => { const c = Object.assign(document.createElement("canvas"), { width: W, height: H }); return [c, c.getContext("2d")]; };
  const land = new Path2D(), [canvas, g] = make(), [layer, lg] = make(), [borders, bg] = make();
  const [bw, be, bs, bn] = [left - 1, left + wide + 1, top - high - 1, top + 1];
  bg.strokeStyle = "#8fa39c"; bg.lineWidth = 0.9;
  for (const { rings, b } of outlines) {
    if (b[0] > be || b[1] < bw || b[2] > bn || b[3] < bs) continue;
    for (const ring of rings) { ring.forEach(([x, y], i) => land[i ? "lineTo" : "moveTo"](X(x), Y(y))); land.closePath(); }
  }
  bg.stroke(land);
  const lats = Array.from({ length: H }, (_, py) => (unmercator(top - (py + 0.5) / scale) - SOUTH) * 2);
  const pictures = byMonth.map((share) => {
    const picture = lg.createImageData(W, H);
    for (let py = 0; py < H; py++) {
      const gy = lats[py], y0 = Math.floor(gy), fy = gy - y0;
      if (y0 < 0 || y0 >= UP - 1) continue;
      for (let px = 0; px < W; px++) {
        const gx = (left + (px + 0.5) / scale - WEST) * 2, x0 = Math.floor(gx), fx = gx - x0;
        if (x0 < 0 || x0 >= ACROSS - 1) continue;
        const i = at(x0, y0), v = (share[i] * (1 - fx) + share[i + 1] * fx) * (1 - fy) + (share[i + ACROSS] * (1 - fx) + share[i + ACROSS + 1] * fx) * fy;
        if (v < LEVELS[0][0]) continue;
        const color = (v >= LEVELS[2][0] ? LEVELS[2] : v >= LEVELS[1][0] ? LEVELS[1] : LEVELS[0])[1], o = (py * W + px) * 4;
        picture.data[o] = color[0]; picture.data[o + 1] = color[1]; picture.data[o + 2] = color[2]; picture.data[o + 3] = 255;
      }
    }
    lg.putImageData(picture, 0, 0);
    g.fillStyle = "#dfe9ee"; g.fillRect(0, 0, W, H);
    g.fillStyle = "#f7f6f1"; g.fill(land, "nonzero");
    g.save(); g.clip(land, "nonzero"); g.drawImage(layer, 0, 0); g.restore();
    g.drawImage(borders, 0, 0);
    return canvas.toDataURL("image/webp", 0.8);
  });
  return { pictures, W, H };
}

// `shown`: the birds with a card on each country's page, most reported first. `kinds`: every species of a country with its months.
// `shared.sizes` has the size of the maps species-pages.js draws for its own birds; `shared.versions` tells it what to link to.
export async function regionPages({ page, footers, slug, everywhere, photos, json, birdLinks, birds, color, names, english, data, shown, kinds, told, season, strip, bare, folder, trailOf, months, outlineOf, countryName, common, shared }) {
  const files = {}, species = new Map(birds.map((b) => [b.code, b]));
  const general = (code, lang) => names[lang]?.[lang][code] ?? english.get(code);
  const nameSlug = (code, lang) => slug(general(code, lang).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’.]/g, ""));
  const total = (code, list) => list.reduce((n, c) => n + (kinds[c]?.find((s) => s.code === code)?.total ?? 0), 0);
  // Which countries of a region have a page in a language, and the birds to show: those on their pages with enough reports for maps.
  const within = (region, lang) => region.countries.filter((c) => shown[c] && folder(c, lang));
  const everyone = Object.keys(shown).filter((c) => c !== "XX");
  const picks = {};
  for (const [id, region] of Object.entries(REGIONS)) for (const lang of ["en", "es", "pt", "fr"]) if (region[lang]) {
    const list = within(region, lang), codes = [...new Set(list.flatMap((c) => shown[c]))].filter((code) => common.includes(code) || total(code, everyone) >= 1500);
    picks[`${id} ${lang}`] = codes.sort((a, b) => total(b, list) - total(a, list));
  }
  const pagesOf = {}; // code -> { en: folder, es: folder, ... }
  for (const [key, codes] of Object.entries(picks)) {
    const lang = key.split(" ")[1];
    for (const code of codes) (pagesOf[code] ??= {})[lang] = `${INDEX[lang]}${nameSlug(code, lang)}/`;
  }
  const taken = new Map();
  for (const [code, versions] of Object.entries(pagesOf)) for (const folder of Object.values(versions)) { if (taken.has(folder)) throw new Error(`Two birds want ${folder}: ${code} ${taken.get(folder)}`); taken.set(folder, code); }
  const versionsOf = (id) => Object.fromEntries(["en", "es", "pt", "fr"].filter((l) => REGIONS[id][l]).map((l) => [l, REGIONS[id][l][0]]));
  // Birds of the USA have their English page from species-pages.js.
  for (const code of common) if (pagesOf[code]) { pagesOf[code] = { en: `species/${slug(english.get(code))}/`, ...pagesOf[code] }; shared.versions[code] = pagesOf[code]; }
  shared.pages = pagesOf;

  const usa = await json("/_build/species-months.json"), all = empty(), filled = new Set();
  for (const c of Object.keys(data)) if (c !== "everywhere") add(all, data[c].all);
  for (let i = 0; i < ACROSS * UP; i++) for (let m = 0; m < 12; m++) if (all[i * 12 + m]) { filled.add(i); break; }
  add(all, usa.all, (i) => !filled.has(i)); // the USA itself
  const outlines = everywhere.map(([, rings]) => { const p = rings.flat(), xs = p.map((q) => q[0]), ys = p.map((q) => mercator(Math.max(-85, Math.min(85, q[1])))); return { rings, b: [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)] }; });

  for (const [code, versions] of Object.entries(pagesOf)) {
    const from = common.includes(code) ? pagesOf[code].en : (versions.en ?? Object.values(versions)[0]);
    let size;
    if (common.includes(code)) size = `data-size="${code}"`; // filled in once those maps are drawn
    else {
      const own = empty();
      for (const c of Object.keys(data)) if (c !== "everywhere") add(own, data[c][code]);
      const drawn = monthMaps(FILES.map((_, m) => shares(own, all, m)), outlines);
      if (!drawn) throw new Error(`No map for ${code}`);
      drawn.pictures.forEach((picture, m) => { files[`${from}${FILES[m]}.webp`] = picture; });
      size = `width="${drawn.W}" height="${drawn.H}"`;
    }
    for (const [lang, path] of Object.entries(versions)) {
      if (common.includes(code) && lang === "en") continue;
      const t = WORDS[lang], name = general(code, lang), photo = photos[code], c = color.get(code);
      const ids = Object.keys(REGIONS).filter((id) => picks[`${id} ${lang}`]?.includes(code));
      const home = ids.map((id) => [total(code, within(REGIONS[id], lang)), id]).sort((a, b) => b[0] - a[0])[0][1], region = REGIONS[home][lang];
      const rows = Object.keys(kinds).filter((k) => k !== "XX" && !(k in ISLANDS)).map((k) => ({ k, s: kinds[k].find((s) => s.code === code) })).filter(({ s }) => s).sort((a, b) => b.s.total - a.s.total);
      const others = picks[`${home} ${lang}`].filter((o) => o !== code).slice(0, 16);
      const month = (m) => months[lang][m], alt = t.alt(name);
      files[`${path}index.html`] = page({
        path: `${path}index.html`, lang, versions: Object.keys(versions).length > 1 && versions.en ? versions : null, script: "species.js", species: region[0], title: t.birdTitle(name), description: t.birdDescription(name),
        body: (up) => {
          const map = lang === "en" ? up : `${up}${lang}/`, here = `${map}#species=${code}`, src = up + from;
          const picture = (m, extra) => `<img src="${src}${FILES[m]}.webp" alt="${esc(alt.replace("{month}", month(m)))}" ${size}${extra}>`;
          const links = birdLinks(species.get(code)).map(([text, url]) => `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(text)}</a>`).join(" ");
          return `<main id="main" style="--c:${c}">
${hero({
            trail: trailOf(up, lang, [...(lang === "pt" ? [] : [[t.index, INDEX[lang]]]), [region[1], region[0]], [name]], versions), title: t.birdH1(name),
            body: `${lang === "en" ? "" : `<p class="also" lang="en">${esc(english.get(code))}</p>\n`}<p class="lead">${esc(told(code, lang))}</p>
<p class="actions"><a class="cta" href="${here}">${esc(t.map)}</a></p>
<p class="links">${esc(t.more)}: ${links}</p>`,
            art: photo ? `<figure class="portrait"><img src="${esc(photo[0])}" alt="${esc(name)}"><figcaption>${t.photo}: <a href="${esc(photo[1])}" target="_blank" rel="noopener">${esc(photo[2])}, ${esc(photo[3])}</a></figcaption></figure>` : "",
          })}
<div class="wrap">
<section class="card lift">
<h2>${esc(t.follow)}</h2>
<div class="months" role="group" aria-label="${t.month}"><button id="play" class="play" type="button" data-stop="${esc(t.stop)}">${esc(t.play)}</button>${FILES.map((file, m) => `<button type="button" data-month="${file}" aria-pressed="${!m}" aria-label="${month(m)}">${capital(month(m).slice(0, 3))}</button>`).join("")}</div>
<figure class="month"><figcaption id="month-name" aria-live="polite">${capital(month(0))}</figcaption>${picture(0, ` id="month-map" data-from="${src}" data-alt="${esc(alt)}"`)}</figure>
<p class="key">${LEVELS.map(([, rgb], i) => `<span><i style="background:rgb(${rgb})"></i>${t.levels[i]}</span>`).join(" ")}</p>
<p class="soft">${esc(t.note)}</p>
</section>
<h2>${esc(t.best)}</h2>
<p>${esc(t.bestNote)}</p>
<p class="key"><span><i style="background:#12615c"></i>${esc(t.keys[0])}</span> <span><i style="background:#9cccbf"></i>${esc(t.keys[1])}</span></p>
<ul class="seasons">${rows.map(({ k, s }) => { const to = folder(k, lang); return `<li><h3>${to ? `<a class="whole" href="${up}${to}">${esc(countryName(k, lang))}</a>` : esc(countryName(k, lang))}</h3>${strip(s, lang)}<p>${esc(season(s, lang))}</p></li>`; }).join("\n")}</ul>

<h2>${esc(t.twelve)}</h2>
<div class="twelve">${FILES.map((_, m) => `<figure>${picture(m, ' loading="lazy"')}<figcaption>${capital(month(m))}</figcaption></figure>`).join("")}</div>

<h2>${esc(t.near)}</h2>
<ul class="near">${others.map((o) => `<li><a href="${up}${pagesOf[o][lang]}">${mini(color.get(o))}${esc(general(o, lang))}</a></li>`).join("")}</ul>
${invitation(here, t.invite(name), t.inviteText, t.go)}
</div>
</main>
${footers[lang]}`;
        },
      });
    }
  }

  // One page for each region and language.
  const otherRegions = (up, lang, except) => `<ul class="near">${lang === "en" && except ? `<li><a href="${up}species/">${WORDS.en.us}</a></li>` : ""}${Object.entries(REGIONS).filter(([id, r]) => id !== except && r[lang === "pt" ? "en" : lang]).map(([, r]) => r[lang === "pt" ? "en" : lang]).map(([to, name]) => `<li><a href="${up}${to}">${esc(name)}</a></li>`).join("")}${lang === "es" ? `<li><a href="${up}species/" hreflang="en">${WORDS.es.us}</a></li>` : ""}</ul>`;
  shared.regions = (up) => otherRegions(up, "en", "");
  for (const [id, region] of Object.entries(REGIONS)) for (const lang of ["en", "es", "pt", "fr"]) if (region[lang]) {
    const [path, short, name] = region[lang], t = WORDS[lang], codes = picks[`${id} ${lang}`], list = within(region, lang), versions = versionsOf(id), several = list.length > 1;
    files[`${path}index.html`] = page({
      path: `${path}index.html`, lang, versions: Object.keys(versions).length > 1 ? versions : null, script: several ? "region.js" : "", species: path, title: t.title(name), description: t.description(name, codes.length),
      body: (up) => {
        const map = lang === "en" ? up : `${up}${lang}/`, art = codes.slice(0, 10);
        return `<main id="main">
${hero({
          trail: trailOf(up, lang, lang === "pt" ? [[t.index]] : [[t.index, INDEX[lang]], [short]], versions), title: t.h1(name),
          body: `<p class="lead">${esc(t.lead(codes.length))}</p>
<p class="actions"><a class="cta" href="${map}">${esc(t.map)}</a></p>`,
          art: several ? flightArt(art, color) : stateArt(outlineOf(list[0]), art.slice(0, 4), color),
        })}
<div class="wrap">
${several ? `<section class="card lift choose"><h2 id="show">${esc(t.show)}</h2>
<div class="months" role="group" aria-labelledby="show"><button type="button" data-in="" aria-pressed="true">${esc(t.all)}</button>${list.map((k) => `<button type="button" data-in="${k}" aria-pressed="false">${esc(k === "XX" ? t.islands : countryName(k, lang))}</button>`).join("")}</div><p id="shown" class="soft" role="status"></p></section>
` : ""}<ul class="birds big${several ? "" : " lift"}">${codes.map((code) => {
          const photo = photos[code], own = several ? general(code, lang) : names[lang]?.[list[0]]?.[code] ?? general(code, lang), here = list.filter((k) => (k === "XX" ? Object.keys(ISLANDS).some((i) => kinds[i]?.some((s) => s.code === code)) : kinds[k].some((s) => s.code === code)));
          return `<li data-in="${here.join(" ")}" style="--c:${color.get(code)}">${framed(code, photo, "")}<h2>${mini(color.get(code))}<a class="whole" href="${up}${pagesOf[code][lang]}">${esc(own)}</a></h2>${lang === "en" ? "" : `<p class="also" lang="en">${esc(english.get(code))}</p>`}<p>${esc(told(code, lang))}</p>${photo ? `<p class="credit">${t.photo}: <a href="${esc(photo[1])}" target="_blank" rel="noopener">${esc(photo[2])}, ${esc(photo[3])}</a></p>` : ""}</li>`;
        }).join("")}</ul>

<h2>${esc(t.pages)}</h2>
<p>${esc(t.pagesNote)}</p>
<ul class="near">${list.map((k) => `<li><a href="${up}${folder(k, lang)}">${esc(k === "XX" ? t.islands : countryName(k, lang))}</a></li>`).join("")}</ul>

<h2>${esc(t.others)}</h2>
${otherRegions(up, lang, id)}
${invitation(map, t.inviteRegion, t.inviteText, t.go)}
</div>
</main>
${footers[lang]}`;
      },
    });
  }

  // For the map: where each bird's page is, in the language of the map or else in English.
  for (const lang of ["en", "es", "pt", "fr"]) files[`bird-pages-${lang}.json`] = JSON.stringify(Object.fromEntries([...new Set([...common, ...Object.keys(pagesOf)])].map((code) => [code, pagesOf[code]?.[lang] ?? pagesOf[code]?.en ?? (common.includes(code) ? `species/${slug(english.get(code))}/` : undefined)])));

  // The lists of regions in Spanish and French. In English that is species/, which starts with the USA.
  const lists = { es: INDEX.es, fr: INDEX.fr };
  for (const [lang, path] of Object.entries(lists)) {
    const t = WORDS[lang];
    files[`${path}index.html`] = page({
      path: `${path}index.html`, lang, title: t.listTitle, description: t.listText,
      body: (up) => `<main id="main">
${hero({ trail: trailOf(up, lang, [[t.index]]), title: t.listH1, body: `<p class="lead">${esc(t.listLead)}</p>
<p class="actions"><a class="cta" href="${up}${lang}/">${esc(t.map)}</a></p>`, art: flightArt(["rthhum", "brbhum", "calhum", "allhum", "buthum", "vichum", "rufhum", "maghum1", "coshum", "brthum"]) })}
<div class="wrap">
<ul class="birds big lift">${Object.entries(REGIONS).filter(([, r]) => r[lang]).map(([id, r]) => { const codes = picks[`${id} ${lang}`], code = codes.find((c) => photos[c] && !Object.values(REGIONS).some((o) => o !== r && o[lang] && picks[`${Object.keys(REGIONS).find((k) => REGIONS[k] === o)} ${lang}`].includes(c))) ?? codes[0], [author] = [photos[code]]; return `<li style="--c:${color.get(code)}">${framed(code, photos[code], "")}<h2>${mini(color.get(code))}<a class="whole" href="${up}${r[lang][0]}">${esc(r[lang][1])}</a></h2><p>${codes.slice(0, 3).map((c) => esc(general(c, lang))).join(", ")}…</p>${author ? `<p class="credit">${t.photo}: <a href="${esc(author[1])}" target="_blank" rel="noopener">${esc(author[2])}, ${esc(author[3])}</a></p>` : ""}</li>`; }).join("")}</ul>
${invitation(`${up}${lang}/`, t.inviteRegion, t.inviteText, t.go)}
</div>
</main>
${footers[lang]}`,
    });
  }
  return files;
}
const capital = (text) => text[0].toUpperCase() + text.slice(1);
