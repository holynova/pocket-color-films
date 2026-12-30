const player = document.querySelector("video");
const play = document.querySelector("#play");
const titleEl = document.querySelector("#title");
const metaEl = document.querySelector("#meta");
const durEl = document.querySelector("#duration");
const prevBtn = document.querySelector("#prev");
const nextBtn = document.querySelector("#next");
const playInsideBtn = document.querySelector("#play-inside");
const tabButtons = [...document.querySelectorAll("button[data-tab]")];
const panels = [...document.querySelectorAll("[data-panel]")];
const sideFilms = [...document.querySelectorAll("aside button[data-film]")];
const cardFilms = [...document.querySelectorAll(".card[data-film]")];

const INSIDE_IDS = ["watch", "lens", "cassette", "rotary", "typewriter", "musicbox"];
const ALL_IDS = sideFilms.map(b => b.dataset.film);

let currentId = "watch";
let collectionMode = false;

function setTab(series) {
  for (const t of tabButtons) t.setAttribute("aria-selected", String(t.dataset.tab === series));
  for (const p of panels) p.hidden = p.dataset.panel !== series;
}

function updateCollectionButton() {
  if (!playInsideBtn) return;
  playInsideBtn.setAttribute("aria-pressed", String(collectionMode));
  if (collectionMode) {
    const idx = INSIDE_IDS.indexOf(currentId);
    playInsideBtn.textContent = `⏸ 连播中 · ${idx >= 0 ? idx + 1 : 1}/${INSIDE_IDS.length}`;
  } else {
    playInsideBtn.textContent = "▶ 连播 INSIDE 合集 · 02:00";
  }
}

function selectFilm(id) {
  const metaBtn = sideFilms.find(b => b.dataset.film === id) || sideFilms[0];
  if (!metaBtn) return;
  currentId = metaBtn.dataset.film;
  const series = metaBtn.dataset.series;
  setTab(series);
  for (const b of sideFilms) b.setAttribute("aria-current", String(b.dataset.film === currentId));
  for (const c of cardFilms) c.setAttribute("aria-current", String(c.dataset.film === currentId));

  titleEl.textContent = metaBtn.dataset.title;
  metaEl.textContent = metaBtn.dataset.sub;
  durEl.textContent = `${metaBtn.dataset.dur}　/　24 FPS`;
  player.setAttribute("aria-label", metaBtn.dataset.title);

  const src = `videos/${currentId}.mp4`;
  if (player.getAttribute("src") !== src) {
    player.pause();
    player.poster = `${currentId}.jpg`;
    player.src = src;
    player.load();
  }
  updateCollectionButton();
}

function start() {
  play.hidden = true;
  player.controls = true;
  player.play().catch(() => { player.controls = true; });
}

function playFilm(id, { keepCollection = false } = {}) {
  if (!keepCollection) collectionMode = false;
  selectFilm(id);
  history.replaceState(null, "", collectionMode ? "#inside" : `#${currentId}`);
  player.currentTime = 0;
  start();
}

function fromHash() {
  const hash = location.hash.slice(1);
  if (hash === "inside") {
    collectionMode = true;
    selectFilm(INSIDE_IDS[0]);
  } else if (ALL_IDS.includes(hash)) {
    collectionMode = false;
    selectFilm(hash);
  } else {
    collectionMode = false;
    selectFilm(ALL_IDS[0]);
  }
  if (player.paused) {
    player.controls = false;
    play.hidden = false;
  }
}

for (const t of tabButtons) {
  t.onclick = () => setTab(t.dataset.tab);
}
for (const b of [...sideFilms, ...cardFilms]) {
  b.onclick = () => {
    playFilm(b.dataset.film);
    if (b.classList.contains("card")) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };
}
if (prevBtn) {
  prevBtn.onclick = () => {
    const idx = ALL_IDS.indexOf(currentId);
    playFilm(ALL_IDS[(idx - 1 + ALL_IDS.length) % ALL_IDS.length]);
  };
}
if (nextBtn) {
  nextBtn.onclick = () => {
    const idx = ALL_IDS.indexOf(currentId);
    playFilm(ALL_IDS[(idx + 1) % ALL_IDS.length]);
  };
}
if (playInsideBtn) {
  playInsideBtn.onclick = () => {
    if (collectionMode) {
      collectionMode = false;
      player.pause();
      history.replaceState(null, "", `#${currentId}`);
      updateCollectionButton();
      return;
    }
    collectionMode = true;
    const startId = INSIDE_IDS.includes(currentId) ? currentId : INSIDE_IDS[0];
    playFilm(startId, { keepCollection: true });
  };
}

player.addEventListener("ended", () => {
  if (!collectionMode) return;
  const idx = INSIDE_IDS.indexOf(currentId);
  if (idx >= 0 && idx < INSIDE_IDS.length - 1) {
    playFilm(INSIDE_IDS[idx + 1], { keepCollection: true });
  } else {
    collectionMode = false;
    updateCollectionButton();
  }
});
player.addEventListener("click", () => { if (!play.hidden) start(); });
player.addEventListener("play", () => { play.hidden = true; player.controls = true; });
player.addEventListener("error", () => {
  titleEl.textContent = "未能载入影片，点播放重试";
  player.controls = false;
  play.hidden = false;
});
play.onclick = () => {
  if (player.error) {
    titleEl.textContent = player.getAttribute("aria-label");
    player.load();
  }
  start();
};
window.addEventListener("hashchange", fromHash);
fromHash();
