"use strict";
/* The screens: Journey (your train, live), Plan (find a journey or a departure board), Map and Settings. */

const ICON = (() => {
  const p = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${d}"/></svg>`;
  return {
    train: p("M12 2C8 2 4 2.5 4 6v9.5C4 17.43 5.57 19 7.5 19L6 20.5v.5h2.23l2-2H14l2 2h2v-.5L16.5 19c1.93 0 3.5-1.57 3.5-3.5V6c0-3.5-3.58-4-8-4zM7.5 17c-.83 0-1.5-.67-1.5-1.5S6.67 14 7.5 14s1.5.67 1.5 1.5S8.33 17 7.5 17zm3.5-7H6V6h5v4zm5.5 7c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm1.5-7h-5V6h5v4z"),
    route: p("M19 15.18V7c0-2.21-1.79-4-4-4s-4 1.79-4 4v10c0 1.1-.9 2-2 2s-2-.9-2-2V8.82C8.16 8.4 9 7.3 9 6c0-1.66-1.34-3-3-3S3 4.34 3 6c0 1.3.84 2.4 2 2.82V17c0 2.21 1.79 4 4 4s4-1.79 4-4V7c0-1.1.9-2 2-2s2 .9 2 2v8.18c-1.16.41-2 1.51-2 2.82 0 1.66 1.34 3 3 3s3-1.34 3-3c0-1.3-.84-2.4-2-2.82z"),
    map: p("m20.5 3-.16.03L15 5.1 9 3 3.36 4.9c-.21.07-.36.25-.36.48V20.5c0 .28.22.5.5.5l.16-.03L9 18.9l6 2.1 5.64-1.9c.21-.07.36-.25.36-.48V3.5c0-.28-.22-.5-.5-.5zM15 19l-6-2.11V5l6 2.11V19z"),
    settings: p("M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.488.488 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"),
    locate: p("M12 8c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm8.94 3A8.994 8.994 0 0 0 13 3.06V1h-2v2.06A8.994 8.994 0 0 0 3.06 11H1v2h2.06A8.994 8.994 0 0 0 11 20.94V23h2v-2.06A8.994 8.994 0 0 0 20.94 13H23v-2h-2.06zM12 19c-3.87 0-7-3.13-7-7s3.13-7 7-7 7 3.13 7 7-3.13 7-7 7z"),
    fit: p("M3 5v4h2V5h4V3H5c-1.1 0-2 .9-2 2zm2 10H3v4c0 1.1.9 2 2 2h4v-2H5v-4zm14 4h-4v2h4c1.1 0 2-.9 2-2v-4h-2v4zm0-16h-4v2h4v4h2V5c0-1.1-.9-2-2-2z"),
    grow: p("M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"),
    shrink: p("M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z"),
    swap: p("M16 17.01V10h-2v7.01h-3L15 21l4-3.99h-3zM9 3 5 6.99h3V14h2V6.99h3L9 3z"),
    close: p("M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"),
    list: p("M3 13h2v-2H3v2zm0 4h2v-2H3v2zm0-8h2V7H3v2zm4 4h14v-2H7v2zm0 4h14v-2H7v2zM7 7v2h14V7H7z"),
    walk: p("M13.5 5.5c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zM9.8 8.9 7 23h2.1l1.8-8 2.1 2v6h2v-7.5l-2.1-2 .6-3C14.8 12 16.8 13 19 13v-2c-1.9 0-3.5-1-4.3-2.4l-1-1.6c-.4-.6-1-1-1.7-1-.3 0-.5.1-.8.1L6 8.3V13h2V9.6l1.8-.7"),
    warn: p("M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"),
    info: p("M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"),
    check: p("M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"),
    bell: p("M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"),
    signal: p("M2 22h20V2z"),
    nosignal: p("m23.64 7-1.41-1.41L2.81 25H2V2h.01L23.64 7zM2 22h11.76L2 10.24z"),
    refresh: p("M17.65 6.35A7.958 7.958 0 0 0 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08A5.99 5.99 0 0 1 12 18c-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z")
  };
})();

const UI = { tab: "trip", journeyId: loadJSON("tm-shown", null), planMode: "journey", plan: loadJSON("tm-plan", { from: "", to: "", when: "now" }), whenAt: null, results: null, searching: false, preview: null, board: null, boardBusy: false, mapBig: false, open: new Set(), tracking: { ids: [], active: "" } };
let LIVE = {};

// ---- small things ----
let toastTimer;
function toast(text, ms = 3500) { const t = $("#toast"); t.textContent = text; t.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, ms); }
let dialogDone = null;
function dialog(html, onAct) {
  const d = $("#dialog"); d.querySelector(".box").innerHTML = html; d.hidden = false;
  return new Promise(res => { dialogDone = v => { d.hidden = true; dialogDone = null; res(v); }; if (onAct) onAct(d); });
}
const darkQuery = matchMedia("(prefers-color-scheme: dark)");
function applyTheme() {
  const systemDark = NATIVE ? NATIVE.isDark() : darkQuery.matches;
  const dark = SETTINGS.theme === "dark" || (SETTINGS.theme === "auto" && systemDark);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  if (NATIVE) NATIVE.setBars(dark);
}
darkQuery.addEventListener("change", applyTheme);
window.applyTheme = applyTheme;

// ---- which journey is shown, and live news for it ----
function readTracking() {
  try { UI.tracking = NATIVE ? JSON.parse(NATIVE.tracking()) : loadJSON("tm-dev-tracking", { ids: [], active: "" }); } catch (e) { UI.tracking = { ids: [], active: "" }; }
  UI.tracking.ids = UI.tracking.ids || [];
}
const isTracked = id => UI.tracking.ids.includes(id);
function shownJourney() {
  let j = UI.journeyId && Journeys.get(UI.journeyId);
  if (j && Journeys.end(j) < Date.now() - 6 * 3600000 && Journeys.current()) j = null; // long over: show the next one
  return j || (UI.tracking.active && Journeys.get(UI.tracking.active)) || Journeys.current();
}
function readLive() {
  try { LIVE = NATIVE ? JSON.parse(NATIVE.liveState() || "{}") : (window.DEV && DEV.state()) || {}; } catch (e) { LIVE = {}; }
}
const srcName = { darwin: "National Rail", rtt: "Realtime Trains", transitous: "Transitous" };

async function track(j, quiet) {
  SavedMaps.auto(j);
  if (!NATIVE) {
    const t = loadJSON("tm-dev-tracking", { ids: [], active: "" });
    if (!t.ids.includes(j.id)) t.ids.push(j.id); t.active = t.active || j.id; saveJSON("tm-dev-tracking", t); readTracking();
    if (!quiet) toast("Tracking (on the phone, alerts would now be on)");
    return;
  }
  const r = NATIVE.track(JSON.stringify(Journeys.forEngine(j)));
  readTracking();
  if (quiet) return;
  if (r.startsWith("error:")) { toast(r.slice(6)); return; }
  if (r.startsWith("now")) toast("Tracking now. Alerts are on.");
  else if (r.startsWith("at:")) {
    const at = +r.split(":")[1];
    toast(r.split(":")[2] === j.id ? `Tracking starts ${dayWord(at).toLowerCase()} at ${hhmm(at)}, 2½ hours before your train.` : "Tracked. It starts after your earlier journey.", 5000);
  }
  if (!hasDarwin() && !hasRtt()) setTimeout(() => toast("Add your free live-news keys in Settings to get delay and platform alerts.", 5000), 5200);
}
function untrack(j) {
  if (NATIVE) NATIVE.untrack(j.id);
  else { const t = loadJSON("tm-dev-tracking", { ids: [], active: "" }); t.ids = t.ids.filter(x => x !== j.id); if (t.active === j.id) t.active = t.ids[0] || ""; saveJSON("tm-dev-tracking", t); }
  readTracking();
}

// ---- the Journey screen ----
const kindWord = (k, dep) => ({ actual: dep ? "Left" : "Arrived", expected: "Expected", delayed: "Delayed", cancelled: "Cancelled", guess: "Estimated", gps: "Estimated from where you are", timetable: "Timetable" }[k] || "");
function confText(conf, from, disagree) {
  if (!conf) return "";
  if (disagree) return `<span class="conf bad">⚠ ${esc(disagree)}</span>`;
  if (conf === "confirmed") return `<span class="conf ok">✓ Confirmed</span>`;
  if (conf === "single") return `<span class="conf">From ${esc(srcName[from] || from || "one source")}</span>`;
  if (conf === "disagree") return `<span class="conf bad">⚠ Sources differ</span>`;
  return "";
}
function eventConf(c) {
  if (!c) return "";
  if (c.state === "confirmed") return `<small class="conf ok">✓ Confirmed by ${esc(c.agree.join(" and "))}</small>`;
  if (c.state === "disagree") return `<small class="conf bad">⚠ ${esc((c.disagree || []).join("; "))}. Check the station screens.</small>`;
  return `<small class="conf">From ${esc(c.from || (c.agree || [])[0] || "one source")}${c.waiting && c.waiting.length ? ". Checking with " + esc(c.waiting.join(" and ")) + "…" : ""}</small>`;
}

function sourceChips(v) {
  const net = network();
  const chips = [`<span class="src ${net === "none" ? "fail" : "ok"}"><i></i>${net === "wifi" ? "Wi-Fi" : net === "mobile" ? "Mobile data" + (SETTINGS.saver ? " (saver)" : "") : "No signal"}</span>`];
  const s = v.sources || {};
  for (const k of ["darwin", "rtt"]) {
    const x = s[k];
    const has = x ? x.has : k === "darwin" ? hasDarwin() : hasRtt();
    if (!has) { chips.push(`<span class="src off"><i></i>${srcName[k]}: no key</span>`); continue; }
    if (!x || (!x.ok && !x.failed)) { chips.push(`<span class="src"><i></i>${srcName[k]}</span>`); continue; }
    const bad = x.failed && (!x.ok || x.failed > x.ok);
    chips.push(`<span class="src ${bad ? "fail" : "ok"}" title="${esc(x.problem || "")}"><i></i>${srcName[k]} ${bad ? "failed" : ago(x.ok)}</span>`);
  }
  return chips.join("");
}

function coachesHtml(lv, seat) {
  const f = lv.formation;
  if (!f || !f.length) return "";
  const mine = seat && seat.coach ? String(seat.coach).toUpperCase() : "";
  const loads = f.some(c => c.loading != null && c.loadingSpecified !== false);
  const cells = f.map(c => {
    const l = c.loading != null && c.loadingSpecified !== false ? +c.loading : null;
    const cls = l == null ? "none" : l >= 75 ? "full" : l >= 40 ? "mid" : "";
    const toilet = c.toilet && c.toilet.Value && c.toilet.Value !== "None" && c.toilet.Value !== "Unknown" ? (c.toilet.status === "NotInService" ? "WC shut" : c.toilet.Value === "Accessible" ? "♿ WC" : "WC") : "";
    return `<div class="coach ${String(c.number).toUpperCase() === mine ? "mine" : ""} ${c.coachClass === "First" ? "first" : ""}" title="${l != null ? l + "% full" : ""}"><b>${esc(c.number)}</b><span class="ico">${c.coachClass === "First" ? "1st" : "&nbsp;"}</span><div class="load ${cls}"></div>${toilet ? `<span class="ico">${toilet}</span>` : ""}</div>`;
  }).join("");
  return `<div><div class="coaches" aria-label="Coaches">${cells}</div><div class="coach-key">${mine ? "<span>Blue: your coach</span>" : ""}${loads ? "<span>Bar: how busy (green quiet, amber busy, red full)</span>" : ""}<span>Dashed: first class</span><span>Order as National Rail lists it (usually the front first)</span></div></div>`;
}

function legHtml(j, v, li, opts = {}) {
  const l = j.legs[li], lv = v.legs[li];
  const first = lv.stops[0], last = lv.stops[lv.stops.length - 1];
  const now = Date.now();
  const train = l.mode === "train";
  const late = lv.departed ? lv.lateArr : lv.lateDep;
  const delayed = first.depK === "delayed" && !lv.departed;
  const tone = lv.cancelled ? "bad" : delayed || late > 1 ? (late >= 15 ? "bad" : "warn") : "";
  const word = lv.cancelled ? "Cancelled" : lv.arrived ? "Arrived" : delayed ? "Delayed" : late > 1 ? late + " min late" : late < -1 ? -late + " min early" : first.depK === "timetable" || first.depK === "gps" ? (opts.preview ? (first.platform ? "Plat " + first.platform : "") : "Timetable") : "On time";
  const kind = { tube: "Underground", tram: "Tram", bus: "Bus" }[l.mode] || "";
  const notes = [];
  if (lv.cancelled) notes.push(["bad", "Cancelled", lv.cancelReason || lv.reason || "Ask staff or check the departure screens for other trains."]);
  else if (lv.reason && (late > 1 || delayed)) notes.push(["warn", "Why", lv.reason]);
  (lv.alerts || []).forEach(a => notes.push(["info", "Message for this train", a]));
  if (lv.divide && (lv.divide.text || lv.divide.at)) notes.push(["warn", "This train divides", lv.divide.text || `It splits at ${stationName(lv.divide.at)}. Check which part goes to ${last.name}.`]);
  if (lv.trainNow && !lv.departed) notes.push(["info", "Where your train is", lv.trainNow]);
  if (lv.timetableShift) notes.push(["warn", "Timetable changed", `This train now runs ${Math.abs(Math.round(lv.timetableShift / MIN))} min ${lv.timetableShift > 0 ? "later" : "earlier"} than when you saved it.`]);
  const noteHtml = notes.map(([c, t, x]) => `<div class="banner ${c}">${c === "info" ? ICON.info : ICON.warn}<div><b>${esc(t)}</b>${esc(x)}</div></div>`).join("");

  const seat = l.seat || null;
  const seatText = seat && (seat.coach || seat.seat) ? `${seat.coach ? "Coach " + esc(seat.coach) : ""}${seat.coach && seat.seat ? " · " : ""}${seat.seat ? "Seat " + esc(seat.seat) : ""}` : "";
  const platConf = first.platformLive ? confText(first.platConf, first.platFrom, first.platDisagree) : first.platform ? `<span class="conf">Planned${first.platformPlanned ? "" : ": not yet confirmed"}</span>` : `<span class="conf">Not known yet</span>`;
  const lastPlat = last.platform ? `Platform ${esc(last.platform)}${last.platformLive ? "" : " (planned)"}` : "";
  const facts = train ? `<div class="facts">
      <div class="fact ${first.platformChanged ? "changed" : ""}"><span>${lv.departed ? "Left " + esc(first.name) + " from" : "Platform at " + esc(first.name)}</span><b>${esc(first.platform || "–")}</b><small>${first.platformChanged ? "Changed · " : ""}${platConf}</small></div>
      <button class="fact ${seatText ? "" : "empty"}" data-act="seat" data-leg="${li}"><span>Your seat</span><b style="${seatText ? "font-size:1.15rem" : ""}">${seatText || "Add your seat"}</b><small>${lv.coaches ? lv.coaches + " coaches" : seat && seat.note ? esc(seat.note) : "Tap to change"}</small></button>
      <div class="fact"><span>${lv.departed ? kindWord(first.depK, true) || "Left" : "Leaves"}</span><b>${hhmm(first.depT)}</b><small>${first.depT !== first.pDep ? "Timetable " + hhmm(first.pDep) : kindWord(first.depK, true)}</small></div>
      <div class="fact"><span>Arrives ${esc(last.name)}</span><b>${hhmm(last.arrT)}</b><small>${lastPlat || (last.arrT !== last.pArr ? "Timetable " + hhmm(last.pArr) : kindWord(last.arrK))}</small></div>
    </div>` : "";

  const stops = lv.stops.map((s, i) => {
    const isFirst = i === 0, isLast = i === lv.stops.length - 1;
    const t = isFirst ? s.depT : s.arrT, p = isFirst ? s.pDep : s.pArr, k = isFirst ? s.depK : s.arrK;
    const moved = t != null && p != null && Math.abs(t - p) >= MIN;
    const cls = [isFirst || isLast ? "key" : "", lv.at > i || (lv.arrived) ? "passed" : "", lv.at === i && !lv.arrived && lv.departed ? "here" : "", s.cancelled ? "cx" : ""].join(" ");
    const time = s.cancelled ? `<s>${hhmm(p)}</s><b>Cx</b>` : moved ? `<s>${hhmm(p)}</s><b>${hhmm(t)}</b>` : `<b>${hhmm(t)}</b>`;
    const detail = isFirst ? (opts.preview ? "Get on" : lv.departed ? kindWord(s.depK, true) : "Get on here") : isLast ? "Get off here" : (s.arrK === "actual" || s.depK === "actual") ? (s.depK === "actual" ? "Left " + hhmm(s.depT) : "Arrived " + hhmm(s.arrT)) : s.depT != null && s.arrT != null && s.depT - s.arrT >= 2 * MIN ? `Waits until ${hhmm(s.depT)}` : "";
    return `<li class="${cls}"><span class="t ${s.cancelled ? "bad" : moved && t > p ? "late" : ""}">${time}</span><span class="dot"></span><span class="n"><b>${esc(s.name)}</b>${detail ? `<small>${esc(detail)}${k === "gps" && (isFirst || isLast) ? " · estimate" : ""}</small>` : ""}</span>${s.platform ? `<span class="p ${s.platformChanged ? "changed" : ""}">Plat ${esc(s.platform)}</span>` : ""}</li>`;
  }).join("");
  const title = `${hhmm(first.pDep)} ${esc(first.name)} to ${esc(last.name)}`;
  const sub = [kind || l.operator, l.route, l.headsign && l.headsign !== last.name ? "towards " + l.headsign : "", mins((last.pArr - first.pDep) / MIN)].filter(Boolean).map(esc).join(" · ");
  return `<article class="leg ${lv.cancelled ? "cancelled" : ""}">
    <div class="leg-top"><div class="grow"><b>${title}</b><small>${sub}</small></div>${word ? `<span class="pill ${tone || (word === "Timetable" || word.startsWith("Plat") ? "plain" : "")}">${esc(word)}</span>` : ""}</div>
    ${noteHtml}${facts}${train ? coachesHtml(lv, seat) : ""}
    <ol class="stops">${stops}</ol>
  </article>`;
}

function connHtml(c) {
  const head = c.state === "cancelled" ? "Next train cancelled" : c.state === "risk" ? "Connection at risk" : c.state === "tight" ? "Tight change" : "Change trains";
  const plats = c.platIn || c.plat ? `Arrive ${c.platIn ? "platform " + esc(c.platIn) : ""}${c.platIn && c.plat ? " → " : ""}${c.plat ? "leave from platform " + esc(c.plat) : ""}` : "";
  return `<div class="conn ${c.state}"><div class="mins">${c.state === "cancelled" ? "✕" : (c.spare + c.need)}<small>${c.state === "cancelled" ? "" : "min to change"}</small></div>
    <div class="grow"><b>${head} at ${esc(c.name)}</b><small>${c.walk ? c.walk + " min walk planned" : c.need + " min needed"}${c.state !== "cancelled" ? ` · ${c.spare >= 0 ? c.spare + " min spare" : -c.spare + " min short"}` : ""}</small>${plats ? `<small>${plats}</small>` : ""}</div></div>`;
}

function journeyBody(j, v, opts = {}) {
  let html = "";
  j.legs.forEach((l, li) => {
    const c = v.conns.find(x => x.to === li);
    if (c) html += connHtml(c);
    if (!l.stops) {
      const between = li > 0 && li < j.legs.length - 1 && j.legs[li - 1].stops && j.legs.slice(li + 1).some(x => x.stops);
      if (!between) html += `<div class="walk">${ICON.walk}<span>Walk ${l.minutes} min${l.to ? " to " + esc(l.to) : ""}</span></div>`;
      return;
    }
    html += legHtml(j, v, li, opts);
  });
  return html;
}

function emptyTrip() {
  const up = Journeys.upcoming();
  return `<section class="panel"><h2>${ICON.train} No journey yet</h2><p>Plan a journey, or pick a train from a departure board. Train Map then shows every stop, your platform and seat, and tells you at once about delays, platform changes and connections.</p>
    <button class="btn primary" data-tab="plan">Plan a journey</button></section>${up.length ? `<section class="stack">${up.map(savedItem).join("")}</section>` : ""}`;
}
function savedItem(j) {
  const s = Journeys.start(j), e = Journeys.end(j), trains = j.legs.filter(l => l.mode === "train").length;
  return `<button class="item" data-act="show" data-id="${j.id}"><span class="grow"><b>${esc(j.title)}</b><small>${dayWord(s)} · ${hhmm(s)} → ${hhmm(e)} · ${trains > 1 ? trains - 1 + " change" + (trains > 2 ? "s" : "") : "direct"}${isTracked(j.id) ? " · tracked" : ""}</small></span></button>`;
}

let lastTripHtml = "";
function renderTrip(force) {
  const el = $("#trip");
  const j = shownJourney();
  if (!j) { const h = `<div id="trip-in">${emptyTrip()}</div>`; if (h !== lastTripHtml) el.innerHTML = lastTripHtml = h; MapView.show(null); return; }
  const v = Journeys.view(j, LIVE);
  const h = Journeys.headline(v);
  const now = Date.now();
  const tracked = isTracked(j.id), active = UI.tracking.active === j.id;
  const changes = v.legs.filter(l => l.stops).length - 1;
  let count = "";
  if (h.leg && !v.done) {
    const at = h.leg.departed ? h.leg.stops[h.leg.stops.length - 1].arrT : h.leg.stops[0].depT;
    const m = Math.round((at - now) / MIN);
    count = m > 180 ? `${dayWord(at)} ${hhmm(at)}` : m >= 1 ? `${h.leg.departed ? "Arrives" : "Leaves"} in ${mins(m)}` : h.leg.departed ? "Arriving now" : "Leaving now";
  }
  const banners = [];
  const net = network();
  if (!v.done) {
    if (net === "none") banners.push(["warn", "No signal", `Times are from the timetable${v.updated ? ", moved on by the last live news at " + hhmm(v.updated) : ""}. Alerts and reminders still work.`]);
    const srcHas = k => v.sources && v.sources[k] && v.sources[k].has;
    if (!hasDarwin() && !hasRtt() && !srcHas("darwin") && !srcHas("rtt")) banners.push(["info", "Timetable only", "Add your free National Rail key (and Realtime Trains, for double-checking) in Settings to get live times, platforms and alerts."]);
    if (NATIVE && tracked && !NATIVE.notifications()) banners.push(["bad", "Alerts are off", "Android is blocking Train Map's notifications. <button class='btn small' data-act='allow-alerts'>Allow alerts</button>"]);
    if (NATIVE && tracked && !NATIVE.unrestricted()) banners.push(["warn", "Let tracking run with the screen off", "Otherwise the phone may pause it to save battery. <button class='btn small' data-act='battery'>Allow</button>"]);
  }
  const evs = [];
  const seen = new Set();
  (v.events || []).slice().reverse().forEach(e => { if (!seen.has(e.key)) { seen.add(e.key); evs.push(e); } });
  const evHtml = evs.length ? `<details class="drop" data-open="events" ${UI.open.has("events") || evs.some(e => now - e.time < 15 * MIN) ? "open" : ""}><summary>Alerts (${evs.length})</summary><div class="stack events">${evs.slice(0, 12).map(e => `<div class="event ${e.level}"><b>${esc(e.title)}</b><p>${esc(e.text)}</p>${eventConf(e.conf)}<small>${e.conf ? " · " : ""}${hhmm(e.time)}</small></div>`).join("")}</div></details>` : "";
  const msgs = v.stationMessages && v.stationMessages.list && v.stationMessages.list.length ? `<details class="drop" data-open="msgs" ${UI.open.has("msgs") ? "open" : ""}><summary>Station messages: ${esc(stationName(v.stationMessages.crs))}</summary><div class="stack">${v.stationMessages.list.map(m => `<p class="small">${esc(m)}</p>`).join("")}</div></details>` : "";
  const data = v.data ? `<p class="muted tiny">Data used for this journey: ${fmtBytes(v.data.tripMobile || 0)} mobile, ${fmtBytes(v.data.tripWifi || 0)} Wi-Fi${v.sources && v.updated ? " · checked " + ago(v.updated) : ""}</p>` : "";
  const html = `<div id="trip-in">
    <section class="head ${v.done ? "done" : h.tone}">
      <div class="row nowrap"><div class="grow"><span class="muted small">${dayWord(v.start)} · ${hhmm(v.start)} → ${hhmm(v.end)} · ${changes > 0 ? changes + " change" + (changes > 1 ? "s" : "") : "direct"}</span><h1>${esc(j.title)}</h1></div>
        <button class="icon-btn" data-act="journeys" aria-label="Your journeys">${ICON.list}</button></div>
      <p class="status">${esc(h.text)}</p>
      ${count ? `<p class="big-time">${esc(count)}</p>` : ""}
      ${v.done ? "" : `<div class="srcs">${sourceChips(v)}</div>`}
      <div class="row">${v.done ? "" : tracked ? `<button class="btn small primary" data-act="untrack">${ICON.bell} Tracking${active && v.tracking ? " now" : ""}</button>` : `<button class="btn small primary" data-act="track">${ICON.bell} Track this journey</button>`}
        ${active && !v.done ? `<button class="btn small" data-act="check">${ICON.refresh} Check now</button>` : ""}
        <button class="btn small" data-act="trip-more">More</button></div>
    </section>
    ${banners.map(([c, t, x]) => `<div class="banner ${c}">${c === "info" ? ICON.info : ICON.warn}<div><b>${esc(t)}</b>${x}</div></div>`).join("")}
    ${evHtml}
    ${journeyBody(j, v)}
    ${msgs}${data}
  </div>`;
  if (force || html !== lastTripHtml) { el.innerHTML = lastTripHtml = html; }
  MapView.show(j, v);
  if (shownFor !== j.id) { shownFor = j.id; MapView.fit(j); }
}
let shownFor = null;

// ---- Plan ----
function stationField(id, label, crs) {
  return `<div class="pick"><input class="field" id="${id}" placeholder="${label}" value="${esc(crs ? stationName(crs) : "")}" data-crs="${esc(crs || "")}" autocomplete="off" aria-label="${label}"><div class="suggest" id="${id}-list" hidden></div></div>`;
}
function renderPlan() {
  $("#page-title").textContent = "Plan";
  const p = UI.plan;
  let html = `<div class="seg"><button data-act="plan-mode" data-v="journey" aria-pressed="${UI.planMode === "journey"}">Journey</button><button data-act="plan-mode" data-v="board" aria-pressed="${UI.planMode === "board"}">Departures</button></div>`;
  if (UI.preview) return renderPreview();
  if (UI.planMode === "journey") {
    html += `<section class="panel">
      <div class="where"><div class="fields">${stationField("from", "From station", p.from)}${stationField("to", "To station", p.to)}</div><button class="icon-btn" data-act="swap" aria-label="Swap">${ICON.swap}</button></div>
      <div class="seg"><button data-act="when" data-v="now" aria-pressed="${p.when === "now"}">Leave now</button><button data-act="when" data-v="dep" aria-pressed="${p.when === "dep"}">Leave at</button><button data-act="when" data-v="arr" aria-pressed="${p.when === "arr"}">Arrive by</button></div>
      ${p.when === "now" ? "" : `<input class="field" type="datetime-local" id="when-at" value="${esc(UI.whenAt || new Date(Date.now() - new Date().getTimezoneOffset() * MIN).toISOString().slice(0, 16))}">`}
      <div class="row"><button class="btn" data-act="near" data-for="from">${ICON.locate} Nearest station</button><span class="grow"></span><button class="btn primary" data-act="search" ${UI.searching ? "disabled" : ""}>${UI.searching ? "Searching…" : "Find trains"}</button></div>
    </section>`;
    if (UI.results) html += UI.results.error ? `<div class="banner warn">${ICON.warn}<div>${esc(UI.results.error)}</div></div>` : UI.results.length ? `<section class="stack">${UI.results.map((j, i) => optionHtml(j, i)).join("")}</section><div class="row"><button class="btn" data-act="later">Later trains</button></div>` : `<div class="banner info">${ICON.info}<div>No trains found for that time. Try another time or nearby stations.</div></div>`;
  } else {
    const b = UI.board || {};
    html += `<section class="panel">
      ${stationField("bfrom", "Station", b.crs || p.from)}${stationField("bto", "Calling at (optional)", b.to || "")}
      <div class="row"><button class="btn" data-act="near" data-for="bfrom">${ICON.locate} Nearest station</button><span class="grow"></span><button class="btn primary" data-act="board" ${UI.boardBusy ? "disabled" : ""}>${UI.boardBusy ? "Loading…" : "Show departures"}</button></div>
      ${hasDarwin() ? "" : `<p class="small muted">Live departure boards need your free National Rail keys (Settings). Journey search works without them.</p>`}
    </section>`;
    if (b.error) html += `<div class="banner warn">${ICON.warn}<div>${esc(b.error)}</div></div>`;
    if (b.data) html += boardHtml(b.data);
  }
  const up = Journeys.upcoming(), past = Journeys.past();
  if (up.length) html += `<h2 style="margin:8px 4px 0">Your journeys</h2><section class="stack">${up.map(savedItem).join("")}</section>`;
  if (past.length) html += `<details class="drop"><summary>Past journeys (${past.length})</summary><div class="stack">${past.slice(0, 20).map(savedItem).join("")}<button class="btn danger" data-act="clear-past">Delete past journeys</button></div></details>`;
  $("#page-body").innerHTML = html;
}
function optionHtml(j, i) {
  const s = Journeys.start(j), e = Journeys.end(j), trains = j.legs.filter(l => l.stops);
  const first = trains[0].stops[0];
  const chain = j.legs.map(l => l.stops ? `<span class="chip">${esc(l.mode === "train" ? (l.operator || "Train") : ({ tube: "Tube", tram: "Tram", bus: "Bus" }[l.mode] || "Other") + (l.route ? " " + l.route : ""))}</span>` : `<span class="muted">${ICON.walk.replace("<svg", '<svg style="width:16px;height:16px;vertical-align:-3px"')}${l.minutes}</span>`).join("›");
  return `<button class="option" data-act="pick" data-i="${i}"><div class="row nowrap"><span class="times grow">${hhmm(s)} → ${hhmm(e)}</span><span class="muted small">${mins((e - s) / MIN)}</span></div>
    <div class="chain">${chain}</div><small class="muted">${dayWord(s)} · ${trains.length > 1 ? trains.length - 1 + " change" + (trains.length > 2 ? "s" : "") : "Direct"}${first.plat ? " · platform " + esc(first.plat) + " (planned)" : ""}</small></button>`;
}
function renderPreview() {
  const j = UI.preview, v = Journeys.view(j, null);
  $("#page-body").innerHTML = `<div class="row"><button class="btn" data-act="preview-close">← Back</button></div>
    <section class="head"><span class="muted small">${dayWord(v.start)} · ${hhmm(v.start)} → ${hhmm(v.end)} · ${mins((v.end - v.start) / MIN)}</span><h1>${esc(j.title)}</h1>
      <div class="row"><button class="btn primary" data-act="save-track">${ICON.bell} Save and track</button><button class="btn" data-act="save">Save</button></div>
      <p class="small muted">Tracking starts by itself 2½ hours before the first train and stops when you arrive.</p></section>
    ${journeyBody(j, v, { preview: true })}`;
}
function boardHtml(d) {
  const list = d.trainServices || [];
  if (!list.length) return `<div class="banner info">${ICON.info}<div>No trains in the next two hours${d.filterLocationName ? " to " + esc(d.filterLocationName) : ""}.</div></div>`;
  const rows = list.map((s, i) => {
    const dest = (s.destination || []).map(x => x.locationName).join(" & ");
    const et = s.isCancelled || s.etd === "Cancelled" ? "Cancelled" : s.etd === "On time" ? "On time" : s.etd === "Delayed" ? "Delayed" : s.etd ? "Exp " + s.etd : "";
    const bad = et === "Cancelled" || et === "Delayed" || /^Exp/.test(et);
    return `<button class="dep" data-act="board-pick" data-i="${i}"><span class="t">${esc(s.std)}</span><span class="grow"><b>${esc(dest)}</b><small>${esc(s.operator || "")}${s.length ? " · " + s.length + " coaches" : ""}</small><small style="color:var(--${bad ? (et === "Cancelled" ? "bad" : "warn") : "ok"})">${esc(et)}${s.delayReason ? " · " + esc(s.delayReason) : ""}</small></span><span class="pl">${esc(s.platform || "–")}<small>plat</small></span></button>`;
  }).join("");
  const msgs = (d.nrccMessages || []).map(m => `<p class="small">${esc(String(m.Value || m.value || "").replace(/<[^>]+>/g, ""))}</p>`).join("");
  return `<h2 style="margin:4px">${esc(d.locationName)}${d.filterLocationName ? " to " + esc(d.filterLocationName) : ""}</h2><p class="muted tiny" style="margin:0 4px">Live from National Rail Enquiries · ${hhmm(UI.board.at)}</p>${msgs ? `<details class="drop"><summary>Station messages</summary><div class="stack">${msgs}</div></details>` : ""}<section class="stack">${rows}</section>`;
}

async function search(later) {
  const p = UI.plan;
  if (!p.from || !p.to) { toast("Choose both stations"); return; }
  if (p.from === p.to) { toast("Choose two different stations"); return; }
  let when = p.when === "now" ? Date.now() : (UI.whenAt ? new Date(UI.whenAt).getTime() : Date.now());
  if (later && UI.results && UI.results.length) when = Journeys.start(UI.results[UI.results.length - 1]) + MIN;
  UI.searching = true; if (!later) UI.results = null; renderPlan();
  try {
    const list = await Sources.plan(p.from, p.to, when, p.when === "arr" && !later);
    UI.results = later && UI.results ? UI.results.concat(list.filter(j => !UI.results.some(r => Journeys.start(r) === Journeys.start(j) && Journeys.end(r) === Journeys.end(j)))) : list;
  } catch (e) { UI.results = Object.assign([], { error: e.message || "Couldn't find trains." }); }
  UI.searching = false; renderPlan();
}
async function loadBoard() {
  const crs = $("#bfrom").dataset.crs, to = $("#bto").dataset.crs;
  if (!crs) { toast("Choose a station"); return; }
  UI.board = { crs, to, data: null }; UI.boardBusy = true; renderPlan();
  try { UI.board.data = await Sources.board(crs, to); UI.board.at = Date.now(); } catch (e) { UI.board.error = e.message; }
  UI.boardBusy = false; renderPlan();
}
async function pickFromBoard(i) {
  const svc = UI.board.data.trainServices[i];
  const pts = ((svc.subsequentCallingPoints || [])[0] || {}).callingPoint || [];
  if (!pts.length) { toast("No stops listed for this train"); return; }
  const off = UI.board.to || await dialog(`<h2>Where do you get off?</h2><div class="stack">${pts.map(p => `<button class="item" data-crs="${esc(p.crs)}"><span class="grow">${esc(p.locationName)}</span><span class="muted">${esc(p.st)}</span></button>`).join("")}</div><button class="btn" data-x>Cancel</button>`,
    d => d.querySelectorAll("[data-crs],[data-x]").forEach(b => b.onclick = () => dialogDone(b.dataset.crs || null)));
  if (!off) return;
  const j = Sources.fromBoard(svc, UI.board.crs, off);
  toast("Getting the train's details…");
  try { await Sources.findUid(j.legs[0]); } catch (e) { /* the National Rail number is enough */ }
  UI.preview = j; renderPlan();
}

// ---- Settings ----
function renderSettings() {
  $("#page-title").textContent = "Settings";
  const k = keys();
  const keyRow = (kind, label) => `<label class="small" for="key-${kind}">${label}: ${k[kind] ? `<b>added (…${esc(String(k[kind]).slice(-4))})</b>` : "<b>not added</b>"}</label>
    <div class="row nowrap"><input class="field mono" id="key-${kind}" placeholder="${k[kind] ? "Paste a new one to replace it" : "Paste it here"}" autocomplete="off" spellcheck="false"><button class="btn" data-act="key-save" data-kind="${kind}">Save</button></div>`;
  const s = SETTINGS;
  const sel = (id, vals, cur, unit) => `<select class="field" id="${id}" style="width:auto;min-width:110px">${vals.map(v => `<option value="${v}" ${v === cur ? "selected" : ""}>${v} ${unit}</option>`).join("")}</select>`;
  const used = NATIVE ? JSON.parse(NATIVE.dataUsed() || "{}") : (LIVE.data || {});
  $("#page-body").innerHTML = `
  <section class="panel"><h2>${ICON.train} Live train news</h2>
    <p class="small">Live times, platforms, coaches and alerts come from National Rail, and are double-checked with Realtime Trains. Both are free, but each needs you to sign up once and paste your key here. Keys stay on this phone.</p>
    ${keyRow("darwin-dep", "National Rail: Live Departure Board key")}
    ${keyRow("darwin-svc", "National Rail: Service Details key")}
    ${keyRow("rtt", "Realtime Trains token")}
    <div class="row"><button class="btn" data-act="keys-test">Test the keys</button><span id="keys-result" class="small"></span></div>
    <details class="drop"><summary>How to get the keys (free)</summary><div class="stack small">
      <p><b>National Rail</b> (the official live data):</p>
      <ol style="margin:0;padding-left:20px"><li>Sign up at <a href="https://raildata.org.uk/registerPartner">raildata.org.uk</a> (Rail Data Marketplace).</li>
      <li>Subscribe to <a href="https://raildata.org.uk/dataProduct/P-d81d6eaf-8060-4467-a339-1c833e50cbbe/overview">Live Departure Board</a> and to <a href="https://raildata.org.uk/dataProduct/P-4dec1247-d040-4290-80a4-639dfac54a92/overview">Service Details</a>. Both are free.</li>
      <li>On each one's Specification page, copy the Consumer key and paste it above.</li></ol>
      <p><b>Realtime Trains</b> (the second opinion, from the signalling):</p>
      <ol style="margin:0;padding-left:20px"><li>Sign up at <a href="https://api-portal.rtt.io">api-portal.rtt.io</a>.</li><li>Create a token and paste it above. The free plan allows 1000 requests a day; Train Map uses far fewer.</li></ol>
      <p class="muted">Without keys, Train Map still plans journeys and shows timetable times, platforms and reminders.</p></div></details>
  </section>
  <section class="panel"><h2>${ICON.bell} Alerts</h2>
    <div class="row"><span class="grow">Tell me when a delay changes by</span>${sel("threshold", [1, 2, 3, 5], s.threshold, "min")}</div>
    <div class="row"><span class="grow">Time I need to change trains</span>${sel("minChange", [2, 3, 5, 7, 10], s.minChange, "min")}</div>
    <label class="switch"><input type="checkbox" id="waitForSecond" ${s.waitForSecond ? "checked" : ""}><span>Wait up to 20 seconds for a second source to agree before alerting<small class="muted" style="display:block">Off: you hear at once, and the alert is updated when it is confirmed.</small></span></label>
    <div class="row">${NATIVE && !NATIVE.notifications() ? `<button class="btn primary" data-act="allow-alerts">Allow alerts</button>` : ""}<button class="btn" data-act="test-alert">Send a test alert</button></div>
    ${NATIVE ? (NATIVE.unrestricted() ? `<p class="small">${ICON.check.replace("<svg", '<svg style="width:18px;height:18px;vertical-align:-4px;color:var(--ok)"')} Tracking can run with the screen off.</p>` : `<div class="banner warn">${ICON.warn}<div><b>Let tracking run with the screen off</b>Samsung phones may pause apps to save battery. <button class="btn small" data-act="battery">Allow</button></div></div>`) : ""}
  </section>
  <section class="panel"><h2>${ICON.signal} Mobile data</h2>
    <label class="switch"><input type="checkbox" id="saver" ${s.saver ? "checked" : ""}><span>Data saver on mobile data<small class="muted" style="display:block">Asks for news every few seconds near departure, arrival and changes, and rarely in between. On Wi-Fi it always checks as often as is useful.</small></span></label>
    <p class="small">Map on mobile data</p>
    <div class="seg"><button data-act="map-mobile" data-v="saved" aria-pressed="${s.mapMobile === "saved"}">Saved maps only</button><button data-act="map-mobile" data-v="all" aria-pressed="${s.mapMobile === "all"}">Download as needed</button></div>
    <label class="switch"><input type="checkbox" id="autoSave" ${s.autoSave ? "checked" : ""}><span>Save the map along each journey on Wi-Fi</span></label>
    <table class="small num" style="width:100%;border-collapse:collapse"><tr class="muted"><td></td><td>Mobile</td><td>Wi-Fi</td></tr>
      <tr><td>This journey</td><td>${fmtBytes(used.tripMobile || 0)}</td><td>${fmtBytes(used.tripWifi || 0)}</td></tr>
      <tr><td>Today</td><td>${fmtBytes(used.todayMobile || 0)}</td><td>${fmtBytes(used.todayWifi || 0)}</td></tr>
      <tr><td>Since installed</td><td>${fmtBytes(used.allMobile || 0)}</td><td>${fmtBytes(used.allWifi || 0)}</td></tr></table>
  </section>
  <section class="panel" id="maps-panel"><h2>${ICON.map} Saved maps</h2><div id="maps-list" class="stack"><p class="small muted">Loading…</p></div></section>
  <section class="panel"><h2>Look</h2><div class="seg">${["auto", "light", "dark"].map(t => `<button data-act="theme" data-v="${t}" aria-pressed="${s.theme === t}">${{ auto: "Phone setting", light: "Light", dark: "Dark" }[t]}</button>`).join("")}</div></section>
  <section class="panel" id="update-panel"><h2>App updates</h2><div class="stack" id="update-body">${Update.panel()}</div></section>
  <section class="panel"><h2>Where the information comes from</h2><div class="stack small">
    <p><b>Live trains:</b> Powered by National Rail Enquiries (Darwin, through the Rail Data Marketplace), and <a href="https://www.realtimetrains.co.uk">Realtime Trains</a>. Whichever reports a change first is shown at once; the other is then asked to confirm it, and any disagreement is shown.</p>
    <p><b>Journey planning and timetables:</b> <a href="https://transitous.org">Transitous</a> (<a href="https://transitous.org/sources/">data sources</a>). This dataset contains data derived from Rail Delivery Group under RSP Data Licence, DfT under OGL v3.0 and National Rail Enquiries under National Rail Enquiries Knowledgebase Licence.</p>
    <p><b>Map:</b> <a href="https://openfreemap.org">OpenFreeMap</a>, © <a href="https://openmaptiles.org">OpenMapTiles</a>, data © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>. Station list from OpenStreetMap (ODbL).</p>
    <p class="muted">Always check the station screens and listen for announcements: live data can be wrong or late.</p></div></section>`;
  renderMaps();
}
async function renderMaps() {
  const el = $("#maps-list"); if (!el) return;
  const job = SavedMaps.job();
  let list = [];
  try { list = await SavedMaps.list(); } catch (e) { /* none */ }
  el.innerHTML = (job ? `<p class="small">Saving the map for a journey… ${job.done} of ${job.total}</p><progress max="${job.total}" value="${job.done}"></progress><button class="btn" data-act="maps-stop">Stop</button>` : "") +
    (list.length ? list.map(m => `<div class="item"><span class="grow"><b>${esc(m.title)}</b><small>${fmtBytes(m.bytes)}${m.complete ? "" : " · not finished"}</small></span><button class="btn small danger" data-act="map-del" data-id="${m.id}">Delete</button></div>`).join("") : `<p class="small muted">None yet. Maps along your journeys are saved on Wi-Fi, so the map works with no signal and uses no mobile data.</p>`);
}

// ---- the station card on the map ----
window.onStationTap = crs => {
  const s = BY_CRS.get(crs); if (!s) return;
  $("#sheet-title").textContent = s[1];
  $("#sheet-sub").textContent = crs;
  $("#sheet-body").innerHTML = `<div class="row"><button class="btn" data-act="st-from" data-crs="${crs}">From here</button><button class="btn" data-act="st-to" data-crs="${crs}">To here</button><button class="btn primary" data-act="st-board" data-crs="${crs}">Departures</button></div>`;
  $("#sheet").hidden = false;
};

// ---- moving between screens ----
function goTab(tab) {
  UI.tab = tab;
  document.body.className = document.body.className.replace(/\btab-\w+/, "") + " tab-" + tab;
  $$(".tab").forEach(b => b.setAttribute("aria-current", b.dataset.tab === tab ? "page" : "false"));
  $("#page").hidden = tab === "trip" || tab === "map";
  $("#sheet").hidden = true;
  if (tab === "plan") renderPlan();
  if (tab === "settings") { renderSettings(); Update.check(false); }
  if (tab === "trip") renderTrip(true);
  if (tab === "map") { const j = shownJourney(); if (j) MapView.show(j, Journeys.view(j, LIVE)); }
  $("#map-grow").innerHTML = tab === "map" ? ICON.shrink : ICON.grow;
  $("#map-grow").setAttribute("aria-label", tab === "map" ? "Back to the journey" : "Bigger map");
  setTimeout(MapView.resize, 30);
  $("#page").scrollTop = 0;
}
window.appBack = () => {
  if (!$("#dialog").hidden) { dialogDone && dialogDone(null); return true; }
  if (!$("#sheet").hidden) { $("#sheet").hidden = true; return true; }
  if (UI.tab === "plan" && UI.preview) { UI.preview = null; renderPlan(); return true; }
  if (UI.tab !== "trip") { goTab("trip"); return true; }
  return false;
};

// ---- taps ----
const ACT = {
  "map-grow": () => goTab(UI.tab === "map" ? "trip" : "map"),
  locate: () => { if (MapView.gpsOn() && $("#locate").classList.contains("on")) MapView.stopGPS(); else MapView.startGPS(true); },
  fit: () => MapView.fit(),
  "sheet-close": () => { $("#sheet").hidden = true; },
  show: b => { UI.journeyId = b.dataset.id; saveJSON("tm-shown", UI.journeyId); shownFor = null; goTab("trip"); },
  journeys: async () => {
    const up = Journeys.upcoming();
    const id = await dialog(`<h2>Your journeys</h2><div class="stack">${up.length ? up.map(savedItem).join("") : '<p class="muted">None saved.</p>'}</div><div class="row end"><button class="btn" data-x>Close</button><button class="btn primary" data-new>Plan another</button></div>`,
      d => { d.querySelectorAll("[data-id]").forEach(b => b.onclick = () => dialogDone(b.dataset.id)); d.querySelector("[data-x]").onclick = () => dialogDone(null); d.querySelector("[data-new]").onclick = () => dialogDone("new"); });
    if (id === "new") goTab("plan");
    else if (id) ACT.show({ dataset: { id } });
  },
  track: () => { const j = shownJourney(); if (j) { track(j); renderTrip(true); } },
  untrack: async () => {
    const j = shownJourney(); if (!j) return;
    const ok = await dialog(`<h2>Stop tracking?</h2><p>You won't get alerts or reminders for ${esc(j.title)}. The journey stays saved.</p><div class="row end"><button class="btn" data-x>Keep tracking</button><button class="btn primary" data-y>Stop tracking</button></div>`,
      d => { d.querySelector("[data-x]").onclick = () => dialogDone(false); d.querySelector("[data-y]").onclick = () => dialogDone(true); });
    if (ok) { untrack(j); renderTrip(true); }
  },
  check: () => { if (!online()) { toast("No signal. Train Map will check as soon as it's back."); return; } if (NATIVE) NATIVE.checkNow(); toast("Asking the live sources…"); },
  "allow-alerts": () => NATIVE && NATIVE.askNotifications(),
  battery: () => NATIVE && NATIVE.openBatterySettings(),
  "trip-more": async () => {
    const j = shownJourney(); if (!j) return;
    const info = await SavedMaps.info(j.id);
    const r = await dialog(`<h2>${esc(j.title)}</h2><div class="stack">
      <button class="item" data-v="share">Share the journey</button>
      <button class="item" data-v="map"><span class="grow">${info && info.complete ? "Map saved for no signal (" + fmtBytes(info.bytes) + ")" : "Save the map for no signal"}<small>About ${fmtBytes(SavedMaps.estimate(j))}${onMobile() ? ", on mobile data" : ""}</small></span></button>
      <button class="item" data-v="fit">Show the whole journey on the map</button>
      <button class="item" data-v="delete" style="color:var(--bad)">Delete this journey</button></div><div class="row end"><button class="btn" data-v="">Close</button></div>`,
      d => d.querySelectorAll("[data-v]").forEach(b => b.onclick = () => dialogDone(b.dataset.v)));
    if (r === "share") shareJourney(j);
    if (r === "map") { if (info && info.complete) { toast("Already saved"); return; } if (!online()) { toast("Needs a connection"); return; } SavedMaps.save(j); toast("Saving the map… see Settings"); }
    if (r === "fit") { goTab("map"); MapView.fit(j); }
    if (r === "delete") { untrack(j); Journeys.remove(j.id); SavedMaps.remove(j.id).catch(() => {}); UI.journeyId = null; shownFor = null; renderTrip(true); toast("Deleted"); }
  },
  seat: async b => {
    const j = shownJourney() || UI.preview; const li = +b.dataset.leg;
    const leg = (UI.tab === "plan" && UI.preview ? UI.preview : j).legs[li];
    const s = leg.seat || {};
    const r = await dialog(`<h2>Your seat</h2><p class="small muted">${esc(leg.stops[0].name)} to ${esc(leg.stops[leg.stops.length - 1].name)}</p>
      <div class="row nowrap"><label class="grow small">Coach<input class="field" id="seat-coach" value="${esc(s.coach || "")}" maxlength="3" autocapitalize="characters"></label><label class="grow small">Seat<input class="field" id="seat-seat" value="${esc(s.seat || "")}" maxlength="5"></label></div>
      <label class="small">Note (optional)<input class="field" id="seat-note" value="${esc(s.note || "")}" placeholder="e.g. window, quiet coach" maxlength="40"></label>
      <p class="small muted">Shown with platform alerts, so you know where to stand. Coach letters show on the coach diagram when National Rail has it.</p>
      <div class="row end"><button class="btn" data-x>Cancel</button><button class="btn primary" data-y>Save</button></div>`,
      d => { d.querySelector("[data-x]").onclick = () => dialogDone(null); d.querySelector("[data-y]").onclick = () => dialogDone({ coach: $("#seat-coach").value.trim().toUpperCase(), seat: $("#seat-seat").value.trim(), note: $("#seat-note").value.trim() }); setTimeout(() => $("#seat-coach").focus(), 50); });
    if (!r) return;
    leg.seat = r.coach || r.seat || r.note ? r : undefined;
    if (UI.tab === "plan" && UI.preview) { renderPreview(); return; }
    Journeys.save(j);
    if (isTracked(j.id)) track(j, true);
    renderTrip(true);
  },
  "plan-mode": b => { UI.planMode = b.dataset.v; renderPlan(); },
  when: b => { UI.plan.when = b.dataset.v; saveJSON("tm-plan", UI.plan); renderPlan(); },
  swap: () => { const p = UI.plan; [p.from, p.to] = [p.to, p.from]; saveJSON("tm-plan", p); renderPlan(); },
  near: b => nearest(b.dataset.for),
  search: () => search(false),
  later: () => search(true),
  pick: b => { UI.preview = UI.results[+b.dataset.i]; renderPlan(); $("#page").scrollTop = 0; },
  "preview-close": () => { UI.preview = null; renderPlan(); },
  save: () => { const j = Journeys.save(UI.preview); UI.preview = null; UI.journeyId = j.id; saveJSON("tm-shown", j.id); shownFor = null; SavedMaps.auto(j); goTab("trip"); toast("Saved"); },
  "save-track": () => { const j = Journeys.save(UI.preview); UI.preview = null; UI.journeyId = j.id; saveJSON("tm-shown", j.id); shownFor = null; track(j); goTab("trip"); },
  board: () => loadBoard(),
  "board-pick": b => pickFromBoard(+b.dataset.i),
  "clear-past": () => { Journeys.past().forEach(j => { Journeys.remove(j.id); SavedMaps.remove(j.id).catch(() => {}); }); renderPlan(); },
  "st-from": b => { UI.plan.from = b.dataset.crs; saveJSON("tm-plan", UI.plan); UI.planMode = "journey"; goTab("plan"); },
  "st-to": b => { UI.plan.to = b.dataset.crs; saveJSON("tm-plan", UI.plan); UI.planMode = "journey"; goTab("plan"); },
  "st-board": b => { UI.board = { crs: b.dataset.crs }; UI.planMode = "board"; goTab("plan"); loadBoard(); },
  "key-save": b => {
    const kind = b.dataset.kind, v = $("#key-" + kind).value.trim();
    if (!v) { toast("Paste the key first"); return; }
    if (NATIVE) NATIVE.setKey(kind, v); else { const k = loadJSON("tm-dev-keys", {}); k[kind] = "…" + v.slice(-4); saveJSON("tm-dev-keys", k); }
    toast("Saved"); renderSettings();
  },
  "keys-test": () => testKeys(),
  "test-alert": () => { if (NATIVE) { NATIVE.testAlert(); toast("Sent. Check your notifications."); } else toast("Test alerts work on the phone"); },
  "map-mobile": b => { SETTINGS.mapMobile = b.dataset.v; saveSettings(); renderSettings(); },
  theme: b => { SETTINGS.theme = b.dataset.v; saveSettings(); applyTheme(); renderSettings(); },
  "map-del": async b => { await SavedMaps.remove(b.dataset.id); renderMaps(); },
  "maps-stop": () => SavedMaps.stop(),
  "update-check": () => Update.check(true),
  "update-install": () => Update.install()
};
document.addEventListener("click", e => {
  const tab = e.target.closest("[data-tab]");
  if (tab) { goTab(tab.dataset.tab); return; }
  const b = e.target.closest("[data-act]");
  if (b && ACT[b.dataset.act]) { e.preventDefault(); ACT[b.dataset.act](b); }
});
document.addEventListener("toggle", e => { const d = e.target; if (d.dataset && d.dataset.open) { if (d.open) UI.open.add(d.dataset.open); else UI.open.delete(d.dataset.open); } }, true);
document.addEventListener("change", e => {
  const t = e.target;
  if (["threshold", "minChange"].includes(t.id)) { SETTINGS[t.id] = +t.value; saveSettings(); }
  if (["saver", "waitForSecond", "autoSave"].includes(t.id)) { SETTINGS[t.id] = t.checked; saveSettings(); }
  if (t.id === "when-at") UI.whenAt = t.value;
});

// station boxes: suggestions from the built-in list, so they work with no signal
document.addEventListener("input", e => {
  const t = e.target;
  if (!["from", "to", "bfrom", "bto"].includes(t.id)) return;
  t.dataset.crs = "";
  const list = $("#" + t.id + "-list"), found = findStations(t.value);
  list.hidden = !found.length;
  list.innerHTML = found.map(s => `<button type="button" data-pick="${s[0]}" data-for="${t.id}"><span class="grow">${esc(s[1])}</span><code>${s[0]}</code></button>`).join("");
});
document.addEventListener("mousedown", e => {
  const b = e.target.closest("[data-pick]"); if (!b) return;
  e.preventDefault();
  const id = b.dataset.for, crs = b.dataset.pick, input = $("#" + id);
  input.value = stationName(crs); input.dataset.crs = crs; $("#" + id + "-list").hidden = true;
  if (id === "from" || id === "to") { UI.plan[id] = crs; saveJSON("tm-plan", UI.plan); }
  if (id === "from" && !UI.plan.to) $("#to").focus();
});
document.addEventListener("focusout", e => { if (e.target.id && $("#" + e.target.id + "-list")) setTimeout(() => { const l = $("#" + e.target.id + "-list"); if (l) l.hidden = true; }, 150); });

function nearest(id) {
  const use = fix => {
    const [d, s] = nearestStations(fix.ll, 1)[0];
    const input = $("#" + id); if (!input) return;
    input.value = s[1]; input.dataset.crs = s[0];
    if (id === "from") { UI.plan.from = s[0]; saveJSON("tm-plan", UI.plan); }
    toast(`${s[1]}, ${d < 1000 ? Math.round(d) + " m" : (d / 1000).toFixed(1) + " km"} away`);
  };
  if (MapView.fix() && Date.now() - MapView.fix().at < 120000) return use(MapView.fix());
  if (!navigator.geolocation) { toast("Location isn't available"); return; }
  toast("Finding where you are…");
  navigator.geolocation.getCurrentPosition(p => use({ ll: [p.coords.longitude, p.coords.latitude] }), () => toast("Couldn't get your location"), { enableHighAccuracy: true, timeout: 20000, maximumAge: 60000 });
}

async function testKeys() {
  const out = $("#keys-result"); out.textContent = "Testing…";
  const res = [];
  if (!online()) { out.textContent = "Needs a connection."; return; }
  const k = keys();
  if (k["darwin-dep"]) {
    const r = await nativeHttp("darwin-dep", "https://api1.raildata.org.uk/1010-live-departure-board-dep1_2/LDBWS/api/20220120/GetDepBoardWithDetails/WAT?numRows=1");
    res.push("Departure Board: " + (r.status === 200 ? "works" : r.status === 401 || r.status === 403 ? "key refused" : "error " + r.status));
    if (k["darwin-svc"] && r.status === 200) {
      const svc = (JSON.parse(r.body).trainServices || [])[0];
      if (svc) { const s = await nativeHttp("darwin-svc", "https://api1.raildata.org.uk/1010-service-details1_2/LDBWS/api/20220120/GetServiceDetails/" + encodeURIComponent(svc.serviceID)); res.push("Service Details: " + (s.status === 200 ? "works" : s.status === 401 || s.status === 403 ? "key refused" : "error " + s.status)); }
    }
  }
  if (k.rtt) {
    const r = await nativeHttp("rtt", "https://data.rtt.io/gb-nr/location?code=WAT&timeWindow=5");
    res.push("Realtime Trains: " + (r.status === 200 ? "works" : r.status === 401 || r.status === 403 ? "token refused" : "error " + r.status));
  }
  out.textContent = res.length ? res.join(" · ") : "Add a key first.";
}

function shareJourney(j) {
  const v = Journeys.view(j, LIVE);
  const lines = [`${j.title}, ${dayWord(v.start)}`];
  v.legs.forEach(l => {
    if (!l.stops) return;
    const a = l.stops[0], b = l.stops[l.stops.length - 1];
    lines.push(`${hhmm(a.depT)} ${a.name}${a.platform ? " (plat " + a.platform + ")" : ""} → ${hhmm(b.arrT)} ${b.name}${l.operator ? ", " + l.operator : ""}`);
  });
  const text = lines.join("\n");
  if (NATIVE) NATIVE.share(text); else if (navigator.share) navigator.share({ text }).catch(() => {}); else toast("Copied"), navigator.clipboard && navigator.clipboard.writeText(text);
}

// ---- keeping it current ----
let lastUpdated = 0, lastDraw = 0;
function tick(now) {
  readLive();
  if (UI.tab === "trip" || UI.tab === "map") {
    if (now || (LIVE.updated || 0) !== lastUpdated || Date.now() - lastDraw > 20000) {
      lastUpdated = LIVE.updated || 0; lastDraw = Date.now();
      if (UI.tab === "trip") renderTrip(); else { const j = shownJourney(); if (j) MapView.show(j, Journeys.view(j, LIVE)); }
    }
  }
  // GPS: while a journey is under way, where you are tells the screen how the train is doing with no signal
  const j = shownJourney();
  const going = j && Date.now() > Journeys.start(j) - 20 * MIN && Date.now() < Journeys.end(j) + 20 * MIN;
  if (going && !document.hidden && !MapView.gpsOn() && !MapView.gpsDenied()) MapView.startGPS(false);
}
window.onFix = fix => { const j = shownJourney(); if (j) Journeys.learn(j, fix.ll, fix.acc); };
window.onLive = () => tick(true);
window.onResumeApp = () => { readTracking(); tick(true); };
window.onNetwork = () => tick(true);
window.onPermission = () => { if (UI.tab === "trip") renderTrip(true); if (UI.tab === "settings") renderSettings(); };
document.addEventListener("visibilitychange", () => { if (document.hidden) MapView.stopGPS(); else tick(true); });
Update.onChange(() => { const b = $("#update-body"); if (b) b.innerHTML = Update.panel(); $("#update-dot").hidden = !Update.available(); });
SavedMaps.onChange(() => { if (UI.tab === "settings") renderMaps(); });
Journeys.onChange(() => { if (UI.tab === "plan" && !UI.preview) renderPlan(); });

async function start() {
  applyTheme();
  $$("[data-icon]").forEach(el => { el.insertAdjacentHTML("afterbegin", ICON[el.dataset.icon]); });
  $("#locate").innerHTML = ICON.locate; $("#fit").innerHTML = ICON.route; $("#sheet-x").innerHTML = ICON.close;
  if (!NATIVE) { try { await new Promise((res, rej) => { const s = document.createElement("script"); s.src = "dev/dev.js"; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); } catch (e) { /* not on the PC */ } }
  saveSettings();
  readTracking();
  readLive();
  try { await MapView.init(); } catch (e) { document.body.classList.add("map-off"); }
  goTab("trip");
  setInterval(() => { if (!document.hidden) tick(false); }, 5000);
  if (NATIVE) NATIVE.appReady();
  Update.check(false);
  const j = shownJourney(); if (j) SavedMaps.auto(j);
}
start();
