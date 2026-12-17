/**
 * game.js — State machine & UI controller
 * States: CONNECTING → MENU → LOADING → COUNTDOWN → PLAYING → GAMEOVER
 */

import { initBlink, processFrame, resetBlink, setOnBlink, setOnEAR } from "./blink.js";
import {
  authenticate, ensureGIS, listMedia, sortChronological, attachTakeoutDates,
  fetchFileBlob, thumbnailUrl, thumbnailUrlFallback,
  formatDate, isVideo, needsRefresh
} from "./drive.js";

// ── State constants ──────────────────────────────────────────────────
const S = { CONNECTING: 0, MENU: 1, LOADING: 2, COUNTDOWN: 3, PLAYING: 4, GAMEOVER: 5 };
let state = S.CONNECTING;

// ── DOM refs ─────────────────────────────────────────────────────────
const screens = {
  connecting: document.getElementById("screen-connecting"),
  menu:       document.getElementById("screen-menu"),
  loading:    document.getElementById("screen-loading"),
  countdown:  document.getElementById("screen-countdown"),
  playing:    document.getElementById("screen-playing"),
  gameover:   document.getElementById("screen-gameover")
};

const connectStatus = document.getElementById("connect-status");
const connectSpinner = document.getElementById("connect-spinner");
const signInBtn     = document.getElementById("btn-google-signin");
const loadingBar    = document.getElementById("loading-bar");
const loadingText   = document.getElementById("loading-text");
const countdownNum  = document.getElementById("countdown-number");
const photoEl       = document.getElementById("photo-el");
const videoEl       = document.getElementById("video-el");
const blinkFlash    = document.getElementById("blink-flash");
const hudIndex      = document.getElementById("hud-index");
const hudDate       = document.getElementById("hud-date");
const hudBlinks     = document.getElementById("hud-blinks");
const earValue      = document.getElementById("ear-value");
const eyeStatus     = document.getElementById("eye-status");
const pipWrap       = document.getElementById("pip-wrap");
const pipCanvas     = document.getElementById("pip-canvas");
const captionText   = document.getElementById("caption-text");
const statPhotos    = document.getElementById("stat-photos");
const statBlinks    = document.getElementById("stat-blinks");
const camVideo      = document.getElementById("cam-video");

const pipCtx        = pipCanvas.getContext("2d");
pipCanvas.width     = 200;
pipCanvas.height    = 150;

// ── Game vars ────────────────────────────────────────────────────────
let photoList  = [];
let photoIndex = 0;
let blinkCount = 0;
let flashTimer = null;
let camStream  = null;
let allFiles   = [];   // full Drive file list, kept for Play Again

// ── Show a screen by name ────────────────────────────────────────────
function showScreen(name) {
  Object.entries(screens).forEach(([k, el]) => {
    el.classList.toggle("active", k === name);
  });
}

// ── Advance to the next photo (shared by blink + tap/click) ──────────
function advanceMedia() {
  photoIndex++;
  if (photoIndex >= photoList.length) {
    endGame();
  } else {
    showMedia(photoIndex);
  }
}

// ── Blink callback ───────────────────────────────────────────────────
function handleBlink() {
  if (state !== S.PLAYING) return;

  blinkCount++;
  hudBlinks.textContent = `👁 ${blinkCount} blink${blinkCount !== 1 ? "s" : ""}`;

  // White flash
  blinkFlash.classList.add("flash");
  clearTimeout(flashTimer);
  flashTimer = setTimeout(() => blinkFlash.classList.remove("flash"), 120);

  advanceMedia();
}

// ── Tap/click callback — same advance, no blink count/flash ──────────
function handleTapAdvance() {
  if (state !== S.PLAYING) return;
  advanceMedia();
}

// ── EAR callback ─────────────────────────────────────────────────────
function handleEAR(ear, closed) {
  earValue.textContent = `EAR: ${ear.toFixed(3)}`;
  if (closed) {
    eyeStatus.textContent = "😑 CLOSED";
    pipWrap.classList.add("closed");
  } else {
    eyeStatus.textContent = "👁 OPEN";
    pipWrap.classList.remove("closed");
  }
}

// ── Draw PiP camera frame ────────────────────────────────────────────
function drawPip() {
  if (camVideo.readyState >= 2) {
    pipCtx.drawImage(camVideo, 0, 0, pipCanvas.width, pipCanvas.height);
  }
}

// ── Main render / blink-detection loop ───────────────────────────────
function renderLoop(nowMs) {
  requestAnimationFrame(renderLoop);
  if (state === S.PLAYING || state === S.MENU || state === S.COUNTDOWN) {
    drawPip();
    if (state === S.PLAYING) processFrame(camVideo, nowMs);
  }
}

// ── Reject a promise if it hasn't settled within `ms` ──────────────────
function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error(`timed out after ${ms}ms`)), ms);
    promise.then(
      (v) => { clearTimeout(t); resolve(v); },
      (e) => { clearTimeout(t); reject(e); }
    );
  });
}

// ── Probe whether a URL actually loads, without touching the visible
// <img> (avoids flashing a broken-image icon mid-fallback) ────────────
function probeImageUrl(url) {
  return new Promise((resolve, reject) => {
    const probe = new Image();
    probe.onload  = () => resolve(url);
    probe.onerror = () => reject(new Error("image failed to load"));
    probe.src = url;
  });
}

let lastPhotoBlobUrl = null;

const HEIC_MIMES = new Set(["image/heic", "image/heif"]);

// ── Resolve a displayable URL for a photo ─────────────────────────────
// 1) The CDN thumbnail link, timeout-guarded. This is the fast path AND
//    the only one that transcodes HEIC/HEIF to JPEG server-side — most
//    browsers besides Safari can't render HEIC in an <img> at all, so
//    this has to come first or HEIC photos just show as broken images.
// 2) The older fallback CDN thumbnail link, same guard.
// 3) Last resort: the original file itself, authenticated (reliable,
//    but heavier, and useless for HEIC/HEIF — skip it for those so we
//    don't hand the browser bytes it can't decode anyway).
// Returns null if every method failed.
async function resolveImageUrl(item) {
  try {
    return await withTimeout(probeImageUrl(item.primaryUrl), 6000);
  } catch (e) {
    console.warn(`[photo] primary thumbnail failed for "${item.name}": ${e.message}`);
  }
  try {
    return await withTimeout(probeImageUrl(item.fallbackUrl), 6000);
  } catch (e) {
    console.warn(`[photo] fallback thumbnail failed for "${item.name}": ${e.message}`);
  }
  if (HEIC_MIMES.has(item.mimeType)) {
    console.warn(`[photo] both thumbnails failed for HEIC/HEIF "${item.name}" — skipping raw fetch, most browsers can't render it`);
    return null;
  }
  try {
    return await withTimeout(fetchFileBlob(item.id), 10000);
  } catch (e) {
    console.warn(`[photo] blob fetch failed for "${item.name}": ${e.message}`);
  }
  return null;
}

// ── Display photo/video at given index ───────────────────────────────
async function showMedia(idx) {
  const item = photoList[idx];
  if (!item) return;

  hudIndex.textContent    = `${idx + 1} / ${photoList.length}`;
  hudDate.textContent     = item.date || "";
  captionText.textContent = item.name || "";

  if (isVideo(item.name)) {
    photoEl.style.display  = "none";
    videoEl.style.display  = "block";
    videoEl.poster = item.posterUrl || "";

    // Videos are fetched lazily, right when they're about to be shown
    // (not eagerly during the loading screen — see loadPhotos) — a slow
    // or large video used to be able to hang the whole loading screen
    // indefinitely with no timeout at all. Cache the resolved blob on
    // the item so replays / Play Again don't re-fetch it.
    if (!item.blobUrl) {
      videoEl.src = "";
      try {
        item.blobUrl = await withTimeout(fetchFileBlob(item.id), 12000);
      } catch (e) {
        console.warn(`[video] failed to load "${item.name}": ${e.message}`);
        captionText.textContent = `${item.name || "video"} — couldn't load, skipping…`;
        if (idx === photoIndex) advanceMedia(); // don't advance twice if the user already moved on
        return;
      }
    }

    videoEl.src = item.blobUrl;
    videoEl.currentTime = 0;
    videoEl.play().catch(() => {});
    return;
  }

  videoEl.pause();
  videoEl.style.display = "none";
  photoEl.style.display = "block";
  photoEl.style.opacity = "0";

  const url = await resolveImageUrl(item);

  if (url === null) {
    console.warn(`[photo] giving up on "${item.name}" — skipping`);
    captionText.textContent = `${item.name || "photo"} — couldn't load, skipping…`;
    if (idx === photoIndex) advanceMedia(); // don't advance twice if the user already moved on
    return;
  }

  if (lastPhotoBlobUrl) { URL.revokeObjectURL(lastPhotoBlobUrl); lastPhotoBlobUrl = null; }
  if (url.startsWith("blob:")) lastPhotoBlobUrl = url;

  photoEl.src = url;
  photoEl.style.opacity = "1";
}

// ── Start webcam ─────────────────────────────────────────────────────
async function startCamera() {
  camStream = await navigator.mediaDevices.getUserMedia({
    video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: "user" },
    audio: false
  });
  camVideo.srcObject = camStream;
  return new Promise(resolve => { camVideo.onloadedmetadata = () => resolve(); });
}

// ── Countdown 3-2-1 ──────────────────────────────────────────────────
function runCountdown(from = 3) {
  return new Promise(resolve => {
    state = S.COUNTDOWN;
    showScreen("countdown");
    let n = from;
    countdownNum.textContent = n;
    const tick = () => {
      n--;
      if (n <= 0) { resolve(); return; }
      countdownNum.textContent = n;
      setTimeout(tick, 900);
    };
    setTimeout(tick, 900);
  });
}

// ── Load photos from Drive ────────────────────────────────────────────
async function loadPhotos(files) {
  state = S.LOADING;
  showScreen("loading");
  loadingBar.style.width = "0%";

  const picked = sortChronological(files);
  photoList    = [];

  for (let i = 0; i < picked.length; i++) {
    const f   = picked[i];
    const pct = Math.round((i / picked.length) * 100);
    loadingBar.style.width  = pct + "%";
    loadingText.textContent = `${i} / ${picked.length}`;

    try {
      if (isVideo(f.name)) {
        // Videos: don't fetch the blob here — a slow/large video used to
        // block this whole loading screen indefinitely with no timeout
        // guard at all (the exact mobile freeze: "the first image is a
        // video, and that is causing a problem"). Just record a poster
        // frame now; the actual video is fetched lazily, with a timeout,
        // right when it's about to be shown (see showMedia).
        photoList.push({
          id: f.id, name: f.name, mimeType: f.mimeType,
          date: formatDate(f), blobUrl: null,
          posterUrl: thumbnailUrl(f.id, 1280)
        });
      } else {
        // Images: use Drive CDN thumbnail — instant, no download
        photoList.push({
          id: f.id, name: f.name, mimeType: f.mimeType,
          date: formatDate(f),
          primaryUrl:  thumbnailUrl(f.id, 1920),
          fallbackUrl: thumbnailUrlFallback(f.id, 1200)
        });
      }
    } catch (e) {
      console.warn("Skipping:", f.name, e.message);
    }
  }

  loadingBar.style.width  = "100%";
  loadingText.textContent = `${photoList.length} photos ready ✓`;
  await new Promise(r => setTimeout(r, 500));
}

// ── End game ─────────────────────────────────────────────────────────
function endGame() {
  state = S.GAMEOVER;
  videoEl.pause();
  statPhotos.textContent = photoList.length;
  statBlinks.textContent = blinkCount;
  showScreen("gameover");
}

// ── Reset + play again ────────────────────────────────────────────────
async function restartGame() {
  photoIndex = 0;
  blinkCount = 0;
  hudBlinks.textContent = "👁 0 blinks";
  resetBlink();

  // Re-auth if token expired
  if (needsRefresh()) {
    connectStatus.textContent = "Refreshing Google auth…";
    showScreen("connecting");
    await authenticate();
  }

  await loadPhotos(allFiles);
  await runCountdown();
  state = S.PLAYING;
  showScreen("playing");
  showMedia(0);
}

// ── Fade in photo element (CSS handles this via opacity transition) ───
const photoStyle = document.createElement("style");
photoStyle.textContent = `#photo-el { transition: opacity 0.3s ease; }`;
document.head.appendChild(photoStyle);

// ── Sign-in button → runs scanning once authenticated ─────────────────
async function handleSignInClick() {
  // No await before this point in the handler: requestAccessToken() must
  // run inside the click's own call stack or mobile browsers will block
  // (or silently detach) the popup, leaving the page stuck forever on
  // "Opening Google sign-in…".
  signInBtn.disabled = true;
  signInBtn.textContent = "Opening Google sign-in…";
  connectSpinner.style.display = "";
  connectStatus.textContent = "Opening Google sign-in…";

  try {
    await authenticate();
    connectStatus.textContent = "Signed in ✓ — scanning your photos…";
    allFiles = await listMedia(n => {
      connectStatus.textContent = `Found ${n} photos…`;
    });

    // Prefer real Takeout capture dates over Drive's upload timestamps,
    // when a sidecar JSON is present (no-op if this isn't a Takeout export)
    await attachTakeoutDates(allFiles, (done, total) => {
      connectStatus.textContent = `Checking photo dates… (${done}/${total})`;
    });
  } catch (e) {
    connectStatus.textContent = `⚠️ Auth error: ${e.message}`;
    console.error(e);
    connectSpinner.style.display = "none";
    signInBtn.disabled = false;
    signInBtn.textContent = "Sign in with Google";
    signInBtn.style.display = "inline-block";
    return;
  }

  if (allFiles.length === 0) {
    connectStatus.textContent = "⚠️ No photos or videos found in the Drive folder.";
    connectSpinner.style.display = "none";
    return;
  }

  connectStatus.textContent = `Found ${allFiles.length} media files ✓`;
  signInBtn.style.display = "none";

  state = S.MENU;
  showScreen("menu");
  requestAnimationFrame(renderLoop);
}

// ── INIT ─────────────────────────────────────────────────────────────
export async function init() {
  showScreen("connecting");
  setOnBlink(handleBlink);
  setOnEAR(handleEAR);

  // Button listeners — wire these up unconditionally and early so they
  // work regardless of how far the connecting sequence below gets.
  document.getElementById("btn-start").addEventListener("click", async () => {
    await loadPhotos(allFiles);
    await runCountdown();
    state = S.PLAYING;
    photoIndex = 0;
    blinkCount = 0;
    resetBlink();
    showScreen("playing");
    showMedia(0);
  });

  document.getElementById("btn-restart").addEventListener("click", () => {
    restartGame();
  });

  signInBtn.addEventListener("click", handleSignInClick);

  // Tap/click the photo itself to advance, in addition to blinking
  document.getElementById("media-container").addEventListener("click", handleTapAdvance);

  // 1 — Load MediaPipe model
  connectStatus.textContent = "Loading face detection model…";
  try {
    await initBlink();
    connectStatus.textContent = "Face model ready ✓";
  } catch (e) {
    connectStatus.textContent = `⚠️ Model failed: ${e.message}`;
    console.error(e);
    return;
  }

  // 2 — Start webcam
  connectStatus.textContent = "Requesting camera…";
  try {
    await startCamera();
    connectStatus.textContent = "Camera ready ✓";
  } catch (e) {
    connectStatus.textContent = `⚠️ Camera denied — allow camera access and reload`;
    return;
  }

  // 3 — Pre-warm Google Identity Services, then hand control to a real
  // tap. Signing in automatically here (no gesture) is what causes the
  // mobile hang: the popup never gets a chance to open, so the page just
  // sits on "Opening Google sign-in…" forever.
  connectStatus.textContent = "Preparing Google sign-in…";
  await ensureGIS();
  connectSpinner.style.display = "none";
  connectStatus.textContent = "Tap below to connect your Google Drive";
  signInBtn.style.display = "inline-block";
}
