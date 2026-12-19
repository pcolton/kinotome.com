const figure = document.querySelector("figure");
const controls = figure.querySelector('[role="group"]');
const caption = figure.querySelector("figcaption span");
const descriptions = {
  select: caption.textContent,
  remove: "The ends join together, leaving 9 seconds of video.",
  trim: "Only the 6 seconds inside the selection remain."
};

controls.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  figure.dataset.edit = button.value;
  for (const option of controls.children) {
    option.setAttribute("aria-pressed", String(option === button));
  }
  caption.textContent = descriptions[button.value];
});
controls.hidden = false;
