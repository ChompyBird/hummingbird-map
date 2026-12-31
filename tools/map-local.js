// Makes the map page in other languages, such as public/es/index.html, from public/index.html. state-pages.html runs this;
// see make-state-pages.ps1. The page's own text comes from map-es.js, map-pt.js and map-fr.js, and what the code writes later
// from public/words-es.js and so on. After changing text in index.html, change it in those too: the build stops and names
// anything left in English.
import spanish from "/_build/map-es.js";
import portuguese from "/_build/map-pt.js";
import french from "/_build/map-fr.js";

export const localMaps = (source) => Object.fromEntries([spanish, portuguese, french].map((words) => [`${words.lang}/index.html`, localMap(source, words)]));

function localMap(source, { lang, first: firstPage, text: TEXT, parts: PARTS }) {
  const page = new DOMParser().parseFromString(source, "text/html"), done = new Set(), used = new Set();
  page.querySelector("#own-language").remove(); // only the main address picks a language
  // Country pages are behind the first yellow button here, so the menu leads to the dates for the USA instead.
  page.querySelector("#languages .countries").setAttribute("href", "states/");
  const words = new Map(TEXT), squeeze = (text) => text.replace(/\s+/g, " ").trim();
  const missing = [];
  for (const [where, html] of PARTS) {
    const node = page.querySelector(where);
    if (!node) throw new Error(`${lang} map: ${where} is not in index.html`);
    const ids = (root) => [...root.querySelectorAll("[id]")].map((n) => n.id).sort().join();
    const before = ids(node);
    node.innerHTML = html;
    if (ids(node) !== before) throw new Error(`${lang} map: the parts of ${where} have changed`);
    done.add(node);
  }
  const settled = (node) => { for (let n = node; n; n = n.parentElement) if (done.has(n)) return true; return false; };
  const pick = (text) => { used.add(text); return words.get(text); };
  // Whole pieces with tags in them, then what is left, word by word.
  for (const node of page.querySelectorAll("body *")) if (!settled(node) && node.children.length && words.has(squeeze(node.innerHTML))) { node.innerHTML = pick(squeeze(node.innerHTML)); done.add(node); }
  const walk = page.createTreeWalker(page.documentElement, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const node = walk.currentNode, text = squeeze(node.data);
    if (!/[a-z]/i.test(text) || /^(SCRIPT|STYLE)$/.test(node.parentElement.tagName) || settled(node.parentElement) || node.parentElement.closest(".trap, .language")) continue;
    if (words.has(text)) node.data = node.data.replace(node.data.trim(), pick(text)); else missing.push(text);
  }
  for (const node of page.querySelectorAll("*")) for (const name of ["title", "aria-label", "placeholder", "alt", "content"]) {
    const text = node.getAttribute(name);
    if (!text || settled(node) || (name === "content" && !/description|title|alt|site_name/.test(`${node.name || ""} ${node.getAttribute("property") || ""}`))) continue;
    if (words.has(text)) node.setAttribute(name, pick(text)); else missing.push(`${name}: ${text}`);
  }
  if (missing.length) throw new Error(`${lang} map: translate these in map-${lang}.js: ${missing.join(" | ")}`);
  const spare = TEXT.map(([en]) => en).filter((en) => !used.has(en));
  if (spare.length) throw new Error(`${lang} map: no longer in index.html: ${spare.join(" | ")}`);

  page.documentElement.lang = lang;
  // Everything is one folder up, for this page and for the files its code reads.
  page.querySelector("meta[charset]").after("\n", Object.assign(page.createElement("base"), { href: "../" }));
  page.querySelector('link[href="data/US.json"]').remove(); // only the English map opens on the USA
  page.querySelector('link[href="lang.js"]').insertAdjacentHTML("afterend", `\n<link rel="modulepreload" href="words-${lang}.js">\n<link rel="preload" href="names-${lang}.json" as="fetch" crossorigin>`);
  page.querySelector('meta[property="og:type"]').insertAdjacentHTML("beforebegin", `<meta property="og:locale" content="${lang}">\n`);
  const [first, second] = page.querySelectorAll("#explore > a");
  first.setAttribute("href", firstPage);
  second.setAttribute("href", `${lang}/${lang === "fr" ? "especes" : "especies"}/`);
  return `<!DOCTYPE html>\n<!-- Made from public/index.html by tools/map-local.js. Change it there, not here. -->\n${page.documentElement.outerHTML}\n`;
}
