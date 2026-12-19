const figure = document.querySelector("figure");
const controls = figure.querySelector(".controls");
const edits = controls.querySelector('[role="group"]');
const playback = controls.querySelector(".playback");
const caption = figure.querySelector("figcaption span");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const descriptions = {
  select: caption.textContent,
  remove: "The ends join together, leaving 9 seconds of video.",
  trim: "Only the 6 seconds inside the selection remain.",
  split: "Splitting at 0:06 makes two clips of 6 and 9 seconds."
};

function showEdit(button) {
  figure.dataset.edit = button.value;
  for (const option of edits.children) {
    option.setAttribute("aria-pressed", String(option === button));
  }
  caption.textContent = descriptions[button.value];
}

function setPlaying(playing) {
  playback.classList.toggle("playing", playing);
  playback.title = playing ? "Pause examples" : "Play examples";
  playback.setAttribute("aria-label", playback.title);
  caption.setAttribute("aria-live", playing ? "off" : "polite");
}

// Use the progress ring as the clock so the indicator and the edits stay in sync.
const progress = playback.querySelector(".progress");
progress.addEventListener("animationiteration", () => {
  if (!playback.classList.contains("playing")) return;
  const current = edits.querySelector('[aria-pressed="true"]');
  showEdit(current.nextElementSibling || edits.firstElementChild);
});

function syncVisibility() {
  progress.style.animationPlayState = document.hidden ? "paused" : "running";
}
document.addEventListener("visibilitychange", syncVisibility);
syncVisibility();

playback.addEventListener("click", () => setPlaying(!playback.classList.contains("playing")));
edits.addEventListener("focusin", () => setPlaying(false));
edits.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  setPlaying(false);
  showEdit(button);
});
reducedMotion.addEventListener("change", () => {
  if (reducedMotion.matches) setPlaying(false);
});

setPlaying(!reducedMotion.matches);
controls.hidden = false;
