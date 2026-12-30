// The language of the page, and its words. English text is written where it is used and doubles as the key to its
// translation in words-es.js. t("{n} species", { n: 4 }) gives "4 species" or "4 especies".
export const lang = document.documentElement.lang || "en";
const { WORDS: words, PLACES: places = {} } = lang === "en" ? { WORDS: {} } : await import(`./words-${lang}.js`);
export const t = (text, values = {}) => {
  if (lang !== "en" && !(text in words)) console.warn(`Not translated: ${text}`);
  return (words[text] ?? text).replace(/\{(\w+)\}/g, (_, name) => values[name]);
};
// The name of a province in the page's language, where it has one.
export const local = (name) => places[name] ?? name;
// How dates and numbers are written: the visitor's own way, or the page's language if the visitor's is another.
export const locale = lang === "en" || navigator.language.startsWith(lang) ? undefined : { es: "es-419", pt: "pt-BR" }[lang] ?? lang; // 419: Latin America
export const num = (n) => n.toLocaleString(locale);
// The country in the visitor's language setting, such as CO in es-CO. Empty when there is none.
export const homeland = navigator.language.match(/^[a-z]{2}-([A-Z]{2})$/)?.[1] ?? "";
