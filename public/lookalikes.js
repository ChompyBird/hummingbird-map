// What to look for where there are no hummingbirds: the birds (and a moth) that most resemble them, by country. The map reads
// this only when such a place is searched for. Which birds live where was checked against eBird reports on GBIF, December 2026.
// Names are eBird's own. Photos: [picture, credit page, author, licence], as in photos.json.
import { AMERICAS } from "./basemap.js";
import { inside } from "./feeders.js";
import { lang } from "./lang.js";

// Up to three for each country, the closest match first.
const HERE = {};
for (const [codes, places] of [
  ["malsun1 capsug1 capwhe2", "ZA"], ["malsun1 capwhe2", "LS"], ["sccsun2 capwhe2", "SZ"], ["dussun2", "NA"], ["marsun2", "BW"], ["sccsun2 gursug1", "ZW"], ["sccsun2", "MZ"],
  ["varsun2", "ZM MW AO RW SL LR CI TG BJ CD"], ["varsun2 afywhe2", "KE TZ UG ET GH NG CM"], ["varsun2", "BI SO ER SS"], ["beasun2 afywhe2", "GM SN"], ["beasun2 afywhe2", "BF ML TD GN GW"], ["beasun2", "NE SD MR"], ["sccsun2", "CF"], ["colsun2", "GA CG GQ"], ["nivsun2", "DJ"],
  ["newsun2", "ST"], ["sousun2 madwhe1", "MG"], ["seysun2", "SC"], ["maswhe3", "MU"], ["maswhe2", "RE"], ["maysun2", "YT"], ["humsun2", "KM"],
  ["palsun2 hawkmoth", "IL PS JO LB"], ["palsun2", "SA YE"], ["nivsun2 hawkmoth", "EG"], ["pursun4", "OM AE QA KW IR"], ["hawkmoth", "BH IQ SY AF LY EH"], ["hawkmoth", "MA DZ TN"],
  ["pursun4 litspi1 pabflo1", "IN"], ["pursun3 indwhe1 pabflo1", "LK"], ["pursun3 litspi1 pabflo1", "BD"], ["pursun4 indwhe1 pabflo1", "NP"], ["pursun4 indwhe1", "PK"], ["eacsun1 indwhe1 litspi1", "BT"],
  ["olbsun4 litspi1 scbflo1", "MM TH LA KH VN ID"], ["eacsun1 litspi1 scbflo1", "MY SG BN"], ["olbsun31 warwhe1 resflo1", "PH"], ["warwhe1", "TL"],
  ["fotsun1 swiwhe1 scbflo1", "CN HK MO"], ["swiwhe1", "TW"], ["warwhe1", "JP KR KP"], ["hawkmoth", "KZ KG UZ TJ TM"], ["hawkmoth", "RU"],
  ["easspi1 olbsun2 railor5", "AU"], ["tui1 nezbel1 silver3", "NZ"], ["silver3", "NF"], ["olbsun2 railor4", "PG"], ["olbsun2 carmyz1 railor4", "SB"], ["carmyz1 railor4 silver3", "VU"], ["necmyz1 railor4 silver3", "NC"],
  ["orbmyz1 collor1 silver3", "FJ"], ["carmyz4 blclor2", "WS AS"], ["easwah1 blclor2", "TO WF"], ["blulor1 kuhlor1", "CK"], ["kuhlor1", "KI"], ["stelor1", "PN"], ["blclor2", "NU"], ["ciweye2", "CX CC"], ["hawkmoth", "MN"], ["blulor1 silver3", "PF"], ["micmyz1", "PW MP FM"],
  ["iiwi apapan", "hawaii"], ["cocfin3", "galapagos"],
  ["hawkmoth", "AL AD AM AT AZ BY BE BA BG CH CY CZ DE DK EE ES FI FR GB GE GG GI GR HR HU IE IM IT JE LI LT LU LV MC MD ME MK MT NL NO PL PT RO RS SE SI SK SM TR UA VA XK AX"],
]) for (const place of places.split(" ")) HERE[place] = codes.split(" ");

// For a spot without a country, as from "Near me": the first box it is in decides. [west, south, east, north, country]
const BOXES = [[44.9, -13.1, 45.4, -12.6, "YT"], [144, 13, 145, 13.8, "GU"], [144.9, 13.9, 147, 21, "MP"], [-75, 59, -25, 84, "GL"], [165, -48, 180, -34, "NZ"], [-180, -48, -175, -40, "NZ"], [112, -45, 155, -10.5, "AU"], [141, -12, 156, 0, "PG"], [156, -12, 163, -5, "SB"], [163, -24, 168, -18, "NC"], [166, -21, 170.5, -13, "VU"], [176, -20, 180, -15, "FJ"], [-180, -20, -178, -15, "FJ"],
  [-173, -15, -168, -13, "WS"], [-155, -28, -134, -7, "PF"], [116, 4.5, 127, 21, "PH"], [103.5, 1.1, 104.1, 1.5, "SG"], [119.5, 21.5, 122.5, 25.5, "TW"], [124, 33, 146, 46, "JP"], [95, -11, 141, 6, "ID"], [92, 6, 110, 21, "TH"], [79, 5.5, 82, 10, "LK"], [88, 21, 92.7, 26.5, "BD"], [68, 6, 97.5, 32, "IN"], [73, 18, 124, 50, "CN"],
  [50, 16, 61, 30, "AE"], [34, 29.4, 39.3, 34.7, "IL"], [34.5, 12, 50, 29.4, "SA"], [24, 22, 35, 32, "EG"], [43, -26, 51, -11, "MG"], [55, -21.5, 56, -20.8, "RE"], [57, -21, 58, -19.5, "MU"], [16, -35, 33, -25, "ZA"], [11, -29, 20.5, -17, "NA"], [20, -23, 36, -15.5, "ZW"], [28, -15.5, 52, 12, "KE"], [8, -15.5, 28, 5, "CD"], [-18, 4, 16, 12.5, "GH"], [-18, 12.5, 38, 20, "GM"],
  [-14, 20, 25, 35.8, "MA"], [-25, 63, -13, 67, "IS"], [-8, 61, -6, 63, "FO"], [-32, 34, 45, 72, "GB"], [45, 35, 88, 55, "KZ"], [45, 50, 180, 78, "RU"], [-180, -90, 180, -52, "AQ"]];

// Null where hummingbirds live. Otherwise which message fits and what to look for: { message, codes }.
export function awayFromHummingbirds({ lat, lng, kind, code, country }, countries) {
  code ??= "";
  country ??= code.slice(0, 2);
  // Overseas parts of European countries go by where they are.
  if (kind !== "country" && /^(FR|NL|GB|PT|ES|NO|DK)$/.test(country) && (lat < 27 || lat > 72)) country = lat > 72 ? "SJ" : "";
  const within = ([w, s, e, n]) => lng >= w && lng <= e && lat >= s && lat <= n;
  const special = code === "US-HI" || within([-179, 18, -154, 29]) ? "hawaii" : kind === "country" ? "" : within([-92.5, -2, -88.5, 2]) ? "galapagos" : within([-110, -28, -105, -26]) ? "easter" : "";
  const falklands = country === "FK" || within([-62, -53, -57, -50.5]);
  const north = country === "GL" || (kind !== "country" && (lat > 66 || (lat > 62 && lng > -112)) && inside([AMERICAS], lng, lat));
  if (!special && !falklands && !north && (kind === "country" ? countries.has(code) : inside([AMERICAS], lng, lat))) return null;
  const place = special || (falklands ? "FK" : north ? "arctic" : country && !countries.has(country) ? country : BOXES.find(within)?.[4] ?? "");
  return { message: special || falklands ? "island" : north ? "north" : "away", place, codes: HERE[place] ?? [] };
}

// What each one is, in a line or two. Birds without a text of their own have that of their kind.
const KIND = { malsun1: "sunbird", capsug1: "sugarbird", gursug1: "sugarbird", litspi1: "spiderhunter", easspi1: "spinebill", tui1: "tui", nezbel1: "bellbird", hawkmoth: "hawkmoth", iiwi: "iiwi", apapan: "apapane", cocfin3: "cactusfinch", ciweye2: "whiteeye" };
const kindOf = (code) => KIND[code] ?? (/whe|silver/.test(code) ? "whiteeye" : /lor/.test(code) ? "lorikeet" : /flo1/.test(code) ? "flowerpecker" : /myz|wah/.test(code) ? "honeyeater" : "sunbird");
const TEXT = {
  en: {
    sunbird: "Small, glossy and long-billed. Sunbirds sip nectar from flowers, and some hover for a moment.", sugarbird: "Found only in southern Africa. It has a very long tail and lives mostly on the nectar of proteas.", spiderhunter: "A sunbird with an extra-long, curved bill. It takes nectar, often from banana flowers.",
    whiteeye: "Small and quick, with a brush-tipped tongue for nectar. Most kinds have a white ring around the eye.", honeyeater: "Honeyeaters lap up nectar with a brush-tipped tongue, and do much the same job for flowers as hummingbirds.", spinebill: "A honeyeater with a long, curved bill. It sometimes hovers at flowers just like a hummingbird.",
    tui: "A large, glossy honeyeater with white tufts at its throat. It visits sugar-water feeders, mostly in winter.", bellbird: "A smaller, green honeyeater with a ringing song. It visits sugar-water feeders too.", lorikeet: "A small, bright parrot with a brush-tipped tongue for nectar.", flowerpecker: "Tiny and quick. It eats berries, especially mistletoe, and sips nectar from flowers.",
    iiwi: "A native Hawaiian honeycreeper. Its curved bill fits long flowers, and it lives in high mountain forests.", apapane: "Another honeycreeper. It feeds mostly on the red flowers of the ʻōhiʻa tree.", hawkmoth: "Not a bird but a moth that flies by day. It hovers at flowers, and is often taken for a hummingbird.",
    cactusfinch: "One of Darwin's finches. It drinks nectar from cactus flowers with its long, pointed bill.",
    feeds: "It visits sugar-water feeders here.", plants: "Wildlife groups ask people not to feed them. Native flowers are the better way to bring them in.",
  },
  es: {
    sunbird: "Pequeño, brillante y de pico largo. Los suimangas toman néctar de las flores, y algunos se ciernen un momento.", sugarbird: "Vive solo en el sur de África. Tiene la cola muy larga y se alimenta sobre todo del néctar de las proteas.", spiderhunter: "Un suimanga de pico curvo y muy largo. Toma néctar, a menudo de las flores del banano.",
    whiteeye: "Pequeño e inquieto, con la lengua en forma de pincel para tomar néctar. Casi todos tienen un anillo blanco alrededor del ojo.", honeyeater: "Los melífagos recogen el néctar con una lengua en forma de pincel y hacen por las flores casi lo mismo que los colibríes.", spinebill: "Un melífago de pico largo y curvo. A veces se cierne ante las flores igual que un colibrí.",
    tui: "Un melífago grande y brillante, con mechones blancos en la garganta. Visita bebederos con agua azucarada, sobre todo en invierno.", bellbird: "Un melífago verde, más pequeño, de canto como de campana. También visita los bebederos.", lorikeet: "Un loro pequeño y colorido, con la lengua en forma de pincel para tomar néctar.", flowerpecker: "Diminuto e inquieto. Come bayas, sobre todo de muérdago, y toma néctar de las flores.",
    iiwi: "Un ave nativa de Hawái. Su pico curvo encaja en las flores largas, y vive en bosques altos de montaña.", apapane: "Otra ave nativa de Hawái. Se alimenta sobre todo en las flores rojas del árbol ʻōhiʻa.", hawkmoth: "No es un ave, sino una polilla que vuela de día. Se cierne ante las flores y a menudo la confunden con un colibrí.",
    cactusfinch: "Uno de los pinzones de Darwin. Toma néctar de las flores de los cactus con su pico largo y puntiagudo.",
    feeds: "Aquí visita bebederos con agua azucarada.", plants: "Los grupos de protección de fauna piden no darles de comer. Es mejor atraerlos con flores nativas.",
  },
  pt: {
    sunbird: "Pequeno, brilhante e de bico longo. Os suimangas tomam néctar das flores, e alguns pairam por um instante.", sugarbird: "Vive só no sul da África. Tem a cauda muito longa e se alimenta principalmente do néctar das próteas.", spiderhunter: "Parente dos suimangas, de bico curvo e muito longo. Toma néctar, muitas vezes das flores da bananeira.",
    whiteeye: "Pequeno e inquieto, com a língua em forma de pincel para tomar néctar. Quase todos têm um anel branco em volta do olho.", honeyeater: "Os melífagos recolhem o néctar com a língua em forma de pincel e fazem pelas flores quase o mesmo que os beija-flores.", spinebill: "Um melífago de bico longo e curvo. Às vezes paira diante das flores como um beija-flor.",
    tui: "Um melífago grande e brilhante, com tufos brancos na garganta. Visita bebedouros com água açucarada, sobretudo no inverno.", bellbird: "Um melífago verde, menor, de canto parecido com um sino. Também visita os bebedouros.", lorikeet: "Um papagaio pequeno e colorido, com a língua em forma de pincel para tomar néctar.", flowerpecker: "Minúsculo e inquieto. Come frutinhas, sobretudo de visco, e toma néctar das flores.",
    iiwi: "Uma ave nativa do Havaí. O bico curvo se encaixa nas flores longas, e ela vive nas florestas altas das montanhas.", apapane: "Outra ave nativa do Havaí. Alimenta-se principalmente nas flores vermelhas da árvore ʻōhiʻa.", hawkmoth: "Não é uma ave, mas uma mariposa que voa de dia. Paira diante das flores e muitas vezes é confundida com um beija-flor.",
    cactusfinch: "Um dos tentilhões de Darwin. Toma néctar das flores dos cactos com o bico longo e pontudo.",
    feeds: "Aqui visita bebedouros com água açucarada.", plants: "Grupos de proteção da fauna pedem que não sejam alimentados. O melhor é atraí-los com flores nativas.",
  },
  fr: {
    sunbird: "Petit et brillant, avec un long bec. Les souimangas boivent le nectar des fleurs, et certains volent sur place un instant.", sugarbird: "Il ne vit qu'en Afrique australe. Il a une très longue queue et se nourrit surtout du nectar des protées.", spiderhunter: "Un parent des souimangas au bec courbe et très long. Il boit du nectar, souvent celui des fleurs de bananier.",
    whiteeye: "Petit et vif, avec une langue en pinceau pour le nectar. La plupart ont un cercle blanc autour de l'œil.", honeyeater: "Les méliphages recueillent le nectar avec une langue en pinceau et jouent auprès des fleurs presque le même rôle que les colibris.", spinebill: "Un méliphage au long bec courbe. Il vole parfois sur place devant les fleurs, comme un colibri.",
    tui: "Un grand méliphage brillant, avec des touffes blanches à la gorge. Il visite les abreuvoirs d'eau sucrée, surtout en hiver.", bellbird: "Un méliphage vert, plus petit, au chant de clochette. Il visite aussi les abreuvoirs.", lorikeet: "Un petit perroquet coloré, avec une langue en pinceau pour le nectar.", flowerpecker: "Minuscule et vif. Il mange des baies, surtout de gui, et boit le nectar des fleurs.",
    iiwi: "Un oiseau indigène d'Hawaï. Son bec courbe épouse les longues fleurs, et il vit dans les hautes forêts de montagne.", apapane: "Un autre oiseau indigène d'Hawaï. Il se nourrit surtout dans les fleurs rouges de l'ʻōhiʻa.", hawkmoth: "Ce n'est pas un oiseau mais un papillon qui vole de jour. Il fait du surplace devant les fleurs et on le prend souvent pour un colibri.",
    cactusfinch: "L'un des pinsons de Darwin. Il boit le nectar des fleurs de cactus avec son long bec pointu.",
    feeds: "Ici, il visite les abreuvoirs d'eau sucrée.", plants: "Les associations de protection demandent de ne pas les nourrir. Mieux vaut les attirer avec des fleurs indigènes.",
  },
};
// Where feeders for them are common, and where feeding them is advised against.
const FEEDS = { ZA: ["malsun1", "capsug1"], IL: ["palsun2"], NZ: ["silver3"], JP: ["warwhe1"] };

export function lookalike(code, place) {
  const text = TEXT[lang] ?? TEXT.en, [en, es, pt, fr] = NAMES[code], own = { es, pt, fr }[lang] ?? en;
  const name = own === en.toLowerCase() ? en : own[0].toUpperCase() + own.slice(1); // eBird has no Portuguese name for many of these
  const more = FEEDS[place]?.includes(code) ? ` ${text.feeds}` : code === "railor5" ? ` ${text.plants}` : "";
  const link = code === "hawkmoth" ? ["Wikipedia", `https://${lang}.wikipedia.org/wiki/Macroglossum_stellatarum`] : ["eBird", `https://ebird.org/species/${code}`];
  return { name, text: text[kindOf(code)] + more, link, photo: PHOTOS[code], hold: HOLD[code] ?? "" };
}

// Where to hold a photo cut to a square, so the bird's head stays in it.
const HOLD = { malsun1: "30% 50%", railor5: "50% 50%", carmyz1: "50% 0%", sccsun2: "100% 50%", seysun2: "55% 50%", olbsun4: "40% 50%" };
// [English, Spanish, Portuguese, French]
const NAMES = {
  afywhe2: ["Northern Yellow White-eye","Anteojitos senegalés","northern yellow white-eye","Zostérops jaune"],
  apapan: ["Apapane","Apapane","apapane","Picchion cramoisi"],
  beasun2: ["Beautiful Sunbird","Suimanga colilargo sudanés","beautiful sunbird","Souimanga à longue queue"],
  ciweye2: ["Christmas Island White-eye","Anteojitos de isla Navidad","christmas island white-eye","Zostérops de Christmas"],
  kuhlor1: ["Kuhl's Lorikeet","Lori de Rimatara","kuhl's lorikeet","Lori de Kuhl"],
  stelor1: ["Stephen's Lorikeet","Lori de Stephen","stephen's lorikeet","Lori de Stephen"],
  blclor2: ["Blue-crowned Lorikeet","Lori de Samoa","blue-crowned lorikeet","Lori fringillaire"],
  blulor1: ["Blue Lorikeet","Lori monjita","blue lorikeet","Lori nonnette"],
  capsug1: ["Cape Sugarbird","Mielero abejaruco de El Cabo","cape sugarbird","Promérops du Cap"],
  capwhe2: ["Cape White-eye","Anteojitos de El Cabo","cape white-eye","Zostérops du Cap"],
  carmyz1: ["Cardinal Myzomela","Mielero cardenal","cardinal myzomela","Myzomèle cardinal"],
  carmyz4: ["Samoan Myzomela","Mielero de Samoa","samoan myzomela","Myzomèle des Samoa"],
  cocfin3: ["Common Cactus-Finch","Pinzón de Darwin de isla Española","common cactus-finch","Géospize des cactus"],
  collor1: ["Collared Lory","Lori solitario","collared lory","Lori des Fidji"],
  colsun2: ["Collared Sunbird","Suimanga acollarado","collared sunbird","Souimanga à collier"],
  dussun2: ["Dusky Sunbird","Suimanga oscuro","dusky sunbird","Souimanga fuligineux"],
  eacsun1: ["Crimson Sunbird","Suimanga siparaja","crimson sunbird","Souimanga siparaja"],
  easspi1: ["Eastern Spinebill","Picoespina oriental","eastern spinebill","Méliphage à bec grêle"],
  easwah1: ["Eastern Wattled-Honeyeater","Mielero carunculado común","eastern wattled-honeyeater","Méliphage foulehaio"],
  fotsun1: ["Fork-tailed Sunbird","Suimanga de Christina","fork-tailed sunbird","Souimanga de Christina"],
  gursug1: ["Gurney's Sugarbird","Mielero abejaruco de Gurney","gurney's sugarbird","Promérops de Gurney"],
  hawkmoth: ["Hummingbird Hawk-Moth","Esfinge colibrí","Mariposa-beija-flor (Macroglossum stellatarum)","Moro-sphinx"],
  humsun2: ["Humblot's Sunbird","Suimanga de Humblot","humblot's sunbird","Souimanga de Humblot"],
  iiwi: ["Iiwi","Iiwi","iiwi","Iiwi rouge"],
  indwhe1: ["Indian White-eye","Anteojitos oriental","indian white-eye","Zostérops oriental"],
  litspi1: ["Little Spiderhunter","Arañero chico","little spiderhunter","Petit Arachnothère"],
  madwhe1: ["Malagasy White-eye","Anteojitos malgache","malagasy white-eye","Zostérops malgache"],
  malsun1: ["Malachite Sunbird","Suimanga malaquita","malachite sunbird","Souimanga malachite"],
  marsun2: ["Marico Sunbird","Suimanga del Marico","marico sunbird","Souimanga du Marico"],
  maswhe2: ["Reunion Gray White-eye","Anteojitos gris de Reunión","reunion gray white-eye","Zostérops de Bourbon"],
  maswhe3: ["Mauritius Gray White-eye","Anteojitos gris de Mauricio","mauritius gray white-eye","Zostérops gris"],
  maysun2: ["Mayotte Sunbird","Suimanga de Mayotte","mayotte sunbird","Souimanga de Mayotte"],
  micmyz1: ["Micronesian Myzomela","Mielero de Micronesia","micronesian myzomela","Myzomèle de Micronésie"],
  necmyz1: ["New Caledonian Myzomela","Mielero de Nueva Caledonia","new caledonian myzomela","Myzomèle calédonien"],
  newsun2: ["Newton's Sunbird","Suimanga de Newton","newton's sunbird","Souimanga de Newton"],
  nezbel1: ["New Zealand Bellbird","Mielero maorí","new zealand bellbird","Méliphage carillonneur"],
  nivsun2: ["Nile Valley Sunbird","Suimanga del Nilo","beija-flor-do-nilo","Souimanga du Nil"],
  olbsun2: ["Sahul Sunbird","Suimanga de Sahul","sahul sunbird","Souimanga à moustaches"],
  olbsun31: ["Garden Sunbird","Suimanga dorsioliva","garden sunbird","Souimanga à dos vert"],
  olbsun4: ["Ornate Sunbird","Suimanga ornado","ornate sunbird","Souimanga orné"],
  orbmyz1: ["Sulphur-breasted Myzomela","Mielero pechinaranja","sulphur-breasted myzomela","Myzomèle des Fidji"],
  pabflo1: ["Pale-billed Flowerpecker","Picaflores piquirrojo","pale-billed flowerpecker","Dicée à bec rouge"],
  palsun2: ["Palestine Sunbird","Suimanga palestino","beija-flor-da-palestina","Souimanga de Palestine"],
  pursun3: ["Purple-rumped Sunbird","Suimanga cingalés","purple-rumped sunbird","Souimanga à croupion pourpre"],
  pursun4: ["Purple Sunbird","Suimanga asiático","purple sunbird","Souimanga asiatique"],
  railor4: ["Coconut Lorikeet","Lori de cocotero","coconut lorikeet","Loriquet à tête bleue"],
  railor5: ["Rainbow Lorikeet","Lori arcoiris","rainbow lorikeet","Loriquet arc-en-ciel"],
  resflo1: ["Red-keeled Flowerpecker","Picaflores filipino","red-keeled flowerpecker","Dicée des Philippines"],
  scbflo1: ["Scarlet-backed Flowerpecker","Picaflores dorsirrojo","scarlet-backed flowerpecker","Dicée à dos rouge"],
  sccsun2: ["Scarlet-chested Sunbird","Suimanga pechiescarlata","scarlet-chested sunbird","Souimanga à poitrine rouge"],
  seysun2: ["Seychelles Sunbird","Suimanga de las Seychelles","seychelles sunbird","Souimanga des Seychelles"],
  silver3: ["Silvereye","Anteojitos dorsigrís","silvereye","Zostérops à dos gris"],
  sousun2: ["Souimanga Sunbird","Suimanga malgache","souimanga sunbird","Souimanga malgache"],
  swiwhe1: ["Swinhoe's White-eye","Anteojitos de Swinhoe","swinhoe's white-eye","Zostérops de Swinhoe"],
  tui1: ["Tui","Mielero tui","tui","Méliphage tui"],
  varsun2: ["Variable Sunbird","Suimanga variable","variable sunbird","Souimanga à ventre jaune"],
  warwhe1: ["Warbling White-eye","Anteojitos japonés","warbling white-eye","Zostérops du Japon"],
};
const PHOTOS = {
  afywhe2: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d6/Yellow_white-eye_%28Zosterops_senegalensis%29.jpg/500px-Yellow_white-eye_%28Zosterops_senegalensis%29.jpg","https://commons.wikimedia.org/wiki/File:Yellow_white-eye_(Zosterops_senegalensis).jpg","Charles J. Sharp","CC BY-SA 4.0"],
  apapan: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/8/83/Pezzillo_Hosmer_%CA%BBApapane-2.jpg/500px-Pezzillo_Hosmer_%CA%BBApapane-2.jpg","https://commons.wikimedia.org/wiki/File:Pezzillo_Hosmer_%CA%BBApapane-2.jpg","MFBRP","CC BY-SA 4.0"],
  beasun2: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cf/Beautiful_sunbird_%28Cinnyris_pulchellus_pulchellus%29_male.jpg/500px-Beautiful_sunbird_%28Cinnyris_pulchellus_pulchellus%29_male.jpg","https://commons.wikimedia.org/wiki/File:Beautiful_sunbird_(Cinnyris_pulchellus_pulchellus)_male.jpg","Charles J. Sharp","CC BY-SA 4.0"],
  ciweye2: ["photos/ciweye2.jpg","https://www.inaturalist.org/observations/341819334","ian_mcallan","CC BY 4.0 (cropped)"],
  kuhlor1: ["photos/kuhlor1.jpg","https://www.inaturalist.org/observations/223308827","James Eaton","CC0"],
  stelor1: ["photos/stelor1.jpg","https://www.inaturalist.org/observations/223308826","James Eaton","CC0"],
  blclor2: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/2/26/Vini_australis_-London_Zoo%2C_England-8a.jpg/500px-Vini_australis_-London_Zoo%2C_England-8a.jpg","https://commons.wikimedia.org/wiki/File:Vini_australis_-London_Zoo,_England-8a.jpg","William Warby","CC BY 2.0"],
  blulor1: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/b/be/Vini_peruviana_395655023.jpg/500px-Vini_peruviana_395655023.jpg","https://commons.wikimedia.org/wiki/File:Vini_peruviana_395655023.jpg","James Eaton","CC0"],
  capsug1: ["photos/capsug1.jpg","https://www.inaturalist.org/observations/132931735","Tony Rebelo","CC BY-SA 4.0"],
  capwhe2: ["photos/capwhe2.jpg","https://www.inaturalist.org/observations/8293090","Peter Archdale","CC BY 4.0"],
  carmyz1: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8c/Myzomela_cardinalis_1.jpg/500px-Myzomela_cardinalis_1.jpg","https://commons.wikimedia.org/wiki/File:Myzomela_cardinalis_1.jpg","Duncan Wright","CC BY-SA 3.0"],
  carmyz4: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1c/Samoan_myzomela_%28Myzomela_nigriventris%29_male_Upolu.jpg/500px-Samoan_myzomela_%28Myzomela_nigriventris%29_male_Upolu.jpg","https://commons.wikimedia.org/wiki/File:Samoan_myzomela_(Myzomela_nigriventris)_male_Upolu.jpg","Charles J. Sharp","CC BY-SA 4.0"],
  cocfin3: ["photos/cocfin3.jpg","https://www.inaturalist.org/observations/24542946","John G. Phillips","CC BY 4.0"],
  collor1: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/d/db/Collared_Lory.jpg/500px-Collared_Lory.jpg","https://commons.wikimedia.org/wiki/File:Collared_Lory.jpg","JJ Harrison","CC BY-SA 3.0"],
  colsun2: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3c/Collared_sunbird_%28Hedydipna_collaris_garguensis%29_male.jpg/500px-Collared_sunbird_%28Hedydipna_collaris_garguensis%29_male.jpg","https://commons.wikimedia.org/wiki/File:Collared_sunbird_(Hedydipna_collaris_garguensis)_male.jpg","Charles J. Sharp","CC BY-SA 4.0"],
  dussun2: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d2/165_Dusky_sunbird_in_Damaraland_Photo_by_Giles_Laurent.jpg/500px-165_Dusky_sunbird_in_Damaraland_Photo_by_Giles_Laurent.jpg","https://commons.wikimedia.org/wiki/File:165_Dusky_sunbird_in_Damaraland_Photo_by_Giles_Laurent.jpg","Giles Laurent","CC BY-SA 4.0"],
  eacsun1: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/8/87/0A2A6965_Crimson_Sunbird.jpg/500px-0A2A6965_Crimson_Sunbird.jpg","https://commons.wikimedia.org/wiki/File:0A2A6965_Crimson_Sunbird.jpg","JJ Harrison","CC BY-SA 3.0"],
  easspi1: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fb/Acanthorhynchus_tenuirostris_-_Mogo_Campground.jpg/500px-Acanthorhynchus_tenuirostris_-_Mogo_Campground.jpg","https://commons.wikimedia.org/wiki/File:Acanthorhynchus_tenuirostris_-_Mogo_Campground.jpg","JJ Harrison","CC BY-SA 4.0"],
  easwah1: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/d/df/Wattled_Honeyeater_%28Foulehaio_carunculata%29.jpg/500px-Wattled_Honeyeater_%28Foulehaio_carunculata%29.jpg","https://commons.wikimedia.org/wiki/File:Wattled_Honeyeater_(Foulehaio_carunculata).jpg","Duncan","CC BY-SA 2.0"],
  fotsun1: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/0/05/Fork-tailed_sunbird_%28Aethopyga_christinae_latouchii%29_male_Double_Haven_2.jpg/500px-Fork-tailed_sunbird_%28Aethopyga_christinae_latouchii%29_male_Double_Haven_2.jpg","https://commons.wikimedia.org/wiki/File:Fork-tailed_sunbird_(Aethopyga_christinae_latouchii)_male_Double_Haven_2.jpg","Charles J. Sharp","CC BY-SA 4.0"],
  gursug1: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/5/53/Gurney%27s_Sugarbird_%28Promerops_gurneyi%29.jpg/500px-Gurney%27s_Sugarbird_%28Promerops_gurneyi%29.jpg","https://commons.wikimedia.org/wiki/File:Gurney%27s_Sugarbird_(Promerops_gurneyi).jpg","Alan Manson","CC BY-SA 2.0"],
  hawkmoth: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5d/Hummingbird_hawk_moth_%28Macroglossum_stellatarum%29_in_flight.jpg/500px-Hummingbird_hawk_moth_%28Macroglossum_stellatarum%29_in_flight.jpg","https://commons.wikimedia.org/wiki/File:Hummingbird_hawk_moth_(Macroglossum_stellatarum)_in_flight.jpg","Charles J. Sharp","CC BY-SA 4.0"],
  humsun2: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/8/85/Humblot%E2%80%99s_sunbird.jpg/500px-Humblot%E2%80%99s_sunbird.jpg","https://commons.wikimedia.org/wiki/File:Humblot%E2%80%99s_sunbird.jpg","Dave Brown","CC0"],
  iiwi: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/1/15/Vestiaria_coccinea_-Hawaii_-adult-8_%283%29.jpg/500px-Vestiaria_coccinea_-Hawaii_-adult-8_%283%29.jpg","https://commons.wikimedia.org/wiki/File:Vestiaria_coccinea_-Hawaii_-adult-8_(3).jpg","HarmonyonPlanetEarth","CC BY 2.0"],
  indwhe1: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cc/Indian_white-eye_%28Zosterops_palpebrosus_egregius%29.jpg/500px-Indian_white-eye_%28Zosterops_palpebrosus_egregius%29.jpg","https://commons.wikimedia.org/wiki/File:Indian_white-eye_(Zosterops_palpebrosus_egregius).jpg","Charles J. Sharp","CC BY-SA 4.0"],
  litspi1: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9b/SpiderhunterSabah.jpg/500px-SpiderhunterSabah.jpg","https://commons.wikimedia.org/wiki/File:SpiderhunterSabah.jpg","Jackfrowde","CC BY-SA 4.0"],
  madwhe1: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8a/Zosterops_maderaspatanus_-_%D0%9B%D0%B0%D1%80%D0%B8%D1%81%D0%B0_%D0%90%D1%80%D1%82%D0%B5%D0%BC%D1%8C%D0%B5%D0%B2%D0%B0_-_451093032.jpeg/500px-Zosterops_maderaspatanus_-_%D0%9B%D0%B0%D1%80%D0%B8%D1%81%D0%B0_%D0%90%D1%80%D1%82%D0%B5%D0%BC%D1%8C%D0%B5%D0%B2%D0%B0_-_451093032.jpeg","https://commons.wikimedia.org/wiki/File:Zosterops_maderaspatanus_-_%D0%9B%D0%B0%D1%80%D0%B8%D1%81%D0%B0_%D0%90%D1%80%D1%82%D0%B5%D0%BC%D1%8C%D0%B5%D0%B2%D0%B0_-_451093032.jpeg","Лариса Артемьева","CC0"],
  malsun1: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/3/30/Malachite_Sunbird_on_Leucospermum.jpg/500px-Malachite_Sunbird_on_Leucospermum.jpg","https://commons.wikimedia.org/wiki/File:Malachite_Sunbird_on_Leucospermum.jpg","Gouldingken","CC BY-SA 4.0"],
  marsun2: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5e/Marico_sunbird%2C_Cinnyris_mariquensis%2C_at_Marakele_National_Park%2C_Limpopo%2C_South_Africa_%2831756233857%29.jpg/500px-Marico_sunbird%2C_Cinnyris_mariquensis%2C_at_Marakele_National_Park%2C_Limpopo%2C_South_Africa_%2831756233857%29.jpg","https://commons.wikimedia.org/wiki/File:Marico_sunbird,_Cinnyris_mariquensis,_at_Marakele_National_Park,_Limpopo,_South_Africa_(31756233857).jpg","Derek Keats","CC BY 2.0"],
  maswhe2: ["photos/maswhe2.jpg","https://www.inaturalist.org/observations/401386975","Paulo Caseirito","CC0"],
  maswhe3: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/0/03/Mauritius_grey_white-eye_%28Zosterops_mauritianus%29.jpg/500px-Mauritius_grey_white-eye_%28Zosterops_mauritianus%29.jpg","https://commons.wikimedia.org/wiki/File:Mauritius_grey_white-eye_(Zosterops_mauritianus).jpg","Charles J. Sharp","CC BY-SA 4.0"],
  maysun2: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/9/95/Mayotte_sunbird_%28Cinnyris_coquerellii%29.png/500px-Mayotte_sunbird_%28Cinnyris_coquerellii%29.png","https://commons.wikimedia.org/wiki/File:Mayotte_sunbird_(Cinnyris_coquerellii).png","DonoMonstrum","CC BY-SA 4.0"],
  micmyz1: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d5/Myzomela_rubratra_-Saipan-8.jpg/500px-Myzomela_rubratra_-Saipan-8.jpg","https://commons.wikimedia.org/wiki/File:Myzomela_rubratra_-Saipan-8.jpg","Peter","CC BY-SA 2.0"],
  necmyz1: ["photos/necmyz1.jpg","https://www.inaturalist.org/observations/123668725","FGK","CC BY-SA 4.0 (cropped)"],
  newsun2: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cb/S%C3%A3o_Tom%C3%A9_sunbird_%28Anabathmis_newtonii%29_male.jpg/500px-S%C3%A3o_Tom%C3%A9_sunbird_%28Anabathmis_newtonii%29_male.jpg","https://commons.wikimedia.org/wiki/File:S%C3%A3o_Tom%C3%A9_sunbird_(Anabathmis_newtonii)_male.jpg","Charles J. Sharp","CC BY-SA 4.0"],
  nezbel1: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/2/29/New_Zealand_bellbird_%28Anthornis_melanura%29_male_Tiritiri_Matangi.jpg/500px-New_Zealand_bellbird_%28Anthornis_melanura%29_male_Tiritiri_Matangi.jpg","https://commons.wikimedia.org/wiki/File:New_Zealand_bellbird_(Anthornis_melanura)_male_Tiritiri_Matangi.jpg","Charles J. Sharp","CC BY-SA 4.0"],
  nivsun2: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e9/Nile_Valley_Sunbird.jpg/500px-Nile_Valley_Sunbird.jpg","https://commons.wikimedia.org/wiki/File:Nile_Valley_Sunbird.jpg","Mohamed Sabry Photographer","CC BY-SA 4.0"],
  olbsun2: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cf/Cinnyris_jugularis_male.jpg/500px-Cinnyris_jugularis_male.jpg","https://commons.wikimedia.org/wiki/File:Cinnyris_jugularis_male.jpg","JJ Harrison","CC BY-SA 3.0"],
  olbsun31: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3c/Olive-backed_Sunbird_male%2C_Misamis_Oriental%2C_Philippines_1.jpg/500px-Olive-backed_Sunbird_male%2C_Misamis_Oriental%2C_Philippines_1.jpg","https://commons.wikimedia.org/wiki/File:Olive-backed_Sunbird_male,_Misamis_Oriental,_Philippines_1.jpg","Domzjuniorwildlife","CC BY-SA 4.0"],
  olbsun4: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/f/ff/Cinnyris_jugularis_-_Kent_Ridge_Park.jpg/500px-Cinnyris_jugularis_-_Kent_Ridge_Park.jpg","https://commons.wikimedia.org/wiki/File:Cinnyris_jugularis_-_Kent_Ridge_Park.jpg","JJ Harrison","CC BY-SA 4.0"],
  orbmyz1: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/4/44/Sulfur-breasted_Myzomela.jpg/500px-Sulfur-breasted_Myzomela.jpg","https://commons.wikimedia.org/wiki/File:Sulfur-breasted_Myzomela.jpg","JJ Harrison","CC BY-SA 3.0"],
  pabflo1: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9a/Pale_billed_Flowerpecker2.jpg/500px-Pale_billed_Flowerpecker2.jpg","https://commons.wikimedia.org/wiki/File:Pale_billed_Flowerpecker2.jpg","Rose Thumboor","CC BY-SA 4.0"],
  palsun2: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/9/91/Palestine_sunbird_%28Cinnyris_osea_osea%29_male.jpg/500px-Palestine_sunbird_%28Cinnyris_osea_osea%29_male.jpg","https://commons.wikimedia.org/wiki/File:Palestine_sunbird_(Cinnyris_osea_osea)_male.jpg","Charles J. Sharp","CC BY-SA 4.0"],
  pursun3: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5a/PR-SunbirdM-Sandeep.jpg/500px-PR-SunbirdM-Sandeep.jpg","https://commons.wikimedia.org/wiki/File:PR-SunbirdM-Sandeep.jpg","Swardeepak","CC BY-SA 4.0"],
  pursun4: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/7/72/Purple_Sunbird_Male%2C_Bangalore%2C_India.jpeg/500px-Purple_Sunbird_Male%2C_Bangalore%2C_India.jpeg","https://commons.wikimedia.org/wiki/File:Purple_Sunbird_Male,_Bangalore,_India.jpeg","Nicholas Iyadurai","CC BY-SA 4.0"],
  railor4: ["photos/railor4.jpg","https://www.inaturalist.org/observations/412412559","Cheongweei Gan","CC BY 4.0 (cropped)"],
  railor5: ["photos/railor5.jpg","https://www.inaturalist.org/observations/207833789","Donald Davesne","CC BY 4.0"],
  resflo1: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/7/79/Dicaeum_australe_27099483.jpg/500px-Dicaeum_australe_27099483.jpg","https://commons.wikimedia.org/wiki/File:Dicaeum_australe_27099483.jpg","Pauline Carmel Joy Eje","CC BY 4.0"],
  scbflo1: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e6/Scarlet-backed_flowerpecker_%28Dicaeum_cruentatum%29_male_Double_Haven.jpg/500px-Scarlet-backed_flowerpecker_%28Dicaeum_cruentatum%29_male_Double_Haven.jpg","https://commons.wikimedia.org/wiki/File:Scarlet-backed_flowerpecker_(Dicaeum_cruentatum)_male_Double_Haven.jpg","Charles J. Sharp","CC BY-SA 4.0"],
  sccsun2: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3c/Scarlet-chested_sunbird%2C_Chalcomitra_senegalensis%2C_at_Lake_Chivero%2C_Harare%2C_Zimbabwe_-_male_%2821247780653%29.jpg/500px-Scarlet-chested_sunbird%2C_Chalcomitra_senegalensis%2C_at_Lake_Chivero%2C_Harare%2C_Zimbabwe_-_male_%2821247780653%29.jpg","https://commons.wikimedia.org/wiki/File:Scarlet-chested_sunbird,_Chalcomitra_senegalensis,_at_Lake_Chivero,_Harare,_Zimbabwe_-_male_(21247780653).jpg","Derek Keats","CC BY 2.0"],
  seysun2: ["photos/seysun2.jpg","https://www.inaturalist.org/observations/259995979","Joseph Morlan","CC BY-SA 4.0"],
  silver3: ["photos/silver3.jpg","https://www.inaturalist.org/observations/177752681","BIHNZ","CC BY 4.0"],
  sousun2: ["photos/sousun2.jpg","https://www.inaturalist.org/observations/44299533","desertnaturalist","CC BY 4.0"],
  swiwhe1: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3d/Resting_Zosterops_japonicus.jpg/500px-Resting_Zosterops_japonicus.jpg","https://commons.wikimedia.org/wiki/File:Resting_Zosterops_japonicus.jpg","Charles Lam","CC BY-SA 2.0"],
  tui1: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ef/Tui_%28Prosthemadera_novaeseelandiae%29_Tiritiri_Matangi.jpg/500px-Tui_%28Prosthemadera_novaeseelandiae%29_Tiritiri_Matangi.jpg","https://commons.wikimedia.org/wiki/File:Tui_(Prosthemadera_novaeseelandiae)_Tiritiri_Matangi.jpg","Charles J. Sharp","CC BY-SA 4.0"],
  varsun2: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/2/23/2009-variable-sunbird.jpg/500px-2009-variable-sunbird.jpg","https://commons.wikimedia.org/wiki/File:2009-variable-sunbird.jpg","Yathin S Krishnappa","CC BY-SA 3.0"],
  warwhe1: ["https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b1/Japanese_white-eye_at_Tenn%C5%8Dji_Park_in_Osaka%2C_January_2016_III.jpg/500px-Japanese_white-eye_at_Tenn%C5%8Dji_Park_in_Osaka%2C_January_2016_III.jpg","https://commons.wikimedia.org/wiki/File:Japanese_white-eye_at_Tenn%C5%8Dji_Park_in_Osaka,_January_2016_III.jpg","Laitche","CC BY-SA 4.0"],
};
