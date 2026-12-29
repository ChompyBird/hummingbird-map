// Photos and links for each species. Photos are freely licensed, from Wikimedia Commons, and must keep their credit.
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
  calhum: "14% 50%", bubhum: "59% 50%", maghum1: "67% 50%", vichum: "50% 60%", luchum: "50% 70%", buthum: "50% 100%",
};
// Too tall for a square, so it is shown whole with this color beside it.
export const WHOLE = { buthum: "#ece7cf" };
