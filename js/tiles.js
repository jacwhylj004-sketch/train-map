"use strict";
/* Map pieces ("tiles"), the same map as Trail Map (OpenFreeMap). Each is looked for on the phone first:
   - "tiles": saved along a journey's route (on Wi-Fi, automatically), kept until the journey is deleted
   - "seen": every piece already looked at, so looking again costs no data
   On mobile data, new pieces are only downloaded if Settings allows it (zoomed-out views always load: they are tiny). */

const VT_MAX = 14;
const TILEJSON = "https://tiles.openfreemap.org/planet";
let vtTemplate = loadJSON("tm-vt-template", null), vtRefreshing = null, skippedOnMobile = 0;

function refreshTemplate() {
  return vtRefreshing || (vtRefreshing = fetchTimeout(TILEJSON, { cache: "no-cache" }, 12000)
    .then(r => { if (!r.ok) throw new Error("Map server " + r.status); vtTemplate = r.json().tiles[0]; saveJSON("tm-vt-template", vtTemplate); return vtTemplate; })
    .finally(() => { vtRefreshing = null; }));
}
async function netTile(z, x, y, signal) {
  if (!online()) throw new Error("Offline");
  const url = t => t.replace("{z}", z).replace("{x}", x).replace("{y}", y);
  const used = vtTemplate || await refreshTemplate();
  let r = await fetchTimeout(url(used), { signal });
  if (!r.ok) { const fresh = await refreshTemplate(); if (fresh !== used) r = await fetchTimeout(url(fresh), { signal }); } // a new map version each week or so
  if (r.status === 404 || r.status === 204) return new ArrayBuffer(0);
  if (!r.ok) throw new Error("Map server " + r.status);
  return r.buf;
}
let seenCount = null;
async function getTile(z, x, y, signal) {
  const key = `${z}/${x}/${y}`;
  try {
    const kept = (await DB.get("tiles", key)) || (await DB.get("seen", key));
    if (kept) return kept.slice(0);
  } catch (e) { /* storage unavailable: use the network */ }
  if (onMobile() && SETTINGS.mapMobile === "saved" && z > 9) { skippedOnMobile++; return new ArrayBuffer(0); }
  const buf = await netTile(z, x, y, signal);
  try {
    if (seenCount == null) seenCount = await DB.count("seen");
    if (++seenCount > 6000) { await DB.delMany("seen", (await DB.keys("seen")).slice(0, 2000)); seenCount = await DB.count("seen"); }
    await DB.put("seen", buf, key);
  } catch (e) { /* out of space: fine, it just isn't kept */ }
  return buf;
}

maplibregl.addProtocol("tm", async (req, ac) => {
  const parts = req.url.slice(5).split("/");
  if (parts[0] === "vt") return { data: await getTile(+parts[1], +parts[2], +parts[3], ac.signal) };
  const font = decodeURIComponent(parts[1]).split(",")[0], range = parts[2]; // label fonts: bundled first, then online
  for (const url of [`vendor/fonts/${encodeURIComponent(font)}/${range}.pbf`, `https://tiles.openfreemap.org/fonts/${encodeURIComponent(font)}/${range}.pbf`]) {
    if (/^https/.test(url) && !online()) break;
    try { const r = await fetchTimeout(url, { signal: ac.signal }, 10000); if (r.ok) return { data: r.buf }; } catch (e) { /* try the next one */ }
  }
  return { data: new ArrayBuffer(0) };
});

/* ---- maps saved along a journey ---- */
const clampN = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const lon2x = (lon, z) => clampN(Math.floor((lon + 180) / 360 * 2 ** z), 0, 2 ** z - 1);
const lat2y = (lat, z) => { const r = clampN(lat, -85.05, 85.05) * RAD; return clampN(Math.floor((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * 2 ** z), 0, 2 ** z - 1); };

const SavedMaps = (() => {
  let job = null;
  const listeners = [];
  const changed = () => listeners.forEach(f => f());

  /* The pieces along the route (zoomed out to fairly close), and close-ups round the stations where you get on, off or change. */
  function keysFor(j) {
    const keys = new Set();
    const add = (z, x, y) => keys.add(`${z}/${x}/${y}`);
    for (const l of j.legs) {
      const pts = l.path && l.path.length ? l.path : (l.stops || []).filter(s => s.lat).map(s => [s.lon, s.lat]);
      for (let z = 5; z <= 12; z++) {
        const pad = z >= 10 ? 1 : 0;
        for (let i = 0; i < pts.length; i++) {
          const a = pts[i], b = pts[i + 1] || a;
          const steps = Math.max(1, Math.ceil(haversine(a, b) / (20000000 / 2 ** z)));
          for (let s = 0; s <= steps; s++) {
            const lon = a[0] + (b[0] - a[0]) * s / steps, lat = a[1] + (b[1] - a[1]) * s / steps;
            const x = lon2x(lon, z), y = lat2y(lat, z);
            for (let dx = -pad; dx <= pad; dx++) for (let dy = -pad; dy <= pad; dy++) add(z, x + dx, y + dy);
          }
        }
      }
      if (l.stops) for (const s of [l.stops[0], l.stops[l.stops.length - 1]]) {
        if (!s.lat) continue;
        for (const z of [13, 14]) { const x = lon2x(s.lon, z), y = lat2y(s.lat, z); for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) add(z, x + dx, y + dy); }
      }
    }
    return [...keys];
  }
  const estimate = j => keysFor(j).length * 38000;

  async function save(j) {
    if (job) return;
    const keys = keysFor(j), abort = new AbortController();
    job = { id: j.id, done: 0, total: keys.length, abort };
    changed();
    let bytes = 0, failed = 0, next = 0;
    try {
      await refreshTemplate().catch(() => {});
      const worker = async () => {
        while (next < keys.length && !abort.signal.aborted) {
          const key = keys[next++], [z, x, y] = key.split("/").map(Number);
          try {
            let buf = await DB.get("tiles", key);
            if (!buf) { buf = (await DB.get("seen", key)) || await netTile(z, x, y, abort.signal); await DB.put("tiles", buf, key); }
            bytes += buf.byteLength;
          } catch (e) { failed++; }
          if (++job.done % 25 === 0) changed();
          if (!online()) abort.abort();
        }
      };
      await Promise.all([1, 2, 3, 4].map(worker));
      await DB.put("maps", { id: j.id, title: j.title, keys, bytes, complete: !failed && !abort.signal.aborted, at: Date.now() });
    } finally { job = null; changed(); }
  }
  async function remove(id) {
    const all = await DB.all("maps");
    const mine = all.find(m => m.id === id);
    if (!mine) return;
    const others = new Set(all.filter(m => m.id !== id).flatMap(m => m.keys));
    const drop = mine.keys.filter(k => !others.has(k));
    for (let i = 0; i < drop.length; i += 500) await DB.delMany("tiles", drop.slice(i, i + 500));
    await DB.del("maps", id);
    changed();
  }
  const info = id => DB.get("maps", id).catch(() => null);

  /* Saves the map for a journey on Wi-Fi without being asked (Settings can turn this off). */
  async function auto(j) {
    if (!SETTINGS.autoSave || network() !== "wifi" || job) return;
    const have = await info(j.id);
    if (!have || !have.complete) save(j).catch(() => {});
  }

  return { save, remove, info, auto, estimate, list: () => DB.all("maps"), job: () => job, stop: () => job && job.abort.abort(), onChange: f => listeners.push(f) };
})();
