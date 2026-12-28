// State pages: a county's dates show when it is pointed at. Clicking keeps it, until it is clicked again or another one is.
// The highlight is an outline drawn on top: moving the county itself would make the browser lose the click.
const line = document.getElementById("county"), hint = document.getElementById("hint"), there = document.getElementById("county-link");
const counties = [...document.querySelectorAll(".map path")];
const rows = new Map([...document.querySelectorAll("[data-county]")].map((row) => [Number(row.dataset.county), row]));
const outline = document.createElementNS("http://www.w3.org/2000/svg", "path");
outline.classList.add("on");
const texts = counties.map((path) => {
  const title = path.querySelector("title"), text = title.textContent;
  title.remove(); // the line under the map says it instead
  return text;
});
function pick(i, click, keep) {
  const kept = outline.classList.contains("kept"), shape = counties[i].getAttribute("d");
  if (!click && kept) return;
  const now = click && (keep || !(kept && outline.getAttribute("d") === shape));
  outline.classList.toggle("kept", now);
  outline.setAttribute("d", shape);
  line.textContent = texts[i];
  hint.textContent = now ? "Selected. Click it again to let go." : hint.dataset.start;
  for (const [n, row] of rows) row.setAttribute("aria-pressed", now && n === i);
  there.hidden = !now;
  there.href = `${there.dataset.map}#map=7/${counties[i].dataset.at}`;
}
counties.forEach((path, i) => {
  path.onpointerenter = () => pick(i, false);
  path.onclick = () => pick(i, true);
});
counties[0]?.parentNode.append(outline);
// A county chosen from the list shows on the map.
for (const [i, row] of rows) row.onclick = () => {
  pick(i, true, true);
  document.querySelector(".map").scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
};

// How long until feeder time, worked out from the page's own dates.
const count = document.getElementById("count"), today = new Date();
const dayOf = (date) => Math.round((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - Date.UTC(date.getFullYear(), 0, 0)) / 86400000);
if (count) {
  const { out, last, down, name } = count.dataset, now = dayOf(today), long = dayOf(new Date(today.getFullYear(), 11, 31));
  const days = now < out ? out - now : now > down ? long - now + Number(out) : 0;
  const number = document.createElement("b");
  number.textContent = days;
  if (days) count.append(number, ` ${days === 1 ? "day" : "days"} until the first feeders go up in ${name}`);
  else count.textContent = now <= last ? `Hummingbirds are arriving in ${name} about now. Is your feeder up?` : `Hummingbird season is on in ${name}`;
  count.hidden = false;
}
const mark = document.getElementById("today");
if (mark) { mark.style.left = `${(dayOf(today) / 366) * 100}%`; mark.hidden = false; }

// "Use this map": a picture to download, and code for a website with the credit in it.
const use = document.getElementById("use");
if (use) {
  const page = document.querySelector("link[rel=canonical]")?.href ?? location.href.split(/[?#]/)[0];
  const code = document.getElementById("use-code"), said = document.getElementById("use-said");
  code.value = code.value.replaceAll("PAGE", page);
  const open = () => { said.textContent = ""; use.showModal(); };
  document.getElementById("use-map").onclick = open;
  use.querySelector(".close").onclick = () => use.close();
  let outside = false; // a click outside the box closes it, but not a drag that began inside
  const beyond = ({ clientX: x, clientY: y }) => { const b = use.getBoundingClientRect(); return x < b.left || x > b.right || y < b.top || y > b.bottom; };
  use.onpointerdown = (e) => { outside = beyond(e); };
  use.onclick = (e) => { if (outside && e.target === use && beyond(e)) use.close(); };
  document.getElementById("use-copy").onclick = async () => {
    try { await navigator.clipboard.writeText(code.value); said.textContent = "Copied"; }
    catch { code.focus(); code.select(); said.textContent = "Press Ctrl+C to copy"; }
  };
  if (location.hash === "#use-map") open();
}
