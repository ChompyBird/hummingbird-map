// Species pages of a region: the country buttons show only the birds of that country. A link such as #PE, from the page about
// Peru, opens with it picked.
const buttons = [...document.querySelectorAll(".choose [data-in]")], cards = [...document.querySelectorAll(".birds > [data-in]")], shown = document.getElementById("shown");
function pick(code) {
  if (!buttons.some((b) => b.dataset.in === code)) code = "";
  for (const button of buttons) button.setAttribute("aria-pressed", button.dataset.in === code);
  let count = 0;
  for (const card of cards) count += !(card.hidden = !!code && !card.dataset.in.split(" ").includes(code));
  shown.textContent = `${count} / ${cards.length}`;
}
for (const button of buttons) button.onclick = () => {
  pick(button.dataset.in);
  history.replaceState(null, "", button.dataset.in ? `#${button.dataset.in}` : location.pathname);
};
const fromLink = () => pick(location.hash.slice(1));
addEventListener("hashchange", fromLink);
fromLink();
