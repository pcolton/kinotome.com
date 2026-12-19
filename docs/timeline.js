const figure = document.querySelector("figure");
const controls = figure.querySelector(".controls");
const edits = controls.querySelector('[role="group"]');
const playback = controls.querySelector(".playback");
const caption = figure.querySelector("figcaption span");
const demo = document.querySelector(".demo");
const dialog = document.querySelector("dialog");
const movie = dialog.querySelector("video");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const descriptions = {
  select: caption.textContent,
  remove: "The ends join together, leaving 9 seconds of video.",
  trim: "Only the 6 seconds inside the selection remain.",
  split: "Splitting at 0:06 makes two clips of 6 and 9 seconds."
};

// Undo the last cut before showing a different edit on the same six seconds.
let pendingEdit;
function showEdit(button) {
  clearTimeout(pendingEdit);
  const previous = figure.dataset.edit;
  const target = button.value;
  if (!reducedMotion.matches && previous !== target && previous !== "select" && target !== "select") {
    figure.dataset.edit = "select";
    pendingEdit = setTimeout(() => { figure.dataset.edit = target; }, 700);
  } else {
    figure.dataset.edit = target;
  }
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
  progress.style.animationPlayState = document.hidden || dialog.open ? "paused" : "running";
}
document.addEventListener("visibilitychange", syncVisibility);
syncVisibility();

// Keep the direct MP4 link usable without JavaScript and load the film only on request.
if (dialog.showModal) {
  demo.setAttribute("aria-haspopup", "dialog");
  demo.addEventListener("click", event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    dialog.showModal();
    syncVisibility();
    if (!movie.src) movie.src = demo.href;
    movie.play().catch(() => { /* Native controls remain available if playback requires a tap. */ });
  });
  dialog.querySelector("button").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => {
    movie.pause();
    movie.currentTime = 0;
    syncVisibility();
  });
}

playback.addEventListener("click", () => setPlaying(!playback.classList.contains("playing")));
edits.addEventListener("focusin", () => setPlaying(false));
edits.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  setPlaying(false);
  showEdit(button);
});
reducedMotion.addEventListener("change", () => {
  if (reducedMotion.matches) {
    setPlaying(false);
    showEdit(edits.querySelector('[aria-pressed="true"]'));
  }
});

setPlaying(!reducedMotion.matches);
controls.hidden = false;
