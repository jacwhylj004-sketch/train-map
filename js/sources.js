"use strict";
/* Where journeys and departures come from.
   - Transitous (no key): plans journeys with changes, any day, with planned platforms and the route along the tracks.
   - National Rail (key): live departure boards, used to plan from a station board too.
   - Realtime Trains (token): finds a train's number when a journey was picked from a board, for the second opinion.
   Journeys are saved with everything needed to show them with no signal. */

const Sources = (() => {
  const TRANSITOUS = "https://api.transitous.org/api/";
  const RAIL = ["REGIONAL_RAIL", "LONG_DISTANCE", "HIGHSPEED_RAIL", "NIGHT_RAIL", "SUBURBAN", "REGIONAL_FAST_RAIL", "RAIL"];
  /* The planner's own code for a station. Most are "910G" + the station's TIPLOC (from OpenStreetMap); when that is
     not the one the planner uses, its station search finds the right one, and it is remembered. */
  const known = loadJSON("tm-stop-ids", {});
  const latlon = crs => { const s = BY_CRS.get(crs); return s ? s[2] + "," + s[3] : crs; };
  function placeOf(crs) {
    if (known[crs]) return known[crs];
    const s = BY_CRS.get(crs);
    return s && s[4] ? "gb-national-rail_910G" + s[4] : latlon(crs);
  }
  async function lookUp(crs, signal) {
    const s = BY_CRS.get(crs);
    if (!s) return null;
    try {
      const r = await fetchTimeout(TRANSITOUS + `v1/geocode?text=${encodeURIComponent(s[1])}&type=STOP&place=${s[2]},${s[3]}`, { signal }, 15000);
      if (!r.ok) return null;
      const hit = r.json().filter(x => /^gb-national-rail_910G/.test(x.id) && (x.modes || []).some(m => m !== "BUS"))
        .map(x => [haversine([x.lon, x.lat], [s[3], s[2]]), x]).filter(x => x[0] < 1500).sort((a, b) => a[0] - b[0])[0];
      if (!hit) return null;
      known[crs] = hit[1].id; saveJSON("tm-stop-ids", known);
      return hit[1].id;
    } catch (e) { return null; }
  }

  /* Journeys from one station to another. when: ms; arriveBy: true to arrive by that time. */
  async function plan(from, to, when, arriveBy, signal) {
    if (!online()) throw new Error("No signal. Saved journeys still work: planning a new one needs the internet.");
    let a = placeOf(from), b = placeOf(to);
    let d = null;
    for (let tries = 0; tries < 3 && !d; tries++) {
      const q = `v5/plan?fromPlace=${encodeURIComponent(a)}&toPlace=${encodeURIComponent(b)}&time=${new Date(when).toISOString()}&arriveBy=${!!arriveBy}`
        + `&transitModes=RAIL&numItineraries=6&maxTransfers=5&searchWindow=${arriveBy ? 7200 : 5400}`;
      const r = await fetchTimeout(TRANSITOUS + q, { signal }, 30000);
      if (r.ok) { d = r.json(); break; }
      let why = ""; try { why = r.json().error || ""; } catch (e) { /* not JSON */ }
      const miss = r.status === 404 && /timetable location "([^"]+)"/.exec(why);
      if (!miss) throw new Error("The journey planner answered " + r.status + ". Try again in a minute.");
      const crs = miss[1] === a ? from : to;
      const id = await lookUp(crs, signal);
      if (miss[1] === a) a = id || latlon(from); else b = id || latlon(to);
    }
    if (!d) throw new Error("The journey planner doesn't know one of these stations.");
    const list = (d.itineraries || []).map(it => toJourney(it, from, to)).filter(j => j.legs.some(l => l.mode === "train"));
    const seen = new Set();
    return list.filter(j => { const k = j.legs.map(l => l.tripId || l.mode + l.minutes).join("|"); if (seen.has(k)) return false; seen.add(k); return true; })
      .sort((x, y) => startOf(x) - startOf(y));
  }

  function stopOf(p) {
    return { crs: p.stopCode || "", name: tidy(p.name), lat: +p.lat.toFixed(5), lon: +p.lon.toFixed(5), arr: p.scheduledArrival || null, dep: p.scheduledDeparture || null, plat: p.scheduledTrack || p.track || "" };
  }
  const tidy = name => String(name || "").replace(/ (Rail|Railway|Underground) Station$/i, "").replace(/ Station$/i, "");

  /* A Transitous itinerary as a saved journey. */
  function toJourney(it, from, to) {
    const legs = [];
    for (const l of it.legs) {
      const line = l.legGeometry && l.legGeometry.points ? thin(decodeLine(l.legGeometry.points, l.legGeometry.precision || 6)) : [];
      if (l.mode === "WALK") {
        const minutes = Math.round(l.duration / 60);
        legs.push({ mode: "walk", minutes, from: tidy(l.from.name), to: tidy(l.to.name), line });
        continue;
      }
      const stops = [l.from, ...(l.intermediateStops || []), l.to].map(stopOf);
      stops[0].arr = null; stops[stops.length - 1].dep = null;
      const rail = RAIL.includes(l.mode) && stops.every(s => s.crs);
      const tripId = l.tripId || "";
      const m = /_([A-Z]\d{5})_/.exec(tripId), date = /^(\d{4})(\d{2})(\d{2})_/.exec(tripId);
      const rsid = /^[A-Z]{2}\d{6}$/.test(l.tripShortName || "") ? l.tripShortName : "";
      legs.push({
        mode: rail ? "train" : l.mode === "SUBWAY" ? "tube" : l.mode === "TRAM" ? "tram" : l.mode === "BUS" || l.mode === "COACH" ? "bus" : "other",
        operator: l.agencyName || "", route: l.routeShortName || "", headsign: tidy(l.headsign || stops[stops.length - 1].name),
        rsid, uid: m ? m[1] : "", runDate: date ? `${date[1]}-${date[2]}-${date[3]}` : "", tripId,
        stops, path: line, minutes: Math.round(l.duration / 60)
      });
    }
    while (legs.length && legs[legs.length - 1].mode === "walk") legs.pop(); // from the platform to the station's map point
    while (legs.length && legs[0].mode === "walk") legs.shift();
    const trains = legs.filter(l => l.stops);
    const first = trains[0], last = trains[trains.length - 1];
    return {
      id: uid(), source: "Transitous",
      title: (first ? first.stops[0].name : stationName(from)) + " to " + (last ? last.stops[last.stops.length - 1].name : stationName(to)),
      from, to, legs
    };
  }

  const startOf = j => { const t = j.legs.find(l => l.stops); return t ? ms(t.stops[0].dep) : 0; };
  const endOf = j => { const t = [...j.legs].reverse().find(l => l.stops); return t ? ms(t.stops[t.stops.length - 1].arr) : 0; };

  /* ---- National Rail departure board ---- */
  const DEP = "https://api1.raildata.org.uk/1010-live-departure-board-dep1_2/LDBWS/api/20220120/";
  async function board(crs, to, offset = 0) {
    if (!hasDarwin()) throw new Error("Add your National Rail keys in Settings to see live departures.");
    if (!online()) throw new Error("No signal.");
    const r = await nativeHttp("darwin-dep", DEP + `GetDepBoardWithDetails/${crs}?numRows=15&timeOffset=${offset}&timeWindow=120` + (to ? `&filterCrs=${to}&filterType=to` : ""));
    if (r.status === 401 || r.status === 403) throw new Error("National Rail refused the key. Check it in Settings.");
    if (r.status !== 200) throw new Error(r.status ? "National Rail answered " + r.status : r.body || "No answer");
    return JSON.parse(r.body);
  }
  /* A train from a board as a saved journey: from this station to the stop you pick. */
  function fromBoard(svc, crs, getOff) {
    const pts = ((svc.subsequentCallingPoints || [])[0] || {}).callingPoint || [];
    const today = ukDate(Date.now());
    const at = hhmmText => {
      let t = ukToMs(today, hhmmText);
      if (t < Date.now() - 6 * 3600000) t += 86400000; // just after midnight
      return new Date(t).toISOString();
    };
    const stops = [{ crs, name: stationName(crs), arr: null, dep: at(svc.std), plat: svc.platform || "" }];
    let prev = ms(stops[0].dep);
    for (const p of pts) {
      let t = ms(at(p.st)); while (t < prev) t += 86400000; prev = t;
      stops.push({ crs: p.crs, name: p.locationName || stationName(p.crs), arr: new Date(t).toISOString(), dep: null, plat: "" });
      if (p.crs === getOff) break;
    }
    stops.forEach(s => { const st = BY_CRS.get(s.crs); if (st) { s.lat = st[2]; s.lon = st[3]; } });
    const dest = (svc.destination || [])[0];
    return {
      id: uid(), source: "National Rail board", title: stops[0].name + " to " + stops[stops.length - 1].name, from: crs, to: getOff,
      legs: [{ mode: "train", operator: svc.operator || "", headsign: dest ? dest.locationName : stops[stops.length - 1].name, rsid: svc.rsid || "", uid: "", runDate: "", tripId: "", stops,
        path: stops.filter(s => s.lat).map(s => [s.lon, s.lat]) }]
    };
  }

  /* ---- Realtime Trains: find a train's number (for journeys picked from a board) ---- */
  async function findUid(leg) {
    if (!hasRtt() || !online() || leg.uid) return;
    const a = leg.stops[0], b = leg.stops[leg.stops.length - 1], t = ms(a.dep);
    const local = d => new Date(d).toLocaleString("sv-SE", { timeZone: "Europe/London" }).replace(" ", "T").slice(0, 16);
    const r = await nativeHttp("rtt", `https://data.rtt.io/gb-nr/location?code=${a.crs}&filterTo=${b.crs}&timeFrom=${local(t - 5 * MIN)}&timeWindow=15`);
    if (r.status !== 200) return;
    for (const s of JSON.parse(r.body).services || []) {
      const dep = s.temporalData && s.temporalData.departure && ms(s.temporalData.departure.scheduleAdvertised);
      if (dep && Math.abs(dep - t) < 90000 && s.scheduleMetadata) {
        leg.uid = s.scheduleMetadata.identity; leg.runDate = s.scheduleMetadata.departureDate;
        return;
      }
    }
  }

  return { plan, board, fromBoard, findUid, startOf, endOf };
})();
