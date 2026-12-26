const player = document.querySelector("video");
const play = document.querySelector("#play");
const chapters = [...document.querySelectorAll("button[data-time]")];
const films = [...document.querySelectorAll("button[data-film]")];
const title = document.querySelector("#title");

function selectFilm(button) {
  if (!button) return;
  const id = button.dataset.film;
  for (const b of films) b.setAttribute("aria-current", String(button === b));
  title.textContent = button.querySelector("span").firstChild.textContent;
  player.setAttribute("aria-label", title.textContent);
  if (player.getAttribute("src") !== "videos/" + id + ".mp4") {
    player.pause();
    player.poster = id + ".jpg";
    player.src = "videos/" + id + ".mp4";
    player.load();
  }
}

function cue() {
  const active = chapters.filter(b => +b.dataset.time <= player.currentTime).pop();
  for (const b of chapters) b.setAttribute("aria-current",String(b === active));
}
function start() {
  play.hidden = true;
  player.controls = true;
  player.play().catch(() => { player.controls = true; });
}
function fromHash() {
  selectFilm(films.find(b => b.dataset.film === location.hash.slice(1)) || films[0]);
  if (player.paused) {
    player.controls = false;
    play.hidden = false;
  }
}
player.addEventListener("click", () => { if (!play.hidden) start(); });
player.addEventListener("timeupdate", cue);
player.addEventListener("play", () => { play.hidden = true; player.controls = true; });
for (const b of chapters) b.onclick = () => {
  player.currentTime = Number(b.dataset.time);
  start();
};
for (const b of films) b.onclick = () => {
  selectFilm(b);
  history.replaceState(null, "", "#" + b.dataset.film);
  player.currentTime = 0;
  start();
};
window.addEventListener("hashchange", fromHash);
fromHash();
cue();
player.addEventListener("error", () => {
  title.textContent = "未能载入影片，点播放重试";
  player.controls = false;
  play.hidden = false;
});
play.onclick = () => {
  if (player.error) {
    title.textContent = player.getAttribute("aria-label");
    player.load();
  }
  start();
};
