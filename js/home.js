"use strict";
/* Dashboard, Liga, Statistiken, Routine, Shop, Profil */
const TIERS = ["Bronze", "Silber", "Gold", "Saphir", "Rubin", "Amethyst", "Diamant"];
const SYL = ["ka", "lo", "mi", "ra", "to", "ve", "zu", "ni", "sa", "ber", "len", "dor", "fin", "gal", "hu", "jo", "kip", "lux", "mor", "pen", "quin", "rix", "tam", "vo", "wen"];
function botName(r) { const n = SYL[Math.floor(r() * SYL.length)] + SYL[Math.floor(r() * SYL.length)] + (r() < .5 ? SYL[Math.floor(r() * SYL.length)] : ""); const tail = r() < .5 ? "_" + Math.floor(r() * 99) : r() < .5 ? "chess" : ""; return n + tail; }
// Liga: 20 Spieler pro Woche, Punkte = XP dieser Woche. Bots sammeln über die Woche gleichmäßig mit Rauschen.
function leagueEnsure() {
  const wk = isoWeek();
  if (S.league && S.league.week === wk) return S.league;
  if (S.league) { // Woche vorbei: Auf- oder Abstieg
    const rk = leagueRank(S.league, true), tier = S.league.tier, n = S.league.bots.length + 1;
    let nt = tier, msg = "Klassenerhalt";
    if (rk <= 5 && tier < TIERS.length - 1) { nt++; msg = "Aufstieg"; S.crowns += 20 + tier * 10; }
    else if (rk > n - 4 && tier > 0) { nt--; msg = "Abstieg"; }
    S.leagueHist.unshift({week: S.league.week, tier, rank: rk, pts: S.league.pts, msg}); S.leagueHist = S.leagueHist.slice(0, 20);
    S._leagueMsg = `${msg}: Platz ${rk} in Liga ${TIERS[tier]}`;
    S.league = null; S.league = newLeague(wk, nt);
  } else S.league = newLeague(wk, 0);
  save(); return S.league;
}
function newLeague(week, tier) {
  const r = seeded(week + tier + S.created);
  const bots = Array.from({length: 19}, () => ({name: botName(r), elo: 600 + Math.floor(r() * 1400), rate: (25 + r() * 160) * (1 + tier * .25), lazy: r() < .25}));
  return {week, tier, pts: 0, bots};
}
function botPts(b, wk) { // Punkte bis jetzt, deterministisch
  const end = weekEnd(), start = end - 7 * 864e5, now = Math.min(Date.now(), end), days = (now - start) / 864e5;
  const r = seeded(b.name + wk); let p = 0; for (let d = 0; d < Math.ceil(days); d++) { const f = d < Math.floor(days) ? 1 : days - Math.floor(days); if (r() < (b.lazy ? .45 : .85)) p += b.rate * (.4 + r() * 1.2) * f; }
  return Math.round(p);
}
function leagueTable(L = leagueEnsure()) {
  return [...L.bots.map(b => ({name: b.name, pts: botPts(b, L.week), av: botAvatar(b.name, b.elo)})), {name: S.name, pts: L.pts, me: true, av: S.avatar}].sort((a, b) => b.pts - a.pts || (a.me ? -1 : 1));
}
function leagueRank(L, final) { return leagueTable(L).findIndex(x => x.me) + 1; }
const hoursLeft = () => Math.max(0, Math.round((weekEnd() - Date.now()) / 36e5));
const timeLeft = () => { const h = hoursLeft(); return h >= 48 ? `Noch ${Math.round(h / 24)} Tage` : `Noch ${h} Stunden`; };

/* ---------- Routine mit dem Coach ---------- */
const RT = {learn: ["Kurs lernen", "Übungen", "book"], review: ["Wiederholen", "Übungen", "repeat"], puzzles: ["Schachaufgaben lösen", "Aufgaben", "puzzle"], opening: ["Eröffnungstraining", "Einheiten", "dice"], defend: ["Taktische Verteidigung", "Aufgaben", "shield"]};
function routineDay() { const R = S.routine; if (!R) return null; if (R.day !== today()) { R.day = today(); R.done = {}; R.complete = false; } return R; }
function routineTick(k) {
  const R = routineDay(); if (!R || !R.tasks[k]) return; R.done[k] = (R.done[k] || 0) + 1;
  if (!R.complete && Object.keys(R.tasks).every(t => !R.tasks[t] || (R.done[t] || 0) >= R.tasks[t])) { R.complete = true; R.streak = (R.streak || 0) + 1; onboard("routineDone"); addCrowns(10, "Tagesroutine geschafft"); confetti(); }
  save();
}
route("/routine", el => {
  const R = S.routine || {course: "", tasks: {learn: 2, review: 5, puzzles: 5, opening: 1, defend: 1}};
  el.innerHTML = `<div class="ph">${backBtn("#/")}<div class="grow"><h1>Deine Routine mit dem Coach</h1><p class="sub">Leg fest, was du jeden Tag trainieren willst. Das Dashboard zeigt dir den Fortschritt.</p></div>${counters()}</div>
    <div class="card" style="max-width:640px"><div class="coach" style="margin-bottom:16px">${coachImg}<div class="bubble">Welchen Kurs willst du gerade lernen? Ich plane dir jeden Tag ein paar Übungen daraus ein.</div></div>
    <label class="mut small" for="rC">Kurs</label><select id="rC" style="width:100%;margin:6px 0 18px">${OPENINGS.map(o => `<option value="${o.id}" ${R.course === o.id ? "selected" : ""}>${esc(o.n)} (${o.s === "w" ? "Weiß" : "Schwarz"})</option>`).join("")}${S.studies.map(s => `<option value="st_${s.id}" ${R.course === "st_" + s.id ? "selected" : ""}>Studie: ${esc(s.name)}</option>`).join("")}</select>
    ${Object.keys(RT).map(k => `<div class="kv" style="align-items:center"><span class="row">${ic(RT[k][2])} ${RT[k][0]}</span><span class="row"><button class="ib" data-k="${k}" data-d="-1" aria-label="Weniger">−</button><b style="min-width:2ch;text-align:center" id="rv_${k}">${R.tasks[k] || 0}</b><button class="ib" data-k="${k}" data-d="1" aria-label="Mehr">+</button></span></div>`).join("")}
    <button class="btn pri big wide" id="rSave" style="margin-top:18px">Routine speichern</button></div>`;
  const tasks = {...R.tasks};
  el.querySelectorAll("[data-k]").forEach(b => b.onclick = () => { const k = b.dataset.k; tasks[k] = clamp((tasks[k] || 0) + +b.dataset.d, 0, 20); $("#rv_" + k).textContent = tasks[k]; });
  $("#rSave").onclick = () => { S.routine = {...(S.routine || {}), course: $("#rC").value, tasks, day: today(), done: (S.routine && S.routine.day === today()) ? S.routine.done : {}}; onboard("routine"); save(); toast("Routine gespeichert"); go("/"); };
}, "dash");

/* ---------- Kompass ---------- */
function compass() {
  const g = S.games.filter(x => x.acc), acc = g.length ? g.slice(0, 10).reduce((a, x) => a + x.acc[x.color], 0) / Math.min(10, g.length) : 0;
  const timed = S.games.filter(x => x.tc !== "0"), tw = timed.length ? timed.reduce((a, x) => a + (x.res === "w" ? 1 : x.res === "d" ? .5 : 0), 0) / timed.length : 0;
  const clockScore = (S.flag.n ? S.flag.ok / S.flag.n * 60 : 0) + tw * 40;
  const tactic = clamp((S.puz.r - 600) / 20, 0, 100);
  const conv = S.endg.n ? (S.endg.ok / S.endg.n * 70 + clamp((S.endg.r - 800) / 20, 0, 30)) : 0;
  const learned = Object.values(S.courses).reduce((a, c) => a + Object.keys(c.ex).length, 0);
  const pr = Object.values(S.courses).reduce((a, c) => [a[0] + c.prac.ok, a[1] + c.prac.n], [0, 0]);
  const open = clamp(learned / 3, 0, 60) + (pr[1] ? pr[0] / pr[1] * 40 : 0);
  return [["Solides Spiel", "shield", acc], ["Uhr", "clock", clockScore], ["Taktik", "puzzle", tactic], ["Verwertung", "trophy", conv], ["Eröffnungen", "book", open]].map(([a, b, c]) => [a, b, Math.round(clamp(c, 0, 100) * 10) / 10]);
}

/* ---------- Dashboard ---------- */
function heatmap() {
  const weeks = 22, end = new Date(); const start = new Date(end); start.setDate(start.getDate() - (weeks * 7 - 1) - ((end.getDay() + 6) % 7 - 6 + 7) % 7);
  while (start.getDay() !== 1) start.setDate(start.getDate() - 1);
  let cells = "", months = "", lastM = -1; const d = new Date(start);
  for (let w = 0; w < weeks + 1; w++) { months += `<span>${d.getMonth() !== lastM && d.getDate() <= 7 ? d.toLocaleDateString("de-DE", {month: "short"}).replace(".", "") : ""}</span>`; if (d.getDate() <= 7) lastM = d.getMonth();
    for (let k = 0; k < 7; k++) { const key = dayKey(d), xp = S.days[key] || 0, fut = d > end;
      cells += `<i title="${key}: ${xp} XP" class="${fut ? "" : xp >= 150 ? "l4" : xp >= 70 ? "l3" : xp >= 25 ? "l2" : xp > 0 ? "l1" : ""}" style="${fut ? "opacity:.25" : ""}"></i>`; d.setDate(d.getDate() + 1); } }
  return `<div class="heat-wrap"><span></span><div class="heat-m">${months}</div><div class="heat-days">${["Mo", "", "Mi", "", "Fr", "", "So"].map(x => `<span>${x}</span>`).join("")}</div><div class="heat">${cells}</div></div>`;
}
route("/", (el, sid) => {
  leagueEnsure(); const R = routineDay(); const due = dueCount();
  if (S._leagueMsg) { setTimeout(() => toast(S._leagueMsg), 400); S._leagueMsg = null; save(); }
  const tbl = leagueTable(), me = tbl.findIndex(x => x.me), win = tbl.slice(clamp(me - 1, 0, tbl.length - 3), clamp(me - 1, 0, tbl.length - 3) + 3);
  const ob = ONBOARD.filter(([k]) => S.onboard[k]).length;
  const rating = S._rt || "puz";
  const rData = rating === "puz" ? [S.puz.r, S.puz.hist.map(h => h[1]), "Puzzles"] : rating === "elo" ? [S.elo.r, S.elo.hist.map(h => h[1]), "Partien gegen Bots"] : [duelElo("x"), [], "Eröffnungsduell"];
  const dp = dailyPuzzle(), dDone = S.daily[today()];
  const started = Object.keys(S.courses).filter(id => source(id)).sort((a, b) => (S.courses[b].updated || 0) - (S.courses[a].updated || 0));
  const courseIds = [...new Set([R && R.course, ...started, "italian", "caro", "alekhine"].filter(Boolean))].slice(0, 8);
  el.innerHTML = `<div class="ph"><div class="grow"><h1>Dashboard</h1></div>${counters()}</div>
  <div class="sec" style="margin-top:0"><h2>Übersicht</h2><a href="#/statistiken">Statistiken anzeigen ${ic("next")}</a></div>
  <div class="g2">
    <div class="card"><h3>Aktivitätskalender</h3>${heatmap()}</div>
    <div class="card"><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:8px"><h3>Aktuelle Wertungszahl</h3><div class="chips" id="rtSel">${[["puz", "Puzzles"], ["elo", "Partien"], ["duel", "Duell"]].map(([k, t]) => `<button class="chip${rating === k ? " on" : ""}" data-k="${k}" style="min-height:30px;padding:4px 10px;font-size:12px">${t}</button>`).join("")}</div></div>
      <div class="row" style="gap:10px;margin-top:6px"><span class="num">${Math.round(rData[0])}</span>${rData[1].length > 1 ? (d => `<span class="pill ${d >= 0 ? "ok" : "bad"}">${d >= 0 ? "+" : ""}${d}</span>`)(Math.round(rData[0] - rData[1][Math.max(0, rData[1].length - 11)])) : ""}<span class="mut small" style="margin-left:auto">${rData[2]}</span></div>${lineChart(rData[1].length ? rData[1].slice(-60) : [rData[0], rData[0]])}</div>
    <a class="card" href="#/liga" style="padding:14px"><div class="row" style="justify-content:space-between"><div><h3>Liga ${TIERS[S.league.tier]}</h3><p class="sub">Die besten 5 steigen auf · ${timeLeft()}</p></div><span class="ic-tile" style="width:44px;height:44px">${ic("trophy")}</span></div>
      <div style="margin-top:8px">${win.map(x => { const rk = tbl.indexOf(x) + 1; return `<div class="lg-row${x.me ? " me" : ""}${rk <= 5 ? " up" : ""}"><span class="rk">${rk}</span>${avatarHTML(x.av)}<b style="font-size:14px">${esc(x.name)}</b><span class="pt">${fmt(x.pts)} Punkte</span></div>`; }).join("")}</div></a>
    <div class="card compass"><h3>Dein LababoChess-Kompass</h3><div style="margin-top:8px">${compass().map(([n, i, v]) => `<div class="kv"><span class="row" style="width:130px;gap:8px;font-weight:700;font-size:14px">${ic(i)}${n}</span><div class="bar"><i style="width:${v}%"></i></div><b>${v.toLocaleString("de-DE")}</b></div>`).join("")}</div></div>
  </div>
  <div class="sec"><h2>Heute</h2></div>
  <div class="col">
    ${!S.chest || ob < ONBOARD.length ? `<div class="card"><div class="row" style="justify-content:space-between"><div class="row"><span class="ic-tile" style="width:44px;height:44px">${ic("gift")}</span><div><h3>Loslegen</h3><p class="sub">Erfülle alle sieben Aufgaben, um deine seltene Truhe freizuschalten.</p></div></div><span class="pill">${ob}/${ONBOARD.length}</span></div>
      <div style="margin-top:8px">${ONBOARD.map(([k, t, h]) => `<a class="check${S.onboard[k] ? " done" : ""}" href="${h}"><span class="bx">${S.onboard[k] ? ic("check") : ""}</span><span>${t}</span>${S.onboard[k] ? `<span class="go pill ok">Abgeschlossen</span>` : `<span class="go mut">${ic("chev")}</span>`}</a>`).join("")}</div>
      ${ob === ONBOARD.length ? `<button class="btn pri wide" id="chest" style="margin-top:10px">${ic("gift")} Truhe öffnen</button>` : ""}</div>` : ""}
    <div class="g3">
      <a class="card" href="#/tagesaufgabe"><div class="row" style="justify-content:space-between"><h3>Tagesaufgabe</h3><span class="pill gold">${ic("crown")} ×${dDone ? 0 : 1}</span></div><div style="margin:10px 0">${miniBoard(dp.fen, new Chess(dp.fen).turn() === "w")}</div><div class="row" style="justify-content:space-between"><b>${dp.r} Elo</b>${dDone ? `<span class="pill ok">${ic("check")} Gelöst</span>` : `<span class="pill">Offen</span>`}</div></a>
      <a class="card" href="#/wiederholen"><h3>Meine Studien & Kurse</h3><p class="sub">${S.studies.length} Studien · ${Object.keys(S.courses).length} Kurse begonnen</p><div class="num" style="margin:14px 0 4px">${due}</div><p class="mut small">Wiederholungen für heute</p><p class="small">Gedächtnis: <b>${memoryPct()} %</b>. Jede Wiederholung zählt!</p><span class="btn pri wide" style="margin-top:8px">Mein Gedächtnis stärken!</span></a>
      <div class="card"><div class="row" style="justify-content:space-between"><h3>Heutiges Training</h3>${R ? `<span class="pill gold">${ic("crown")} ×${R.complete ? 0 : 1}</span>` : ""}</div>
        ${R ? `<p class="sub">Diese Aufgabe verwendet den Kurs aus deiner Routine.</p>${Object.keys(RT).filter(k => R.tasks[k]).map(k => { const d = Math.min(R.done[k] || 0, R.tasks[k]); return `<div class="task"><span class="row" style="flex:1;gap:8px;font-size:14px">${ic(RT[k][2])}${k === "learn" && source(R.course) ? esc(source(R.course).name) + " lernen" : RT[k][0]}</span><b class="small">${d} / ${R.tasks[k]}</b></div>`; }).join("")}
          <button class="btn pri wide" id="rtGo" style="margin-top:6px">${R.complete ? "Routine geschafft!" : "Auf zum Training!"}</button><a class="link" href="#/routine" style="margin-top:8px">Meine Routine bearbeiten</a>`
        : `<p class="sub">Erstelle mit dem Coach eine Tagesroutine aus Kurs, Puzzles und Wiederholung.</p><a class="btn pri wide" href="#/routine" style="margin-top:12px">Routine erstellen</a>`}</div>
    </div>
  </div>
  <div class="sec"><h2>Kurse</h2><a href="#/kurse">Alle Kurse ${ic("next")}</a></div>
  <div class="carousel">${courseIds.map(id => OP[id] ? courseCard(OP[id]) : "").join("")}</div>
  <div class="sec"><h2>Partieverlauf</h2><a href="#/partien">Alle anzeigen ${ic("next")}</a></div>
  <div class="list">${S.games.slice(0, 4).map(gameRow).join("") || `<div class="card row" style="justify-content:space-between;flex-wrap:wrap"><p class="mut" style="margin:0">Noch keine Partien gegen Bots.</p><a class="btn pri" href="#/spielen">Partie starten</a></div>`}</div>`;
  $("#rtSel").onclick = e => { e.preventDefault(); const b = e.target.closest("[data-k]"); if (b) { S._rt = b.dataset.k; save(); render(); } };
  const ch = $("#chest"); if (ch) ch.onclick = () => { S.chest = true; S.owned.frame_gold = 1; S.avatar.f = 1; addCrowns(100, "Seltene Truhe"); confetti(); save(); render(); };
  const rg = $("#rtGo"); if (rg) rg.onclick = () => {
    const k = Object.keys(RT).find(k => R.tasks[k] && (R.done[k] || 0) < R.tasks[k]);
    if (!k) return toast("Alles erledigt für heute!");
    const src = source(R.course);
    if (k === "learn" && src) { const nx = src.ex.findIndex((_, i) => !exState(src.id, i)); go(nx >= 0 ? `/uebung/${src.id}/${nx}` : `/ueben/${src.id}`); }
    else if (k === "review") go(dueCount() ? "/wiederholen" : src ? `/ueben/${src.id}` : "/kurse");
    else if (k === "puzzles") go("/puzzles"); else if (k === "defend") go("/verteidigung");
    else go(src && src.type !== "s" ? `/duell/${src.id}` : "/duell");
  };
}, "dash");

/* ---------- Liga ---------- */
route("/liga", el => {
  const L = leagueEnsure(), tbl = leagueTable(L), n = tbl.length;
  el.innerHTML = `<div class="ph"><div class="grow"><h1>Liga ${TIERS[L.tier]}</h1><p class="sub">Jede gesammelte XP ist ein Punkt. Die besten 5 steigen auf, die letzten 4 steigen ab. ${timeLeft()}.</p></div>${counters()}</div>
    <div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:18px">${TIERS.map((t, i) => `<span class="pill ${i === L.tier ? "" : "mut"}" style="${i === L.tier ? "font-size:14px;padding:5px 12px" : ""}">${t}</span>`).join("")}</div>
    <div class="g2" style="align-items:start"><div class="card">${tbl.map((x, i) => `<div class="lg-row${x.me ? " me" : ""}${i < 5 ? " up" : i >= n - 4 && L.tier > 0 ? " down" : ""}"><span class="rk">${i + 1}</span>${avatarHTML(x.av)}<b style="font-size:14px">${esc(x.name)}</b><span class="pt">${fmt(x.pts)} Punkte</span></div>${i === 4 ? `<div class="mut small" style="text-align:center;padding:4px;border-bottom:1px dashed var(--ok)">Aufstiegszone</div>` : ""}${i === n - 5 && L.tier > 0 ? `<div class="mut small" style="text-align:center;padding:4px;border-bottom:1px dashed var(--bad)">Abstiegszone</div>` : ""}`).join("")}</div>
    <div class="col"><div class="card"><h3>Diese Woche</h3><div class="num" style="margin-top:8px">${fmt(L.pts)}</div><p class="mut small">Punkte · Platz ${tbl.findIndex(x => x.me) + 1} von ${n}</p><p class="small">Aufstieg bringt ${20 + L.tier * 10} Kronen.</p></div>
      <div class="card"><h3>Vergangene Wochen</h3>${S.leagueHist.map(h => `<div class="kv"><span>${h.week} · ${TIERS[h.tier]}</span><span>Platz ${h.rank} · <b class="${h.msg === "Aufstieg" ? "ok" : h.msg === "Abstieg" ? "bad" : ""}">${h.msg}</b></span></div>`).join("") || `<p class="mut">Deine erste Ligawoche.</p>`}</div></div></div>`;
}, "liga");

/* ---------- Statistiken ---------- */
route("/statistiken", el => {
  const w = S.games.filter(g => g.res === "w").length, d = S.games.filter(g => g.res === "d").length;
  const acc = S.games.filter(g => g.acc); const avgAcc = acc.length ? (acc.reduce((a, g) => a + g.acc[g.color], 0) / acc.length).toFixed(1) : "–";
  const th = Object.entries(S.puz.themes).filter(([t, s]) => s[1] >= 3 && TH[t] && !["short", "long", "veryLong", "oneMove", "crushing", "advantage", "middlegame", "opening", "endgame", "mate"].includes(t)).map(([t, s]) => [t, s[0] / s[1], s[1]]).sort((a, b) => a[1] - b[1]);
  const learned = Object.values(S.courses).reduce((a, c) => a + Object.keys(c.ex).length, 0);
  const days = Object.keys(S.days).length, xp7 = Array.from({length: 7}, (_, i) => S.days[addDays(today(), -i)] || 0).reduce((a, b) => a + b, 0);
  el.innerHTML = `<div class="ph"><div class="grow"><h1>Statistiken</h1></div>${counters()}</div>
    <div class="gS">${[["Level", lvl().n], ["Gesamt-XP", fmt(S.xp)], ["XP in 7 Tagen", fmt(xp7)], ["Aktive Tage", days], ["Längster Streak", S.streak.best], ["Gelernte Übungen", learned], ["Puzzles gelöst", S.puz.ok + " / " + S.puz.n], ["Partien", `${w}S ${d}R ${S.games.length - w - d}N`]].map(([a, b]) => `<div class="card"><span class="mut small">${a}</span><div class="num">${b}</div></div>`).join("")}</div>
    <div class="g2" style="margin-top:16px">
      <div class="card"><h3>Puzzle-Wertung</h3><div class="num" style="margin-top:6px">${Math.round(S.puz.r)}</div>${lineChart(S.puz.hist.map(h => h[1]).concat([S.puz.r]))}</div>
      <div class="card"><h3>Partie-Elo gegen Bots</h3><div class="num" style="margin-top:6px">${Math.round(S.elo.r)}</div>${lineChart(S.elo.hist.map(h => h[1]).concat([S.elo.r]), {color: "#22d3ee"})}<p class="mut small">Durchschnittliche Genauigkeit: ${avgAcc} %</p></div>
      <div class="card compass"><h3>Kompass</h3>${compass().map(([n, i, v]) => `<div class="kv"><span class="row" style="width:130px;gap:8px;font-weight:700;font-size:14px">${ic(i)}${n}</span><div class="bar"><i style="width:${v}%"></i></div><b>${v.toLocaleString("de-DE")}</b></div>`).join("")}</div>
      <div class="card"><h3>Trainer</h3>${[["Taktische Verteidigung", `${Math.round(S.defend.r)} · ${S.defend.ok}/${S.defend.n}`], ["Patzer-Check", `${pct(S.blunder.ok, S.blunder.n)} % · ${S.blunder.n}`], ["Zeitdruck", `${rankOf(S.flag.r)} · ${S.flag.ok}/${S.flag.n}`], ["Endspiele", `${rankOf(S.endg.r)} · ${S.endg.ok}/${S.endg.n}`], ["Aufgabenblitz", `Rekord ${S.sprint.best} / ${S.sprint.best5}`], ["Woodpecker", `${Object.values(S.wood).reduce((a, w) => a + w.cycles.length, 0)} Zyklen`]].map(([a, b]) => `<div class="kv"><span>${a}</span><b>${b}</b></div>`).join("")}</div>
      <div class="card"><h3>Schwächste Motive</h3>${th.slice(0, 6).map(([t, r, n]) => `<div class="kv"><a class="link" href="#/thema/${t}">${thName(t)}</a><span>${Math.round(r * 100)} % <span class="mut small">(${n})</span></span></div>`).join("") || `<p class="mut">Löse ein paar Puzzles, dann siehst du hier deine Schwächen.</p>`}</div>
      <div class="card"><h3>Stärkste Motive</h3>${th.slice(-6).reverse().map(([t, r, n]) => `<div class="kv"><span>${thName(t)}</span><span>${Math.round(r * 100)} % <span class="mut small">(${n})</span></span></div>`).join("") || `<p class="mut">Noch keine Daten.</p>`}</div>
    </div>`;
}, "stats");

/* ---------- Shop ---------- */
route("/shop", el => {
  const item = (id, title, desc, price, icon, owned, action) => `<div class="card col"><div class="row"><span class="ic-tile">${icon}</span><div><h3>${title}</h3><p class="sub">${desc}</p></div></div>
    <button class="btn ${owned ? "" : "pri"}" data-buy="${id}" data-p="${price}" ${owned === "max" ? "disabled" : ""}>${owned === true ? (action || "Besitzt du") : owned === "max" ? "Maximum erreicht" : `${ic("crown")} ${price}`}</button></div>`;
  el.innerHTML = `<div class="ph"><div class="grow"><h1>Shop</h1><p class="sub">Kronen verdienst du mit Tagesaufgaben, Routine, Liga-Aufstieg, Erfolgen und Truhen.</p></div>${counters()}</div>
    <div class="sec" style="margin-top:0"><h2>Streak</h2></div><div class="gA">${item("freeze", "Streak-Schutz", `Rettet deinen Streak an einem verpassten Tag. Du hast ${S.streak.freeze}/2.`, 50, ic("flame"), S.streak.freeze >= 2 ? "max" : false)}</div>
    <div class="sec"><h2>Bretter</h2></div><div class="gA">${THEMES.map(t => `<div class="card col"><div class="row"><div style="width:64px;flex:none"><div class="bw mini" style="--lt:${t.lt};--dk:${t.dk}"><div class="bg"></div></div></div><div><h3>${t.name}</h3><p class="sub">${S.theme === t.id ? "Aktiv" : S.owned["theme_" + t.id] || !t.price ? "Gekauft" : "Brettfarben"}</p></div></div>
      <button class="btn ${S.theme === t.id ? "" : "pri"}" data-theme="${t.id}" data-p="${t.price}" ${S.theme === t.id ? "disabled" : ""}>${S.theme === t.id ? "Aktiv" : S.owned["theme_" + t.id] || !t.price ? "Verwenden" : `${ic("crown")} ${t.price}`}</button></div>`).join("")}</div>
    <div class="sec"><h2>Avatar-Rahmen</h2></div><div class="gA">${[[1, "Gold", 150], [2, "Neon", 200], [3, "Amethyst", 250]].map(([f, n, p]) => `<div class="card col"><div class="row">${avatarHTML({...S.avatar, f})}<div><h3>Rahmen ${n}</h3><p class="sub">${S.avatar.f === f ? "Aktiv" : S.owned["frame_" + f] ? "Gekauft" : ""}</p></div></div><button class="btn ${S.avatar.f === f ? "" : "pri"}" data-frame="${f}" data-p="${p}" ${S.avatar.f === f ? "disabled" : ""}>${S.avatar.f === f ? "Aktiv" : S.owned["frame_" + f] ? "Verwenden" : `${ic("crown")} ${p}`}</button></div>`).join("")}</div>`;
  const pay = p => { if (S.crowns < p) { toast("Nicht genug Kronen."); return false; } S.crowns -= p; return true; };
  el.onclick = async e => {
    const b = e.target.closest("button"); if (!b) return; const p = +b.dataset.p;
    if (b.dataset.buy === "freeze") { if (!pay(p)) return; S.streak.freeze++; toast("Streak-Schutz gekauft"); }
    else if (b.dataset.theme) { const id = b.dataset.theme; if (!S.owned["theme_" + id] && p) { if (!(await confirmBox(`Brett „${THEMES.find(t => t.id === id).name}“ für ${p} Kronen kaufen?`, "Kaufen")) || !pay(p)) return; S.owned["theme_" + id] = 1; } S.theme = id; }
    else if (b.dataset.frame) { const f = +b.dataset.frame; if (!S.owned["frame_" + f]) { if (!(await confirmBox(`Rahmen für ${p} Kronen kaufen?`, "Kaufen")) || !pay(p)) return; S.owned["frame_" + f] = 1; } S.avatar.f = f; }
    else return;
    save(); render();
  };
}, "shop");

/* ---------- Profil ---------- */
route("/profil", el => {
  const L = lvl();
  el.innerHTML = `<div class="ph"><div class="grow"><h1>Mein Profil</h1></div>${counters()}</div>
    <div class="card row" style="gap:20px;flex-wrap:wrap;background:radial-gradient(120% 160% at 0 0,#1d4ed855,#0b1220 60%)">${avatarHTML(S.avatar, "lg")}<div style="flex:1"><input id="pName" value="${esc(S.name)}" aria-label="Name" style="font-size:22px;font-weight:800;background:none;border-color:transparent;padding:4px 8px;margin-left:-8px">
      <p class="mut" style="margin:2px 0 10px">Level ${L.n} · ${L.name} · ${fmt(S.xp)} XP · noch ${L.need - L.cur} XP bis Level ${L.n + 1}</p><div class="bar"><i style="width:${pct(L.cur, L.need)}%"></i></div></div></div>
    <div class="g2" style="margin-top:16px;align-items:start">
      <div class="card"><h3>Avatar anpassen</h3><p class="sub">Figur</p><div class="chips" id="avP" style="margin:8px 0 14px">${"pnbrqk".split("").map(p => `<button class="chip${S.avatar.p === p ? " on" : ""}" data-p="${p}" aria-label="${PNAME[p]}" style="padding:4px 8px"><img src="${PI("w", p)}" alt="" style="width:30px;height:30px;display:block"></button>`).join("")}</div>
        <p class="sub">Farbe</p><div class="chips" id="avC" style="margin-top:8px">${AV_COLORS.map(c => `<button class="chip${S.avatar.c === c ? " on" : ""}" data-c="${c}" aria-label="Farbe ${c}" style="width:40px;height:40px;padding:0;background:${c}"></button>`).join("")}</div>
        <p class="sub" style="margin-top:14px">Rahmen</p><div class="chips" id="avF" style="margin-top:8px"><button class="chip${!S.avatar.f ? " on" : ""}" data-f="0">Ohne</button>${[1, 2, 3].filter(f => S.owned["frame_" + f]).map(f => `<button class="chip${S.avatar.f === f ? " on" : ""}" data-f="${f}">${["", "Gold", "Neon", "Amethyst"][f]}</button>`).join("")}<a class="chip" href="#/shop">Mehr im Shop</a></div></div>
      <div class="card"><h3>Erfolge (${Object.keys(S.ach).filter(k => !k.startsWith("intro_")).length})</h3><div class="list" style="margin-top:8px;max-height:320px;overflow:auto">${Object.entries(S.ach).filter(([k]) => !k.startsWith("intro_")).sort((a, b) => b[1] - a[1]).map(([k, t]) => `<div class="kv"><span class="row">${ic("star")} ${esc(achTitle(k))}</span><span class="mut small">${new Date(t).toLocaleDateString("de-DE")}</span></div>`).join("") || `<p class="mut">Noch keine. Spiel, lern und sammle Streak-Tage.</p>`}</div></div>
      <div class="card"><h3>Daten zwischen PC und Handy übertragen</h3><p class="sub">Alles bleibt auf diesem Gerät. Zum Übertragen exportierst du eine Datei und lädst sie auf dem anderen Gerät.</p>
        <div class="row" style="flex-wrap:wrap;margin-top:12px"><button class="btn" id="exp">${ic("dl")} Fortschritt exportieren</button><label class="btn" for="imp">${ic("ul")} Importieren</label><input type="file" id="imp" accept=".json,application/json" hidden></div></div>
      <div class="card"><h3>Fortschritt zurücksetzen</h3><p class="sub">Löscht XP, Kurse, Wertungen, Partien und Studien auf diesem Gerät.</p><button class="btn danger" id="reset" style="margin-top:10px">Zurücksetzen</button>
        <p class="mut small" style="margin-top:16px">Figuren: Staunty von sadsnake1 (CC BY-NC-SA 4.0) über Lichess. Engine: Stockfish (GPL). Aufgaben und Eröffnungsnamen: Lichess-Datenbanken (CC0). Schrift: Manrope (OFL).</p></div>
    </div>`;
  $("#pName").onchange = e => { S.name = e.target.value.trim().slice(0, 24) || "Du"; save(); renderNav(); };
  const av = () => { onboard("avatar"); save(); render(); };
  $("#avP").onclick = e => { const b = e.target.closest("[data-p]"); if (b) { S.avatar.p = b.dataset.p; av(); } };
  $("#avC").onclick = e => { const b = e.target.closest("[data-c]"); if (b) { S.avatar.c = b.dataset.c; av(); } };
  $("#avF").onclick = e => { const b = e.target.closest("[data-f]"); if (b) { S.avatar.f = +b.dataset.f; av(); } };
  $("#exp").onclick = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], {type: "application/json"})); a.download = `lababochess-${today()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
  $("#imp").onchange = async e => { const f = e.target.files[0]; if (!f) return; try { const d = JSON.parse(await f.text()); if (d.v !== 2 || typeof d.xp !== "number") throw 0;
    if (!(await confirmBox("Fortschritt aus der Datei übernehmen? Der aktuelle Stand auf diesem Gerät wird ersetzt.", "Übernehmen"))) return; S = deepMerge(blank(), d); save(); toast("Fortschritt importiert"); render(); } catch (x) { toast("Die Datei ist kein LababoChess-Fortschritt."); } };
  $("#reset").onclick = async () => { if (await confirmBox("Wirklich alles zurücksetzen? Das lässt sich nicht rückgängig machen.", "Alles löschen")) { S = blank(); save(); toast("Fortschritt gelöscht"); go("/"); } };
}, "");
function achTitle(k) {
  if (k.startsWith("streak")) return `${k.slice(6)} Tage Streak`;
  if (k.startsWith("beat")) { const e = +k.slice(4); const b = BOTS.find(x => x[1] === e); return `${b ? b[0] : "Bot"} (${e}) besiegt`; }
  if (k.startsWith("course_")) { const s = source(k.slice(7)); return "Kurs abgeschlossen: " + (s ? s.name : ""); }
  return k;
}
