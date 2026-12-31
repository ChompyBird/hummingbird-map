// Makes the pages in public/species, with twelve monthly maps each. state-pages.html runs this; see make-state-pages.ps1.
// The maps show reports of one species as a share of all bird reports (species-months.json), so places with many
// birdwatchers do not look like places with many hummingbirds.
import { STATES } from "/counties.js";
import { COLORS } from "/birds.js";
import { bird as mini, crumbs, esc, flightArt, framed, hero, invitation, longList } from "/_build/page-parts.js";

export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const PROVINCES = { AB: "Alberta", BC: "British Columbia", MB: "Manitoba", NB: "New Brunswick", NL: "Newfoundland and Labrador", NS: "Nova Scotia", ON: "Ontario", PE: "Prince Edward Island", QC: "Quebec", SK: "Saskatchewan" };
// Reports per 1,000 bird reports of any kind, and how that is shown.
const LEVELS = [[0.15, [201, 227, 214], "Uncommon"], [1.5, [98, 176, 160], "Regular"], [6, [18, 97, 92], "Common"]];

// Species with more than 10,000 reports in the USA, most reported first: [how to know it, where it goes].
export const ABOUT = {
  annhum: ["Males have a rose-pink crown and throat that can look dark in poor light. Females are green above and gray below, often with a small patch of pink on the throat.", "It lives along the Pacific coast and in the Southwest, and many stay all year, even as far north as British Columbia."],
  rthhum: ["Males have a bright red throat that can look black in poor light. Females are green above and white below, with no red.", "It is the only hummingbird that nests across most of the eastern United States. Most spend the winter in Mexico and Central America."],
  bkchum: ["Males have a black throat with a thin purple band under it. Females are green above and pale below, and look much like a female Ruby-throated.", "It spends the summer across much of the West, from Texas to British Columbia, and the winter mostly in western Mexico."],
  rufhum: ["Males are bright orange with a red-orange throat. Females are green above, with orange on the sides and tail.", "It nests farther north than any other hummingbird, up to southern Alaska. It heads north along the Pacific coast in spring and south through the Rockies from July. A few winter along the Gulf Coast."],
  allhum: ["Males have a green back, orange sides and a red-orange throat. Females are very hard to tell from a female Rufous.", "It nests along the coast of California and southern Oregon. Some stay in southern California all year."],
  brthum: ["Males have a rose-red throat, and their wings make a loud, metallic trill in flight. Females are green above, with buff sides.", "It is the summer hummingbird of the Rocky Mountains, often in high meadows. It winters in Mexico and Guatemala."],
  coshum: ["Males have a purple crown and a purple throat that flares out to the sides. Females are green above and whitish below.", "It is a desert bird of southern California, Arizona and nearby Mexico, and is easiest to find in late winter and spring."],
  brbhum: ["Males are deep green with a blue throat and a red bill tipped with black. Females are gray below, with a pale line behind the eye.", "In the United States it is mainly a bird of southern Arizona, with most of its range in Mexico."],
  calhum: ["Males have a throat of separate magenta streaks. It is the smallest bird in the United States and Canada.", "It nests in the mountains of the Northwest, heads south through the Rockies in late summer, and winters in Mexico."],
  bubhum: ["Both sexes have a green throat, a buff belly, a reddish tail and a red bill tipped with black.", "It lives in southern Texas and eastern Mexico. Some spread along the Gulf Coast in fall and winter."],
  maghum1: ["It is large and dark. Males have a purple crown and a green throat, but often look black. It was called the Magnificent Hummingbird until 2017.", "In the United States it is found in the mountains of southeastern Arizona and nearby New Mexico. Its range continues south through Mexico."],
  vichum: ["It is clean white below, with a violet crown and a red bill. Males and females look alike.", "In the United States it is found mainly in southeastern Arizona. Most live in western Mexico."],
  buthum: ["It is one of the largest hummingbirds in the United States, with a long dark tail tipped white at the corners. Males have a blue throat.", "It lives along streams in the mountain canyons of southeastern Arizona, New Mexico and western Texas, and in Mexico."],
  luchum: ["It has a long, curved bill. Males have a wide magenta throat.", "It lives in dry canyons and desert slopes in western Texas, southeastern Arizona and Mexico, often near agaves."],
};
export const COMMON = Object.keys(ABOUT);

const mercator = (lat) => (Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * 180) / Math.PI;
const unmercator = (y) => (Math.atan(Math.exp((y * Math.PI) / 180)) * 360) / Math.PI - 90;
// Half-degree squares from 5 to 65 degrees north and 170 to 40 degrees west.
const WEST = -170, SOUTH = 5, ACROSS = 261, UP = 121;
const at = (x, y) => y * ACROSS + x;

// A month's reports per 1,000, blended with the squares around each one. Zero where there is too little to go on.
function shares(own, all, month) {
  const out = new Float32Array(ACROSS * UP);
  for (let y = 1; y < UP - 1; y++) for (let x = 1; x < ACROSS - 1; x++) {
    let n = 0, of = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const weight = dx || dy ? 0.25 : 1, i = at(x + dx, y + dy) * 12 + month;
      n += own[i] * weight; of += all[i] * weight;
    }
    // Fewer than 15 reports in 11 years can be one lost bird, so never more than "Uncommon".
    if (n >= 2 && of >= 100) out[at(x, y)] = Math.min((n / of) * 1000, n < 15 ? LEVELS[1][0] - 0.01 : Infinity);
  }
  return out;
}
const table = (rows) => {
  const out = new Float64Array(ACROSS * UP * 12);
  for (const [place, months] of Object.entries(rows)) {
    const [lat, lng] = place.split(",").map(Number), x = Math.round((lng - WEST) * 2), y = Math.round((lat - SOUTH) * 2);
    if (x >= 0 && x < ACROSS && y >= 0 && y < UP) months.forEach((n, m) => { out[at(x, y) * 12 + m] += n; });
  }
  return out;
};

// "April–October", "October–March and July", or "All year".
function runs(months) {
  if (months.every(Boolean)) return "All year";
  const found = [];
  for (let m = 0; m < 12; m++) if (months[m] && !months[(m + 11) % 12]) {
    let end = m;
    while (months[(end + 1) % 12]) end++;
    found.push(end === m ? MONTHS[m] : `${MONTHS[m]}–${MONTHS[end % 12]}`);
  }
  return found.join(" and ");
}

export async function speciesPages({ shared, page, footer, slug, feeders, land, inside, species, photos, birdLinks, json }) {
  const data = await json("/_build/species-months.json"), all = table(data.all), files = {}, cards = [];
  const areas = { ...land, ...feeders.outlines };
  // Which state or province each square is in.
  const owner = new Array(ACROSS * UP).fill("");
  for (const [area, rings] of Object.entries(feeders.outlines)) {
    if (!/^(US|CA)-/.test(area)) continue;
    const xs = rings.flat().map((p) => p[0]), ys = rings.flat().map((p) => p[1]);
    const [w, e, s, n] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    for (let y = Math.max(0, Math.ceil((s - SOUTH) * 2)); y < UP && SOUTH + y / 2 <= n; y++)
      for (let x = Math.max(0, Math.ceil((w - WEST) * 2)); x < ACROSS && WEST + x / 2 <= e; x++) if (inside(rings, WEST + x / 2, SOUTH + y / 2)) owner[at(x, y)] = area;
  }
  const sizes = {};
  for (const area of owner) if (area) sizes[area] = (sizes[area] ?? 0) + 1;

  for (const code of COMMON) {
    const bird = species.get(code), name = bird.name, plural = `${name}s`, own = table(data[code]), byMonth = MONTHS.map((_, m) => shares(own, all, m));
    const path = `species/${slug(name)}`, photo = photos[code];

    // Months in which it is regular in at least a small part of each state.
    const where = {};
    byMonth.forEach((share, m) => {
      const count = {}; // a few squares where it is regular, or one where it is common
      share.forEach((v, i) => {
        const area = owner[i], n = own[i * 12 + m];
        if (!area || v < LEVELS[1][0] || n < 10) return;
        count[area] = (count[area] ?? 0) + (v >= LEVELS[2][0] && n >= 30 ? 3 : 1);
      });
      for (const [area, n] of Object.entries(count)) if (n >= Math.max(1, Math.min(3, sizes[area] * 0.03))) (where[area] ??= new Array(12).fill(false))[m] = true;
    });
    const rows = Object.entries(where).map(([area, months]) => {
      const [country, part] = area.split("-");
      return { name: country === "US" ? STATES[part] : PROVINCES[part], state: country === "US" && part in STATES, us: country === "US", months: runs(months), strip: months };
    }).filter((row) => row.name && (row.months === "All year" || row.months.includes("–") || row.months.includes(" and "))).sort((a, b) => b.us - a.us || a.name.localeCompare(b.name));

    // Species of a few border mountains: half a degree is too coarse to say which state, so they get one line instead.
    const local = rows.length <= 3;
    const nearHere = MONTHS.map((_, m) => Object.entries(where).some(([area, months]) => area.startsWith("US-") && months[m] && rows.some((r) => r.name === STATES[area.slice(3)])));

    // The part of the world to show: wherever it is regular in some month.
    let [w, e, s, n] = [180, -180, 90, -90];
    byMonth.forEach((share) => share.forEach((v, i) => {
      if (v < LEVELS[1][0]) return;
      const x = WEST + (i % ACROSS) / 2, y = SOUTH + Math.floor(i / ACROSS) / 2;
      w = Math.min(w, x); e = Math.max(e, x); s = Math.min(s, y); n = Math.max(n, y);
    }));
    [w, e, s, n] = [w - 3, e + 3, mercator(Math.max(5, s - 2.5)), mercator(Math.min(64, n + 2.5))];
    const wide = Math.max(e - w, (n - s) * 1.15, 22), high = Math.max(n - s, wide / 1.5);
    const W = 960, H = Math.round((W * high) / wide), scale = W / wide, left = (w + e) / 2 - wide / 2, top = (s + n) / 2 + high / 2;
    const X = (lng) => (lng - left) * scale, Y = (lat) => (top - mercator(lat)) * scale;
    const outline = (rings) => { const p = new Path2D(); for (const ring of rings) { ring.forEach(([x, y], i) => p[i ? "lineTo" : "moveTo"](X(x), Y(y))); p.closePath(); } return p; };
    shared.sizes[code] = [W, H];
    const shapes = Object.values(areas).map(outline);
    const canvas = Object.assign(document.createElement("canvas"), { width: W, height: H }), g = canvas.getContext("2d");
    const layer = Object.assign(document.createElement("canvas"), { width: W, height: H }), lg = layer.getContext("2d");
    byMonth.forEach((share, m) => {
      const picture = lg.createImageData(W, H);
      for (let py = 0; py < H; py++) {
        const gy = (unmercator(top - (py + 0.5) / scale) - SOUTH) * 2, y0 = Math.floor(gy), fy = gy - y0;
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
      g.fillStyle = "#f7f6f1";
      for (const shape of shapes) g.fill(shape, "evenodd");
      g.save();
      const landOnly = new Path2D();
      for (const shape of shapes) landOnly.addPath(shape);
      g.clip(landOnly);
      g.drawImage(layer, 0, 0);
      g.restore();
      g.strokeStyle = "#8fa39c"; g.lineWidth = 0.9;
      for (const shape of shapes) g.stroke(shape);
      files[`${path}/${MONTHS[m].toLowerCase()}.webp`] = canvas.toDataURL("image/webp", 0.86);
    });

    const [looks, range] = ABOUT[code], states = rows.filter((r) => r.us), provinces = rows.filter((r) => !r.us);
    const busiest = byMonth.map((share, m) => [share.reduce((sum, v, i) => sum + (owner[i] && v >= LEVELS[1][0] ? 1 : 0), 0), m]).sort((a, b) => b[0] - a[0])[0][1];
    const picture = (m, extra) => `<img src="${MONTHS[m].toLowerCase()}.webp" alt="Map of where ${esc(plural)} are seen in ${MONTHS[m]}" width="${W}" height="${H}"${extra}>`;
    const links = birdLinks(bird).map(([text, url]) => `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(text)}</a>`).join(" ");
    files[`${path}/index.html`] = page({
      path: `${path}/index.html`, script: "species.js", versions: shared.versions[code], title: `${name} Map: Where and When to See Them`,
      description: `Month-by-month maps of where ${plural} are seen, with the best months in each state and how to recognize one.`,
      body: (up) => `<main id="main" style="--c:${COLORS[code]}">
${hero({
        trail: crumbs(up, [["Hummingbird species", `${up}species/`], [name]]), title: `${name} map: where and when to see them`,
        body: `<p class="lead">${esc(range)}</p>
<p>${esc(looks)}</p>
<p class="actions"><a class="cta" href="${up}#species=${code}">See recent sightings on the map</a></p>
<p class="links">Learn more: ${links}</p>`,
        art: photo ? `<figure class="portrait"><img src="${esc(photo[0])}" alt="${esc(name)}"><figcaption>Photo: <a href="${esc(photo[1])}" target="_blank" rel="noopener">${esc(photo[2])}, ${esc(photo[3])}</a></figcaption></figure>` : "",
      })}
<div class="wrap">
<section class="card lift">
<h2>Follow them through the year</h2>
<div class="months" role="group" aria-label="Month"><button id="play" class="play" type="button">Play the year</button>${MONTHS.map((month, m) => `<button type="button" data-month="${month.toLowerCase()}" aria-pressed="${m === busiest}" aria-label="${month}">${month.slice(0, 3)}</button>`).join("")}</div>
<figure class="month"><figcaption id="month-name" aria-live="polite">${MONTHS[busiest]}</figcaption>${picture(busiest, ' id="month-map"')}</figure>
<p class="key">${LEVELS.map(([, color, label]) => `<span><i style="background:rgb(${color})"></i>${label}</span>`).join(" ")}</p>
<p class="soft">Worked out from reports in 2015–2025, as a share of all birds reported there that month. Blank areas can also mean that few people report birds there.</p>
</section>
${local ? `<p class="best"><b>Best months in the United States:</b> ${runs(nearHere) === "All year" ? "all year" : runs(nearHere)}.</p>` : `
<h2>Best months by state</h2>
<p>When they are seen regularly in at least part of each state${provinces.length ? " or province" : ""}. Single birds can turn up elsewhere and at other times.</p>
${longList(rows.map((r) => [r.name, `<h3>${r.state ? `<a class="whole" href="${up}states/${slug(r.name)}/">${esc(r.name)}</a>` : esc(r.name)}</h3><span class="strip" aria-hidden="true">${r.strip.map((on, m) => `<i${on ? ' class="on"' : ""}>${MONTHS[m][0]}</i>`).join("")}</span><p>${r.months}</p>`]), "your state", provinces.length ? "states and provinces" : "states", "seasons")}`}

<h2>All twelve months</h2>
<div class="twelve">${MONTHS.map((month, m) => `<figure>${picture(m, ' loading="lazy"')}<figcaption>${month}</figcaption></figure>`).join("")}</div>

<h2>Meet the other hummingbirds</h2>
<ul class="near">${COMMON.filter((c) => c !== code).map((c) => `<li><a href="../${slug(species.get(c).name)}/">${mini(COLORS[c])}${esc(species.get(c).name)}</a></li>`).join("")}</ul>
${invitation(`${up}#species=${code}`, `Where are ${plural} right now?`, "The map shows recent sightings, reported by birdwatchers and refreshed through the day.", "See them on the map")}
</div>
</main>
${footer}`,
    });
    cards.push({ code, name, slug: slug(name), photo, range });
  }

  files["species/index.html"] = page({
    path: "species/index.html", title: "Hummingbird Species Maps: Where and When to See Each One",
    description: `Month-by-month maps for the ${COMMON.length} hummingbirds seen most in the United States, with the best months in each state and how to recognize them.`,
    body: (up) => `<main id="main">
${hero({
      trail: crumbs(up, [["Hummingbird species"]]), title: "Hummingbirds of the United States, month by month",
      body: `<p class="lead">Meet the ${COMMON.length} hummingbirds reported most. Pick one to follow it through the year and see when it reaches your state.</p>
<p class="actions"><a class="cta" href="${up}">See recent sightings on the map</a><a href="${up}states/">Arrival dates by state</a></p>`,
      art: flightArt(COMMON),
    })}
<div class="wrap">
<ul class="birds big lift">${cards.map((c) => `<li style="--c:${COLORS[c.code]}">${framed(c.code, c.photo, "")}<h2>${mini(COLORS[c.code])}<a class="whole" href="${c.slug}/">${esc(c.name)}</a></h2><p>${esc(c.range.split(". ")[0].replace(/\.$/, ""))}.</p>${c.photo ? `<p class="credit">Photo: <a href="${esc(c.photo[1])}" target="_blank" rel="noopener">${esc(c.photo[2])}, ${esc(c.photo[3])}</a></p>` : ""}</li>`).join("")}</ul>
<h2>Hummingbirds beyond the United States</h2>
<p>Month-by-month maps for the birds of other countries, region by region.</p>
${shared.regions(up)}
${invitation(up, "Which ones are near you?", "The map shows recent hummingbird sightings, reported by birdwatchers and refreshed through the day.", "See the sightings map")}
</div>
</main>
${footer}`,
  });
  return files;
}
