"use strict";
/* The map: Trail Map's OpenFreeMap map with the railways drawn boldly, every station, your journey along the tracks,
   where your train should be now, and where you are. */

const EMPTY = { type: "FeatureCollection", features: [] };
const MapView = (() => {
  let map = null, ready = false, me = null, trainMark = null, watch = null, lastFix = null, follow = false, denied = false;
  const onReady = [];
  const RAIL = "#0b57d0", DONE = "#8a8f98";

  async function buildStyle() {
    const style = (await fetchTimeout("vendor/style.json", {}, 10000)).json();
    delete style.sources.ne2_shaded;
    style.sources.openmaptiles = { type: "vector", tiles: ["tm://vt/{z}/{x}/{y}"], maxzoom: VT_MAX, attribution: '<a href="https://openfreemap.org">OpenFreeMap</a> <a href="https://openmaptiles.org">© OpenMapTiles</a> <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a>' };
    style.sprite = new URL("vendor/sprites/ofm", location.href).href;
    style.glyphs = "tm://glyph/{fontstack}/{range}";
    let layers = style.layers.filter(l => l.id !== "natural_earth" && l.id !== "building-3d" && l.id !== "poi_transit");
    // railways: darker and wider than usual, so the network stands out
    for (const l of layers) {
      if (/_major_rail$/.test(l.id)) l.paint = { "line-color": "#6b7280", "line-width": ["interpolate", ["linear"], ["zoom"], 6, 0.8, 10, 1.6, 14, 2.6, 18, 4] };
      if (/_major_rail_hatching$/.test(l.id)) l.paint = { "line-color": "#6b7280", "line-dasharray": [0.2, 6], "line-width": ["interpolate", ["linear"], ["zoom"], 12, 0, 14, 4, 18, 9] };
      if (/_transit_rail$/.test(l.id)) l.paint = { "line-color": "#8e7cc3", "line-width": ["interpolate", ["linear"], ["zoom"], 10, 1, 16, 3] };
    }
    Object.assign(style.sources, {
      stations: { type: "geojson", data: { type: "FeatureCollection", features: STATIONS.map(s => ({ type: "Feature", properties: { crs: s[0], name: s[1] }, geometry: { type: "Point", coordinates: [s[3], s[2]] } })) } },
      route: { type: "geojson", data: EMPTY }, stops: { type: "geojson", data: EMPTY }
    });
    const font = ["Noto Sans Regular"], bold = ["Noto Sans Bold"];
    layers = layers.concat([
      { id: "route-casing", type: "line", source: "route", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": "#ffffff", "line-width": ["interpolate", ["linear"], ["zoom"], 5, 5, 12, 10] } },
      { id: "route-line", type: "line", source: "route", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": ["case", ["get", "done"], DONE, ["==", ["get", "mode"], "walk"], "#5f6368", RAIL], "line-width": ["interpolate", ["linear"], ["zoom"], 5, 3, 12, 6], "line-dasharray": ["case", ["==", ["get", "mode"], "walk"], ["literal", [1, 1.5]], ["literal", [1, 0]]] } },
      { id: "station-dots", type: "circle", source: "stations", minzoom: 7.5, paint: { "circle-radius": ["interpolate", ["linear"], ["zoom"], 8, 2.5, 13, 6], "circle-color": "#ffffff", "circle-stroke-color": "#c62828", "circle-stroke-width": ["interpolate", ["linear"], ["zoom"], 8, 1.5, 13, 2.5] } },
      { id: "station-names", type: "symbol", source: "stations", minzoom: 10, layout: { "text-field": ["get", "name"], "text-font": font, "text-size": 12, "text-offset": [0.8, 0], "text-anchor": "left", "text-optional": true }, paint: { "text-color": "#8e1b1b", "text-halo-color": "#ffffff", "text-halo-width": 1.4 } },
      { id: "stop-dots", type: "circle", source: "stops", paint: { "circle-radius": ["case", ["get", "key"], 8, 5], "circle-color": ["case", ["get", "done"], DONE, ["get", "key"], RAIL, "#ffffff"], "circle-stroke-color": ["case", ["get", "done"], DONE, RAIL], "circle-stroke-width": 3 } },
      { id: "stop-names", type: "symbol", source: "stops", layout: { "text-field": ["get", "label"], "text-font": ["case", ["get", "key"], ["literal", bold], ["literal", font]], "text-size": ["case", ["get", "key"], 14, 12], "text-offset": [0.9, 0], "text-anchor": "left", "text-optional": true, "symbol-sort-key": ["case", ["get", "key"], 0, 1] }, paint: { "text-color": "#0b2a5c", "text-halo-color": "#ffffff", "text-halo-width": 1.6 } }
    ]);
    style.layers = layers;
    return style;
  }

  async function init() {
    const saved = loadJSON("tm-view", { center: [-1.6, 52.6], zoom: 5.2 });
    map = new maplibregl.Map({ container: "map", style: await buildStyle(), center: saved.center, zoom: saved.zoom, attributionControl: { compact: true }, dragRotate: false, pitchWithRotate: false, maxZoom: 17.5 });
    map.touchZoomRotate.disableRotation();
    map.on("moveend", () => saveJSON("tm-view", { center: map.getCenter().toArray(), zoom: map.getZoom() }));
    map.on("dragstart", () => { follow = false; $("#locate").classList.remove("on"); });
    const go = () => { if (ready || !map.getSource("route")) return; ready = true; onReady.splice(0).forEach(f => { try { f(); } catch (e) { console.error(e); } }); };
    map.on("style.load", go); map.on("load", go); map.on("styledata", go); // draw the journey without waiting for every map piece
    const pick = e => {
      const f = map.queryRenderedFeatures([[e.point.x - 12, e.point.y - 12], [e.point.x + 12, e.point.y + 12]], { layers: ["stop-dots", "station-dots"] })[0];
      if (f && window.onStationTap) window.onStationTap(f.properties.crs);
    };
    map.on("click", pick);
    ["station-dots", "stop-dots"].forEach(id => {
      map.on("mouseenter", id, () => { map.getCanvas().style.cursor = "pointer"; });
      map.on("mouseleave", id, () => { map.getCanvas().style.cursor = ""; });
    });
  }
  const whenReady = f => ready ? f() : onReady.push(f);
  const resize = () => map && map.resize();

  /* Draws a journey. v is Journeys.view(): grey for what is behind you, blue for what is ahead. */
  let shown = null;
  function show(j, v) {
    shown = j;
    whenReady(() => {
      if (!j) { map.getSource("route").setData(EMPTY); map.getSource("stops").setData(EMPTY); setTrain(null); return; }
      const lines = [], stops = [];
      j.legs.forEach((l, li) => {
        const lv = v && v.legs[li];
        const done = !!(lv && lv.arrived);
        const path = l.path && l.path.length > 1 ? l.path : (l.stops || []).filter(s => s.lat).map(s => [s.lon, s.lat]);
        if (path.length > 1) lines.push({ type: "Feature", properties: { mode: l.mode === "walk" ? "walk" : "train", done }, geometry: { type: "LineString", coordinates: path } });
        (l.stops || []).forEach((s, i) => {
          if (!s.lat) return;
          const key = i === 0 || i === l.stops.length - 1;
          const sv = lv && lv.stops ? lv.stops[i] : null;
          const t = sv ? (key && i === 0 ? sv.depT : sv.arrT != null ? sv.arrT : sv.depT) : null;
          stops.push({ type: "Feature", properties: { crs: s.crs, key, done: !!(lv && lv.at >= i && !key) || done, label: s.name + (key && t ? " " + hhmm(t) : "") }, geometry: { type: "Point", coordinates: [s.lon, s.lat] } });
        });
      });
      map.getSource("route").setData({ type: "FeatureCollection", features: lines });
      map.getSource("stops").setData({ type: "FeatureCollection", features: stops });
      setTrain(v ? trainAt(j, v) : null);
    });
  }
  function fit(j, padding) {
    j = j || shown;
    if (!j) return;
    const pts = j.legs.flatMap(l => l.path && l.path.length ? l.path : (l.stops || []).filter(s => s.lat).map(s => [s.lon, s.lat]));
    if (!pts.length) return;
    const b = boundsOf(pts);
    whenReady(() => map.fitBounds([[b[0], b[1]], [b[2], b[3]]], { padding: padding || 40, maxZoom: 13, duration: 0 }));
  }
  function flyTo(ll, zoom) { whenReady(() => map.easeTo({ center: ll, zoom: Math.max(map.getZoom(), zoom || 12) })); }

  /* Where the train should be now, from its times: along the track between the last stop and the next. */
  function trainAt(j, v) {
    const now = Date.now();
    for (let li = 0; li < v.legs.length; li++) {
      const lv = v.legs[li], l = j.legs[li];
      if (!lv.stops || !lv.departed || lv.arrived || lv.cancelled) continue;
      const ss = lv.stops;
      for (let i = 0; i < ss.length; i++) {
        const s = ss[i], next = ss[i + 1];
        const arr = s.arrT != null ? s.arrT : s.depT, dep = s.depT != null ? s.depT : s.arrT;
        if (now >= arr && now < dep && s.lat) return { ll: [s.lon, s.lat], guess: s.depK !== "actual" && s.arrK !== "actual" };
        if (next && now >= dep && now < next.arrT) {
          const f = (now - dep) / Math.max(1, next.arrT - dep);
          return { ll: along(l.path, [s.lon, s.lat], [next.lon, next.lat], f), guess: true };
        }
      }
    }
    return null;
  }
  function along(path, a, b, f) {
    if (!a[1] || !b[1]) return a[1] ? a : b;
    if (!path || path.length < 2) return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
    const near = p => { let best = 0, d = Infinity; path.forEach((q, i) => { const e = (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2; if (e < d) { d = e; best = i; } }); return best; };
    let i = near(a), k = near(b);
    if (k <= i) return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
    const seg = path.slice(i, k + 1), lens = [0];
    for (let n = 1; n < seg.length; n++) lens.push(lens[n - 1] + haversine(seg[n - 1], seg[n]));
    const want = lens[lens.length - 1] * f;
    for (let n = 1; n < seg.length; n++) if (lens[n] >= want) {
      const g = (want - lens[n - 1]) / Math.max(1e-6, lens[n] - lens[n - 1]);
      return [seg[n - 1][0] + (seg[n][0] - seg[n - 1][0]) * g, seg[n - 1][1] + (seg[n][1] - seg[n - 1][1]) * g];
    }
    return b;
  }
  function setTrain(t) {
    if (!t) { if (trainMark) { trainMark.remove(); trainMark = null; } return; }
    if (!trainMark) {
      const el = document.createElement("div"); el.className = "train-mark"; el.innerHTML = ICON.train;
      trainMark = new maplibregl.Marker({ element: el }).setLngLat(t.ll).addTo(map);
    }
    trainMark.setLngLat(t.ll);
    trainMark.getElement().classList.toggle("guess", t.guess);
  }

  // ---- where you are ----
  function startGPS(andFollow) {
    if (andFollow) { follow = true; $("#locate").classList.add("on"); if (lastFix) flyTo(lastFix.ll, 13); }
    if (watch != null || !navigator.geolocation) return;
    watch = navigator.geolocation.watchPosition(p => {
      lastFix = { ll: [p.coords.longitude, p.coords.latitude], acc: p.coords.accuracy, at: Date.now() };
      whenReady(() => {
        if (!me) { const el = document.createElement("div"); el.className = "me"; el.innerHTML = "<i></i>"; me = new maplibregl.Marker({ element: el }).setLngLat(lastFix.ll).addTo(map); }
        me.setLngLat(lastFix.ll); me.getElement().classList.remove("stale");
        if (follow) map.easeTo({ center: lastFix.ll, duration: 500 });
      });
      if (window.onFix) window.onFix(lastFix);
    }, e => { if (e.code === 1) { if (follow) toast("Location is off for Train Map"); stopGPS(); denied = true; } }, { enableHighAccuracy: true, maximumAge: 15000, timeout: 30000 });
  }
  function stopGPS() {
    if (watch != null) navigator.geolocation.clearWatch(watch);
    watch = null; follow = false; $("#locate").classList.remove("on");
    if (me) me.getElement().classList.add("stale");
  }

  return { init, resize, show, fit, flyTo, startGPS, stopGPS, gpsOn: () => watch != null, gpsDenied: () => denied, get map() { return map; }, fix: () => lastFix, trainAt };
})();
