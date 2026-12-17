/**
 * drive.js — Google Drive OAuth + photo fetching
 * Uses Google Identity Services (implicit/token grant) + Drive REST API v3
 *
 * IMPORTANT: CLIENT_ID must be a "Web Application" type OAuth client.
 * Desktop/Installed app client IDs will fail with "invalid_client" in browsers.
 */

const CLIENT_ID    = "1004238331006-9rv4gvi6j8hka8d9tfk3bujndfoe6cdk.apps.googleusercontent.com";
const SCOPES       = "https://www.googleapis.com/auth/drive.readonly";
const FOLDER_ID    = "1qNnq_LAH4CWvE8_zVZ0XJ3TWZ-9SVcCO";
const TOTAL_PHOTOS = 20;

const IMAGE_MIMES = new Set([
  "image/jpeg", "image/png", "image/webp", "image/gif",
  "image/heic", "image/heif"
]);
const VIDEO_MIMES = new Set([
  "video/mp4", "video/quicktime", "video/x-m4v"
]);

let accessToken = null;
let tokenExpiry = 0;
let tokenClient = null; // cached client instance

// ── Wait for GIS library to be fully ready ───────────────────────────
function waitForGIS() {
  return new Promise((resolve) => {
    const check = () => {
      if (
        window.google &&
        window.google.accounts &&
        window.google.accounts.oauth2 &&
        typeof window.google.accounts.oauth2.initTokenClient === "function"
      ) {
        resolve();
      } else {
        setTimeout(check, 100);
      }
    };
    check();
  });
}

// ── Pre-warm the GIS script load ──────────────────────────────────────
// Call this during page init (not from a click handler) so that by the
// time the user taps "Sign in with Google", requestAccessToken() can run
// synchronously inside that click — no pending await in between.
// Mobile browsers (iOS Safari/Chrome especially) are strict about this:
// if the popup isn't opened directly inside the click's call stack, it
// gets silently blocked and the page is left stuck waiting for a token
// that will never arrive.
let gisReadyPromise = null;
export function ensureGIS() {
  if (!gisReadyPromise) gisReadyPromise = waitForGIS();
  return gisReadyPromise;
}

// ── Build (or reuse) the token client ────────────────────────────────
function getTokenClient(callback) {
  // Always create a fresh client with the new callback
  // (GIS requires the callback to be set at init time)
  return window.google.accounts.oauth2.initTokenClient({
    client_id: CLIENT_ID,
    scope: SCOPES,
    callback: callback,
  });
}

// ── OAuth via Google Identity Services (implicit / token model) ──────
// IMPORTANT: call this directly inside a click/tap handler, with
// ensureGIS() already resolved beforehand (see game.js). Do not put an
// await ahead of this call in the handler — some mobile browsers only
// allow the sign-in popup when it's opened synchronously from the
// gesture that triggered it.
export function authenticate() {
  return new Promise((resolve, reject) => {
    if (!window.google || !window.google.accounts || !window.google.accounts.oauth2) {
      reject(new Error(
        "Google sign-in isn't ready yet — wait a moment and try again."
      ));
      return;
    }

    // Build client with callback wired up BEFORE requestToken()
    const client = getTokenClient((resp) => {
      if (resp.error) {
        let msg = resp.error;
        if (resp.error === "invalid_client") {
          msg =
            "invalid_client — Your OAuth Client ID is a Desktop App type. " +
            "Please create a Web Application client in Google Cloud Console.";
        } else if (resp.error === "popup_blocked_by_browser") {
          msg =
            "Popup blocked — please allow popups for localhost:3000 and try again.";
        } else if (resp.error === "access_denied") {
          msg = "access_denied — You cancelled the sign-in. Please try again.";
        }
        reject(new Error(msg));
        return;
      }

      if (!resp.access_token) {
        reject(new Error("No access token returned by Google."));
        return;
      }

      accessToken = resp.access_token;
      tokenExpiry = Date.now() + (resp.expires_in || 3600) * 1000;
      tokenClient = client; // cache for refresh
      resolve(accessToken);
    });

    // 3 — Now it's safe to call requestToken — client is fully initialised
    try {
      client.requestAccessToken();
    } catch (e) {
      reject(new Error("requestToken failed: " + e.message));
    }
  });
}

// ── Silently refresh token if < 5 min remaining ──────────────────────
export function needsRefresh() {
  return !accessToken || Date.now() > tokenExpiry - 5 * 60 * 1000;
}

export function refreshToken() {
  return new Promise(async (resolve, reject) => {
    if (!needsRefresh()) { resolve(accessToken); return; }

    await waitForGIS();

    const client = getTokenClient((resp) => {
      if (resp.error) { reject(new Error(resp.error)); return; }
      accessToken = resp.access_token;
      tokenExpiry = Date.now() + (resp.expires_in || 3600) * 1000;
      resolve(accessToken);
    });

    try {
      // prompt: "" → try silent refresh first; falls back to popup if needed
      client.requestAccessToken({ prompt: "" });
    } catch (e) {
      reject(new Error("refreshToken failed: " + e.message));
    }
  });
}

// ── Authenticated fetch helper ────────────────────────────────────────
async function gFetch(url) {
  if (needsRefresh()) await refreshToken();
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Drive API ${res.status}: ${text}`);
  }
  return res.json();
}

// ── List all image + video files in the folder ────────────────────────
export async function listMedia(onProgress) {
  const files = [];
  let pageToken = null;
  const mimes = [...IMAGE_MIMES, ...VIDEO_MIMES]
    .map((m) => `mimeType='${m}'`)
    .join(" or ");
  const q = encodeURIComponent(
    `'${FOLDER_ID}' in parents and (${mimes}) and trashed=false`
  );
  const fields = encodeURIComponent(
    "nextPageToken,files(id,name,mimeType,createdTime,modifiedTime,thumbnailLink,size)"
  );

  do {
    const pageParam = pageToken
      ? `&pageToken=${encodeURIComponent(pageToken)}`
      : "";
    const url = `https://www.googleapis.com/drive/v3/files?q=${q}&fields=${fields}&pageSize=100${pageParam}`;
    const data = await gFetch(url);

    for (const f of data.files || []) {
      files.push(f);
    }
    if (onProgress) onProgress(files.length);
    pageToken = data.nextPageToken || null;
    console.log(`[drive] fetched page — total so far: ${files.length}`);
  } while (pageToken);

  return files;
}

// ── Google Takeout sidecar JSON date matching ─────────────────────────
// Google Photos Takeout exports often don't carry the real capture date
// in the photo's own EXIF — Drive's createdTime/modifiedTime then just
// reflect when the file was uploaded, not when it was taken. Takeout
// instead writes a sidecar "<name>.json" per media file with a
// photoTakenTime field. This finds and reads those sidecars so the real
// date can take priority everywhere a date is used.

// Takeout's sidecar naming has shifted across export versions, and it
// truncates very long original filenames before appending the suffix.
// Try the known patterns, in order of how common they are.
function candidateSidecarNames(mediaName) {
  const candidates = [`${mediaName}.json`, `${mediaName}.supplemental-metadata.json`];

  const dot = mediaName.lastIndexOf(".");
  if (dot > 0) {
    const base = mediaName.slice(0, dot);
    const ext  = mediaName.slice(dot);
    if (base.length > 46) {
      const truncated = base.slice(0, 46) + ext;
      candidates.push(`${truncated}.json`, `${truncated}.supplemental-metadata.json`);
    }
  }
  return candidates;
}

// Run a limited number of async jobs at once rather than all-at-once
// (hundreds of simultaneous sidecar fetches would just get rate-limited)
// or fully sequential (too slow for a large export).
async function runLimited(items, limit, worker) {
  let next = 0;
  async function lane() {
    while (next < items.length) {
      const i = next++;
      await worker(items[i], i);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, lane));
}

// Finds each media file's Takeout sidecar (if any), reads it, and sets
// file.takeoutTime (ISO string) from its photoTakenTime. Mutates and
// returns the same array. Safe to call with no sidecars present — it's
// just a no-op pass in that case.
export async function attachTakeoutDates(mediaFiles, onProgress) {
  // 1 — list every JSON file in the folder
  const jsonByName = new Map();
  let pageToken = null;
  const q = encodeURIComponent(
    `'${FOLDER_ID}' in parents and mimeType='application/json' and trashed=false`
  );
  const fields = encodeURIComponent("nextPageToken,files(id,name)");
  do {
    const pageParam = pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : "";
    const url = `https://www.googleapis.com/drive/v3/files?q=${q}&fields=${fields}&pageSize=1000${pageParam}`;
    const data = await gFetch(url);
    for (const f of data.files || []) jsonByName.set(f.name, f.id);
    pageToken = data.nextPageToken || null;
  } while (pageToken);

  if (jsonByName.size === 0) return mediaFiles; // no Takeout sidecars here — nothing to do

  // 2 — for each media file, find + read its matching sidecar
  let done = 0;
  await runLimited(mediaFiles, 8, async (f) => {
    try {
      for (const candidate of candidateSidecarNames(f.name)) {
        const jsonId = jsonByName.get(candidate);
        if (!jsonId) continue;

        const res = await fetch(
          `https://www.googleapis.com/drive/v3/files/${jsonId}?alt=media`,
          { headers: { Authorization: `Bearer ${accessToken}` } }
        );
        if (!res.ok) continue;

        const meta = await res.json();
        const ts = meta.photoTakenTime?.timestamp;
        if (ts) f.takeoutTime = new Date(parseInt(ts, 10) * 1000).toISOString();
        break;
      }
    } catch (e) {
      console.warn(`[drive] couldn't read Takeout sidecar for "${f.name}": ${e.message}`);
    } finally {
      done++;
      if (onProgress) onProgress(done, mediaFiles.length);
    }
  });

  return mediaFiles;
}

// ── Fisher-Yates shuffle ─────────────────────────────────────────────
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ── Sort files chronologically (oldest first) by when the photo was taken ──
export function sortChronological(files) {
  return [...files].sort((a, b) => {
    const da = new Date(a.takeoutTime || a.createdTime || a.modifiedTime || 0).getTime();
    const db = new Date(b.takeoutTime || b.createdTime || b.modifiedTime || 0).getTime();
    return da - db;
  });
}

// ── Pick n random files (kept around in case a "shuffle" mode is wanted later) ──
export function pickRandom(files, n = TOTAL_PHOTOS) {
  return shuffle(files).slice(0, Math.min(n, files.length));
}

// ── Fetch a file as a blob URL (used for videos) ─────────────────────
export async function fetchFileBlob(fileId) {
  if (needsRefresh()) await refreshToken();
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  if (!res.ok) throw new Error(`fetchFileBlob ${res.status}`);
  return URL.createObjectURL(await res.blob());
}

// ── Drive thumbnail URL — works for images + video poster frames ─────
export function thumbnailUrl(fileId, size = 1920) {
  return `https://lh3.googleusercontent.com/d/${fileId}=w${size}?access_token=${accessToken}`;
}

// ── Fallback thumbnail (older API) ───────────────────────────────────
export function thumbnailUrlFallback(fileId, size = 1200) {
  return `https://drive.google.com/thumbnail?id=${fileId}&sz=w${size}&access_token=${accessToken}`;
}

// ── Format a timestamp to readable date ──────────────────────────────
// Prefers the real Takeout-sourced capture date (see attachTakeoutDates)
// over Drive's createdTime/modifiedTime, which are just upload times.
export function formatDate(file) {
  const raw = file.takeoutTime || file.createdTime || file.modifiedTime;
  if (!raw) return "";
  return new Date(raw).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

// ── Is this file a video? ────────────────────────────────────────────
export function isVideo(mimeType) {
  return VIDEO_MIMES.has(mimeType);
}

// ── Expose token for debug ────────────────────────────────────────────
export function getToken() {
  return accessToken;
}
