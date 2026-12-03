const audio = document.querySelector("#audio");
const play = document.querySelector("#play");
const clock = document.querySelector("#clock");
const wave = document.querySelector("#wave");
const brush = wave.getContext("2d");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let peaks = [];
let frame = 0;

function timeText(seconds) {
  return "00:" + String(Math.floor(seconds)).padStart(2, "0");
}

function paint() {
  const duration = Number.isFinite(audio.duration) ? audio.duration : 22;
  clock.textContent = timeText(audio.currentTime) + " / " + timeText(duration);
  if (!brush || !peaks.length) return;
  const width = Math.round(wave.clientWidth * devicePixelRatio);
  const height = Math.round(wave.clientHeight * devicePixelRatio);
  if (!width || !height) return;
  if (wave.width !== width || wave.height !== height) {
    wave.width = width;
    wave.height = height;
  }
  brush.clearRect(0, 0, width, height);
  const count = Math.max(
    1,
    Math.min(peaks.length, Math.floor(wave.clientWidth / 3)),
  );
  const maxPeak = Math.max(...peaks);
  for (let index = 0; index < count; index++) {
    const peak = peaks[Math.floor((index * peaks.length) / count)];
    const bar = Math.max(
      2 * devicePixelRatio,
      height * Math.sqrt(peak / maxPeak),
    );
    brush.fillStyle =
      index / count < audio.currentTime / duration ? "#ff784c" : "#a5a999";
    brush.fillRect(
      (index * width) / count,
      (height - bar) / 2,
      (width / count) * 0.56,
      bar,
    );
  }
}

function updateState() {
  const playing = !audio.paused && !audio.ended;
  play.setAttribute("aria-pressed", String(playing));
  play.setAttribute(
    "aria-label",
    playing ? "暂停原创片头曲" : "播放原创片头曲",
  );
  cancelAnimationFrame(frame);
  function draw() {
    paint();
    if (playing && !reducedMotion.matches) frame = requestAnimationFrame(draw);
  }
  draw();
}

play.addEventListener("click", async () => {
  if (!audio.paused) {
    audio.pause();
    return;
  }
  try {
    await audio.play();
  } catch {
    play.hidden = true;
    wave.hidden = true;
    audio.hidden = false;
  }
});

audio.addEventListener("play", updateState);
audio.addEventListener("pause", updateState);
audio.addEventListener("ended", updateState);
audio.addEventListener("timeupdate", paint);
window.addEventListener("resize", paint);
fetch("assets/waveform.json?v=echo-2")
  .then((r) => r.json())
  .then((data) => {
    peaks = data;
    paint();
  })
  .catch(() => {
    wave.style.visibility = "hidden";
  });
audio.hidden = true;
play.hidden = false;
