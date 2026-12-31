// Makes the pages about countries: one for each in English, and in Spanish, Portuguese or French where it is spoken, from tools/country-species.json,
// with the words in country-list.js (countries) and country-birds.js (birds). state-pages.html runs this; see make-state-pages.ps1.
// Canada has arrival dates, so its page is laid out differently. The smallest islands share a page.
import { COLORS } from "/birds.js";
import { day } from "/counties.js";
import { BANDS, datesAt, placeDates, stateFacts, YEAR_ROUND_COLOR } from "/feeders.js";
import { countryPage } from "/country-links.js";
import { WORDS as FRENCH } from "/words-fr.js";
import { bird as mini, BRAND, esc, flightArt, framed, hero, ICONS, invitation, LANGUAGES, longList, shape, stateArt } from "/_build/page-parts.js";
import { CANADIAN_CITIES, COUNTRIES, GROUPS, ISLANDS, PROVINCES, PROVINCES_FR } from "/_build/country-list.js";
import { TOLD, TOLD_FR, TOLD_PT } from "/_build/country-birds.js";
import { regionPages, speciesLink } from "/_build/region-pages.js";

const MONTHS = {
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  es: ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"],
  pt: ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"],
  fr: ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"],
};
const LETTERS = { en: "JFMAMJJASOND", es: "EFMAMJJASOND", pt: "JFMAMJJASOND", fr: "JFMAMJJASOND" };
const SHADES = [[201, 227, 214], [98, 176, 160], [18, 97, 92]];
// Where the shades change, by the most species any square has. Below nine there is too little to map.
const STEPS = [[45, 20, 40], [32, 15, 30], [18, 10, 20], [9, 5, 10]];
const PICAFLOR = new Set(["PE", "BO", "PY", "UY", "AR", "CL"]); // where that is the everyday word
const dayEs = (n) => new Date(2027, 0, n).toLocaleDateString("es", { month: "long", day: "numeric" });
const dayFr = (n) => { const at = new Date(2027, 0, n); return `${at.getDate() === 1 ? "1er" : at.getDate()} ${MONTHS.fr[at.getMonth()]}`; };
const capital = (text) => text[0].toUpperCase() + text.slice(1);

// `p` is the name of the place as it reads after "in" or "de"; in Portuguese and French, { name, in, of }.
const MONTH_MAPS = { en: "See month-by-month maps of the most common ones", es: "Ver mapas mes a mes de los más comunes", pt: "Ver mapas mês a mês dos mais comuns", fr: "Voir les cartes mois par mois des plus courants" };
const WORDS = {
  en: {
    title: (p) => `Hummingbirds in ${p}: Species, Where to See Them and When`, h1: (p) => `Hummingbirds in ${p}: which ones, where and when`,
    description: (p, all, only) => `Meet the ${all} hummingbirds of ${p}${only ? `, ${only === 1 ? "one" : only} of them found nowhere else` : ""}. Photos, ${all > 8 ? "the best places, " : ""}the months for each one, and how to attract them.`,
    lead: (p, all, only, lead) => `${all} kinds of hummingbirds are regularly reported in ${p}. ${lead}${only > 1 ? ` ${only} species live nowhere else.` : ""}`,
    town: "See which hummingbirds are near a town", placeholder: (p) => `A town in ${p}`, go: "Search the map", or: (p) => `Or see recent sightings across ${p}`,
    facts: (p) => ["Species regularly reported", `Found only in ${p}`, "When to see them"], always: "All year", seasons: "It depends on the month",
    where: "Where to see the most kinds", whereNote: "How many species are regularly reported in each area.",
    levels: (a, b) => [`Up to ${a - 1} species`, `${a} to ${b - 1}`, `${b} or more`], mapAlt: (p) => `Map of ${p} showing where the most hummingbird species are reported.`,
    mapNote: "Worked out from reports in 2015–2025. Blank areas have too few reports to say, and areas with some gaps are filled in from those around them. Places with more birdwatchers show more species.",
    cities: "Around the towns and cities", citiesNote: "Species regularly reported within about 75 km (45 miles), and the ones seen most.", kinds: (n) => `${n} species`, cityLink: "Recent sightings",
    up: "Feeders up all year", arrive: (n) => `Most arrive around ${day(n)}`,
    only: (n, p) => n === 1 ? `Found only in ${p}` : `${n} hummingbirds found only in ${p}`, onlyNote: "Species with only a handful of reports are left out.",
    mostly: (p) => `Almost only in ${p}`, mostlyNote: (p) => `Nearly every report comes from ${p}, though they also live just over a border.`,
    most: "The ones you are most likely to see", mostNote: "The most reported of the rest, starting with the most common.", all: "The hummingbirds you can see", allNote: "Starting with the most reported.",
    when: "When to see each one", whenNote: "Dark months are when each species is reported most, allowing for how many people are out watching. Many also move with the flowers or up and down the mountains, so ask locally too.",
    most3: (when) => `All year, most in ${when}`, few: "Rare: too few reports to tell the months", keys: ["Reported most", "Also reported"],
    north: "Visitors from the north", northNote: "These nest farther north, mostly in the United States and Canada, and join the birds that live here for part of the year.",
    find: "Find a species", start: "Start typing a name", showAll: (n) => `Show all ${n} species`, less: "Show fewer", found: "found", none: "No match. Check the spelling?",
    feed: "Attracting hummingbirds",
    care: { always: ["Keep a feeder up all year", "There is no season to wait for."], season: ["Follow the season", "In some areas hummingbirds stay all year, and in others most come for spring and summer. Search your town on the map for its dates."],
      mix: ["Mix it simply", "Mix one part plain white sugar with four parts water. Leave out dye, honey and sweeteners."], fresh: ["Keep it fresh", "Clean it and change the mix every two or three days, and daily in very hot weather."], plant: "Plant for them" },
    inviteTitle: (p) => `Who has been spotted in ${p}?`, inviteText: "The map shows recent hummingbird sightings, reported by birdwatchers and refreshed through the day.", inviteGo: "See the sightings map",
    photo: "Photo", and: " and ", trail: "Breadcrumb", countries: "Countries", near: "Nearby countries",
  },
  es: {
    title: (p, word) => `${word} de ${p}: especies, dónde verlos y en qué meses`, h1: (p, word) => `${word} de ${p}: cuáles son, dónde y cuándo verlos`,
    description: (p, all, only) => `Conoce ${all} colibríes de ${p}${only ? `, ${only === 1 ? "uno" : only} de ellos ${only === 1 ? "exclusivo" : "exclusivos"} del país` : ""}. Fotos, ${all > 8 ? "los mejores lugares, " : ""}los meses de cada uno y cómo atraerlos a tu jardín.`,
    lead: (p, all, only, lead, aka) => `En ${p} se registran con regularidad ${all} especies de colibríes${!aka ? "" : aka.startsWith("o ") ? ` ${aka}` : `, ${aka}`}. ${lead}${only > 1 ? ` ${only} especies no viven en ningún otro país.` : ""}`,
    town: "Descubre qué colibríes hay cerca de ti", placeholder: () => "Tu ciudad o pueblo", go: "Buscar", or: (p) => `O ve los avistamientos recientes en ${p}`,
    facts: (p) => ["Especies registradas con regularidad", `Exclusivas de ${p}`, "Cuándo verlos"], always: "Todo el año", seasons: "Depende del mes",
    where: "Dónde ver más especies", whereNote: "Cuántas especies se registran con regularidad en cada zona.",
    levels: (a, b) => [`Hasta ${a - 1} especies`, `De ${a} a ${b - 1}`, `${b} o más`], mapAlt: (p) => `Mapa de ${p} que muestra dónde se registran más especies de colibríes.`,
    mapNote: "Calculado con registros de 2015 a 2025. Las zonas en blanco tienen muy pocos registros, y los huecos pequeños se completan con las zonas vecinas. Donde hay más observadores de aves aparecen más especies.",
    cities: "Cerca de las ciudades", citiesNote: "Especies registradas con regularidad a unos 75 km a la redonda, y las más vistas.", kinds: (n) => `${n} especies`, cityLink: "Avistamientos recientes",
    up: "Bebederos todo el año", arrive: (n) => `Casi todos llegan hacia el ${dayEs(n)}`,
    only: (n, p) => n === 1 ? `Solo vive en ${p}` : `${n} colibríes que solo viven en ${p}`, onlyNote: "No se incluyen las especies con muy pocos registros.",
    mostly: (p) => `Casi exclusivos de ${p}`, mostlyNote: (p) => `Casi todos los registros son de ${p}, aunque también viven apenas al otro lado de una frontera.`,
    most: "Los que es más fácil ver", mostNote: "Las especies más registradas entre las demás, empezando por la más común.", all: "Los colibríes que puedes ver", allNote: "Empezando por el más registrado.",
    when: "Cuándo ver cada especie", whenNote: "Los meses oscuros son cuando más se registra cada especie, según cuántos observadores hay. Muchas también se mueven con la floración o suben y bajan de las montañas, así que conviene preguntar en cada lugar.",
    most3: (when) => `Todo el año, más en ${when}`, few: "Rara: muy pocos registros para saber los meses", keys: ["Más registros", "También se registra"],
    north: "Visitantes del norte", northNote: "Anidan más al norte, sobre todo en Estados Unidos y Canadá, y pasan parte del año con los colibríes que viven aquí.",
    find: "Busca una especie", start: "Escribe un nombre", showAll: (n) => `Ver las ${n} especies`, less: "Ver menos", found: "encontradas", none: "Sin resultados. ¿Está bien escrito?",
    feed: "Cómo atraer colibríes",
    care: { always: ["Deja el bebedero todo el año", "No hay que esperar una temporada."], season: ["Sigue la temporada", "En algunas zonas hay colibríes todo el año, y en otras casi todos llegan en primavera y verano. Busca tu ciudad en el mapa para ver las fechas."],
      mix: ["Prepara una mezcla sencilla", "Mezcla una parte de azúcar blanca con cuatro partes de agua. No uses colorante, miel ni endulzantes."], fresh: ["Mantenlo limpio", "Lávalo y cambia la mezcla cada dos o tres días, y a diario cuando haga mucho calor."], plant: "Siembra flores para ellos" },
    inviteTitle: (p) => `¿Qué colibríes se han visto en ${p}?`, inviteText: "El mapa muestra avistamientos recientes, registrados por observadores de aves y actualizados durante el día.", inviteGo: "Ver el mapa de avistamientos",
    photo: "Foto", and: " y ", trail: "Ruta", countries: "Países", near: "Otros países cercanos",
  },
  pt: {
    title: (p) => `Beija-flores ${p.of}: espécies, onde ver e em que meses`, h1: (p) => `Beija-flores ${p.of}: quais são, onde e quando ver`,
    description: (p, all, only) => `Conheça ${all} beija-flores ${p.of}${only ? `, ${only} ${only === 1 ? "exclusivo" : "exclusivos"} do país` : ""}. Fotos, os melhores lugares, os meses de cada um e como atraí-los para o seu jardim.`,
    lead: (p, all, only, lead) => `${capital(p.in)} são registradas com regularidade ${all} espécies de beija-flores, também chamados colibris. ${lead}${only > 1 ? ` ${only} espécies não vivem em nenhum outro país.` : ""}`,
    town: "Descubra quais beija-flores estão perto de você", placeholder: () => "Sua cidade", go: "Buscar", or: (p) => `Ou veja os avistamentos recentes ${p.in}`,
    facts: (p) => ["Espécies registradas com regularidade", `Exclusivas ${p.of}`, "Quando ver"], always: "O ano todo", seasons: "Depende do mês",
    where: "Onde ver mais espécies", whereNote: "Quantas espécies são registradas com regularidade em cada área.",
    levels: (a, b) => [`Até ${a - 1} espécies`, `De ${a} a ${b - 1}`, `${b} ou mais`], mapAlt: (p) => `Mapa ${p.of} mostrando onde são registradas mais espécies de beija-flores.`,
    mapNote: "Calculado com registros de 2015 a 2025. As áreas em branco têm poucos registros, e as pequenas lacunas são preenchidas com as áreas vizinhas. Onde há mais observadores de aves aparecem mais espécies.",
    cities: "Perto das cidades", citiesNote: "Espécies registradas com regularidade num raio de cerca de 75 km, e as mais vistas.", kinds: (n) => `${n} espécies`, cityLink: "Avistamentos recentes",
    up: "Bebedouros o ano todo", arrive: () => { throw new Error("no arrivals in Portuguese"); },
    only: (n, p) => n === 1 ? `Só vive ${p.in}` : `${n} beija-flores que só vivem ${p.in}`, onlyNote: "Espécies com muito poucos registros não estão incluídas.",
    mostly: (p) => `Quase exclusivos ${p.of}`, mostlyNote: (p) => `Quase todos os registros são ${p.of}, embora também vivam logo depois de uma fronteira.`,
    most: "Os mais fáceis de ver", mostNote: "As espécies mais registradas entre as demais, começando pela mais comum.", all: "Os beija-flores que você pode ver", allNote: "Começando pelo mais registrado.",
    when: "Quando ver cada espécie", whenNote: "Os meses escuros são aqueles em que cada espécie é mais registrada, levando em conta quantas pessoas estão observando. Muitas também se deslocam com as floradas ou sobem e descem as serras, então vale perguntar em cada lugar.",
    most3: (when) => `O ano todo, mais em ${when}`, few: "Rara: poucos registros para saber os meses", keys: ["Mais registros", "Também registrada"],
    north: "Visitantes do norte", northNote: "",
    find: "Busque uma espécie", start: "Digite um nome", showAll: (n) => `Ver as ${n} espécies`, less: "Ver menos", found: "encontradas", none: "Nada encontrado. Está escrito certo?",
    feed: "Como atrair beija-flores",
    care: { always: ["Deixe o bebedouro o ano todo", "Não é preciso esperar uma estação."], season: ["Siga a estação", "Em algumas áreas há beija-flores o ano todo, e em outras a maioria chega na primavera e no verão. Busque sua cidade no mapa."],
      mix: ["Faça uma mistura simples", "Misture uma parte de açúcar branco com quatro partes de água. Não use corante, mel nem adoçante."], fresh: ["Mantenha limpo", "Lave e troque a mistura a cada dois ou três dias, e todo dia quando fizer muito calor."], plant: "Plante flores para eles" },
    inviteTitle: (p) => `Quais beija-flores foram vistos ${p.in}?`, inviteText: "O mapa mostra avistamentos recentes, registrados por observadores de aves e atualizados ao longo do dia.", inviteGo: "Ver o mapa de avistamentos",
    photo: "Foto", and: " e ", trail: "Trilha", countries: "Países", near: "Países próximos", english: "Nome em inglês",
  },
  fr: {
    title: (p) => `Colibris ${p.of} : espèces, où et quand les voir`, h1: (p) => `Les colibris ${p.of} : lesquels, où et quand`,
    description: (p, all) => `Découvrez les ${all} colibris ${p.of} : photos, ${all > 8 ? "meilleurs endroits, " : ""}mois où les voir et conseils pour les attirer dans votre jardin.`,
    lead: (p, all, only, lead) => `${all} espèces de colibris sont régulièrement signalées ${p.in}. ${lead}`,
    town: "Voyez quels colibris sont près de chez vous", placeholder: () => "Votre ville", go: "Chercher", or: (p) => `Ou voyez les observations récentes ${p.in}`,
    facts: (p) => ["Espèces signalées régulièrement", `Uniquement ${p.in}`, "Quand les voir"], always: "Toute l'année", seasons: "Selon le mois",
    where: "Où voir le plus d'espèces", whereNote: "Nombre d'espèces régulièrement signalées dans chaque zone.",
    levels: (a, b) => [`Jusqu'à ${a - 1} espèces`, `De ${a} à ${b - 1}`, `${b} ou plus`], mapAlt: (p) => `Carte ${p.of} montrant où le plus d'espèces de colibris sont signalées.`,
    mapNote: "Calculé à partir des signalements de 2015 à 2025. Les zones vides en ont trop peu, et les petites lacunes sont comblées d'après les zones voisines. Là où il y a plus d'observateurs, plus d'espèces apparaissent.",
    cities: "Autour des villes", citiesNote: "Espèces régulièrement signalées dans un rayon d'environ 75 km, et les plus vues.", kinds: (n) => `${n} espèce${n > 1 ? "s" : ""}`, cityLink: "Observations récentes",
    up: "Abreuvoirs toute l'année", arrive: (n) => `La plupart arrivent vers le ${dayFr(n)}`,
    only: (n, p) => `${n} colibris qui ne vivent qu'${p.in}`, onlyNote: "", mostly: (p) => `Presque uniquement ${p.in}`, mostlyNote: () => "",
    most: "Les plus faciles à voir", mostNote: "En commençant par le plus signalé.", all: "Les colibris que vous pouvez voir", allNote: "En commençant par le plus signalé.",
    when: "Quand voir chaque espèce", whenNote: "Les mois foncés sont ceux où chaque espèce est le plus signalée, compte tenu du nombre d'observateurs. Beaucoup se déplacent aussi avec les floraisons, renseignez-vous donc sur place.",
    most3: (when) => `Toute l'année, surtout ${when}`, few: "Rare : trop peu de signalements pour connaître les mois", keys: ["Surtout signalée", "Aussi signalée"],
    north: "Visiteurs du nord", northNote: "",
    find: "Chercher une espèce", start: "Tapez un nom", showAll: (n) => `Voir les ${n} espèces`, less: "En voir moins", found: "trouvées", none: "Aucun résultat. Est-ce bien écrit ?",
    feed: "Attirer les colibris",
    care: { always: ["Gardez un abreuvoir toute l'année", "Il n'y a pas de saison à attendre."], season: ["Suivez la saison", "Cherchez votre ville sur la carte pour voir ses dates."],
      mix: ["Un mélange tout simple", "Mélangez une part de sucre blanc et quatre parts d'eau. Pas de colorant, de miel ni d'édulcorant."], fresh: ["Gardez-le propre", "Lavez-le et changez le mélange tous les deux ou trois jours, et chaque jour par forte chaleur."], plant: "Plantez des fleurs pour eux" },
    inviteTitle: (p) => `Quels colibris a-t-on vus ${p.in} ?`, inviteText: "La carte montre les observations récentes, signalées par des ornithologues amateurs et mises à jour au fil de la journée.", inviteGo: "Voir la carte des observations",
    photo: "Photo\u00a0", and: " et ", trail: "Fil d'Ariane", countries: "Pays", near: "Ailleurs en français",
  },
};
const LIST = { en: "countries/", es: "es/paises/", fr: "fr/pays/" }; // Portuguese has only Brazil, so no list
const FOOTERS = {
  pt: `<footer><div class="wrap">
  <p>Calculado com dados do eBird no <a href="https://doi.org/10.15468/aomfnb" target="_blank" rel="noopener">GBIF</a>.</p>
  <details><summary>De onde vêm estes dados</summary>
  <p>São cálculos nossos a partir do <a href="https://doi.org/10.15468/aomfnb" target="_blank" rel="noopener">eBird Observation Dataset</a>, Cornell Lab of Ornithology (<a href="https://creativecommons.org/licenses/by/4.0/deed.pt-br" target="_blank" rel="noopener">CC BY 4.0</a>), baixado do GBIF: GBIF.org (28 de dezembro de 2026) GBIF Occurrence Download <a href="https://doi.org/10.15468/dl.7j42hk" target="_blank" rel="noopener">https://doi.org/10.15468/dl.7j42hk</a>. Nomes em português: taxonomia do eBird.</p>
  <p>Este site não é afiliado ao eBird nem ao Cornell Lab of Ornithology, nem tem o apoio deles. Contornos: Natural Earth.</p>
  </details>
</div></footer>`,
  fr: `<footer><div class="wrap">
  <p>Calculé à partir des données d'eBird sur <a href="https://doi.org/10.15468/aomfnb" target="_blank" rel="noopener">GBIF</a>.</p>
  <details><summary>D'où viennent ces données</summary>
  <p>Ce sont des calculs de notre part à partir de l'<a href="https://doi.org/10.15468/aomfnb" target="_blank" rel="noopener">eBird Observation Dataset</a>, Cornell Lab of Ornithology (<a href="https://creativecommons.org/licenses/by/4.0/deed.fr" target="_blank" rel="noopener">CC BY 4.0</a>), téléchargé de GBIF : GBIF.org (28 décembre 2026) GBIF Occurrence Download <a href="https://doi.org/10.15468/dl.6gh4sz" target="_blank" rel="noopener">https://doi.org/10.15468/dl.6gh4sz</a> et <a href="https://doi.org/10.15468/dl.7j42hk" target="_blank" rel="noopener">https://doi.org/10.15468/dl.7j42hk</a>. Noms français : taxonomie d'eBird. Au Canada, le moment de retirer les abreuvoirs vient de <a href="https://www.birdzilla.com/learn/when-hummingbirds-arrive-leave-by-states/" target="_blank" rel="noopener">BirdZilla</a>.</p>
  <p>Ce site n'est ni affilié à eBird ou au Cornell Lab of Ornithology, ni approuvé par eux. Contours : Natural Earth.</p>
  </details>
</div></footer>`,
  es: `<footer><div class="wrap">
  <p>Calculado con datos de eBird en <a href="https://doi.org/10.15468/aomfnb" target="_blank" rel="noopener">GBIF</a>.</p>
  <details><summary>De dónde vienen estos datos</summary>
  <p>Son cálculos nuestros a partir del <a href="https://doi.org/10.15468/aomfnb" target="_blank" rel="noopener">eBird Observation Dataset</a>, Cornell Lab of Ornithology (<a href="https://creativecommons.org/licenses/by/4.0/deed.es" target="_blank" rel="noopener">CC BY 4.0</a>), descargado de GBIF: GBIF.org (28 de diciembre de 2026) GBIF Occurrence Download <a href="https://doi.org/10.15468/dl.7j42hk" target="_blank" rel="noopener">https://doi.org/10.15468/dl.7j42hk</a>. Nombres en español: taxonomía de eBird.</p>
  <p>Este sitio no está afiliado a eBird ni al Cornell Lab of Ornithology, ni cuenta con su respaldo. Contornos: Natural Earth.</p>
  </details>
</div></footer>`,
};
// The place as the texts in WORDS want it, its name alone, and the pages it has: { en: "countries/peru/", es: "es/peru/" }.
const placeIn = (c, lang) => c[lang] ?? c.name[lang === "es" ? 1 : 0];
const bare = (c, lang) => c[lang]?.name ?? capital(placeIn(c, lang).replace(/^the /, ""));
const pagesOf = (c) => ({ ...(c.name[0] && { en: `countries/${c.slug[0]}/` }), ...(c.name[1] && { es: `es/${c.slug[1]}/` }), ...(c.pt && { pt: `pt/${c.pt.slug}/` }), ...(c.fr && { fr: `fr/${c.fr.slug}/` }) });
const CANADA = { en: "countries/canada/", fr: "fr/canada/" };
// "Map / Countries / Peru", with links to the same page in other languages.
const trailOf = (up, lang, steps, versions = {}) => {
  const others = Object.entries(versions).filter(([l]) => l !== lang).map(([l, folder]) => `<a class="lang" href="${up}${folder}" lang="${l}" hreflang="${l}">${LANGUAGES[l]}</a>`).join("");
  return `<nav class="crumbs with-lang" aria-label="${WORDS[lang].trail}"><span><a href="${up}${lang === "en" ? "" : `${lang}/`}">${BRAND[lang]}</a>${steps.map(([text, href]) => ` / ${href ? `<a href="${up}${href}">${esc(text)}</a>` : esc(text)}`).join("")}</span>${others && `<span class="langs">${others}</span>`}</nav>`;
};

const mercator = (lat) => (Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * 180) / Math.PI;
const unmercator = (y) => (Math.atan(Math.exp((y * Math.PI) / 180)) * 360) / Math.PI - 90;
const sum = (list) => list.reduce((a, b) => a + b, 0);
const kilometers = (a, b, c, d) => 111.2 * Math.hypot(a - c, (b - d) * Math.cos((((a + c) / 2) * Math.PI) / 180));

function runs(on, lang) {
  const names = MONTHS[lang], found = [];
  if (on.every(Boolean)) return WORDS[lang].always;
  for (let m = 0; m < 12; m++) if (on[m] && !on[(m + 11) % 12]) {
    let end = m;
    while (on[(end + 1) % 12]) end++;
    found.push(end === m ? names[m] : `${names[m]}–${names[end % 12]}`);
  }
  return found.join(WORDS[lang].and);
}
// "August–May", or for birds that are always there, the part of the year with the most reports if it stands out.
function season(s, lang) {
  if (s.total < 300) return WORDS[lang].few;
  if (!s.on.every(Boolean)) return capital(runs(s.on, lang));
  const text = runs(s.best, lang), months = s.best.filter(Boolean).length;
  return months <= 7 && !text.includes(WORDS[lang].and) ? WORDS[lang].most3(text) : WORDS[lang].always;
}
const strip = (s, lang) => s.total < 300 ? "" : `<span class="strip" aria-hidden="true">${s.on.map((on, m) => `<i${on ? ` class="${s.best[m] ? "on" : "some"}"` : ""}>${LETTERS[lang][m]}</i>`).join("")}</span>`;

// A country's species, most reported first, without those seen fewer than `least` times in 11 years.
function speciesOf(reports, least = 20) {
  const monthly = (code) => MONTHS.en.map((_, m) => sum(Object.values(reports[code]).map((months) => months[m])));
  const all = monthly("all");
  return Object.keys(reports).filter((code) => code !== "all").map((code) => {
    const months = monthly(code), share = months.map((n, m) => n / Math.max(1, all[m])), peak = Math.max(...share);
    const on = share.map((v, m) => v >= peak * 0.1 && months[m] >= 2);
    // Birds missing in a single month are taken to be there: that is a gap in the reports, not a journey.
    return { code, total: sum(months), on: on.filter(Boolean).length >= 11 ? on.map(() => true) : on, best: sum(months) < 2000 ? on.map(() => true) : share.map((v) => v >= peak * 0.7) }; // in scarcer birds one trip can make a month stand out
  }).filter((s) => s.total >= least).sort((a, b) => b.total - a.total);
}

// How many species are regular in each half-degree square with enough reports to judge.
function richness(reports) {
  const count = new Map();
  for (const [cell, months] of Object.entries(reports.all)) if (sum(months) >= 200) count.set(cell, Object.entries(reports).filter(([code, cells]) => code !== "all" && cells[cell] && sum(cells[cell]) >= 4).length);
  const most = Math.max(0, ...count.values());
  // Small gaps, and squares shared with another country, take the average of three or more squares around them.
  for (let turn = 0; turn < 2; turn++) {
    const around = new Map();
    for (const [cell, v] of count) {
      const [lat, lng] = cell.split(",").map(Number);
      for (const dy of [-0.5, 0, 0.5]) for (const dx of [-0.5, 0, 0.5]) { const next = `${lat + dy},${lng + dx}`; if (!count.has(next)) around.set(next, [...(around.get(next) ?? []), v]); }
    }
    for (const [cell, list] of around) if (list.length >= 3) count.set(cell, sum(list) / list.length);
  }
  return { count, most };
}
function shadeByCount(count, [a, b]) {
  return (lng, lat) => {
    const gx = lng * 2, gy = lat * 2, x0 = Math.floor(gx), y0 = Math.floor(gy), fx = gx - x0, fy = gy - y0;
    let value = 0, weight = 0;
    for (const [dx, dy, share] of [[0, 0, (1 - fx) * (1 - fy)], [1, 0, fx * (1 - fy)], [0, 1, (1 - fx) * fy], [1, 1, fx * fy]]) {
      const v = count.get(`${(y0 + dy) / 2},${(x0 + dx) / 2}`);
      if (v !== undefined) { value += v * share; weight += share; }
    }
    if (weight < 0.35 || value / weight < 0.5) return null;
    return SHADES[value / weight >= b ? 2 : value / weight >= a ? 1 : 0];
  };
}

// A country as a picture, colored by `shade`. Town names are placed on it by the page: see `label`.
function draw(own, others, shade, { step = 1, clip = null } = {}) {
  const points = own.flat().filter(([, y]) => !clip || y <= clip), xs = points.map((p) => p[0]), ys = points.map((p) => mercator(p[1]));
  let [w, e, s, n] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const edge = Math.max(0.12, Math.min(0.8, (e - w) * 0.03));
  w -= edge; e += edge; s -= edge; n += edge;
  const more = Math.max(0, (n - s) * 0.8 - (e - w)) / 2; // tall countries get some sea on both sides, for the names
  w -= more; e += more;
  const high = Math.max(0, (e - w) / 2.4 - (n - s)) / 2;
  s -= high; n += high;
  const tall = n - s > (e - w) * 0.95, W = tall ? 960 : 1200, scale = W / (e - w), H = Math.round((n - s) * scale), X = (lng) => (lng - w) * scale, Y = (lat) => (n - mercator(lat)) * scale;
  const make = () => { const c = Object.assign(document.createElement("canvas"), { width: W, height: H }); return [c, c.getContext("2d")]; };
  const [canvas, g] = make(), [layer, lg] = make();
  for (let py = 0; py < H; py += step) {
    const lat = unmercator(n - (py + step / 2) / scale);
    for (let px = 0; px < W; px += step) {
      const color = shade(w + (px + step / 2) / scale, lat);
      if (color) { lg.fillStyle = `rgb(${color})`; lg.fillRect(px, py, step, step); }
    }
  }
  const outline = (rings) => { const p = new Path2D(); for (const ring of rings) { ring.forEach(([x, y], i) => p[i ? "lineTo" : "moveTo"](X(x), Y(y))); p.closePath(); } return p; };
  g.fillStyle = "#dfe9ee"; g.fillRect(0, 0, W, H);
  for (const rings of others) {
    const near = rings.filter((ring) => ring.some(([x, y]) => x > w - 8 && x < e + 8 && mercator(y) > s - 8 && mercator(y) < n + 8));
    if (!near.length) continue;
    const land = outline(near); g.fillStyle = "#eceeea"; g.fill(land, "evenodd"); g.strokeStyle = "#c3cec9"; g.lineWidth = 1; g.stroke(land);
  }
  const land = outline(own);
  g.fillStyle = "#fbfaf5"; g.fill(land, "evenodd");
  g.save(); g.clip(land, "evenodd"); g.drawImage(layer, 0, 0); g.restore();
  g.strokeStyle = "#5f7a72"; g.lineWidth = 1.6; g.stroke(land);
  return { data: canvas.toDataURL("image/webp", 0.86), W, H, wide: tall ? 620 : 960, at: (lat, lng) => [X(lng) / W, Y(lat) / H] };
}

// Names of towns on a map, each on whichever side has room at full size. On phones fewer fit, and the rest keep only on wide screens.
const pen = document.createElement("canvas").getContext("2d");
function label(map, towns) {
  const lay = (width, size) => {
    pen.font = `700 ${size}px "Segoe UI", sans-serif`;
    const height = (width * map.H) / map.W, taken = towns.map(({ lat, lng }) => { const [x, y] = map.at(lat, lng); return [x * width - 5, y * height - 5, x * width + 5, y * height + 5]; });
    return (town, sides) => {
      const [fx, fy] = map.at(town.lat, town.lng), x = fx * width, y = fy * height, long = pen.measureText(town.text).width + 4, half = size * 0.62;
      for (const side of sides) {
        const box = { right: [x + 7, y - half, x + 9 + long, y + half], left: [x - 9 - long, y - half, x - 7, y + half], up: [x - long / 2, y - 7 - 2 * half, x + long / 2, y - 7], down: [x - long / 2, y + 7, x + long / 2, y + 7 + 2 * half] }[side];
        if (box[0] < 2 || box[2] > width - 2 || box[1] < 2 || box[3] > height - 2) continue;
        if (taken.some((t) => box[0] < t[2] && box[2] > t[0] && box[1] < t[3] && box[3] > t[1])) continue;
        taken.push(box);
        return side;
      }
      return null;
    };
  };
  const full = lay(map.wide, 14), phone = lay(Math.min(map.wide, 310), 11);
  return towns.map((town) => {
    const side = full(town, ["right", "left", "up", "down"]), kept = side && phone(town, [side]);
    const [x, y] = map.at(town.lat, town.lng);
    return `<span class="${side ?? "bare"}${kept ? "" : " minor"}" style="left:${(x * 100).toFixed(1)}%;top:${(y * 100).toFixed(1)}%" aria-hidden="true"><b>${esc(town.text)}</b></span>`;
  }).join("");
}

export async function countryPages({ page, footer, slug, feeders, land, birds, photos, json, about, birdLinks, common, shared, all }) {
  const [data, regions, towns, ...local] = await Promise.all([json("/_build/country-species.json"), json("/regions.json"), json("/towns.json"), json("/names-es.json"), json("/names-pt.json"), json("/names-fr.json")]);
  const names = { es: local[0], pt: local[1], fr: local[2] };
  const files = {}, boxes = new Map(regions.flatMap((g) => g.countries.map(([code, , box]) => [code, box])));
  const english = new Map(birds.map((b) => [b.code, b.name]));
  const color = new Map(birds.map((b, i) => [b.code, COLORS[b.code] || `hsl(${Math.round((i * 137.5) % 360)} ${[75, 55, 85][i % 3]}% ${[38, 50, 30][(i >> 1) % 3]}%)`])); // as on the map
  const nameIn = (country) => (code, lang) => names[lang]?.[country]?.[code] ?? names[lang]?.[lang][code] ?? english.get(code);
  const view = ([w, s, e, n]) => `#map=${Math.max(2.5, Math.min(10, Math.log2(360 / Math.max(e - w, (n - s) * 1.6)) + 0.6)).toFixed(1)}/${((s + n) / 2).toFixed(2)}/${((w + e) / 2).toFixed(2)}`;
  // Far-off islands such as Galápagos and Easter Island, where there are no hummingbirds, would shrink the rest.
  const outlineOf = (code) => {
    const [w, s, e, n] = boxes.get(code), rings = feeders.outlines[code] ?? land[code] ?? land.FR;
    return rings.filter((ring) => ring.some(([x, y]) => x > w - 0.6 && x < e + 0.6 && y > s - 0.6 && y < n + 0.6));
  };
  const everywhere = Object.entries({ ...land, ...feeders.outlines });
  const town = (code, text, area = code) => {
    const [en, es, lat, lng] = text.split("|");
    if (lat) return { en, es: es || en, lat: Number(lat), lng: Number(lng) };
    const found = towns.towns.find(([name, a]) => name === en && towns.areas[a] === area);
    if (!found) throw new Error(`No town ${en} in ${area}`);
    return { en, es: es || en, lat: found[2], lng: found[3] };
  };
  const undescribed = new Set();
  const told = (code, lang) => { if (!TOLD[code]) undescribed.add(code); const text = { pt: TOLD_PT, fr: TOLD_FR }[lang]; if (text && !text[code]) undescribed.add(`${code} (${lang})`); return text ? text[code] : TOLD[code]?.[lang === "es" ? 1 : 0] ?? ""; };
  const care = (t, seasonal, plants) => `<ul class="care">${[seasonal ? t.care.season : t.care.always, t.care.mix, t.care.fresh, [t.care.plant, plants]].map(([title, text], i) => `<li><b>${esc(title)}</b>${i === 1 ? '<span class="mix" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>' : ""}${esc(text)}</li>`).join("")}</ul>`;
  const credit = (photo, word) => photo ? `<p class="credit">${word}: <a href="${esc(photo[1])}" target="_blank" rel="noopener">${esc(photo[2])}, ${esc(photo[3])}</a></p>` : "";
  const folderOf = (code, lang) => pagesOf(COUNTRIES[code])[lang];
  const made = {}; // for the lists of countries
  const shown = {}, listing = {}; // the birds on each country's page, and all its species, for region-pages.js

  for (const [code, c] of Object.entries(COUNTRIES)) {
    const reports = data[code], kinds = speciesOf(reports), name = nameIn(code), own = outlineOf(code);
    const listed = (codes) => kinds.filter((s) => (codes ?? "").split(" ").includes(s.code));
    const only = listed(c.only), mostly = listed(c.mostly);
    // Birds with nearly all their reports here have to be named in country-list.js one way or the other.
    const unsaid = kinds.filter((s) => s.total >= 50 && s.total >= 0.985 * data.everywhere[s.code] && !only.includes(s) && !mostly.includes(s));
    if (unsaid.length) throw new Error(`${code}: only or mostly here? ${unsaid.map((s) => s.code)}`);
    const rest = kinds.filter((s) => !only.includes(s) && !mostly.includes(s)).slice(0, c.most ?? 6);
    const visitors = c.group === 3 ? [] : kinds.filter((s) => s.total >= 500 && ["rthhum", "rufhum", "calhum"].includes(s.code));
    const { count, most } = richness(reports), steps = STEPS.find(([from]) => most >= from)?.slice(1);
    const cities = c.cities.map((text) => {
      const at = town(code, text), near = Object.keys(reports.all).filter((cell) => { const [y, x] = cell.split(",").map(Number); return kilometers(at.lat, at.lng, y, x) <= 75; });
      const seen = kinds.map((s) => [s.code, sum(near.map((cell) => sum(reports[s.code][cell] ?? [0])))]).filter(([, n]) => n >= Math.min(20, kinds.length * 2)).sort((a, b) => b[1] - a[1]);
      return { ...at, count: seen.length, reports: sum(seen.map(([, n]) => n)), first: seen.slice(0, 4).map(([code]) => code), dates: placeDates(feeders, at) };
    }).filter((city) => city.count && (kinds.length < 10 || city.reports >= 300)); // with fewer reports the number says little
    const seasonal = cities.some(({ dates }) => dates && !dates.yearRound);
    const map = steps && draw(own, everywhere.filter(([area]) => area !== code).map(([, rings]) => rings), shadeByCount(count, steps));
    const versions = pagesOf(c), langs = Object.keys(versions), pictureAt = `${versions[langs[0]]}map.webp`;
    if (map) files[pictureAt] = map.data;
    made[code] = { kinds: kinds.length, only: only.length, own };
    listing[code] = kinds;
    shown[code] = [...only, ...mostly, ...rest].map((s) => s.code);

    for (const lang of langs) {
      // Birds are also named in the other language: English, or on the English page the one spoken there.
      const t = WORDS[lang], k = lang === "es" ? 1 : 0, p = placeIn(c, lang), title = bare(c, lang), path = `${versions[lang]}index.html`, other = lang === "en" ? langs[1] : "en", city = (at) => at[lang] ?? at.en;
      const word = PICAFLOR.has(code) ? "Colibríes o picaflores" : "Colibríes", also = (bird) => other ? `<p class="also" lang="${other}">${esc(name(bird, other))}</p>` : "";
      const official = lang === "en" || lang === "es" ? title : new Intl.DisplayNames([lang], { type: "region" }).of(code); // as the map calls it
      const lead = c[lang]?.lead ?? c.lead[k], flowers = c[lang]?.flowers ?? c.flowers[k];
      const cards = (list, up, home) => `<ul class="birds told">${list.map(({ code: bird }) => { const photo = photos[bird]; return `<li style="--c:${color.get(bird)}">${framed(bird, photo, name(bird, lang))}<h3>${mini(color.get(bird))}<a class="whole" href="${home}#species=${bird}&amp;in=${code}">${esc(name(bird, lang))}</a></h3>${also(bird)}<p>${esc(told(bird, lang))}</p>${credit(photo, t.photo)}</li>`; }).join("")}</ul>`;
      const near = Object.keys(COUNTRIES).filter((n) => n !== code && (lang === "fr" || COUNTRIES[n].group === c.group) && folderOf(n, lang));
      files[path] = page({
        path, lang, versions: langs.length > 1 ? versions : null, species: speciesLink(code, lang), title: t.title(p, word), description: t.description(p, kinds.length, only.length),
        body: (up) => {
          const home = lang === "en" ? up : `${up}${lang}/`, here = `${home}${view(boxes.get(code))}`;
          return `<main id="main">
${hero({
            // The French islands share a page in English.
            trail: trailOf(up, lang, [...(LIST[lang] ? [[t.countries, LIST[lang]]] : []), [title]], versions.en ? versions : { ...versions, en: "countries/caribbean-islands/" }),
            title: t.h1(p, word),
            body: `<p class="lead">${esc(t.lead(p, kinds.length, only.length, lead, c.aka))}</p>
<form class="town" action="${home}" data-near="${esc(official)}" data-plain="1"><label for="town">${esc(t.town)}</label>
<div><input id="town" type="search" placeholder="${esc(t.placeholder(p))}" autocomplete="off" enterkeyhint="search"><button class="cta" type="submit">${esc(t.go)}</button></div></form>
<p class="or"><a href="${here}">${esc(t.or(p))}</a></p>`,
            art: stateArt(own, c.art ?? rest.slice(0, 4).map((s) => s.code), color),
          })}
<div class="wrap">
<dl class="facts">${[[ICONS.bird, String(kinds.length)], [ICONS.bird, String(only.length)], [ICONS.feeder, kinds.some((s) => s.on.every(Boolean)) ? t.always : t.seasons]].map(([icon, value], i) => i === 1 && !only.length ? "" : `<div><dt>${icon}${esc(t.facts(p)[i])}</dt><dd>${esc(value)}</dd></div>`).join("")}</dl>
${map ? `
<section class="card">
<h2>${esc(t.where)}</h2>
<p class="soft">${esc(t.whereNote)}</p>
<div class="places" style="max-width:${map.wide}px"><img src="${up}${pictureAt}" alt="${esc(t.mapAlt(p))}" width="${map.W}" height="${map.H}">${label(map, cities.map((at) => ({ text: city(at), lat: at.lat, lng: at.lng })))}</div>
<p class="key">${SHADES.map((rgb, i) => `<span><i style="background:rgb(${rgb})"></i>${esc(t.levels(...steps)[i])}</span>`).join(" ")}</p>
<p class="soft">${esc(t.mapNote)}</p>
</section>
` : ""}
${only.length ? `<h2>${esc(t.only(only.length, p))}</h2>
<p class="soft">${esc(t.onlyNote)}</p>
${cards(only, up, home)}
` : ""}${mostly.length ? `<h2>${esc(t.mostly(p))}</h2>
<p class="soft">${esc(t.mostlyNote(p))}</p>
${cards(mostly, up, home)}
` : ""}
<h2>${esc(only.length || mostly.length || kinds.length > rest.length ? t.most : t.all)}</h2>
<p class="soft">${esc(only.length || mostly.length ? t.mostNote : t.allNote)}</p>
${cards(rest, up, home)}

<h2>${esc(t.cities)}</h2>
<p class="soft">${esc(t.citiesNote)}</p>
<ul class="cities">${cities.map((at) => `<li><h3>${esc(city(at))}</h3><p class="many">${esc(t.kinds(at.count))}</p><ul>${at.first.map((bird) => `<li>${mini(color.get(bird))}${esc(name(bird, lang))}</li>`).join("")}</ul>${seasonal && at.dates ? `<p class="soft">${esc(at.dates.yearRound ? t.up : t.arrive(at.dates.usual))}</p>` : ""}<a class="whole go" href="${home}#map=9/${at.lat}/${at.lng}" aria-label="${esc(`${t.cityLink}: ${city(at)}`)}">${esc(t.cityLink)}</a></li>`).join("")}</ul>

<h2>${esc(t.when)}</h2>
<p>${esc(t.whenNote)}</p>
<p><a href="${up}${speciesLink(code, lang)}">${esc(MONTH_MAPS[lang])}</a></p>
<p class="key"><span><i style="background:#12615c"></i>${esc(t.keys[0])}</span> <span><i style="background:#9cccbf"></i>${esc(t.keys[1])}</span></p>
${longList(kinds.map((s) => [`${name(s.code, lang)} ${other ? name(s.code, other) : ""}`, `<h3><a class="whole" href="${home}#species=${s.code}&amp;in=${code}">${esc(name(s.code, lang))}</a></h3>${other ? `<small lang="${other}">${esc(name(s.code, other))}</small>` : ""}${strip(s, lang)}<p>${esc(season(s, lang))}</p>`]), "", "", "seasons",
    { find: t.find, start: t.start, all: t.showAll(kinds.length), less: t.less, found: t.found, none: t.none })}
${visitors.length ? `
<h2>${esc(t.north)}</h2>
<p>${esc(t.northNote)}</p>
<ul class="near">${visitors.map((s) => `<li><a href="${up}species/${slug(english.get(s.code))}/"${lang === "en" ? "" : ' hreflang="en"'}>${mini(color.get(s.code))}<span>${esc(name(s.code, lang))}<small>${esc(season(s, lang))}</small></span></a></li>`).join("")}</ul>
` : ""}
<h2>${esc(t.feed)}</h2>
${care(t, seasonal, flowers)}
${near.length ? `
<h2>${esc(t.near)}</h2>
<ul class="near">${lang === "fr" ? `<li><a href="${up}${CANADA.fr}"><svg viewBox="0 0 60 44" aria-hidden="true"><path d="${shape(canada().filter((ring) => ring.length > 60), 60, 44)}"/></svg>Canada</a></li>` : ""}${near.map((n) => `<li><a href="${up}${folderOf(n, lang)}"><svg viewBox="0 0 60 44" aria-hidden="true"><path d="${shape(outlineOf(n), 60, 44)}"/></svg>${esc(bare(COUNTRIES[n], lang))}</a></li>`).join("")}</ul>` : ""}
${invitation(here, t.inviteTitle(p), t.inviteText, t.inviteGo)}
</div>
</main>
${FOOTERS[lang] ?? footer}`;
        },
      });
    }
  }

  canadaPages();
  islandsPage();
  listPages();
  if (all) Object.assign(files, await regionPages({
    page, slug, everywhere, photos, json, birdLinks, birds, color, names, english, data, shown, told, season, strip, trailOf, outlineOf, common, shared, kinds: listing, months: MONTHS, footers: { en: footer, ...FOOTERS },
    folder: (code, lang) => code === "XX" ? (lang === "en" ? "countries/caribbean-islands/" : undefined) : code === "CA" ? CANADA[lang] : folderOf(code, lang),
    countryName: (code, lang) => { const own = COUNTRIES[code]?.[lang]?.name ?? COUNTRIES[code]?.name[{ en: 0, es: 1 }[lang]]; return own ? capital(own.replace(/^the /, "")) : new Intl.DisplayNames([lang], { type: "region" }).of(code); },
  }));
  if (undescribed.size) throw new Error(`Describe these in country-birds.js: ${[...undescribed].join(" ")}`);
  // The map links to these pages: its list has to match.
  for (const [code, versions] of [["CA", CANADA], ...Object.entries(COUNTRIES).map(([code, c]) => [code, pagesOf(c)])]) for (const [lang, folder] of Object.entries(versions)) {
    if (countryPage(code, lang)?.href !== folder) throw new Error(`country-links.js: ${code} in ${lang} should be ${folder}`);
  }
  return files;

  function canada() { return Object.entries(feeders.outlines).filter(([area]) => area.startsWith("CA-")).flatMap(([, rings]) => rings); }

  // Canada: when they arrive, by province and town, in English and French.
  function canadaPages() {
    const kinds = speciesOf(data.CA, 500);
    const seen = (cell) => ["rthhum", "rufhum", "calhum", "bkchum", "annhum"].reduce((n, code) => n + sum(data.CA[code]?.[cell] ?? [0]), 0) >= 4;
    const cells = Object.keys(data.CA.all).filter(seen).map((cell) => cell.split(",").map(Number));
    const provinces = Object.entries(PROVINCES).map(([code, name]) => {
      const rings = feeders.outlines[`CA-${code}`];
      const here = cells.filter(([lat, lng]) => insideAny(rings, lng, lat)).map(([lat, lng]) => datesAt(feeders.dates, lng, lat)).filter((d) => d.shown > 0.3);
      const dated = here.filter((d) => !d.yearRound), sorted = (key) => dated.map((d) => Math.round(d[key])).sort((a, b) => a - b);
      const span = (key) => { const list = sorted(key); return [list[Math.floor(list.length * 0.1)], list[Math.ceil(list.length * 0.9) - 1]]; };
      const middle = sorted("out")[Math.floor(dated.length / 2)];
      return { code, name, rings, out: span("out"), usual: span("usual"), first: sorted("usual")[Math.floor(dated.length / 2)], down: stateFacts(code, "CA").takeDown, coast: here.length > dated.length, color: BANDS.find(({ until }) => middle <= dayNumber(until)).color };
    });
    const cities = CANADIAN_CITIES.map(([name, area]) => {
      const at = town("CA", name, `CA-${area}`), dates = placeDates(feeders, at), near = Object.keys(data.CA.all).filter((cell) => { const [y, x] = cell.split(",").map(Number); return kilometers(at.lat, at.lng, y, x) <= 75; });
      const birds = kinds.map((s) => [s.code, sum(near.map((cell) => sum(data.CA[s.code][cell] ?? [0])))]).sort((a, b) => b[1] - a[1]).filter(([, n], _, list) => n >= 50 && n >= list[0][1] * 0.05); // leaves out single strays that many people went to see
      return { ...at, name, area, dates, birds: birds.slice(0, 3).map(([code]) => code) };
    });
    const band = (n) => BANDS.find(({ until }) => n <= dayNumber(until)).color, rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    const own = canada();
    const map = draw(own.filter((ring) => ring.some(([, y]) => y < 60)), everywhere.filter(([area]) => !area.startsWith("CA-")).map(([, rings]) => rings), (lng, lat) => {
      const d = datesAt(feeders.dates, lng, lat);
      return d.shown <= 0.3 ? null : d.yearRound ? rgb(YEAR_ROUND_COLOR) : rgb(band(d.out));
    }, { step: 4, clip: 60 });
    files["countries/canada/map.webp"] = map.data;
    made.CA = { kinds: kinds.length, only: 0, own };
    listing.CA = kinds;
    shown.CA = kinds.map((s) => s.code).filter((code) => TOLD[code]);
    const earliest = provinces.reduce((a, b) => (b.first < a.first ? b : a)), latest = provinces.reduce((a, b) => (b.first > a.first ? b : a));
    const used = new Set(cells.map(([lat, lng]) => datesAt(feeders.dates, lng, lat)).filter((d) => d.shown > 0.3 && !d.yearRound).map((d) => band(d.out)));
    const say = {
      en: { date: day, province: (p) => p.name, down: (text) => `Around ${text}`, band: (text) => text,
        title: "When Do Hummingbirds Arrive in Canada? Dates by Province and City", h1: "When do hummingbirds arrive in Canada?",
        description: "When the first hummingbirds arrive in each province and in cities across Canada, when to put out and take down feeders, and which species to expect.",
        lead: `Most spend the winter far to the south and come back in spring, first to ${earliest.name} and last to ${latest.name}. On the mild coast of British Columbia, Anna's Hummingbirds stay all year.`,
        town: "Get the dates for your own town", placeholder: "Your town in Canada", go: "Show my dates", or: "Or see recent sightings across Canada",
        facts: ["Species regularly reported", "Most widespread", "Here all year"], widespread: "Ruby-throated", coast: "Only on the BC coast",
        feeders: "When to put feeders out", feedersNote: "The first birds come through a week or two ahead of the average. Dates can vary by a week or two depending on weather.",
        alt: "Map of southern Canada colored by when to put feeders out. The dates are listed below.", yearRound: "Up all year", mapNote: "Worked out from sightings in 2015–2025. Areas without color have too few to say.",
        provinces: "Dates by province", provincesNote: "Ranges cover most of each province, from its earlier areas to its later ones.", out: "Feeders out", first: "First arrival", takeDown: "Take down", south: "Up all year on the south coast",
        cities: "Dates for cities", always: "Feeders up all year", by: (n) => `Feeders out by ${day(n)}`, rare: "Rarely reported", around: (n) => `First arrival around ${day(n)}`, sightings: "Recent sightings",
        birds: "Which hummingbirds to expect", birdsNote: "Starting with the most reported.", ruby: `${about.rthhum[0]} It is the only hummingbird across most of Canada, from Alberta to the Atlantic.`,
        when: "When to see each one", species: "species", care: "Looking after your feeder",
        tips: [["Be early", "Have it up by the date for your area. The first birds come through ahead of the average."], ["Mix it simply", "Mix one part plain white sugar with four parts water. Leave out dye, honey and sweeteners."],
          ["Keep it from freezing", "On cold spring nights, and all winter on the BC coast, bring it in at dusk and put it out at first light."], ["No rush in fall", "Leaving it up does not stop them from migrating. Take it down once you have seen none for two weeks."]],
        invite: "Who has been spotted in Canada?" },
      fr: { date: dayFr, province: (p) => PROVINCES_FR[p.code][0],
        down: (text) => { const [, part, month] = text.match(/^(early |mid-|late )(\w+)$/); return `Vers ${{ "early ": "début ", "mid-": "la mi-", "late ": "fin " }[part]}${MONTHS.fr[MONTHS.en.indexOf(month)]}`; }, band: (text) => FRENCH[text],
        title: "Quand arrivent les colibris au Canada ? Dates au Québec et par province", h1: "Quand arrivent les colibris au Canada ?",
        description: "Quand arrivent les premiers colibris au Québec et dans chaque province, quand installer et retirer l'abreuvoir, et quelles espèces attendre.",
        lead: `La plupart des colibris, ou oiseaux-mouches, passent l'hiver loin au sud et reviennent au printemps, d'abord ${PROVINCES_FR[earliest.code][1]} et en dernier ${PROVINCES_FR[latest.code][1]}. Sur la côte douce de la Colombie-Britannique, le Colibri d'Anna reste toute l'année.`,
        town: "Les dates pour votre ville", placeholder: "Votre ville au Canada", go: "Voir mes dates", or: "Ou voyez les observations récentes au Canada",
        facts: ["Espèces signalées régulièrement", "Le plus répandu", "Présents toute l'année"], widespread: "Colibri à gorge rubis", coast: "Sur la côte ouest seulement",
        feeders: "Quand installer les abreuvoirs", feedersNote: "Les premiers oiseaux passent une semaine ou deux avant la moyenne. Les dates peuvent varier d'une semaine ou deux selon la météo.",
        alt: "Carte du sud du Canada colorée selon le moment d'installer les abreuvoirs. Les dates figurent plus bas.", yearRound: "Toute l'année", mapNote: "Calculé à partir des observations de 2015 à 2025. Les zones sans couleur en ont trop peu.",
        provinces: "Dates par province", provincesNote: "Les dates couvrent la plus grande partie de chaque province, des zones les plus hâtives aux plus tardives.", out: "Abreuvoirs", first: "Première arrivée", takeDown: "À retirer", south: "Toute l'année sur la côte sud",
        cities: "Dates pour les villes", always: "Abreuvoirs toute l'année", by: (n) => `Abreuvoirs avant le ${dayFr(n)}`, rare: "Rarement signalés", around: (n) => `Première arrivée vers le ${dayFr(n)}`, sightings: "Observations récentes",
        birds: "Quels colibris attendre", birdsNote: "En commençant par le plus signalé.", ruby: TOLD_FR.rthhum,
        when: "Quand voir chaque espèce", species: "espèces", care: "Prendre soin de votre abreuvoir",
        tips: [["Prenez de l'avance", "Installez-le avant la date de votre région. Les premiers oiseaux passent avant la moyenne."], ["Un mélange tout simple", "Mélangez une part de sucre blanc et quatre parts d'eau. Pas de colorant, de miel ni d'édulcorant."],
          ["Évitez le gel", "Lors des nuits froides du printemps, et tout l'hiver sur la côte ouest, rentrez-le au crépuscule et ressortez-le à l'aube."], ["Rien ne presse à l'automne", "Le laisser en place ne les empêche pas de migrer. Retirez-le quand vous n'en avez plus vu depuis deux semaines."]],
        invite: "Quels colibris a-t-on vus au Canada ?" },
    };
    const name = nameIn("CA");
    for (const lang of ["en", "fr"]) {
      const t = WORDS[lang], s = say[lang], path = `${CANADA[lang]}index.html`, dates = ([a, b]) => a === b ? s.date(a) : `${s.date(a)} – ${s.date(b)}`;
      files[path] = page({
        path, lang, versions: CANADA, species: speciesLink("CA", lang), title: s.title, description: s.description,
        body: (up) => {
          const home = lang === "en" ? up : `${up}${lang}/`, link = (code) => lang === "en" ? `${up}species/${slug(english.get(code))}/` : `${home}#species=${code}&amp;in=CA`;
          return `<main id="main">
${hero({
            trail: trailOf(up, lang, [[t.countries, LIST[lang]], ["Canada"]], CANADA), title: s.h1,
            body: `<p class="lead">${esc(s.lead)}</p>
<form class="town" action="${home}" data-near="Canada"><label for="town">${esc(s.town)}</label>
<div><input id="town" type="search" placeholder="${esc(s.placeholder)}" autocomplete="off" enterkeyhint="search"><button class="cta" type="submit">${esc(s.go)}</button></div></form>
<p class="or"><a href="${home}${view(boxes.get("CA"))}">${esc(s.or)}</a></p>`,
            art: stateArt(own.filter((ring) => ring.length > 60), ["rthhum", "annhum", "rufhum", "calhum"]),
          })}
<div class="wrap">
<dl class="facts"><div><dt>${ICONS.bird}${esc(s.facts[0])}</dt><dd>${kinds.length}</dd></div><div><dt>${ICONS.feeder}${esc(s.facts[1])}</dt><dd>${esc(s.widespread)}</dd></div><div><dt>${ICONS.moon}${esc(s.facts[2])}</dt><dd>${esc(s.coast)}</dd></div></dl>

<section class="card">
<h2>${esc(s.feeders)}</h2>
<p class="soft">${esc(s.feedersNote)}</p>
<div class="places" style="max-width:${map.wide}px"><img src="${up}countries/canada/map.webp" alt="${esc(s.alt)}" width="${map.W}" height="${map.H}">${label(map, cities.map((c) => ({ text: c.name, lat: c.lat, lng: c.lng })))}</div>
<p class="key"><span><i style="background:${YEAR_ROUND_COLOR}"></i>${esc(s.yearRound)}</span> ${BANDS.filter((b) => used.has(b.color)).map((b) => `<span><i style="background:${b.color}"></i>${esc(s.band(b.label))}</span>`).join(" ")}</p>
<p class="soft">${esc(s.mapNote)}</p>
</section>

<h2>${esc(s.provinces)}</h2>
<p class="soft">${esc(s.provincesNote)}</p>
<div class="long"><ul class="states">${provinces.map((p) => `<li style="--c:${p.color}"><svg viewBox="0 0 72 54" aria-hidden="true"><path d="${shape(p.rings, 72, 54)}"/></svg><div><h3>${esc(s.province(p))}</h3><p><b>${esc(s.out)}</b> ${esc(dates(p.out))}</p><p><b>${esc(s.first)}</b> ${esc(dates(p.usual))}</p><p><b>${esc(s.takeDown)}</b> ${esc(s.down(p.down))}${p.coast ? `<small>${esc(s.south)}</small>` : ""}</p></div></li>`).join("\n")}</ul></div>

<h2>${esc(s.cities)}</h2>
<ul class="cities">${cities.map((c) => `<li><h3>${esc(c.name)}</h3><p class="many">${esc(c.dates?.yearRound ? s.always : c.dates ? s.by(c.dates.out) : s.rare)}</p><ul>${c.birds.map((code) => `<li>${mini(color.get(code))}${esc(name(code, lang))}</li>`).join("")}</ul>${c.dates?.usual ? `<p class="soft">${esc(s.around(c.dates.usual))}</p>` : ""}<a class="whole go" href="${home}#map=9/${c.lat}/${c.lng}" aria-label="${esc(`${s.sightings}: ${c.name}`)}">${esc(s.sightings)}</a></li>`).join("")}</ul>

<h2>${esc(s.birds)}</h2>
<p class="soft">${esc(s.birdsNote)}</p>
<ul class="birds told">${kinds.filter((bird) => TOLD[bird.code]).map(({ code }) => { const photo = photos[code]; return `<li style="--c:${color.get(code)}">${framed(code, photo, name(code, lang))}<h3>${mini(color.get(code))}<a class="whole" href="${link(code)}">${esc(name(code, lang))}</a></h3>${lang === "en" ? "" : `<p class="also" lang="en">${esc(english.get(code))}</p>`}<p>${esc(code === "rthhum" ? s.ruby : told(code, lang))}</p>${credit(photo, t.photo)}</li>`; }).join("")}</ul>

<h2>${esc(s.when)}</h2>
<p class="key"><span><i style="background:#12615c"></i>${esc(t.keys[0])}</span> <span><i style="background:#9cccbf"></i>${esc(t.keys[1])}</span></p>
${longList(kinds.map((bird) => [name(bird.code, lang), `<h3><a class="whole" href="${link(bird.code)}">${esc(name(bird.code, lang))}</a></h3>${strip(bird, lang)}<p>${esc(season(bird, lang))}</p>`]), "", s.species, "seasons")}

<h2>${esc(s.care)}</h2>
<ul class="care">${s.tips.map(([head, text], i) => `<li><b>${esc(head)}</b>${i === 1 ? '<span class="mix" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>' : ""}${esc(text)}</li>`).join("\n")}</ul>
${invitation(`${home}${view(boxes.get("CA"))}`, s.invite, t.inviteText, t.inviteGo)}
</div>
</main>
${FOOTERS[lang] ?? footer}`;
        },
      });
    }
  }

  // The islands with a handful of species each.
  function islandsPage() {
    const t = WORDS.en, path = "countries/caribbean-islands/index.html";
    const islands = Object.entries(ISLANDS).map(([code, name]) => ({ code, name, kinds: speciesOf(data[code], 10) })), all = new Map();
    for (const { kinds } of islands) for (const s of kinds) all.set(s.code, (all.get(s.code) ?? 0) + 1);
    const cards = [...all].sort((a, b) => b[1] - a[1]).map(([code]) => code).filter((code) => code !== "rthhum");
    for (const { code, kinds } of islands) listing[code] ??= kinds;
    shown.XX = cards; // the smaller islands together
    files[path] = page({
      path, species: "species/caribbean/#XX", title: "Hummingbirds of the Smaller Caribbean Islands: Species by Island", description: "Which hummingbirds live on Barbados, Dominica, Guadeloupe, Martinique, Saint Lucia, Aruba, Curaçao and other Caribbean islands, with photos and how to attract them.",
      body: (up) => `<main id="main">
${hero({
        trail: trailOf(up, "en", [["Countries", LIST.en], ["Smaller Caribbean islands"]]), title: "Hummingbirds of the smaller Caribbean islands",
        body: `<p class="lead">Most of these islands have just a few kinds of hummingbirds, but they are easy to find: in gardens, along the coast and in the mountain forests, all year.</p>
<p class="or"><a href="${up}#map=6.2/15.5/-62.5">See recent sightings on the map</a></p>`,
        art: flightArt(cards.slice(0, 8), color),
      })}
<div class="wrap">
<h2>Island by island</h2>
<p class="soft">Species reported in 2015–2025, the most common first. Islands very close together can share a list.</p>
<ul class="cities">${islands.filter((i) => i.kinds.length).map((i) => `<li><h3>${esc(i.name)}</h3><ul>${i.kinds.map((s) => `<li>${mini(color.get(s.code))}${esc(english.get(s.code))}</li>`).join("")}</ul><a class="whole go" href="${up}${view(boxes.get(i.code))}" aria-label="Recent sightings: ${esc(i.name)}">Recent sightings</a></li>`).join("")}</ul>

<h2>How to tell them apart</h2>
<ul class="birds told">${cards.map((code) => { const photo = photos[code]; return `<li style="--c:${color.get(code)}">${framed(code, photo, english.get(code))}<h3>${mini(color.get(code))}<a class="whole" href="${up}#species=${code}">${esc(english.get(code))}</a></h3><p>${esc(told(code, "en"))}</p>${credit(photo, "Photo")}</li>`; }).join("")}</ul>

<h2>${esc(t.feed)}</h2>
${care(t, false, COUNTRIES.JM.flowers[0])}

<h2>Larger islands</h2>
<ul class="near">${Object.keys(COUNTRIES).filter((n) => COUNTRIES[n].group === 2 && folderOf(n, "en")).map((n) => `<li><a href="${up}${folderOf(n, "en")}"><svg viewBox="0 0 60 44" aria-hidden="true"><path d="${shape(outlineOf(n), 60, 44)}"/></svg>${esc(capital(COUNTRIES[n].name[0].replace(/^the /, "")))}</a></li>`).join("")}</ul>
${invitation(`${up}#map=6.2/15.5/-62.5`, "Who has been spotted in the Caribbean?", t.inviteText, t.inviteGo)}
</div>
</main>
${footer}`,
    });
  }

  // The lists of countries.
  function listPages() {
    const versions = LIST;
    const say = {
      en: { title: "Hummingbirds by Country: Species, Places and Months", h1: "Hummingbirds, country by country", description: "Hummingbirds live only in the Americas. Pick a country, from Canada to Chile, to see its species, the best places and the months to look.",
        lead: "Hummingbirds live only in the Americas, from Alaska to Tierra del Fuego. Pick a country to see which ones it has, where and when.", or: "Or see recent sightings on the map", states: "Find dates for each state", counts: (n, only) => `${n} species${only ? `, ${only} found nowhere else` : ""}`, invite: "Who has been spotted near you?" },
      es: { title: "Colibríes por país: especies, lugares y meses", h1: "Los colibríes, país por país", description: "Los colibríes solo viven en América. Elige un país, de México a Chile, para ver sus especies, los mejores lugares y los meses.",
        lead: "Los colibríes, picaflores o chuparrosas solo viven en América, de Alaska a Tierra del Fuego. Elige un país para ver cuáles tiene, dónde y cuándo.", or: "O ve los avistamientos recientes en el mapa", counts: (n, only) => `${n} especies${only ? `, ${only} ${only === 1 ? "exclusiva" : "exclusivas"}` : ""}`, invite: "¿Qué colibríes se han visto cerca de ti?" },
      fr: { title: "Colibris au Canada, en Haïti, en Guyane et aux Antilles : espèces et dates", h1: "Les colibris, du Canada à la Guyane", description: "Les colibris ne vivent que dans les Amériques. Choisissez un endroit, du Canada à la Guyane, pour voir ses espèces, où et quand les observer.",
        lead: "Les colibris, ou oiseaux-mouches, ne vivent que dans les Amériques, de l'Alaska à la Terre de Feu. Choisissez un endroit pour voir lesquels y vivent, où et quand.", or: "Ou voyez les observations récentes sur la carte", counts: (n) => `${n} espèces`, invite: "Quels colibris a-t-on vus près de chez vous ?" },
    };
    for (const lang of ["en", "es", "fr"]) {
      const t = WORDS[lang], s = say[lang], k = ["en", "es", "fr"].indexOf(lang), path = `${versions[lang]}index.html`;
      const card = (href, name, rings, text) => `<li style="--c:#7fc4b2"><svg viewBox="0 0 72 54" aria-hidden="true"><path d="${rings ? shape(rings, 72, 54) : [[14, 9, 3], [25, 8, 2.5], [36, 11, 4], [46, 17, 3], [52, 26, 4.5], [54, 37, 3.5], [50, 47, 4]].map(([x, y, r]) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`).join("")}"/></svg><div><h3><a class="whole" href="${href}">${esc(name)}</a></h3><p>${esc(text)}</p></div></li>`;
      files[path] = page({
        path, lang, versions, title: s.title, description: s.description,
        body: (up) => {
          const home = lang === "en" ? up : `${up}${lang}/`;
          return `<main id="main">
${hero({
            trail: trailOf(up, lang, [[t.countries]], versions),
            title: s.h1, body: `<p class="lead">${esc(s.lead)}</p>
<p class="or"><a href="${home}">${esc(s.or)}</a></p>`, art: flightArt(["rthhum", "brbhum", "calhum", "allhum", "buthum", "vichum", "rufhum", "maghum1", "coshum", "brthum"]),
          })}
<div class="wrap">
${GROUPS.map((group, i) => {
            const rows = Object.entries(COUNTRIES).filter(([code, c]) => c.group === i && folderOf(code, lang)).map(([code, c]) => [bare(c, lang), card(`${up}${folderOf(code, lang)}`, bare(c, lang), made[code].own, s.counts(made[code].kinds, made[code].only))]).sort((a, b) => a[0].localeCompare(b[0], lang)).map(([, html]) => html);
            if (!k && i === 0) rows.unshift(card(`${up}states/`, "United States", everywhere.filter(([a]) => a.startsWith("US-") && a !== "US-AK" && a !== "US-HI").flatMap(([, rings]) => rings.filter((r) => r.length > 40)), s.states), card("canada/", "Canada", made.CA.own.filter((r) => r.length > 60), `${made.CA.kinds} species, with arrival dates`));
            if (lang === "fr" && i === 0) rows.push(card(`${up}${CANADA.fr}`, "Canada", made.CA.own.filter((r) => r.length > 60), `${made.CA.kinds} espèces, avec les dates d'arrivée`));
            if (!rows.length) return "";
            if (!k && i === 2) rows.push(card("caribbean-islands/", "Smaller Caribbean islands", null, `${Object.keys(ISLANDS).length} islands and groups, from Aruba to the Virgin Islands`));
            return `<h2>${esc(group[k])}</h2>\n<div class="long"><ul class="states">${rows.join("\n")}</ul></div>`;
          }).join("\n")}
${invitation(home, s.invite, t.inviteText, t.inviteGo)}
</div>
</main>
${FOOTERS[lang] ?? footer}`;
        },
      });
    }
  }
}
const dayNumber = (text) => { const [m, d] = text.split("-").map(Number); return Math.round((Date.UTC(2027, m - 1, d) - Date.UTC(2027, 0, 0)) / 86400000); };
function insideAny(rings, lng, lat) {
  let hit = false;
  for (const ring of rings) for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [x1, y1] = ring[i], [x2, y2] = ring[j];
    if (y1 > lat !== y2 > lat && lng < ((x2 - x1) * (lat - y1)) / (y2 - y1) + x1) hit = !hit;
  }
  return hit;
}