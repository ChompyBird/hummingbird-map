// Shared by the state, species and country pages: the town search, and long lists that start short.

// The town goes to the map after the "#", which stays in the browser, and the map searches for it.
for (const form of document.querySelectorAll("form.town")) form.onsubmit = (e) => {
  e.preventDefault();
  const town = form.querySelector("input").value.trim(), near = form.dataset.near;
  location.href = `${form.getAttribute("action")}#${form.dataset.plain ? "" : "arrivals=1&"}find=${encodeURIComponent(town || "1")}${near ? `&near=${encodeURIComponent(near)}` : ""}`;
};

// Every row is in the page from the start. Only the first dozen show until someone searches or asks for the rest.
const plain = (text) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
for (const box of document.querySelectorAll(".long")) {
  const rows = [...box.querySelectorAll(":scope > ul > li")], search = box.querySelector("input"), more = box.querySelector(".more"), said = box.querySelector(".said");
  const names = rows.map((row) => plain(row.dataset.name ?? ""));
  const start = box.classList.contains("short");
  let open = !start;
  const draw = () => {
    const query = plain(search?.value ?? "");
    let shown = 0;
    rows.forEach((row, i) => { row.hidden = !!query && !(names[i].startsWith(query) || names[i].includes(` ${query}`)); shown += !row.hidden; });
    box.classList.toggle("short", !open && !query);
    if (more) {
      more.hidden = !!query;
      more.setAttribute("aria-expanded", open);
      more.textContent = open ? box.dataset.less ?? "Show fewer" : more.dataset.all;
    }
    if (said) said.textContent = !query ? "" : shown ? `${shown} ${box.dataset.found ?? "found"}` : box.dataset.none ?? "No match. Check the spelling?";
  };
  if (search) search.oninput = draw;
  if (more) more.onclick = () => {
    open = !open;
    draw();
    if (!open) box.scrollIntoView({ block: "start" });
  };
}
