// State pages: a county's dates show when it is pointed at. Clicking keeps it, until it is clicked again or another one is.
// The highlight is an outline drawn on top: moving the county itself would make the browser lose the click.
const line = document.getElementById("county"), hint = document.getElementById("hint");
const counties = document.querySelectorAll(".map path");
const outline = document.createElementNS("http://www.w3.org/2000/svg", "path");
outline.classList.add("on");
for (const path of counties) {
  const title = path.querySelector("title"), text = title.textContent;
  title.remove(); // the line under the map says it instead
  path.onpointerenter = path.onclick = ({ type }) => {
    const kept = outline.classList.contains("kept"), shape = path.getAttribute("d");
    if (type !== "click" && kept) return;
    outline.classList.toggle("kept", type === "click" && !(kept && outline.getAttribute("d") === shape));
    outline.setAttribute("d", shape);
    line.textContent = text;
    hint.textContent = outline.classList.contains("kept") ? "Selected. Click it again to let go." : hint.dataset.start;
  };
}
counties[0]?.parentNode.append(outline);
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
