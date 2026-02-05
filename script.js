const gate = document.getElementById("gate");
const bookScreen = document.getElementById("bookScreen");
const heartBtn = document.getElementById("heartBtn");
const tapText = document.getElementById("tapText");
const progressFill = document.getElementById("progressFill");
const progressLabel = document.getElementById("progressLabel");
const book = document.getElementById("book");
const toggleMusic = document.getElementById("toggleMusic");
const bgMusic = document.getElementById("bgMusic");

const REQUIRED_TAPS = 6; // verander dit als je wil (bijv. 30)
let taps = 0;

function clamp(n, a, b){ return Math.max(a, Math.min(b, n)); }

function setProgress(){
  const p = clamp(Math.round((taps / REQUIRED_TAPS) * 100), 0, 100);
  if (progressFill) progressFill.style.width = `${p}%`;
  if (progressLabel) progressLabel.textContent = `${p}%`;
}

// ✅ Gate simplifier: only show heart + title + progress bar
function simplifyGateUI(){
  // hide subtitle text under title
  const subtitle = document.querySelector(".gate-subtitle");
  if (subtitle) subtitle.style.display = "none";

  // hide hint text
  const hint = document.querySelector(".gate-hint");
  if (hint) hint.style.display = "none";

  // hide the "press me / keep going" text inside button
  if (tapText) tapText.style.display = "none";
}

simplifyGateUI();



heartBtn?.addEventListener("click", () => {
  taps += 1;
  setProgress();

  // little pop animation
  heartBtn.animate(
    [
      { transform: "scale(1)" },
      { transform: "scale(1.04)" },
      { transform: "scale(1)" }
    ],
    { duration: 140, easing: "ease-out" }
  );

  if (taps >= REQUIRED_TAPS){
    // switch screens
    gate?.classList.add("hidden");
    bookScreen?.classList.remove("hidden");

    // book opening animation
    book?.classList.add("opening");
    setTimeout(() => book?.classList.remove("opening"), 1000);

    // scroll to top of book screen
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
});



// Floating hearts generator
const heartsLayer = document.querySelector(".hearts");
let heartsOn = true;

function makeHeart(){
  if (!heartsOn || !heartsLayer) return;
  const h = document.createElement("div");
  h.textContent = Math.random() > 0.5 ? "❤" : "♡";
  h.style.position = "absolute";
  h.style.left = `${Math.random() * 100}%`;
  h.style.top = `110%`;
  h.style.fontSize = `${12 + Math.random() * 20}px`;
  h.style.opacity = `${0.18 + Math.random() * 0.28}`;
  h.style.transform = `rotate(${Math.random()*40 - 20}deg)`;
  h.style.filter = "drop-shadow(0 8px 18px rgba(255,111,168,.20))";
  h.style.color = "rgba(255,111,168,.95)";

  const duration = 4500 + Math.random() * 4500;
  const drift = (Math.random() * 60) - 30;

  heartsLayer.appendChild(h);

  const anim = h.animate(
    [
      { transform: `translate(0, 0) rotate(${Math.random()*40 - 20}deg)` },
      { transform: `translate(${drift}px, -120vh) rotate(${Math.random()*80 - 40}deg)` }
    ],
    { duration, easing: "linear" }
  );

  anim.onfinish = () => h.remove();
}

setInterval(() => {
  makeHeart();
  makeHeart();
  makeHeart();
  makeHeart();
  makeHeart();
  makeHeart()
}, 280);


// Toggle hearts
toggleMusic?.addEventListener("click", () => {
  heartsOn = !heartsOn;
  toggleMusic.textContent = heartsOn ? "♡ little hearts" : "hearts off";
});




// initial
setProgress();

document.addEventListener("DOMContentLoaded", () => {
  const bgMusic = document.getElementById("bgMusic");

  const playPauseBtn = document.getElementById("playPause");
  const prevBtn = document.getElementById("prevTrack");
  const nextBtn = document.getElementById("nextTrack");
  const seekBar = document.getElementById("seekBar");
  const timeLabel = document.getElementById("timeLabel");
  const back10 = document.getElementById("back10");
  const forward10 = document.getElementById("forward10");

  const playlist = [
    "media/lana.mp3",
    "media/joji.mp3",
    "media/rihanna.mp3",
    "media/nessa.mp3",
    "media/daniel.mp3",
    "media/addison.mp3",
    "media/miley.mp3"
  ];

  let currentTrack = 0;
  let musicStarted = false;
  let userIsSeeking = false;

  function fmt(t){
    if (!isFinite(t)) return "0:00";
    const m = Math.floor(t / 60);
    const s = Math.floor(t % 60);
    return `${m}:${String(s).padStart(2,"0")}`;
  }

  function updatePlayIcon(){
    if (!playPauseBtn || !bgMusic) return;
    playPauseBtn.textContent = bgMusic.paused ? "▶" : "⏸";
  }

  function loadTrack(i, autoplay=false){
    if (!bgMusic) return;
    currentTrack = (i + playlist.length) % playlist.length;
    bgMusic.src = playlist[currentTrack];
    bgMusic.volume = 0.35;

    if (autoplay){
      bgMusic.play().catch(() => {});
    }
    updatePlayIcon();
  }

  function play(){
    if (!bgMusic) return;
    bgMusic.play().then(updatePlayIcon).catch(() => {});
  }

  function pause(){
    if (!bgMusic) return;
    bgMusic.pause();
    updatePlayIcon();
  }

  function togglePlay(){
    if (!bgMusic) return;
    if (bgMusic.paused) play(); else pause();
  }

  function next(autoplay=true){
    loadTrack(currentTrack + 1, autoplay);
  }

  function prev(autoplay=true){
    loadTrack(currentTrack - 1, autoplay);
  }

  function startMusicOnce(){
    if (musicStarted) return;
    musicStarted = true;

    // load first track and play
    if (!bgMusic.src) loadTrack(currentTrack, false);
    play();

    window.removeEventListener("scroll", startMusicOnce);
  }

  // initial load (no autoplay)
  loadTrack(0, false);
  updatePlayIcon();

  // autoplay triggers (scroll + heart click)
  window.addEventListener("scroll", startMusicOnce, { passive: true });

  const heartBtn = document.getElementById("heartBtn");
  heartBtn?.addEventListener("click", () => {
    setTimeout(startMusicOnce, 0);
  });

  // UI controls
  playPauseBtn?.addEventListener("click", () => {
    // ensure user action starts music even if not started yet
    if (!musicStarted) musicStarted = true;
    togglePlay();
  });

  nextBtn?.addEventListener("click", () => {
    if (!musicStarted) musicStarted = true;
    next(true);
  });

  prevBtn?.addEventListener("click", () => {
    if (!musicStarted) musicStarted = true;
    prev(true);
  });

  back10?.addEventListener("click", () => {
    if (!bgMusic) return;
    bgMusic.currentTime = Math.max(0, bgMusic.currentTime - 10);
  });

  forward10?.addEventListener("click", () => {
    if (!bgMusic) return;
    bgMusic.currentTime = Math.min(bgMusic.duration || Infinity, bgMusic.currentTime + 10);
  });

  // seek bar updates
  bgMusic?.addEventListener("timeupdate", () => {
    if (!bgMusic || !seekBar || userIsSeeking) return;
    const d = bgMusic.duration || 0;
    const p = d ? (bgMusic.currentTime / d) * 100 : 0;
    seekBar.value = String(p);
    if (timeLabel) timeLabel.textContent = `${fmt(bgMusic.currentTime)} / ${fmt(d)}`;
  });

  bgMusic?.addEventListener("loadedmetadata", () => {
    if (!bgMusic || !timeLabel) return;
    timeLabel.textContent = `${fmt(0)} / ${fmt(bgMusic.duration || 0)}`;
  });

  bgMusic?.addEventListener("play", updatePlayIcon);
  bgMusic?.addEventListener("pause", updatePlayIcon);

  // when track ends -> next
  bgMusic?.addEventListener("ended", () => {
    next(true);
  });

  // seek interactions
  seekBar?.addEventListener("input", () => {
    userIsSeeking = true;
    if (!bgMusic || !timeLabel) return;
    const d = bgMusic.duration || 0;
    const target = (parseFloat(seekBar.value) / 100) * d;
    timeLabel.textContent = `${fmt(target)} / ${fmt(d)}`;
  });

  seekBar?.addEventListener("change", () => {
    if (!bgMusic) return;
    const d = bgMusic.duration || 0;
    const target = (parseFloat(seekBar.value) / 100) * d;
    if (isFinite(target)) bgMusic.currentTime = target;
    userIsSeeking = false;
  });
});



