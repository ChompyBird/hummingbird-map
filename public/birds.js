// Photos and links for each species. Photos are freely licensed, from Wikimedia Commons and iNaturalist, and must keep their credit.
// photos.json holds [picture, credit page, author, licence] per species; rebuild it with tools/update-photos.ps1.
let ready;
export const loadPhotos = () => (ready ??= fetch("photos.json").then((res) => {
  if (!res.ok) throw new Error(res.status);
  return res.json();
}).catch(() => { ready = undefined; return {}; })); // everything still works without photos

// Species with a page on All About Birds, which covers the USA and Canada.
const GUIDE = new Set(["rthhum", "annhum", "bkchum", "rufhum", "allhum", "coshum", "brthum", "calhum", "bubhum", "brbhum", "vichum", "maghum1", "buthum", "luchum", "whehum"]);

export function birdLinks({ code, name }) {
  const links = [["eBird", `https://ebird.org/species/${encodeURIComponent(code)}`]];
  if (GUIDE.has(code)) links.unshift(["All About Birds", `https://www.allaboutbirds.org/guide/${name.replace(/'/g, "").replace(/ /g, "_")}`]);
  return links;
}

// Species with a page of their own on this site: the ones in COMMON in tools/species-pages.js.
const PAGES = new Set(["rthhum", "annhum", "bkchum", "rufhum", "allhum", "coshum", "brthum", "calhum", "bubhum", "brbhum", "vichum", "maghum1", "buthum", "luchum"]);
export const birdPage = ({ code, name }) => (PAGES.has(code) ? `species/${name.toLowerCase().replace(/'/g, "").replace(/ /g, "-")}/` : null);

// The bird drawn on the map, in a 64 by 64 box.
export const BIRD = "M62 17 L47 23 C45 17 37 16 34 22 C33 24 32.5 26 31.5 28 C27 18 18 9 6 5 C7 18 14 29 26 35 C23 41 18 47 10 55 L17 54 L18 60 C27 55 36 48 41 39 C44 34 47 30 47.5 26 Z";

// Hand-picked, well-separated colors for species found in the USA and Canada.
export const COLORS = {
  rthhum: "#d7142e", annhum: "#e0218a", bkchum: "#5b2a9d", rufhum: "#e8630a",
  allhum: "#8fae00", coshum: "#9b4dff", brthum: "#0c8f5a", calhum: "#ff7fb6",
  bubhum: "#b98a4a", brbhum: "#0077d9", vichum: "#7f7bd6", maghum1: "#0f4d3a",
  buthum: "#19b5e6", luchum: "#8e1b6b", whehum: "#38c78f", berhum: "#7a4a22",
  grnvie1: "#00a5a0", gnbman: "#4c6b12", plcsta: "#77858f", cubeme1: "#2fae2f",
  bahwoo: "#c57bd8", cinhum1: "#c4541f", xanhum: "#14596e", bumhum: "#d94f70",
};

// Where to hold each photo when it is cut to a square, so the whole bird stays in it.
export const FRAMING = {
  rthhum: "50% 100%", annhum: "12% 50%", rufhum: "42% 50%", allhum: "50% 85%", brthum: "60% 50%", coshum: "48% 50%", brbhum: "50% 50%",
  calhum: "14% 50%", bubhum: "59% 50%", maghum1: "67% 50%", vichum: "50% 72%", luchum: "50% 70%",
  andeme1: "90% 50%", andhil3: "10% 50%", blainc1: "80% 50%", buwsta1: "60% 50%", cither1: "80% 50%", colinc1: "20% 50%",
  fietop1: "50% 100%", gybsab1: "60% 50%", greher1: "80% 50%", gnbman: "70% 50%", antman2: "70% 50%", hobher2: "75% 50%",
  inawoo2: "50% 0%", jamman1: "75% 50%", lesvio1: "65% 50%", giahum2: "100% 50%", gybsab4: "24% 50%", pabher1: "35% 50%", rubher: "55% 50%",
  scther1: "85% 50%", spthum1: "80% 50%", spehum1: "35% 50%", tufcoq1: "20% 50%", swthum1: "50% 100%", tolblo1: "85% 50%",
  tousun1: "50% 73%", vepcor1: "20% 50%", vifbri1: "50% 57%", whbeme1: "90% 50%", whbhum1: "50% 15%", whceme1: "50% 60%",
  whccoq1: "80% 50%", wictho2: "35% 50%", caneme1: "15% 50%", dushum1: "85% 50%", glbeme1: "70% 50%", berhum: "50% 75%",
};
// Too tall or wide for a square, so these are shown whole with this color beside them, close to that of the picture's edges.
export const WHOLE = {
  buthum: "#ece7cf", blttra1: "#c3ad8c", boorat2: "#a5a385", braeme2: "#fff", coheme1: "#475038", empbri1: "#eee7d6", giahum3: "#788522",
  gobsta4: "#8ba28d", grcbri1: "#b4b2b1", hoapuf1: "#a7ad8b", horsun2: "#97983f", koeher1: "#808544", lotsyl1: "#77a069", plbeme1: "#a4af9d",
  amahum1: "#a68a47", vereme1: "#34331b", ruccoq1: "#5f6732", grepuf1: "#496d1e", antman3: "#94948e", retcom1: "#444", scthum1: "#fcfefe", shisun1: "#555e44", tutpuf1: "#eceee5", vitsyl1: "#90a275", weseme1: "#c3d07a", tabher1: "#4b6825",
};
