// The title scene: ring the bell, the dark opens, and the Listener comes nearer. Stay silent, and it leaves.
const $ = (name) => document.querySelector(name);
const tavi = $(".tavi"), listener = $(".listener"), night = $(".night"), ring = $(".ring"), button = $(".bell"), words = $(".says");
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const SILENCE = 7000;
const NEARER = ["", "It heard that.", "It is coming closer.", "It is right over you. Stay silent."];
const AWAY = ["It lost you. Every ring is a risk.", "It is leaving. Stay silent.", "It listens, and hears nothing."];

const sound = new Audio("media/bell.mp3");
sound.preload = "none";

let near = 0, rangAt = -1e9, movedAt = -1e9, quiet, dark;

const show = (who, i, cols, rows) => {
  who.style.backgroundPosition = `${(i % cols) / (cols - 1) * 100}% ${Math.floor(i / cols) / (rows - 1) * 100}%`;
};

function ringBell() {
  rangAt = performance.now();
  sound.currentTime = 0;
  sound.play().catch(() => {});
  button.classList.remove("swings");
  void button.offsetWidth;
  button.classList.add("swings");
  night.classList.add("lit");
  clearTimeout(dark);
  dark = setTimeout(() => night.classList.remove("lit"), 1200);
  if (!calm.matches) {
    ring.animate([{ transform: "scale(.01)", opacity: 1 }, { transform: "scale(1)", opacity: 0 }], { duration: 2200, easing: "cubic-bezier(.2,.6,.5,1)" });
  }
  setTimeout(() => step(1), 650);
  listenForSilence();
}

function listenForSilence() {
  clearTimeout(quiet);
  quiet = setTimeout(() => { step(-1); if (near > 0) listenForSilence(); }, SILENCE);
}

function step(by) {
  const was = near;
  near = Math.min(3, Math.max(0, near + by));
  if (near !== was) { movedAt = performance.now(); listener.dataset.near = near; }
  words.textContent = by > 0 ? NEARER[near] : AWAY[near];
}

function draw(now) {
  const rung = Math.floor((now - rangAt) / 1000 * 14);
  show(tavi, rung < 8 ? 10 + rung : Math.floor(now / 1000 * 7) % 10, 6, 3);
  const walking = now - movedAt < 2600;
  const alert = now - rangAt < 650;
  show(listener, alert ? 24 + Math.min(3, Math.floor((now - rangAt) / 90)) : walking ? Math.floor(now / 1000 * 14) % 16 : 16 + Math.floor(now / 1000 * 6) % 8, 6, 5);
}

let seen = true;
new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe($(".scene"));
function loop(now) {
  if (seen) draw(now);
  requestAnimationFrame(loop);
}
if (calm.matches) { show(tavi, 0, 6, 3); show(listener, 16, 6, 5); } else requestAnimationFrame(loop);
button.addEventListener("click", ringBell);
