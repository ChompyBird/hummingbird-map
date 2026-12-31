// Species pages: the month buttons change the large map, and "Play the year" runs through them. It opens on the current month.
const map = document.getElementById("month-map"), name = document.getElementById("month-name"), play = document.getElementById("play");
const buttons = [...document.querySelectorAll(".months [data-month]")];
const PLAY = play.textContent, from = map.dataset.from ?? ""; // pages outside species/ say where the pictures are, and bring their own words
let current = 0, timer = null;
function show(i) {
  current = i;
  const button = buttons[i], month = button.getAttribute("aria-label");
  for (const other of buttons) other.setAttribute("aria-pressed", other === button);
  map.src = `${from}${button.dataset.month}.webp`;
  map.alt = map.dataset.alt ? map.dataset.alt.replace("{month}", month) : map.alt.replace(/ in \w+$/, ` in ${month}`);
  name.textContent = month[0].toUpperCase() + month.slice(1);
}
function stop() {
  clearTimeout(timer);
  timer = null;
  play.textContent = PLAY;
  name.setAttribute("aria-live", "polite");
}
buttons.forEach((button, i) => { button.onclick = () => { stop(); show(i); }; });
show(new Date().getMonth());

play.onclick = async () => {
  if (timer) return stop();
  play.textContent = play.dataset.stop ?? "Stop";
  name.setAttribute("aria-live", "off"); // twelve months in a row is too much to read out
  const run = timer = setTimeout(() => {}, 0);
  // All twelve maps first, so none is missing when its turn comes.
  await Promise.all(buttons.map((button) => { const image = new Image(); image.src = `${from}${button.dataset.month}.webp`; return image.decode().catch(() => {}); }));
  if (timer !== run) return; // stopped meanwhile
  let left = 12;
  const step = () => {
    show((current + 1) % 12);
    timer = --left ? setTimeout(step, 850) : null;
    if (!timer) stop();
  };
  step();
};
