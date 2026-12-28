// Species pages: the month buttons change the large map, and "Play the year" runs through them. It opens on the current month.
const map = document.getElementById("month-map"), name = document.getElementById("month-name"), play = document.getElementById("play");
const buttons = [...document.querySelectorAll(".months [data-month]")];
let current = 0, timer = null;
function show(i) {
  current = i;
  const button = buttons[i], month = button.getAttribute("aria-label");
  for (const other of buttons) other.setAttribute("aria-pressed", other === button);
  map.src = `${button.dataset.month}.webp`;
  map.alt = map.alt.replace(/ in \w+$/, ` in ${month}`);
  name.textContent = month;
}
function stop() {
  clearTimeout(timer);
  timer = null;
  play.textContent = "Play the year";
  name.setAttribute("aria-live", "polite");
}
buttons.forEach((button, i) => { button.onclick = () => { stop(); show(i); }; });
show(new Date().getMonth());

play.onclick = async () => {
  if (timer) return stop();
  play.textContent = "Stop";
  name.setAttribute("aria-live", "off"); // twelve months in a row is too much to read out
  const run = timer = setTimeout(() => {}, 0);
  // All twelve maps first, so none is missing when its turn comes.
  await Promise.all(buttons.map((button) => { const image = new Image(); image.src = `${button.dataset.month}.webp`; return image.decode().catch(() => {}); }));
  if (timer !== run) return; // stopped meanwhile
  let left = 12;
  const step = () => {
    show((current + 1) % 12);
    timer = --left ? setTimeout(step, 850) : null;
    if (!timer) stop();
  };
  step();
};
