"use strict";
/* Saved journeys, and what to show for each: live times when the tracker has them, otherwise the timetable
   (moved on by the last known delay, or by where the GPS says you are). Everything here works with no signal. */

const Journeys = (() => {
  let list = loadJSON("tm-journeys", []);
  const listeners = [];
  const changed = () => { saveJSON("tm-journeys", list); listeners.forEach(f => f()); };
  const start = j => Sources.startOf(j), end = j => Sources.endOf(j);

  function all() { return [...list].sort((a, b) => start(a) - start(b)); }
  function upcoming() { const now = Date.now(); return all().filter(j => end(j) > now - 30 * MIN); }
  function past() { const now = Date.now(); return all().filter(j => end(j) <= now - 30 * MIN).reverse(); }
  const get = id => list.find(j => j.id === id);
  function save(j) { j.saved = j.saved || Date.now(); list = list.filter(x => x.id !== j.id).concat([j]); changed(); return j; }
  function remove(id) { list = list.filter(j => j.id !== id); changed(); }
  /* The journey you are on, or the next one. */
  function current() { const now = Date.now(); return upcoming().find(j => end(j) > now - 20 * MIN) || null; }

  /* What the tracker sends to the background engine: no map lines, to keep it small. */
  function forEngine(j) {
    return { id: j.id, title: j.title, legs: j.legs.map(l => l.stops ? Object.assign({}, l, { path: undefined, mode: l.mode === "train" ? "train" : l.mode }) : { mode: l.mode, minutes: l.minutes || 0 }) };
  }

  // ---- GPS: with no live news, where you are says how late the train is ----
  let gpsLate = loadJSON("tm-gps-late", {});
  function learn(j, ll, accuracy) {
    if (!j || !ll || accuracy > 250) return;
    const now = Date.now();
    j.legs.forEach((l, li) => {
      if (l.mode !== "train") return;
      l.stops.forEach(s => {
        if (!s.lat) return;
        const d = haversine(ll, [s.lon, s.lat]);
        const planned = ms(s.dep || s.arr);
        if (d < 350 && Math.abs(now - planned) < 90 * MIN) gpsLate[j.id + "|" + li] = { late: now - planned, at: now, crs: s.crs };
      });
    });
    saveJSON("tm-gps-late", gpsLate);
  }

  /* Everything the journey screen needs, from the live state if it is for this journey. */
  function view(j, live) {
    const now = Date.now();
    const st = live && live.journey === j.id && live.legs ? live : null;
    const legs = j.legs.map((l, li) => {
      if (l.mode !== "train" && !l.stops) return Object.assign({}, l);
      const m = st && st.legs[li] && st.legs[li].stops ? st.legs[li] : null;
      const g = gpsLate[j.id + "|" + li];
      const guessLate = !m && g && now - g.at < 3 * 3600000 ? Math.max(0, g.late) : 0;
      let carry = 0;
      const stops = l.stops.map((s, i) => {
        const ls = m && m.stops[i] ? m.stops[i] : {};
        const pa = ms(s.arr), pd = ms(s.dep);
        const o = { crs: s.crs, name: s.name, lat: s.lat, lon: s.lon, pArr: pa, pDep: pd, plannedPlat: s.plat || "" };
        if (pa != null) { o.arrT = ls.arrT != null ? ls.arrT : pa + Math.max(carry, guessLate); o.arrK = ls.arrK || (guessLate ? "gps" : "timetable"); }
        if (pd != null) { o.depT = ls.depT != null ? ls.depT : pd + Math.max(carry, guessLate); o.depK = ls.depK || (guessLate ? "gps" : "timetable"); }
        if (o.depK === "expected" || o.depK === "actual") carry = o.depT - pd;
        else if (o.arrK === "expected" || o.arrK === "actual") carry = o.arrT - pa;
        o.platform = ls.platform || s.plat || "";
        o.platformLive = !!ls.plat;
        o.platformChanged = !!ls.platformChanged;
        o.platformPlanned = !!ls.platformPlanned;
        o.platConf = ls.plat ? ls.plat.conf : null;
        o.platFrom = ls.plat ? ls.plat.from : null;
        o.platDisagree = ls.plat && ls.plat.disagree ? ls.plat.disagree : null;
        o.timeConf = (ls.dep || ls.arr || {}).conf || null;
        o.timeDisagree = (ls.dep && ls.dep.disagree) || (ls.arr && ls.arr.disagree) || null;
        o.cancelled = !!ls.cancelled;
        return o;
      });
      const first = stops[0], last = stops[stops.length - 1];
      const departed = first.depK === "actual" || now > first.depT + MIN;
      const arrived = last.arrK === "actual" || now > last.arrT + 2 * MIN;
      const lateDep = Math.round((first.depT - first.pDep) / MIN), lateArr = Math.round((last.arrT - last.pArr) / MIN);
      // where you are along the train's stops (for the list and the map)
      let at = -1;
      stops.forEach((s, i) => { const t = s.depT != null ? s.depT : s.arrT; if (now >= t - 30000) at = i; });
      return Object.assign({}, l, {
        stops, departed, arrived, at, lateDep, lateArr, live: !!(m && m.live), stale: !!(m && m.stale), lastLive: m ? m.lastLive : null,
        cancelled: !!(m && m.cancelled) || first.cancelled || last.cancelled, reason: m && m.reason, cancelReason: m && m.cancelReason,
        coaches: m && m.coaches, formation: m && m.formation, divide: m && m.divide, alerts: m && m.alerts, trainNow: m && m.trainNow,
        timetableShift: m && m.timetableShift, gps: !!guessLate
      });
    });
    // changes of train
    const conns = [];
    let prev = null, walk = 0;
    legs.forEach((l, li) => {
      if (!l.stops) { walk += l.minutes || 0; return; }
      if (prev) {
        const a = prev.stops[prev.stops.length - 1], b = l.stops[0];
        const need = walk || SETTINGS.minChange, spare = Math.round((b.depT - a.arrT) / MIN) - need;
        const state = l.cancelled || prev.cancelled ? "cancelled" : spare < 0 ? "risk" : spare < 2 ? "tight" : "ok";
        conns.push({ at: b.crs, name: b.name, to: li, spare, need, walk, state, plat: b.platform, platIn: a.platform });
      }
      prev = l; walk = 0;
    });
    const trains = legs.filter(l => l.stops);
    const firstT = trains[0], lastT = trains[trains.length - 1];
    return {
      id: j.id, title: j.title, legs, conns, live: !!st, tracking: st ? !!st.tracking : false,
      network: st ? st.network : null, sources: st ? st.sources : null, events: st ? st.events || [] : [], data: st ? st.data : null,
      stationMessages: st && st.stationMessages, updated: st ? st.updated : null,
      start: firstT ? firstT.stops[0].depT : 0, end: lastT ? lastT.stops[lastT.stops.length - 1].arrT : 0,
      plannedEnd: lastT ? lastT.stops[lastT.stops.length - 1].pArr : 0, done: lastT ? lastT.arrived : true
    };
  }

  /* The train you are on or waiting for, and a few words about it. */
  function headline(v) {
    const now = Date.now();
    const l = v.legs.find(x => x.stops && !x.arrived);
    if (!l) return { leg: null, text: "Arrived " + hhmm(v.end), tone: "ok" };
    const first = l.stops[0], last = l.stops[l.stops.length - 1];
    if (l.cancelled) return { leg: l, text: "Cancelled", tone: "bad" };
    const late = l.departed ? l.lateArr : l.lateDep;
    const delayed = first.depK === "delayed" && !l.departed;
    const known = l.live || l.gps || first.depK === "actual" || first.depK === "expected"; // live news, not just the timetable
    const word = delayed ? "Delayed" : late > 1 ? late + " min late" : late < -1 ? -late + " min early" : known ? "On time" : "";
    const pre = word ? word + " · " : "";
    const tone = delayed || late > 1 ? (late >= 15 ? "bad" : "warn") : known ? "ok" : "plain";
    const text = l.departed ? `${pre}${word ? "arrives" : "Arrives"} ${last.name} ${hhmm(last.arrT)}` : `${pre}${word ? "leaves" : "Leaves"} ${hhmm(first.depT)}${first.platform ? " · platform " + first.platform + (first.platformLive ? "" : " (planned)") : ""}`;
    const wait = Math.round(((l.departed ? last.arrT : first.depT) - now) / MIN);
    return { leg: l, text, tone, wait };
  }

  return { all, upcoming, past, get, save, remove, current, forEngine, view, headline, learn, start, end, onChange: f => listeners.push(f) };
})();
