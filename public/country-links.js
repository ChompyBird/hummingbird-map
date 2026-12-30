// The pages about countries: [folder in countries/, folder in es/]. The page builder checks these against its own list.
const LINKS = {
  CA: ["canada"], MX: ["mexico", "mexico"], BZ: ["belize"], GT: ["guatemala", "guatemala"], HN: ["honduras", "honduras"], SV: ["el-salvador", "el-salvador"],
  NI: ["nicaragua", "nicaragua"], CR: ["costa-rica", "costa-rica"], PA: ["panama", "panama"], CU: ["cuba", "cuba"], JM: ["jamaica"], DO: ["dominican-republic", "republica-dominicana"],
  HT: ["haiti"], PR: ["puerto-rico", "puerto-rico"], BS: ["bahamas"], TT: ["trinidad-and-tobago"], CO: ["colombia", "colombia"], VE: ["venezuela", "venezuela"],
  EC: ["ecuador", "ecuador"], PE: ["peru", "peru"], BO: ["bolivia", "bolivia"], BR: ["brazil"], PY: ["paraguay", "paraguay"], UY: ["uruguay", "uruguay"],
  AR: ["argentina", "argentina"], CL: ["chile", "chile"], GY: ["guyana"], SR: ["suriname"], GF: ["french-guiana"],
};
for (const code of "TC KY VI VG AI MF KN AG MS GP DM MQ LC VC BB GD AW CW".split(" ")) LINKS[code] = ["caribbean-islands"];
// The pages in Portuguese and French.
const MORE = { pt: { BR: "brasil" }, fr: { CA: "canada", HT: "haiti", GF: "guyane", GP: "guadeloupe", MQ: "martinique", MF: "saint-martin" } };
// { href, english } in the language asked for if there is one, or null.
export function countryPage(code, lang) {
  const [en, es] = LINKS[code] ?? [], other = lang === "es" ? es : MORE[lang]?.[code];
  return !en ? null : lang !== "en" && other ? { href: `${lang}/${other}/`, english: false } : { href: `countries/${en}/`, english: true };
}
