"use strict";
/* Shared helpers: settings, storage, the internet (and how much of it is used), UK times and map maths. */

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const NATIVE = window.TrainNative || null;
const MIN = 60000;

const loadJSON = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
const saveJSON = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };

/* threshold: minutes a delay must change by to send an alert. minChange: minutes needed to change trains.
   saver: on mobile data, ask the sources only as often as needed. mapMobile: "saved" uses only map pieces already on
   the phone while on mobile data; "all" also downloads new ones. */
const SETTINGS = Object.assign({ theme: "auto", threshold: 2, minChange: 5, saver: true, waitForSecond: false, mapMobile: "saved", autoSave: true, rail: true }, loadJSON("tm-settings", {}));
function saveSettings() {
  saveJSON("tm-settings", SETTINGS);
  if (NATIVE) NATIVE.setEngine(JSON.stringify({ threshold: SETTINGS.threshold, minChange: SETTINGS.minChange, saver: SETTINGS.saver, waitForSecond: SETTINGS.waitForSecond }));
}

/* ---- the connection: "wifi", "mobile" or "none" (a phone hotspot counts as mobile) ---- */
const network = () => NATIVE ? NATIVE.network() : navigator.onLine ? "wifi" : "none";
const online = () => network() !== "none";
const onMobile = () => network() === "mobile";
const countData = bytes => { if (NATIVE && NATIVE.addData && bytes > 0) NATIVE.addData(bytes); };

async function fetchTimeout(url, opts = {}, ms = 20000) {
  const c = new AbortController(); const t = setTimeout(() => c.abort(), ms);
  const outer = opts.signal; const stop = () => c.abort();
  if (outer) { if (outer.aborted) c.abort(); else outer.addEventListener("abort", stop); }
  try {
    const res = await fetch(url, Object.assign({}, opts, { signal: c.signal }));
    const body = await res.arrayBuffer();
    if (/^https?:/.test(url)) countData(body.byteLength + 450); // the answer, and roughly the request and headers
    return { ok: res.ok, status: res.status, buf: body, text: () => new TextDecoder().decode(body), json: () => JSON.parse(new TextDecoder().decode(body)) };
  } finally { clearTimeout(t); if (outer) outer.removeEventListener("abort", stop); }
}

/* A request to a live source that needs a key. The Android app adds the key itself, so it never reaches this page.
   On the PC (testing) the local server answers instead. */
const pending = new Map();
window.onHttp = (id, status, body) => { const p = pending.get(id); if (p) { pending.delete(id); p({ status, body }); } };
function nativeHttp(kind, url, ms = 20000) {
  if (!NATIVE) return fetchTimeout("dev/proxy?kind=" + kind + "&url=" + encodeURIComponent(url), {}, ms).then(r => ({ status: r.status, body: r.text() })).catch(e => ({ status: 0, body: e.message }));
  return new Promise(res => {
    const id = uid();
    const t = setTimeout(() => { if (pending.delete(id)) res({ status: 0, body: "No answer in time" }); }, ms + 5000);
    pending.set(id, r => { clearTimeout(t); res(r); });
    NATIVE.http(id, kind, url);
  });
}
const keys = () => NATIVE ? JSON.parse(NATIVE.keyInfo()) : loadJSON("tm-dev-keys", {});
const hasDarwin = () => { const k = keys(); return !!(k["darwin-dep"] && k["darwin-svc"]); };
const hasRtt = () => !!keys().rtt;

/* ---- IndexedDB: map pieces saved for journeys, and pieces already seen ---- */
const DB = (() => {
  let ready;
  const open = () => ready || (ready = new Promise((res, rej) => {
    const r = indexedDB.open("trainmap", 1);
    r.onupgradeneeded = () => { const d = r.result; d.createObjectStore("tiles"); d.createObjectStore("seen"); d.createObjectStore("maps", { keyPath: "id" }); };
    r.onsuccess = () => res(r.result);
    r.onerror = () => { ready = null; rej(r.error); };
  }));
  const run = (store, mode, fn) => open().then(d => new Promise((res, rej) => {
    const t = d.transaction(store, mode); const q = fn(t.objectStore(store));
    t.oncomplete = () => res(q && q.result);
    t.onerror = t.onabort = () => rej(t.error || (q && q.error) || new Error("Storage error"));
  }));
  return {
    get: (s, k) => run(s, "readonly", o => o.get(k)),
    put: (s, v, k) => run(s, "readwrite", o => o.put(v, k)),
    del: (s, k) => run(s, "readwrite", o => o.delete(k)),
    delMany: (s, ks) => run(s, "readwrite", o => { ks.forEach(k => o.delete(k)); }),
    all: s => run(s, "readonly", o => o.getAll()),
    keys: s => run(s, "readonly", o => o.getAllKeys()),
    count: s => run(s, "readonly", o => o.count())
  };
})();

/* ---- UK times ---- */
const UKT = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const UKD = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", weekday: "short", day: "numeric", month: "short" });
const UKDATE = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit" });
const hhmm = ms => ms == null || !isFinite(ms) ? "–" : UKT.format(new Date(ms));
const ukDate = ms => UKDATE.format(new Date(ms)); // 2026-12-14
function dayWord(ms) {
  const d = ukDate(ms), today = ukDate(Date.now()), tomorrow = ukDate(Date.now() + 86400000);
  return d === today ? "Today" : d === tomorrow ? "Tomorrow" : UKD.format(new Date(ms));
}
const ms = iso => iso ? Date.parse(iso) : null;
function mins(m) { m = Math.round(m); return m < 60 ? m + " min" : Math.floor(m / 60) + " h " + String(m % 60).padStart(2, "0") + " min"; }
function ago(t) { const s = Math.round((Date.now() - t) / 1000); return s < 50 ? "just now" : s < 3600 ? Math.round(s / 60) + " min ago" : hhmm(t); }
const fmtBytes = b => b < 1024 ? b + " B" : b < 1048576 ? (b / 1024).toFixed(b < 10240 ? 1 : 0) + " KB" : (b / 1048576).toFixed(1) + " MB";
/* A UK wall-clock date and time ("2026-12-14", "09:30") to milliseconds. */
function ukToMs(date, time) {
  const guess = Date.parse(date + "T" + time + ":00Z");
  const shown = UKT.format(new Date(guess)).split(":").map(Number), want = time.split(":").map(Number);
  return guess - ((shown[0] * 60 + shown[1]) - (want[0] * 60 + want[1])) * MIN; // British Summer Time is an hour ahead of UTC
}

/* ---- map maths. Points are [lon, lat]. ---- */
const RAD = Math.PI / 180;
function haversine(a, b) {
  const dLat = (b[1] - a[1]) * RAD, dLon = (b[0] - a[0]) * RAD;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * RAD) * Math.cos(b[1] * RAD) * Math.sin(dLon / 2) ** 2;
  return 12742000 * Math.asin(Math.min(1, Math.sqrt(h)));
}
function boundsOf(pts) {
  const b = [180, 90, -180, -90];
  pts.forEach(p => { b[0] = Math.min(b[0], p[0]); b[1] = Math.min(b[1], p[1]); b[2] = Math.max(b[2], p[0]); b[3] = Math.max(b[3], p[1]); });
  return b;
}
/* Google's encoded polyline (Transitous uses 6 decimal places). */
function decodeLine(str, precision = 6) {
  const pts = [], f = 10 ** precision; let i = 0, lat = 0, lon = 0;
  while (i < str.length) {
    for (const k of [0, 1]) {
      let shift = 0, result = 0, b;
      do { b = str.charCodeAt(i++) - 63; result |= (b & 31) << shift; shift += 5; } while (b >= 32);
      const d = result & 1 ? ~(result >> 1) : result >> 1;
      if (k === 0) lat += d; else lon += d;
    }
    pts.push([lon / f, lat / f]);
  }
  return pts;
}
/* Shortens a long line to at most n points (kept with a saved journey). */
function thin(pts, n = 400) {
  if (pts.length <= n) return pts;
  const step = (pts.length - 1) / (n - 1), out = [];
  for (let i = 0; i < n; i++) out.push(pts[Math.round(i * step)]);
  return out;
}

/* ---- stations (from stations.js, works offline) ---- */
const BY_CRS = new Map(STATIONS.map(s => [s[0], s]));
const stationName = crs => (BY_CRS.get(crs) || [crs, crs])[1];
function findStations(text, n = 8) {
  const q = text.trim().toLowerCase().replace(/\s+/g, " ");
  if (!q) return [];
  const up = q.toUpperCase(), out = [];
  if (q.length === 3 && BY_CRS.has(up)) out.push(BY_CRS.get(up));
  const words = q.split(" ");
  const scored = [];
  for (const s of STATIONS) {
    if (out[0] === s) continue;
    const name = s[1].toLowerCase();
    let score = -1;
    if (name === q) score = 0;
    else if (name.startsWith(q)) score = 1;
    else if (name.split(/[\s-]+/).some(w => w.startsWith(q))) score = 2;
    else if (words.every(w => name.includes(w))) score = 3;
    if (score >= 0) scored.push([score, name.length, s]);
  }
  scored.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  return out.concat(scored.slice(0, n - out.length).map(x => x[2]));
}
function nearestStations(ll, n = 3) {
  return STATIONS.map(s => [haversine(ll, [s[3], s[2]]), s]).sort((a, b) => a[0] - b[0]).slice(0, n);
}

const alertPhone = (title, text) => { if (NATIVE && NATIVE.problem) NATIVE.problem(title, text); };
