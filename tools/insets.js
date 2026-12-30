// Alaska and Hawaii, drawn smaller in the corner of the map of every state. state-pages.html uses this.
// Hawaii has no wild hummingbirds, so its outline is kept only here. Natural Earth, public domain.
const HAWAII = [[[-160.11,22],[-160.12,21.96],[-160.24,21.87],[-160.25,21.83],[-160.24,21.79],[-160.21,21.78],[-160.17,21.85],[-160.14,21.87],[-160.08,21.89],[-160.07,21.96],[-160.05,21.98],[-160.08,22.01],[-160.11,22]],[[-159.3,22.15],[-159.31,22.18],[-159.34,22.21],[-159.4,22.24],[-159.43,22.22],[-159.48,22.23],[-159.5,22.21],[-159.57,22.23],[-159.67,22.17],[-159.72,22.16],[-159.78,22.07],[-159.79,22.02],[-159.76,21.98],[-159.65,21.94],[-159.6,21.89],[-159.44,21.87],[-159.35,21.93],[-159.33,21.96],[-159.33,22.05],[-159.29,22.11],[-159.3,22.15]],[[-157.71,21.35],[-157.71,21.38],[-157.74,21.4],[-157.72,21.45],[-157.77,21.45],[-157.78,21.41],[-157.84,21.46],[-157.84,21.53],[-157.89,21.58],[-157.93,21.68],[-157.97,21.71],[-158.01,21.7],[-158.05,21.67],[-158.07,21.63],[-158.12,21.59],[-158.24,21.59],[-158.28,21.58],[-158.23,21.53],[-158.22,21.47],[-158.19,21.45],[-158.18,21.4],[-158.13,21.37],[-158.12,21.3],[-158.09,21.29],[-157.98,21.32],[-157.91,21.3],[-157.88,21.3],[-157.81,21.25],[-157.76,21.27],[-157.69,21.26],[-157.65,21.31],[-157.71,21.35]],[[-156.75,21.17],[-156.9,21.16],[-156.96,21.21],[-156.99,21.18],[-157.19,21.2],[-157.21,21.22],[-157.26,21.22],[-157.25,21.18],[-157.3,21.14],[-157.29,21.09],[-157.07,21.1],[-156.95,21.06],[-156.87,21.05],[-156.76,21.09],[-156.71,21.16],[-156.75,21.17]],[[-156.85,20.88],[-156.89,20.92],[-156.99,20.93],[-157.06,20.91],[-157.05,20.87],[-156.99,20.85],[-156.98,20.76],[-156.96,20.73],[-156.83,20.76],[-156.8,20.81],[-156.85,20.88]],[[-156.56,20.6],[-156.61,20.59],[-156.67,20.56],[-156.7,20.52],[-156.68,20.5],[-156.54,20.51],[-156.53,20.53],[-156.56,20.6]],[[-156,20.8],[-156.12,20.84],[-156.17,20.86],[-156.23,20.93],[-156.28,20.95],[-156.33,20.95],[-156.38,20.92],[-156.48,20.91],[-156.54,21],[-156.6,21.03],[-156.67,21],[-156.7,20.92],[-156.68,20.88],[-156.62,20.81],[-156.53,20.77],[-156.49,20.8],[-156.46,20.78],[-156.45,20.64],[-156.41,20.59],[-156.3,20.58],[-156.2,20.63],[-156.05,20.65],[-155.98,20.72],[-155.98,20.76],[-156,20.8]],[[-154.9,19.57],[-154.97,19.64],[-154.99,19.73],[-155.02,19.75],[-155.09,19.73],[-155.09,19.86],[-155.17,19.95],[-155.33,20.05],[-155.53,20.13],[-155.59,20.12],[-155.65,20.17],[-155.74,20.24],[-155.83,20.26],[-155.88,20.25],[-155.9,20.15],[-155.82,20.02],[-155.85,19.98],[-155.93,19.87],[-156.04,19.78],[-156.06,19.73],[-156.04,19.67],[-155.98,19.61],[-155.95,19.54],[-155.89,19.36],[-155.92,19.14],[-155.88,19.03],[-155.7,18.95],[-155.68,18.91],[-155.6,19],[-155.55,19.1],[-155.5,19.14],[-155.36,19.2],[-155.29,19.26],[-155.2,19.26],[-155.03,19.32],[-154.92,19.4],[-154.87,19.41],[-154.81,19.51],[-154.9,19.57]]];

// An equal-area projection, so Alaska is not stretched as it would be on the web map: middle longitude, two true latitudes.
const albers = (middle, a, b) => {
  const rad = Math.PI / 180, n = (Math.sin(a * rad) + Math.sin(b * rad)) / 2, c = Math.cos(a * rad) ** 2 + 2 * n * Math.sin(a * rad);
  return ([lng, lat]) => { const r = Math.sqrt(c - 2 * n * Math.sin(lat * rad)) / n, turn = n * (lng - middle) * rad; return [r * Math.sin(turn), r * Math.cos(turn)]; }; // down is south
};
// Fits outlines into a box, and returns what turns any of them into the "d" of a path, to the nearest half unit.
function fit(rings, project, left, top, width, height) {
  const points = rings.flat().map(project), xs = points.map((p) => p[0]), ys = points.map((p) => p[1]);
  const [w, n] = [Math.min(...xs), Math.min(...ys)], scale = Math.min(width / (Math.max(...xs) - w), height / (Math.max(...ys) - n));
  return (own) => own.map((ring) => {
    const at = ring.map((p) => { const [x, y] = project(p); return [left + (x - w) * scale, top + (y - n) * scale].map((v) => (Math.round(v * 2) / 2).toString()).join(" "); }).filter((p, i, all) => p !== all[i - 1]);
    return at.length > 3 ? `M${at.join("L")}Z` : "";
  }).join("");
}

// `boroughs` are Alaska's, as { rings, color }, and `outline` is the state's.
export function addInsets(svg, { boroughs, outline, page, title }) {
  const make = (tag, props, parent, text) => { const node = document.createElementNS("http://www.w3.org/2000/svg", tag); for (const k in props) node.setAttribute(k, props[k]); if (text) node.textContent = text; parent.append(node); return node; };
  const [, , width] = svg.getAttribute("viewBox").split(" ").map(Number), shapes = svg.querySelector("g"), names = [...svg.querySelectorAll(".names")].at(-1);
  svg.setAttribute("viewBox", `0 0 ${width} 580`);

  const alaska = fit(outline, albers(-154, 55, 65), 6, 402, 250, 172), link = make("a", { href: page, tabindex: "-1" }, shapes);
  make("title", {}, link, title);
  for (const { rings, color } of boroughs) {
    const d = alaska(rings.filter((ring) => ring.every(([x]) => x > -179))); // without the few islands past the date line
    if (d) make("path", { d, fill: color, style: `stroke:${color}` }, link);
  }
  make("path", { d: alaska(outline), class: "edge" }, link);
  make("text", { x: 136, y: 470, "font-size": 10, class: "ak" }, names, "Alaska");

  const pattern = make("pattern", { id: "hatch", width: 6, height: 6, patternUnits: "userSpaceOnUse" }, make("defs", {}, svg));
  make("path", { d: "M0 0H6V6H0Z", class: "ground" }, pattern);
  make("path", { d: "M-1 7L7 -1M-1 1L1 -1M5 7L7 5", class: "lines" }, pattern);
  const hawaii = make("g", {}, shapes);
  make("title", {}, hawaii, "Hawaii: no wild hummingbirds");
  make("path", { d: fit(HAWAII, albers(-157, 8, 18), 285, 480, 130, 90)(HAWAII), class: "none", fill: "url(#hatch)" }, hawaii);
  make("text", { x: 358, y: 542, "font-size": 10, class: "off" }, names, "Hawaii");
}