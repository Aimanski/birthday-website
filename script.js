// ---------- Settings ----------
const TOTAL_PHOTOS = 30;
const PER_STACK = 5;
const MUSIC_VOLUME = 0.35;
const STACK_NAMES = ["Night Outs", "Just Us", "Little Moments", "Dates", "Adventures", "Forever"];

// ---------- Background music (loops at 35%, can't be paused) ----------
const bgm = document.getElementById("bgm");
bgm.volume = MUSIC_VOLUME;
let musicStarted = false;

function startMusic() {
  bgm.volume = MUSIC_VOLUME;
  bgm.play().then(() => { musicStarted = true; }).catch(() => {});
}
// If anything pauses it (e.g. a media key), start it again
bgm.addEventListener("pause", () => { if (musicStarted) startMusic(); });
// Keep the volume locked at 35%
bgm.addEventListener("volumechange", () => {
  if (bgm.muted) bgm.muted = false;
  if (Math.abs(bgm.volume - MUSIC_VOLUME) > 0.01) bgm.volume = MUSIC_VOLUME;
});
// Backup: any interaction starts the music if it hasn't started yet
["click", "touchstart", "keydown"].forEach(evt =>
  document.addEventListener(evt, () => { if (!musicStarted) startMusic(); }, { passive: true })
);

// ---------- Opening gate ----------
const gate = document.getElementById("gate");
document.body.classList.add("locked");
document.getElementById("openBtn").addEventListener("click", () => {
  startMusic();
  gate.classList.add("hidden");
  document.body.classList.remove("locked");
});

// ---------- Falling petals ----------
const petalLayer = document.querySelector(".petals");
for (let i = 0; i < 28; i++) {
  const p = document.createElement("div");
  p.className = "petal";
  const size = 10 + Math.random() * 12;
  p.style.left = Math.random() * 100 + "vw";
  p.style.width = size + "px";
  p.style.height = size * 1.25 + "px";
  p.style.animationDuration = 9 + Math.random() * 10 + "s";
  p.style.animationDelay = -Math.random() * 18 + "s";
  p.style.opacity = 0.35 + Math.random() * 0.5;
  petalLayer.appendChild(p);
}

// ---------- Flower clusters in hero corners ----------
const FLOWERS = ["🌹", "🥀", "🌹", "🌸", "🌹", "🥀", "🌷", "🌹"];
document.querySelectorAll(".flower-corner").forEach(corner => {
  const spots = [
    [10, 10, 4.5], [90, 20, 3.4], [25, 85, 3.6], [150, 15, 2.6],
    [60, 60, 5.2], [20, 150, 2.8], [130, 80, 3], [90, 140, 2.4],
  ];
  spots.forEach(([x, y, s], i) => {
    const f = document.createElement("span");
    f.textContent = FLOWERS[i % FLOWERS.length];
    f.style.left = x + "px";
    f.style.top = y + "px";
    f.style.fontSize = s + "rem";
    const r = (Math.random() * 50 - 25).toFixed(0);
    f.style.transform = `rotate(${r}deg)`;
    f.style.setProperty("--r2", `${+r + 8}deg`);
    f.style.animationDelay = -Math.random() * 6 + "s";
    corner.appendChild(f);
  });
});

// ---------- Album: stacks of photos ----------
const photos = Array.from({ length: TOTAL_PHOTOS }, (_, i) => `photos/${i + 1}.jpg`);
const stacksEl = document.getElementById("stacks");

for (let s = 0; s < Math.ceil(photos.length / PER_STACK); s++) {
  const group = photos.slice(s * PER_STACK, s * PER_STACK + PER_STACK);
  const stack = document.createElement("div");
  stack.className = "stack";

  group.forEach((src, i) => {
    const card = document.createElement("div");
    card.className = "card";
    const n = group.length;
    const mid = (n - 1) / 2;
    const offset = i - mid;

    // resting: a messy pile
    card.style.setProperty("--rot", `${(Math.random() * 14 - 7).toFixed(1)}deg`);
    card.style.setProperty("--dx", `${(Math.random() * 10 - 5).toFixed(0)}px`);
    card.style.setProperty("--dy", `${(Math.random() * 8 - 4).toFixed(0)}px`);
    // hover: a fanned-out hand of cards
    card.style.setProperty("--fan-rot", `${offset * 9}deg`);
    card.style.setProperty("--fan-x", `${offset * 38}px`);
    card.style.setProperty("--fan-y", `${Math.abs(offset) * 10}px`);
    card.style.zIndex = i + 1;

    const img = document.createElement("img");
    img.src = src;
    img.alt = "Our memory";
    img.loading = "lazy";
    card.appendChild(img);

    card.addEventListener("click", e => {
      // on touch screens, first tap opens the stack, second tap opens the photo
      if (!stack.classList.contains("open") && window.matchMedia("(hover: none)").matches) {
        document.querySelectorAll(".stack.open").forEach(o => o.classList.remove("open"));
        stack.classList.add("open");
        return;
      }
      e.stopPropagation();
      openLightbox(photos.indexOf(src));
    });
    stack.appendChild(card);
  });

  const label = document.createElement("div");
  label.className = "stack-label";
  label.textContent = STACK_NAMES[s] || "Memories";
  stack.appendChild(label);
  stacksEl.appendChild(stack);
}

// ---------- Lightbox ----------
const lb = document.getElementById("lightbox");
const lbImg = document.getElementById("lbImg");
let current = 0;

function openLightbox(i) {
  current = i;
  lbImg.src = photos[current];
  lb.classList.add("show");
}
function closeLightbox() { lb.classList.remove("show"); }
function step(d) {
  current = (current + d + photos.length) % photos.length;
  lbImg.src = photos[current];
}
lb.querySelector(".lb-close").addEventListener("click", closeLightbox);
lb.querySelector(".lb-prev").addEventListener("click", e => { e.stopPropagation(); step(-1); });
lb.querySelector(".lb-next").addEventListener("click", e => { e.stopPropagation(); step(1); });
lb.addEventListener("click", e => { if (e.target === lb) closeLightbox(); });
document.addEventListener("keydown", e => {
  if (!lb.classList.contains("show")) return;
  if (e.key === "Escape") closeLightbox();
  if (e.key === "ArrowLeft") step(-1);
  if (e.key === "ArrowRight") step(1);
});

// ---------- Music player card: animated progress ----------
const SONG_LENGTH = 226; // seconds shown as 3:46
const fill = document.querySelector(".progress-fill");
const tCur = document.getElementById("tCur");
const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const playerStart = Date.now();
setInterval(() => {
  const t = ((Date.now() - playerStart) / 1000) % SONG_LENGTH;
  fill.style.width = (t / SONG_LENGTH) * 100 + "%";
  tCur.textContent = fmt(t);
}, 500);
