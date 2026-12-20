"use strict";
/* LababoChess – Grundlagen: Hilfen, Speicher, Belohnungen, Router, Navigation */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const fmt = n => Math.round(n).toLocaleString("de-DE");
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
const dayKey = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const today = () => dayKey(new Date());
const addDays = (k, n) => { const d = new Date(k + "T12:00:00"); d.setDate(d.getDate() + n); return dayKey(d); };
const daysBetween = (a, b) => Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 864e5);
function isoWeek(d = new Date()) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const n = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - n); const y = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return t.getUTCFullYear() + "-W" + String(Math.ceil(((t - y) / 864e5 + 1) / 7)).padStart(2, "0");
}
function weekEnd(d = new Date()) { const e = new Date(d); e.setHours(24, 0, 0, 0); while (e.getDay() !== 1) e.setDate(e.getDate() + 1); return e; } // Montag 0 Uhr
const ago = ts => { const s = (Date.now() - ts) / 1000; if (s < 60) return "gerade eben"; if (s < 3600) return `vor ${Math.floor(s / 60)} Min.`; if (s < 86400) return `vor ${Math.floor(s / 3600)} Std.`; const d = Math.floor(s / 86400); return d === 1 ? "gestern" : `vor ${d} Tagen`; };
// seeded Zufall für Liga und Tagesaufgabe
const seeded = seed => { let s = 0; for (const c of String(seed)) s = (s * 31 + c.charCodeAt(0)) >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; };

/* ---------- Icons ---------- */
const P = {
  home: '<path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z"/>',
  book: '<path d="M4 19V5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zm0 0a2 2 0 0 0 2 2h13"/><path d="M9 7h6"/>',
  repeat: '<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  sword: '<path d="M14.5 17.5L3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2"/>',
  trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
  chart: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 6-7"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  bag: '<path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  crown: '<path d="M3 8l4 4 5-7 5 7 4-4-2 11H5z" fill="currentColor" stroke="none"/>',
  flame: '<path d="M12 2s5 5 5 10a5 5 0 0 1-10 0c0-2 1-4 2-5 0 2 1 3 2 3 0-3-1-5 1-8z" fill="currentColor" stroke="none"/>',
  puzzle: '<path d="M10 3h4v3a2 2 0 1 0 4 0h0V3h3v7h-3a2 2 0 1 0 0 4h3v7h-7v-3a2 2 0 1 0-4 0v3H3v-7h3a2 2 0 1 0 0-4H3V3z"/>',
  layers: '<path d="M12 2l10 5-10 5L2 7z"/><path d="M2 12l10 5 10-5M2 17l10 5 10-5"/>',
  shield: '<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/>',
  bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  clock: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
  flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  scope: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-5-5"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  note: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
  gift: '<path d="M3 9h18v4H3zM5 13v8h14v-8M12 9v12M12 9S10 3 7 5s5 4 5 4zm0 0s2-6 5-4-5 4-5 4z"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  chev: '<path d="M9 6l6 6-6 6"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  play: '<path d="M7 4l13 8-13 8z" fill="currentColor" stroke="none"/>',
  pause: '<path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor" stroke="none"/>',
  replay: '<path d="M4 4v6h6M4.5 15a8 8 0 1 0 1.9-8.3L4 10"/>',
  flip: '<path d="M7 4v16M7 20l-3-3M7 20l3-3M17 20V4M17 4l-3 3M17 4l3 3"/>',
  pen: '<path d="M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3"/>',
  first: '<path d="M6 5v14M18 6l-8 6 8 6z"/>',
  prev: '<path d="M15 6l-6 6 6 6"/>',
  next: '<path d="M9 6l6 6-6 6"/>',
  last: '<path d="M18 5v14M6 6l8 6-8 6z"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  star: '<path d="M12 2l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 17l-6.1 3.4 1.5-6.8L2.2 9l6.9-.7z"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 1 1-4 0v-.1A1.7 1.7 0 0 0 7 19.4a1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 1.2 14H1a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 2.6 7a1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 7 2.6 1.7 1.7 0 0 0 8 1.1V1a2 2 0 1 1 4 0"/>',
  bulb: '<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>',
  alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>',
  cap: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  side: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/>',
  dl: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
  ul: '<path d="M12 21V9M7 14l5-5 5 5M4 3h16"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
  dice: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 8h.01M16 8h.01M12 12h.01M8 16h.01M16 16h.01" stroke-width="3"/>',
  hand: '<path d="M7 11V5a2 2 0 0 1 4 0v5M11 10V4a2 2 0 0 1 4 0v6M15 10V6a2 2 0 0 1 4 0v8a7 7 0 0 1-7 7h-1a7 7 0 0 1-6-3l-2-4a2 2 0 0 1 3-2l1 1"/>',
  knight: '<path d="M7 21h11l-1-5c2-3 1-8-2-10l-1-3-2 2-4 2-2 4 2 2 3-1-4 5z"/>',
};
const ic = (n, cls = "") => `<svg${cls ? ` class="${cls}"` : ""} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ""}</svg>`;
const PI = (c, t) => `pieces/${c}${t.toUpperCase()}.svg`;

/* ---------- Speicher ---------- */
const KEY = "lababochess.v2";
const blank = () => ({
  v: 2, name: "Du", xp: 0, crowns: 20, created: Date.now(), updated: 0,
  streak: {last: "", n: 0, best: 0, freeze: 0}, days: {},
  courses: {}, studies: [], fav: [],
  puz: {r: 1200, rd: 250, hist: [], n: 0, ok: 0, themes: {}, seen: {}},
  daily: {}, wood: {}, sprint: {best: 0, best5: 0, runs: 0},
  blunder: {ok: 0, n: 0}, defend: {ok: 0, n: 0, r: 1200}, flag: {r: 1000, ok: 0, n: 0}, endg: {r: 1000, ok: 0, n: 0}, theory: {},
  duel: {}, games: [], patzer: [], elo: {r: 1000, n: 0, hist: []},
  league: null, leagueHist: [], routine: null, onboard: {}, chest: false,
  avatar: {p: "n", c: "#2563eb", f: 0}, owned: {theme_blue: 1}, theme: "blue",
  bot: {elo: 1200, color: "w", tc: "5+0"}, ach: {}, collapsed: false,
});
let S = blank();
(function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { S = deepMerge(blank(), JSON.parse(raw)); return; }
    const old = JSON.parse(localStorage.getItem("lababochess.v1") || "null"); // Übernahme aus Version 1
    if (old) { S.xp = old.xp || 0; if (old.streak) Object.assign(S.streak, old.streak); S.theory = old.eg || {}; }
  } catch (e) {}
})();
function deepMerge(a, b) { for (const k in b) { if (b[k] && typeof b[k] === "object" && !Array.isArray(b[k]) && a[k] && typeof a[k] === "object" && !Array.isArray(a[k])) deepMerge(a[k], b[k]); else a[k] = b[k]; } return a; }
let saveT = 0;
function save() { S.updated = Date.now(); clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast("Speichern fehlgeschlagen: Speicher voll?"); } }, 120); }
addEventListener("pagehide", () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} });

/* ---------- Level, XP, Kronen, Streak ---------- */
const LEVELS = ["Bauer", "Springer", "Läufer", "Turm", "Dame", "König", "Kandidat", "Meister", "Großmeister", "Weltmeister", "Lababo"];
const lvlFloor = n => 50 * n * (n - 1); // XP, ab der Level n beginnt
function lvl(xp = S.xp) { let n = 1; while (lvlFloor(n + 1) <= xp) n++; const a = lvlFloor(n), b = lvlFloor(n + 1); return {n, name: LEVELS[Math.min(LEVELS.length - 1, Math.floor((n - 1) / 3))], cur: xp - a, need: b - a}; }
function streakNow() { const t = today(); return (S.streak.last === t || S.streak.last === addDays(t, -1)) ? S.streak.n : 0; }
function touchStreak() {
  const t = today(); if (S.streak.last === t) return;
  const gap = S.streak.last ? daysBetween(S.streak.last, t) : 99;
  if (gap === 1) S.streak.n++;
  else if (gap > 1 && gap - 1 <= S.streak.freeze && S.streak.n > 0) { S.streak.freeze -= gap - 1; S.streak.n++; toast(`Streak-Schutz eingesetzt (${gap - 1}×)`); }
  else S.streak.n = 1;
  S.streak.last = t; S.streak.best = Math.max(S.streak.best, S.streak.n);
  if ([3, 7, 14, 30, 60, 100].includes(S.streak.n)) achieve("streak" + S.streak.n, `${S.streak.n} Tage am Stück`, 10 + S.streak.n);
}
function addXP(n, msg) {
  if (!n) return;
  const before = lvl().n; S.xp += n; const t = today(); S.days[t] = (S.days[t] || 0) + n;
  touchStreak(); leagueEnsure(); S.league.pts += n; save(); renderNav();
  const after = lvl();
  if (after.n > before) { toast(`Level ${after.n} erreicht: ${after.name}!`); confetti(); addCrowns(5, null); }
  else if (msg) toast(`+${n} XP · ${msg}`);
}
function addCrowns(n, msg) { S.crowns += n; save(); renderNav(); if (msg) toast(`+${n} Kronen · ${msg}`); }
function achieve(id, title, crowns = 10) { if (S.ach[id]) return; S.ach[id] = Date.now(); S.crowns += crowns; save(); setTimeout(() => toast(`Erfolg: ${title} · +${crowns} Kronen`), 900); }

/* ---------- Loslegen-Aufgaben ---------- */
const ONBOARD = [
  ["rep", "Erstelle dein erstes Repertoire", "#/studien"],
  ["learn", "Lerne deine erste Variante", "#/kurse"],
  ["review", "Wiederhole deine erste Variante", "#/wiederholen"],
  ["train", "Schließe eine Trainingseinheit ab", "#/trainieren"],
  ["routine", "Erstelle deine Routine mit dem Coach", "#/routine"],
  ["routineDone", "Schließe deine Tagesroutine ab", "#/"],
  ["avatar", "Passe deinen Avatar an", "#/profil"],
];
function onboard(k) { if (S.onboard[k]) return; S.onboard[k] = Date.now(); save(); }

/* ---------- Toast, Modal, Konfetti ---------- */
let toastT = 0;
function toast(t) { const el = $("#toast"); el.textContent = t; el.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove("on"), 2600); }
let modalClose = null;
function openModal(html, o = {}) {
  const m = $("#modal"), b = $("#modalBox"); b.className = "modal-box" + (o.wide ? " wide" : ""); b.innerHTML = html; m.hidden = false; modalClose = o.onClose || null;
  const f = b.querySelector("[autofocus],.btn.pri"); if (f) f.focus(); return b;
}
function closeModal() { $("#modal").hidden = true; $("#modalBox").innerHTML = ""; const f = modalClose; modalClose = null; if (f) f(); }
document.addEventListener("click", e => { if (e.target.id === "modal" || e.target.closest("[data-mclose]")) closeModal(); });
addEventListener("keydown", e => { if (e.key === "Escape" && !$("#modal").hidden) closeModal(); });
function confirmBox(text, yes = "Ja") { return new Promise(res => { const b = openModal(`<h3 style="margin-bottom:16px">${esc(text)}</h3><div class="row" style="justify-content:flex-end"><button class="btn" data-mclose>Abbrechen</button><button class="btn pri" id="cfYes">${esc(yes)}</button></div>`, {onClose: () => res(false)}); $("#cfYes", b).onclick = () => { modalClose = null; closeModal(); res(true); }; }); }
// Einführung wie bei den Trainern: Symbol, Titel, Punkte, Fortfahren
function intro(key, icon, title, feats) {
  return new Promise(res => {
    if (S.ach["intro_" + key]) return res(true);
    const b = openModal(`<button class="ib x" data-mclose aria-label="Zurück">${ic("back")}</button><div class="intro"><div class="hero-ic">${ic(icon)}</div><h2>${esc(title)}</h2>
      ${feats.map(([i, t, d]) => `<div class="feat"><span class="ic-tile">${ic(i)}</span><div><b>${esc(t)}</b><p>${esc(d)}</p></div></div>`).join("")}
      <button class="btn pri big wide" id="inGo" style="margin-top:10px">Fortfahren</button></div>`, {onClose: () => res(false)});
    $("#inGo", b).onclick = () => { S.ach["intro_" + key] = 1; save(); modalClose = null; closeModal(); res(true); };
  });
}
function confetti() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const c = document.createElement("div"); c.className = "confetti";
  const cols = ["#3b82f6", "#22d3ee", "#7cb4ff", "#fbbf24", "#34d399", "#e9effc"];
  for (let i = 0; i < 70; i++) { const p = document.createElement("i"); p.style.left = Math.random() * 100 + "%"; p.style.background = pick(cols); p.style.animationDelay = Math.random() * .5 + "s"; p.style.animationDuration = 1.4 + Math.random() + "s"; c.appendChild(p); }
  document.body.appendChild(c); setTimeout(() => c.remove(), 3200);
}

/* ---------- Avatar ---------- */
const AV_COLORS = ["#2563eb", "#0891b2", "#7c3aed", "#db2777", "#059669", "#d97706", "#dc2626", "#475569"];
const avatarHTML = (a = S.avatar, cls = "") => `<span class="av ${a.f ? "f" + a.f : ""} ${cls}" style="background:radial-gradient(circle at 30% 25%,${a.c}ee,${a.c}88)"><img src="${PI("w", a.p)}" alt=""></span>`;
const botAvatar = (name, elo) => { const r = seeded(name); return {p: "pnbrqk"[Math.min(5, Math.floor(elo / 450))], c: AV_COLORS[Math.floor(r() * AV_COLORS.length)], f: 0}; };

/* ---------- Diagramme ---------- */
function lineChart(vals, {h = 120, color = "#3b82f6", dots = false} = {}) {
  if (vals.length < 2) vals = [vals[0] ?? 0, vals[0] ?? 0];
  const w = 300, mn = Math.min(...vals), mx = Math.max(...vals), pad = (mx - mn) * .15 || 10;
  const y = v => h - 8 - (v - mn + pad) / (mx - mn + 2 * pad) * (h - 16), x = i => i / (vals.length - 1) * w;
  const d = vals.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join("");
  const id = "g" + Math.random().toString(36).slice(2, 7);
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".35"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>
    <path d="${d}L${w},${h}L0,${h}z" fill="url(#${id})"/><path d="${d}" fill="none" stroke="${color}" stroke-width="2.5" vector-effect="non-scaling-stroke"/>
    ${dots ? "" : `<circle cx="${x(vals.length - 1)}" cy="${y(vals[vals.length - 1])}" r="4" fill="${color}"/>`}</svg>`;
}

/* ---------- Router ---------- */
const ROUTES = [];
const route = (pat, fn, nav) => ROUTES.push({re: new RegExp("^" + pat.replace(/:\w+/g, "([^/]+)") + "$"), fn, nav});
let SID = 0, cleanup = null, curNav = "";
const alive = id => id === SID;
const go = p => { if (location.hash === "#" + p) render(); else location.hash = p; };
async function render() {
  const path = decodeURIComponent(location.hash.slice(1) || "/");
  SID++; const sid = SID; if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; }
  if (typeof Engine !== "undefined") Engine.stop();
  if (!$("#modal").hidden) { modalClose = null; closeModal(); }
  $("#sheet").hidden = true;
  const r = ROUTES.find(r => r.re.test(path)) || ROUTES[0];
  const args = (path.match(r.re) || []).slice(1);
  curNav = r.nav || ""; renderNav();
  const el = $("#page"); el.innerHTML = ""; scrollTo(0, 0);
  try { const c = await r.fn(el, sid, ...args); if (alive(sid) && typeof c === "function") cleanup = c; }
  catch (e) { console.error(e); el.innerHTML = `<div class="card"><h3>Hier ist etwas schiefgelaufen.</h3><p class="mut">${esc(e.message)}</p><a class="btn" href="#/">Zum Dashboard</a></div>`; }
}
addEventListener("hashchange", render);

/* ---------- Navigation ---------- */
const NAV = [
  ["dash", "#/", "home", "Dashboard"],
  ["kurse", "#/kurse", "book", "Kurse"],
  ["studien", "#/studien", "note", "Meine Studien"],
  ["wdh", "#/wiederholen", "repeat", "Wiederholung"],
  ["patzer", "#/meine-patzer", "alert", "Meine Patzer"],
  null,
  ["spielen", "#/spielen", "sword", "Spielen"],
  ["train", "#/trainieren", "target", "Trainieren"],
  ["analyse", "#/analyse", "scope", "Analysieren"],
  ["partien", "#/partien", "list", "Meine Partien"],
  ["stats", "#/statistiken", "chart", "Statistiken"],
  null,
  ["liga", "#/liga", "trophy", "Ligen"],
  ["shop", "#/shop", "bag", "Shop"],
];
function renderNav() {
  const due = typeof dueCount === "function" ? dueCount() : 0;
  const L = lvl();
  $("#app").classList.toggle("mini", !!S.collapsed);
  $("#nav").innerHTML = `<div class="brand"><img src="icons/icon-192.png" alt=""><span>Lababo<b>Chess</b></span><button class="collapse" id="navCol" aria-label="Seitenleiste ein- oder ausklappen">${ic("side")}</button></div>
    ${NAV.map(n => n ? `<a class="nv${curNav === n[0] ? " on" : ""}" href="${n[1]}" title="${n[3]}"><span class="ic">${ic(n[2])}</span><span>${n[3]}</span>${n[0] === "wdh" && due ? `<span class="badge">${due}</span>` : ""}${n[0] === "patzer" && S.patzer.length ? `<span class="badge" style="background:var(--ac)">${S.patzer.length}</span>` : ""}</a>` : `<div class="nv-sep"></div>`).join("")}
    <a class="me" href="#/profil" title="Profil">${avatarHTML()}<div><b>${esc(S.name)}</b><small>Level ${L.n} · ${fmt(S.xp)} XP</small></div></a>`;
  $("#navCol").onclick = () => { S.collapsed = !S.collapsed; save(); renderNav(); };
  const tb = [["dash", "#/", "home", "Start"], ["kurse", "#/kurse", "book", "Kurse"], ["train", "#/trainieren", "target", "Training"], ["spielen", "#/spielen", "sword", "Spielen"]];
  $("#tabbar").innerHTML = tb.map(n => `<a href="${n[1]}" class="${curNav === n[0] ? "on" : ""}">${ic(n[2])}${n[3]}</a>`).join("") + `<button id="tbMore" class="${tb.some(n => n[0] === curNav) ? "" : "on"}">${ic("menu")}Mehr${due ? `<span class="badge" style="position:absolute;top:0;right:18%;background:var(--bad);color:#fff;font-size:10px;border-radius:99px;padding:0 5px">${due}</span>` : ""}</button>`;
  $("#tbMore").onclick = () => {
    const sh = $("#sheet"); sh.hidden = false;
    sh.innerHTML = `<div class="in">${[...NAV.filter(n => n && !tb.some(t => t[0] === n[0])), ["profil", "#/profil", "user", "Profil"], ["routine", "#/routine", "cal", "Routine"]].map(n => `<a href="${n[1]}">${ic(n[2])}${n[3]}</a>`).join("")}</div>`;
    sh.onclick = e => { if (e.target === sh || e.target.closest("a")) sh.hidden = true; };
  };
  // Theme
  const th = THEMES.find(t => t.id === S.theme) || THEMES[0];
  document.documentElement.style.setProperty("--lt", th.lt); document.documentElement.style.setProperty("--dk", th.dk);
}
const THEMES = [
  {id: "blue", name: "Blau", lt: "#c9d7ee", dk: "#4b6fa5", price: 0},
  {id: "ice", name: "Eis", lt: "#e3f2fb", dk: "#7aa7c7", price: 120},
  {id: "night", name: "Nacht", lt: "#8ea3c4", dk: "#2b3a57", price: 120},
  {id: "green", name: "Turnier", lt: "#ebecd0", dk: "#739552", price: 120},
  {id: "wood", name: "Holz", lt: "#e8cfa6", dk: "#a7744b", price: 150},
  {id: "violet", name: "Violett", lt: "#ddd4f4", dk: "#7b61b8", price: 150},
];
// Kopfzeile mit Streak und Kronen
const counters = () => `<div class="counters"><span title="Tage-Streak" style="color:#fb923c">${ic("flame")}<b style="color:var(--ink)">${streakNow()}</b></span><a href="#/shop" title="Kronen" class="gold" style="display:flex;align-items:center;gap:6px">${ic("crown")}<b style="color:var(--ink)">${fmt(S.crowns)}</b></a></div>`;
const backBtn = (href, label = "Zurück") => `<a class="back" href="${href}" aria-label="${label}">${ic("back")}</a>`;
