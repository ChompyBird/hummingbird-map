// Species pages: the month buttons change the large map. It opens on the current month.
const map = document.getElementById("month-map"), name = document.getElementById("month-name");
const buttons = [...document.querySelectorAll(".months button")];
function show(button) {
  const month = button.getAttribute("aria-label");
  for (const other of buttons) other.setAttribute("aria-pressed", other === button);
  map.src = `${button.dataset.month}.webp`;
  map.alt = map.alt.replace(/ in \w+$/, ` in ${month}`);
  name.textContent = month;
}
for (const button of buttons) button.onclick = () => show(button);
show(buttons[new Date().getMonth()]);
