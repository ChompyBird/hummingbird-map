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
