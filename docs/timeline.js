const figure = document.querySelector("figure");
const controls = figure.querySelector(".controls");
const edits = controls.querySelector('[role="group"]');
const playback = controls.querySelector(".playback");
const caption = figure.querySelector("figcaption span");
const startDemo = document.querySelector(".start-demo");
const movie = document.querySelector("#demo video");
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
  progress.style.animationPlayState = document.hidden ? "paused" : "running";
}
document.addEventListener("visibilitychange", syncVisibility);
syncVisibility();

// Native controls work without JavaScript and take over after the poster is pressed.
movie.controls = false;
startDemo.hidden = false;
startDemo.addEventListener("click", () => {
  startDemo.hidden = true;
  movie.controls = true;
  movie.focus({ preventScroll: true });
  movie.play().catch(() => { /* Keep native controls available to retry. */ });
});

let resumeExamples = false;
movie.addEventListener("play", () => {
  resumeExamples = playback.classList.contains("playing");
  setPlaying(false);
});
movie.addEventListener("pause", () => {
  if (resumeExamples) setPlaying(true);
  resumeExamples = false;
});

playback.addEventListener("click", () => {
  resumeExamples = false;
  if (!movie.paused) movie.pause();
  setPlaying(!playback.classList.contains("playing"));
});
function chooseManually() {
  resumeExamples = false;
  setPlaying(false);
}
edits.addEventListener("focusin", chooseManually);
edits.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  chooseManually();
  showEdit(button);
});
reducedMotion.addEventListener("change", () => {
  if (reducedMotion.matches) {
    chooseManually();
    showEdit(edits.querySelector('[aria-pressed="true"]'));
  }
});

setPlaying(!reducedMotion.matches);
controls.hidden = false;
