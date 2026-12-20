"use strict";
/* Trainieren: Puzzles, Tagesaufgabe, Woodpecker, Aufgabenblitz, Themen, Patzer-Check, Verteidigung, Zeitdruck, Endspiele, Eröffnungsduell, Meine Patzer */
const TH = {fork: "Gabel", pin: "Fesselung", skewer: "Spieß", discoveredAttack: "Abzugsangriff", doubleCheck: "Doppelschach", sacrifice: "Opfer", deflection: "Ablenkung",
  attraction: "Hinlenkung", clearance: "Räumung", interference: "Verstellung", xRayAttack: "Röntgenangriff", zugzwang: "Zugzwang", quietMove: "Stiller Zug", intermezzo: "Zwischenzug",
  trappedPiece: "Gefangene Figur", hangingPiece: "Hängende Figur", capturingDefender: "Verteidiger schlagen", backRankMate: "Grundreihenmatt", smotheredMate: "Ersticktes Matt",
  anastasiaMate: "Anastasias Matt", arabianMate: "Arabisches Matt", bodenMate: "Bodens Matt", hookMate: "Hakenmatt", dovetailMate: "Schwalbenschwanzmatt", mateIn1: "Matt in 1",
  mateIn2: "Matt in 2", mateIn3: "Matt in 3", mateIn4: "Matt in 4", promotion: "Umwandlung", underPromotion: "Unterverwandlung", enPassant: "En passant", castling: "Rochade",
  exposedKing: "Offener König", kingsideAttack: "Königsangriff", queensideAttack: "Damenflügelangriff", advancedPawn: "Vorgerückter Bauer", defensiveMove: "Verteidigungszug",
  equality: "Ausgleich", endgame: "Endspiel", rookEndgame: "Turmendspiel", pawnEndgame: "Bauernendspiel", queenEndgame: "Damenendspiel", bishopEndgame: "Läuferendspiel",
  knightEndgame: "Springerendspiel", queenRookEndgame: "Dame und Turm", opening: "Eröffnung", middlegame: "Mittelspiel", mate: "Matt", crushing: "Entscheidend", advantage: "Vorteil",
  short: "Kurz", long: "Lang", veryLong: "Sehr lang", oneMove: "Ein Zug", master: "Meisterpartie", masterVsMaster: "Meister gegen Meister", superGM: "Super-GM", attackingF2F7: "Angriff auf f2/f7"};
const thName = t => TH[t] || t;
const pz = i => { const p = PUZ[i]; return {i, id: p[0], fen: p[1], moves: p[2].split(" "), r: p[3], th: p[4].split(" ")}; };
const eloExp = (a, b) => 1 / (1 + Math.pow(10, (b - a) / 400));
function shell(el, back, title, sub, extra = "") {
  el.innerHTML = `<div class="ph">${backBtn(back)}<div class="grow"><h1 style="font-size:clamp(22px,2.8vw,30px)">${title}</h1>${sub ? `<p class="sub" id="xSub">${sub}</p>` : ""}</div>${counters()}</div>
   <div class="play"><div><div class="board-wrap" id="xBoard"></div><div class="steps" id="xSteps"></div></div>
   <div class="panel">${extra}<div class="coach">${coachImg}<div class="bubble" id="xSay"></div></div><div class="status" id="xSt"></div><div class="moves" id="xMoves"></div><div class="row" style="flex-wrap:wrap" id="xCtl"></div></div></div>`;
}

/* ---------- Puzzle lösen ---------- */
// o: {sid, strict, hint, clock (s), onClock, retry}
async function solve(p, o) {
  const g = new Chess(p.fen), side = g.turn() === "w" ? "b" : "w";
  const host = $("#xBoard"); const bd = new Board(host, {flip: side === "b", side, movable: () => !!waitFn});
  let waitFn = null, hintUsed = false, wrong = 0; const t0 = Date.now();
  bd.o.onMove = m => waitFn && waitFn(m);
  moveList(g); await sleep(o.instant ? 150 : 600); if (!alive(o.sid)) return null;
  let r = g.move(uciMove(p.moves[0])); bd.set(g, r, true);
  say(o.prompt || (side === "w" ? "Weiß am Zug. Finde den besten Zug." : "Schwarz am Zug. Finde den besten Zug."));
  let clock = o.clock || 0, tick = null, timedOut = false;
  const showHint = () => { const u = p.moves[curJ]; bd.marks = [[u.slice(0, 2), "hint"]]; bd.render(); hintUsed = true; };
  let curJ = 1;
  if (o.hintBtn) o.hintBtn.onclick = () => { if (curJ < p.moves.length) { if (hintUsed) { const u = p.moves[curJ]; bd.arrows = [[u.slice(0, 2), u.slice(2, 4)]]; bd.drawArrows(); } else showHint(); } };
  for (let j = 1; j < p.moves.length; j += 2) {
    curJ = j;
    const want = uciMove(p.moves[j]);
    if (o.clock) { tick = setInterval(() => { if (!alive(o.sid)) return clearInterval(tick); clock -= .1; if (o.onClock) o.onClock(Math.max(0, clock)); if (clock <= 0 && waitFn) { timedOut = true; waitFn(null); } }, 100); }
    let done = false;
    while (!done) {
      const m = await new Promise(res => { waitFn = res; }); waitFn = null;
      if (!alive(o.sid)) { clearInterval(tick); return null; }
      if (!m) { clearInterval(tick); return {ok: false, timeout: true, ms: Date.now() - t0}; }
      const test = new Chess(g.fen()); const tm = test.move(m);
      const good = tm && (sameMove(tm, want) || (j === p.moves.length - 1 && test.in_checkmate()));
      if (good) { r = g.move(m); bd.marks = []; bd.arrows = []; bd.set(g, r, true); moveList(g); done = true; break; }
      wrong++; bd.marks = [[m.to, "bad"]]; bd.render(); bd.shake();
      if (o.strict) { clearInterval(tick); await sleep(500); bd.marks = []; bd.arrows = [[want.from, want.to, "g"]]; bd.render(); say(`Falsch. Richtig war ${deSan(new Chess(g.fen()).move(want).san)}.`, "bad"); return {ok: false, ms: Date.now() - t0, wrongAt: j}; }
      say(tm ? "Das ist nicht der Zug. Versuch es noch einmal." : "Kein legaler Zug.", "bad");
      setTimeout(() => { if (alive(o.sid)) { bd.marks = []; bd.render(); } }, 500);
    }
    clearInterval(tick);
    if (j + 1 < p.moves.length) { say("Gut! Weiter …", "ok"); await sleep(o.instant ? 250 : 500); if (!alive(o.sid)) return null; r = g.move(uciMove(p.moves[j + 1])); bd.set(g, r, true); moveList(g); }
  }
  say("Gelöst!", "ok");
  return {ok: wrong === 0 && !hintUsed, solved: true, wrong, hint: hintUsed, ms: Date.now() - t0, timedOut};
}
function nextPuzzle(r, pool, avoid = S.puz.seen) {
  const ids = pool || PUZ.map((_, i) => i);
  for (const w of [100, 200, 350, 600, 3000]) { const c = ids.filter(i => Math.abs(PUZ[i][3] - r) <= w && !avoid[PUZ[i][0]]); if (c.length) return pz(pick(c)); }
  return pz(pick(ids));
}
function puzStats(p, ok) {
  for (const t of p.th) { const s = S.puz.themes[t] || (S.puz.themes[t] = [0, 0]); s[1]++; if (ok) s[0]++; }
  S.puz.seen[p.id] = Date.now(); const keys = Object.keys(S.puz.seen); if (keys.length > 1500) keys.slice(0, 300).forEach(k => delete S.puz.seen[k]);
}

/* ---------- Trainieren-Übersicht ---------- */
const TOOL = (href, icon, t, d) => `<a class="card tool" href="${href}"><span class="ic-tile">${ic(icon)}</span><div><h3>${t}</h3>${d ? `<p class="sub">${d}</p>` : ""}</div><span class="chev">${ic("chev")}</span></a>`;
route("/trainieren", el => {
  el.innerHTML = `<div class="ph"><div class="grow"><h1>Trainieren</h1></div>${counters()}</div>
    <a class="card tool" href="#/meine-patzer" style="background:linear-gradient(120deg,#1e3a8a55,#0b1220);border-color:#3b82f666"><span class="ic-tile">${ic("alert")}</span><div><h3>Meine Patzer korrigieren</h3><p class="sub">Mach aus deinen Fehlern Trainingsaufgaben. ${S.patzer.length ? `<b class="ok">${S.patzer.length} offen</b>` : ""}</p></div><span class="chev">${ic("chev")}</span></a>
    <div class="sec"><h2>Taktik</h2></div><div class="list">
      ${TOOL("#/puzzles", "puzzle", "Puzzles", `Deine Wertung: ${Math.round(S.puz.r)}`)}
      ${TOOL("#/woodpecker", "layers", "Woodpecker", "Wiederhole Aufgabenserien für sichere taktische Muster.")}
      ${TOOL("#/patzer-check", "scope", "Patzer-Check", "Erkenne die Gefahr vor dem Zug.")}
      ${TOOL("#/verteidigung", "shield", "Taktische Verteidigung", "Erkenne Drohungen und finde eine Verteidigung.")}
      ${TOOL("#/themen", "knight", "Aufgaben nach Thema", "")}
      ${TOOL("#/blitz", "bolt", "Aufgabenblitz", "Löse so viele Aufgaben wie möglich. Drei Fehler beenden die Runde.")}</div>
    <div class="sec"><h2>Eröffnungen</h2></div><div class="list">${TOOL("#/duell", "dice", "Eröffnungsduell", "Spiel Eröffnungen gegen den Bot und verbessere deine Elo pro Eröffnung.")}${TOOL("#/kurse", "book", "Kurse", "Lernpfade für 80 Eröffnungen und Gambits.")}</div>
    <div class="sec"><h2>Endspiele</h2></div><div class="list">${TOOL("#/endspiele", "trophy", "Endspieltrainer", "Mach aus deinem Vorteil einen Sieg.")}${TOOL("#/zeitdruck", "clock", "Zeitdrucktrainer", "Finde das Matt, bevor die Zeit abläuft.")}</div>
    <div class="sec"><h2>Partien</h2></div><div class="list">${TOOL("#/spielen", "sword", "Spiele gegen einen Bot", "")}${TOOL("#/analyse", "scope", "Analyse", "Untersuche Stellungen mit Stockfish.")}</div>`;
}, "train");

/* ---------- Puzzles (gewertet) ---------- */
route("/puzzles", async (el, sid) => {
  let streak = 0;
  const loop = async () => {
    const p = nextPuzzle(S.puz.r);
    shell(el, "#/trainieren", "Puzzles", "", `<div class="row" style="justify-content:space-between"><div><span class="mut small">Deine Wertung</span><div class="num" id="pzR">${Math.round(S.puz.r)}</div></div><div style="text-align:right"><span class="mut small">Serie</span><div class="num">${streak}</div></div></div><div id="pzSpark">${lineChart(S.puz.hist.slice(-40).map(h => h[1]).concat([S.puz.r]))}</div>`);
    $("#xCtl").innerHTML = `<button class="btn" id="pzHint">${ic("bulb")} Hinweis</button><button class="btn" id="pzSkip">Überspringen</button>`;
    $("#pzSkip").onclick = () => { if (alive(sid)) { S.puz.seen[p.id] = Date.now(); loop(); } };
    const r = await solve(p, {sid, hintBtn: $("#pzHint")}); if (!r || !alive(sid)) return;
    const first = r.ok; const K = S.puz.n < 30 ? 40 : 20; const before = S.puz.r;
    S.puz.r = clamp(S.puz.r + K * ((first ? 1 : 0) - eloExp(S.puz.r, p.r)), 400, 3200); S.puz.n++; if (first) S.puz.ok++;
    S.puz.hist.push([today(), Math.round(S.puz.r)]); if (S.puz.hist.length > 400) S.puz.hist.shift();
    puzStats(p, first); streak = first ? streak + 1 : 0; onboard("train"); routineTick("puzzles");
    addXP(first ? 8 : 2, null); const d = Math.round(S.puz.r - before);
    $("#pzR").innerHTML = `${Math.round(S.puz.r)} <span class="${d >= 0 ? "ok" : "bad"}" style="font-size:18px">${d >= 0 ? "+" : ""}${d}</span>`;
    stat(first ? `Richtig! Aufgabe ${p.r}` : `Gelöst, aber nicht im ersten Versuch. Aufgabe ${p.r}`, first ? "ok" : "bad");
    $("#xSub") && ($("#xSub").textContent = p.th.filter(t => TH[t] && !["short", "long", "veryLong", "oneMove", "crushing", "advantage", "middlegame", "opening", "endgame"].includes(t)).map(thName).join(" · "));
    $("#xCtl").innerHTML = `<button class="btn pri" id="pzNext">Nächste Aufgabe</button>`; $("#pzNext").onclick = loop; $("#pzNext").focus();
  };
  loop();
}, "train");

/* ---------- Tagesaufgabe ---------- */
function dailyPuzzle(d = today()) { const rnd = seeded("daily" + d); const c = PUZ.map((p, i) => i).filter(i => PUZ[i][3] >= 1300 && PUZ[i][3] <= 1900); return pz(c[Math.floor(rnd() * c.length)]); }
route("/tagesaufgabe", async (el, sid) => {
  const p = dailyPuzzle(), done = S.daily[today()];
  shell(el, "#/", "Tagesaufgabe", `${new Date().toLocaleDateString("de-DE", {weekday: "long", day: "numeric", month: "long"})} · Wertung ${p.r}`);
  $("#xCtl").innerHTML = `<button class="btn" id="pzHint">${ic("bulb")} Hinweis</button>`;
  if (done) say("Heute schon gelöst. Du kannst sie trotzdem nochmal spielen.", "ok");
  const r = await solve(p, {sid, hintBtn: $("#pzHint"), prompt: done ? "Nochmal: finde den besten Zug." : undefined}); if (!r || !alive(sid)) return;
  if (!done) { S.daily[today()] = r.ok ? 2 : 1; addXP(r.ok ? 20 : 8, "Tagesaufgabe"); addCrowns(r.ok ? 5 : 2, null); onboard("train"); }
  stat(r.ok ? "Tagesaufgabe gelöst!" : "Gelöst – morgen gibt es eine neue.", "ok"); if (r.ok) confetti();
  $("#xCtl").innerHTML = `<a class="btn pri" href="#/">Zum Dashboard</a><a class="btn" href="#/puzzles">Mehr Puzzles</a>`;
}, "train");

/* ---------- Woodpecker ---------- */
const WOOD = [["Grundlagen", "800–1000"], ["Grundlegende Taktiken", "1000–1200"], ["Mustererkennung", "1200–1400"], ["Mittelstufe", "1400–1600"], ["Fortgeschritten", "1600–1800"], ["Experte", "1800–2300"]];
route("/woodpecker", el => {
  el.innerHTML = `<div class="ph">${backBtn("#/trainieren")}<div class="grow"><h1>Woodpecker</h1><p class="sub">Bei der Woodpecker-Methode löst du dasselbe Set in immer kürzeren Zyklen, bis die Muster automatisch erkannt werden. Achte zuerst auf Genauigkeit, dann werde schneller.</p></div>${counters()}</div>
    <div class="list">${WOOD.map(([n, r], k) => { const w = S.wood[k] || {cycles: []}, set = POOLS.wood[k], cur = w.cur;
      return `<div class="card row" style="flex-wrap:wrap"><div class="grow" style="flex:1"><h3>Woodpecker #${k + 1} · ${n}</h3><p class="sub">${r} · ${set.length} Aufgaben · ${w.cycles.length} Zyklen abgeschlossen${cur ? ` · aktuell ${cur.i}/${set.length}` : ""}</p>
      ${w.cycles.length ? `<p class="small mut" style="margin:4px 0 0">Letzter Zyklus: ${pct(w.cycles.at(-1).ok, set.length)} % richtig in ${Math.round(w.cycles.at(-1).ms / 60000)} Min.</p>` : ""}</div>
      <a class="btn pri" href="#/woodpecker/${k}">${ic("play")} ${cur ? "Fortsetzen" : "Starten"}</a></div>`; }).join("")}</div>`;
}, "train");
route("/woodpecker/:k", async (el, sid, kS) => {
  const k = +kS, set = POOLS.wood[k]; if (!set) return go("/woodpecker");
  const w = S.wood[k] || (S.wood[k] = {cycles: []}); if (!w.cur) w.cur = {i: 0, ok: 0, ms: 0, start: Date.now()};
  const loop = async () => {
    const c = w.cur; if (c.i >= set.length) {
      w.cycles.push({ok: c.ok, ms: c.ms, end: Date.now()}); w.cur = null; save(); addXP(30, "Woodpecker-Zyklus"); addCrowns(10, null); confetti();
      el.innerHTML = `<div class="card big-res" style="max-width:520px;margin:40px auto"><h2>Zyklus ${w.cycles.length} geschafft</h2><div class="num" style="margin:14px 0">${pct(c.ok, set.length)} %</div><p class="mut">${c.ok} von ${set.length} richtig · ${Math.round(c.ms / 60000)} Minuten</p><a class="btn pri" href="#/woodpecker" style="margin-top:16px">Zur Übersicht</a></div>`; return;
    }
    const p = pz(set[c.i]);
    shell(el, "#/woodpecker", `Woodpecker #${k + 1} · Aufgabe ${c.i + 1}/${set.length}`, `Zyklus ${w.cycles.length + 1} · ${c.ok} richtig`, `<div class="bar"><i style="width:${pct(c.i, set.length)}%"></i></div>`);
    const r = await solve(p, {sid, strict: true}); if (!r || !alive(sid)) return;
    c.i++; c.ms += r.ms; if (r.ok) c.ok++; puzStats(p, r.ok); save(); onboard("train"); routineTick("puzzles"); addXP(r.ok ? 3 : 1, null);
    stat(r.ok ? "Richtig" : "Falsch", r.ok ? "ok" : "bad");
    if (r.ok) { await sleep(700); if (alive(sid)) loop(); }
    else { $("#xCtl").innerHTML = `<button class="btn pri" id="wN">Weiter</button>`; $("#wN").onclick = loop; }
  };
  loop();
}, "train");

/* ---------- Aufgabenblitz ---------- */
route("/blitz", el => {
  el.innerHTML = `<div class="ph">${backBtn("#/trainieren")}<div class="grow"><h1>Aufgabenblitz</h1><p class="sub">Löse so viele Aufgaben wie möglich. Die Aufgaben werden schwerer. Drei Fehler beenden die Runde.</p></div>${counters()}</div>
    <div class="g2"><button class="card tool" id="b3"><span class="ic-tile">${ic("bolt")}</span><div><h3>Überleben</h3><p class="sub">Ohne Uhr, drei Fehler · Rekord ${S.sprint.best}</p></div></button>
    <button class="card tool" id="b5"><span class="ic-tile">${ic("clock")}</span><div><h3>5 Minuten</h3><p class="sub">Gegen die Uhr, drei Fehler · Rekord ${S.sprint.best5}</p></div></button></div>`;
  $("#b3").onclick = () => go("/blitz/3"); $("#b5").onclick = () => go("/blitz/5");
}, "train");
route("/blitz/:m", async (el, sid, m) => {
  const timed = m === "5"; let score = 0, strikes = 0, r0 = 600, end = Date.now() + 300000, tick = null; const used = {};
  const over = () => {
    clearInterval(tick); const key = timed ? "best5" : "best", rec = score > S.sprint[key]; if (rec) S.sprint[key] = score; S.sprint.runs++; save(); onboard("train"); addXP(score * 2 + 5, "Aufgabenblitz"); if (rec && score) confetti();
    el.innerHTML = `<div class="card big-res" style="max-width:520px;margin:40px auto"><div class="ic-tile" style="margin:0 auto 10px">${ic("bolt")}</div><h2>${rec && score ? "Neuer Rekord!" : "Runde vorbei"}</h2><div class="num" style="margin:14px 0">${score}</div><p class="mut">Aufgaben gelöst · Rekord ${S.sprint[key]}</p>
      <div class="row" style="justify-content:center;margin-top:16px"><a class="btn" href="#/blitz">Zurück</a><button class="btn pri" id="bA">Nochmal</button></div></div>`; $("#bA").onclick = () => render();
  };
  if (timed) tick = setInterval(() => { if (!alive(sid) && !$("#bT")) return clearInterval(tick); const s = Math.max(0, (end - Date.now()) / 1000); const t = $("#bT"); if (t) t.textContent = `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`; if (s <= 0 && alive(sid)) { SID++; over(); } }, 250);
  const loop = async () => {
    if (strikes >= 3) return over();
    const p = nextPuzzle(r0 + score * 45, null, used); used[p.id] = 1;
    shell(el, "#/blitz", "Aufgabenblitz", "", `<div class="row" style="justify-content:space-between"><div><span class="mut small">Gelöst</span><div class="num">${score}</div></div>${timed ? `<div class="timer-ring" id="bT">5:00</div>` : ""}<div style="text-align:right"><span class="mut small">Fehler</span><div class="num">${"✕".repeat(strikes)}<span class="mut">${"✕".repeat(3 - strikes)}</span></div></div></div>`);
    const r = await solve(p, {sid, strict: true, instant: true}); if (!r || !alive(sid)) return;
    if (r.ok) score++; else strikes++; puzStats(p, r.ok); routineTick("puzzles");
    await sleep(r.ok ? 350 : 1300); if (alive(sid)) loop();
  };
  loop(); return () => clearInterval(tick);
}, "train");

/* ---------- Aufgaben nach Thema ---------- */
const THEME_LIST = ["fork", "pin", "skewer", "discoveredAttack", "doubleCheck", "sacrifice", "deflection", "attraction", "clearance", "interference", "xRayAttack", "intermezzo", "quietMove", "zugzwang", "trappedPiece", "hangingPiece", "capturingDefender", "exposedKing", "kingsideAttack", "advancedPawn", "promotion", "underPromotion", "enPassant", "castling", "defensiveMove", "mateIn1", "mateIn2", "mateIn3", "mateIn4", "backRankMate", "smotheredMate", "anastasiaMate", "arabianMate", "bodenMate", "hookMate", "dovetailMate", "endgame", "rookEndgame", "pawnEndgame", "queenEndgame", "bishopEndgame", "knightEndgame", "opening", "middlegame"];
route("/themen", el => {
  const cnt = {}; for (const p of PUZ) for (const t of p[4].split(" ")) cnt[t] = (cnt[t] || 0) + 1;
  el.innerHTML = `<div class="ph">${backBtn("#/trainieren")}<div class="grow"><h1>Aufgaben nach Thema</h1><p class="sub">Trainiere gezielt ein Motiv. Ungewertet.</p></div>${counters()}</div>
    <div class="gS">${THEME_LIST.filter(t => cnt[t]).map(t => { const s = S.puz.themes[t];
      return `<a class="card" href="#/thema/${t}"><h3>${thName(t)}</h3><p class="sub">${cnt[t]} Aufgaben${s ? ` · ${pct(s[0], s[1])} % richtig (${s[1]})` : ""}</p>${s ? `<div class="bar thin" style="margin-top:8px"><i style="width:${pct(s[0], s[1])}%"></i></div>` : ""}</a>`; }).join("")}</div>`;
}, "train");
route("/thema/:t", async (el, sid, t) => {
  const pool = PUZ.map((_, i) => i).filter(i => (" " + PUZ[i][4] + " ").includes(" " + t + " ")); if (!pool.length) return go("/themen");
  let n = 0, ok = 0;
  const loop = async () => {
    const p = nextPuzzle(S.puz.r, pool);
    shell(el, "#/themen", thName(t), `${ok} von ${n} richtig in dieser Runde`);
    $("#xCtl").innerHTML = `<button class="btn" id="pzHint">${ic("bulb")} Hinweis</button>`;
    const r = await solve(p, {sid, hintBtn: $("#pzHint")}); if (!r || !alive(sid)) return;
    n++; if (r.ok) ok++; puzStats(p, r.ok); onboard("train"); routineTick("puzzles"); addXP(r.ok ? 5 : 1, null);
    stat(r.ok ? "Richtig!" : "Gelöst, mit Fehlern.", r.ok ? "ok" : "bad");
    $("#xCtl").innerHTML = `<button class="btn pri" id="pzNext">Nächste Aufgabe</button>`; $("#pzNext").onclick = loop;
  };
  loop();
}, "train");

/* ---------- Patzer-Check ---------- */
route("/patzer-check", async (el, sid) => {
  if (!(await intro("blunder", "scope", "Patzer-Check", [["check", "Sicherer Zug", "Erkenne die Gefahr vor dem Zug."], ["alert", "Patzer", "Spiele aus Sicht deines Gegners und finde die Widerlegung."]]))) return go("/trainieren");
  if (!alive(sid)) return;
  const pool = POOLS.blunder; let n = 0, ok = 0;
  const loop = async () => {
    const p = pz(pick(pool)); const g = new Chess(p.fen), side = g.turn();
    shell(el, "#/trainieren", "Patzer-Check", `${ok} von ${n} richtig erkannt`);
    const bd = new Board($("#xBoard"), {flip: side === "b", game: g, movable: () => false});
    say("Ist der gelbe Zug sicher, oder ein Patzer?"); stat("Engine prüft …");
    const best = (await Engine.eval(p.fen, 500, sid)).best; if (!alive(sid)) return;
    const isBlunder = !best || best === p.moves[0] ? true : Math.random() < .55;
    const cand = uciMove(isBlunder ? p.moves[0] : best);
    bd.arrows = [[cand.from, cand.to, "y"]]; bd.drawArrows(); stat(`${side === "w" ? "Weiß" : "Schwarz"} überlegt: ${deSan(new Chess(p.fen).move(cand).san)}`);
    $("#xCtl").innerHTML = `<button class="btn pri" id="bcSafe">${ic("check")} Sicher</button><button class="btn danger" id="bcBad">${ic("alert")} Patzer</button>`;
    const ans = await new Promise(res => { $("#bcSafe").onclick = () => res(false); $("#bcBad").onclick = () => res(true); }); if (!alive(sid)) return;
    n++; const right = ans === isBlunder; S.blunder.n++; if (right) { ok++; S.blunder.ok++; }
    onboard("train"); addXP(right ? 4 : 1, null);
    if (isBlunder) {
      say(right ? "Richtig, das ist ein Patzer! Jetzt zeig die Widerlegung." : "Leider ein Patzer. Finde die Widerlegung.", right ? "ok" : "bad"); $("#xCtl").innerHTML = "";
      await sleep(900); if (!alive(sid)) return;
      const r = await solve(p, {sid, prompt: "Du bist jetzt der Gegner. Bestrafe den Fehler!"}); if (!r || !alive(sid)) return;
      if (r.ok) addXP(3, null);
    } else { say(right ? "Richtig, der Zug ist sicher." : "Der Zug war sicher – die Engine spielt ihn selbst.", right ? "ok" : "bad"); }
    stat(right ? "Richtig erkannt" : "Falsch eingeschätzt", right ? "ok" : "bad");
    $("#xCtl").innerHTML = `<button class="btn pri" id="bcN">Weiter</button>`; $("#bcN").onclick = loop;
  };
  loop();
}, "train");

/* ---------- Taktische Verteidigung ---------- */
route("/verteidigung", async (el, sid) => {
  if (!(await intro("defend", "shield", "Taktische Verteidigung", [["alert", "Drohung", "Erkenne die gegnerische Drohung und finde die Verteidigung."], ["shield", "Verteidigung", "Finde die Verteidigung, die das Remis hält. Finde einen Weg, die Initiative zurückzugewinnen."]]))) return go("/trainieren");
  if (!alive(sid)) return;
  const loop = async () => {
    const p = nextPuzzle(S.defend.r, POOLS.def);
    shell(el, "#/trainieren", "Taktische Verteidigung", `Deine Wertung ${Math.round(S.defend.r)}`);
    const g = new Chess(p.fen); g.move(uciMove(p.moves[0]));
    let threat = null;
    if (!g.in_check()) { // Drohung: was würde der Gegner spielen, wenn wir passen?
      const f = g.fen().split(" "); f[1] = f[1] === "w" ? "b" : "w"; f[3] = "-";
      const nf = f.join(" "); const c = new Chess(); if (c.load(nf) && c.moves().length) { const r = await Engine.eval(nf, 400, sid); if (!alive(sid)) return; if (r.best) threat = uciMove(r.best); }
    }
    if (threat) {
      const bd = new Board($("#xBoard"), {flip: g.turn() === "b", game: g, last: null});
      bd.last = g.history({verbose: true}).pop() || null; bd.render();
      say("Phase 1: Was droht der Gegner? Tippe die Figur an, mit der er droht."); stat("Drohung erkennen");
      const tap = await new Promise(res => { bd.o.onTap = res; }); if (!alive(sid)) return; bd.o.onTap = null;
      const okT = tap === threat.from || tap === threat.to;
      bd.arrows = [[threat.from, threat.to, "r"]]; bd.render();
      say(okT ? "Genau, das ist die Drohung." : "Die Drohung ist der rote Pfeil.", okT ? "ok" : "bad"); await sleep(1600); if (!alive(sid)) return;
    }
    const r = await solve(p, {sid, instant: true, prompt: "Phase 2: Finde die Verteidigung."}); if (!r || !alive(sid)) return;
    const K = 32; S.defend.r = clamp(S.defend.r + K * ((r.ok ? 1 : 0) - eloExp(S.defend.r, p.r)), 400, 3000); S.defend.n++; if (r.ok) S.defend.ok++;
    onboard("train"); routineTick("defend"); addXP(r.ok ? 7 : 2, null); save();
    stat(r.ok ? "Verteidigt!" : "Gelöst, mit Fehlern.", r.ok ? "ok" : "bad");
    $("#xCtl").innerHTML = `<button class="btn pri" id="dN">Weiter</button>`; $("#dN").onclick = loop;
  };
  loop();
}, "train");

/* ---------- Ränge für Endspiel und Zeitdruck ---------- */
const RANKS = [[0, "Holz"], [900, "Bronze"], [1100, "Silber"], [1300, "Gold"], [1500, "Platin"], [1700, "Saphir"], [1900, "Diamant"], [2100, "Meister"]];
const rankOf = r => RANKS.filter(x => r >= x[0]).pop()[1];

/* ---------- Zeitdrucktrainer ---------- */
route("/zeitdruck", async (el, sid) => {
  if (!(await intro("flag", "clock", "Zeitdrucktrainer", [["flag", "Mit Vorteil starten", "Jede Übung beginnt in einer Gewinnstellung aus einer echten Partie."], ["clock", "Setz matt, bevor die Zeit abläuft.", "Deine Uhr läuft nur, wenn du am Zug bist."], ["star", "Ränge", "Gewinne neue Stellungen, sammle XP, steig auf und schalte Erfolge frei."]]))) return go("/trainieren");
  if (!alive(sid)) return;
  const loop = async () => {
    const p = nextPuzzle(S.flag.r, POOLS.flag); const mateN = p.th.includes("mateIn3") ? 3 : 2; let clock = 6 + mateN * 6;
    shell(el, "#/trainieren", "Zeitdrucktrainer", `Rang ${rankOf(S.flag.r)} · ${Math.round(S.flag.r)}`, `<div class="row" style="justify-content:space-between"><span class="pill">Matt in ${mateN}</span><div class="timer-ring" id="fT">${clock.toFixed(1)}</div></div>`);
    const g = new Chess(p.fen), side = g.turn() === "w" ? "b" : "w"; g.move(uciMove(p.moves[0]));
    const bd = new Board($("#xBoard"), {flip: side === "b", game: g, side, movable: () => !!wait});
    bd.last = g.history({verbose: true}).pop(); bd.render();
    let wait = null, tick = null; say("Setz matt, bevor die Zeit abläuft!"); stat("Dein Zug");
    bd.o.onMove = m => wait && wait(m);
    let result = null;
    while (!result) {
      tick = setInterval(() => { if (!alive(sid)) return clearInterval(tick); clock -= .1; const t = $("#fT"); if (t) { t.textContent = Math.max(0, clock).toFixed(1); t.style.color = clock < 5 ? "var(--bad)" : ""; } if (clock <= 0 && wait) wait(null); }, 100);
      const m = await new Promise(res => { wait = res; }); wait = null; clearInterval(tick); if (!alive(sid)) return;
      if (!m) { result = "time"; break; }
      const r = g.move(m); if (!r) continue; bd.set(g, r, true); moveList(g);
      if (g.in_checkmate()) { result = "win"; break; }
      if (g.game_over()) { result = "draw"; break; }
      stat("Gegner zieht …"); const e = await Engine.run(g.fen(), "movetime 200", {token: sid}); if (!alive(sid)) return;
      const rr = e.best && g.move(uciMove(e.best)); if (rr) bd.set(g, rr, true); moveList(g);
      if (g.game_over()) { result = "draw"; break; } stat("Dein Zug");
    }
    const win = result === "win"; S.flag.n++; if (win) S.flag.ok++;
    S.flag.r = clamp(S.flag.r + 32 * ((win ? 1 : 0) - eloExp(S.flag.r, p.r)), 400, 3000); onboard("train"); addXP(win ? 8 : 1, null); save();
    say(win ? `Matt mit ${clock.toFixed(1)} Sekunden übrig!` : result === "time" ? "Zeit abgelaufen." : "Kein Matt mehr möglich.", win ? "ok" : "bad"); stat(win ? "Gewonnen" : "Verloren", win ? "ok" : "bad");
    $("#xCtl").innerHTML = `<button class="btn pri" id="fN">Nächste Stellung</button>`; $("#fN").onclick = loop;
  };
  loop();
}, "train");

/* ---------- Endspieltrainer ---------- */
route("/endspiele", async (el, sid) => {
  const tab = S._et || "adv";
  el.innerHTML = `<div class="ph">${backBtn("#/trainieren")}<div class="grow"><h1>Endspieltrainer</h1><p class="sub">Rang ${rankOf(S.endg.r)} · ${Math.round(S.endg.r)} · ${S.endg.ok} Siege</p></div>${counters()}</div>
    <div class="tabs" id="eT" style="margin-bottom:18px"><button data-t="adv" class="${tab === "adv" ? "on" : ""}">Vorteil verwerten</button><button data-t="theo" class="${tab === "theo" ? "on" : ""}">Theorie</button></div><div id="eB"></div>`;
  const draw = t => {
    S._et = t; $$("#eT button").forEach(b => b.classList.toggle("on", b.dataset.t === t));
    if (t === "adv") $("#eB").innerHTML = `<div class="card" style="max-width:640px"><h3>Mach aus deinem Vorteil ein Matt</h3><p class="mut">Jede Übung beginnt in einer Gewinnstellung aus einer echten Partie. Spiele gegen einen Gegner auf deinem Niveau. Lass dir Zeit und spiele bis zum Matt.</p>
      <div class="row" style="margin:14px 0"><span class="pill gold">${rankOf(S.endg.r)}</span><span class="mut small">${S.endg.ok} von ${S.endg.n} gewonnen</span></div><a class="btn pri big" href="#/endspiel-vorteil">Starten</a></div>`;
    else $("#eB").innerHTML = `<div class="gA">${ENDGAMES.map(e => { const side = e.f.split(" ")[1];
      return `<a class="card cc" href="#/endspiel/${e.id}">${miniBoard(e.f, side === "b")}<div><span class="pill ${e.g === "win" ? "" : "gold"}">${e.g === "win" ? "Gewinnen" : "Remis halten"}</span> ${S.theory[e.id] ? `<span class="pill ok">${ic("check")} Geschafft</span>` : ""}<h3 style="margin-top:6px">${esc(e.n)}</h3><p class="sub">${esc(e.d)}</p></div></a>`; }).join("")}</div>`;
  };
  $("#eT").onclick = e => { const b = e.target.closest("button"); if (b) draw(b.dataset.t); };
  if (tab === "adv" && !(S.ach.intro_endg)) { draw(tab); if (!(await intro("endg", "trophy", "Endspieltrainer", [["flag", "Mit Vorteil starten", "Jede Übung beginnt in einer Gewinnstellung aus einer echten Partie."], ["sword", "Mach aus deinem Vorteil ein Matt", "Spiele gegen einen Gegner auf deinem Niveau. Lass dir Zeit und spiele bis zum Matt."], ["star", "Ränge", "Gewinne neue Stellungen, sammle XP, steig auf und schalte Erfolge frei."]]))) return; }
  else draw(tab);
}, "train");
// Spiel bis zum Ende gegen die Engine (Vorteil verwerten und Theorie)
async function playOut(el, sid, {fen, side, goal, elo, back, title, sub, limit = 120, onEnd}) {
  shell(el, back, title, sub);
  const g = new Chess(fen); const bd = new Board($("#xBoard"), {flip: side === "b", game: g, side, movable: () => !busy && !g.game_over() && view === null, onMove: m => { const r = g.move(m); if (!r) return; plies++; view = null; bd.set(g, r, true); after(); }});
  let busy = false, plies = 0, hints = 0, ended = false, view = null;
  $("#xCtl").innerHTML = `<button class="btn" id="oH">${ic("bulb")} Tipp</button><button class="btn" id="oR">Neu starten</button><button class="btn danger" id="oG">Aufgeben</button>`;
  $("#oR").onclick = () => render(); $("#oG").onclick = () => end(false, "Aufgegeben.");
  $("#xSteps").outerHTML = `<div class="under"><button class="ib" id="vPrev" aria-label="Zug zurück ansehen">${ic("prev")}</button><button class="ib" id="vNext" aria-label="Zug vor">${ic("next")}</button></div>`;
  const showAt = n => { const h = g.history({verbose: true}); n = clamp(n, 0, h.length);
    if (n >= h.length) { view = null; bd.set(g, h[h.length - 1] || null); } else { view = n; const t = new Chess(fen); let lm = null; for (let i = 0; i < n; i++) lm = t.move(h[i]); bd.set(t, lm); } };
  $("#vPrev").onclick = () => showAt((view ?? g.history().length) - 1); $("#vNext").onclick = () => showAt((view ?? g.history().length) + 1);
  $("#oH").onclick = async () => { if (busy || ended) return; hints++; const r = await Engine.eval(g.fen(), 800, sid); if (r.best && alive(sid)) { const u = uciMove(r.best); bd.arrows = [[u.from, u.to]]; bd.drawArrows(); } };
  say(goal === "draw" ? "Halte das Remis. Nach 40 eigenen Zügen hast du es geschafft." : "Gewinne die Stellung. Spiel bis zum Matt.");
  function end(ok, t) { if (ended) return; ended = true; busy = true; say(t, ok ? "ok" : "bad"); stat(ok ? "Geschafft!" : "Nicht geschafft", ok ? "ok" : "bad"); if (ok) confetti(); onEnd(ok, hints);
    $("#xCtl").innerHTML = `<button class="btn pri" id="oN">Weiter</button><button class="btn" id="oR2">Nochmal</button>`; $("#oN").onclick = () => go(back.slice(1)); $("#oR2").onclick = () => render(); }
  async function after() {
    if (!alive(sid) || ended) return; moveList(g);
    if (g.in_checkmate()) return g.turn() !== side ? end(true, "Schachmatt! Endspiel gewonnen.") : end(false, "Schachmatt verloren.");
    if (g.game_over()) return goal === "draw" ? end(true, "Remis gehalten!") : end(false, g.in_stalemate() ? "Patt! Achte auf Fluchtfelder des Königs." : "Remis – das war zu wenig.");
    if (goal === "draw" && plies >= 80) return end(true, "40 Züge überstanden. Remis gehalten!");
    if (goal === "win" && plies >= limit) return end(false, "Zu viele Züge. Versuch den Gewinn zielstrebiger.");
    if (g.turn() !== side) { busy = true; stat("Gegner denkt …"); const u = elo ? await botMove(g.fen(), elo, {token: sid}) : (await Engine.run(g.fen(), "movetime 700", {token: sid})).best; if (!alive(sid)) return; busy = false; const r = u && g.move(uciMove(u)); if (r) bd.set(g, r, true); return after(); }
    stat("Dein Zug");
  }
  after();
}
route("/endspiel-vorteil", (el, sid) => {
  const p = nextPuzzle(S.endg.r, POOLS.end); const g = new Chess(p.fen); g.move(uciMove(p.moves[0])); const side = g.turn();
  playOut(el, sid, {fen: g.fen(), side, goal: "win", elo: clamp(S.endg.r + 200, 800, 2600), back: "#/endspiele", title: "Vorteil verwerten", sub: `Rang ${rankOf(S.endg.r)} · Stellung ${p.r}`,
    onEnd: (ok, hints) => { S.endg.n++; if (ok) S.endg.ok++; S.endg.r = clamp(S.endg.r + 32 * ((ok && !hints ? 1 : ok ? .5 : 0) - eloExp(S.endg.r, p.r)), 400, 3000); onboard("train"); addXP(ok ? 15 : 2, ok ? "Endspiel gewonnen" : null); save(); }});
}, "train");
route("/endspiel/:id", (el, sid, id) => {
  const e = ENDGAMES.find(x => x.id === id); if (!e) return go("/endspiele");
  playOut(el, sid, {fen: e.f, side: e.f.split(" ")[1], goal: e.g, back: "#/endspiele", title: e.n, sub: e.d,
    onEnd: ok => { if (!ok) return; const first = !S.theory[e.id]; S.theory[e.id] = true; onboard("train"); addXP(first ? 40 : 10, "Endspiel"); }});
}, "train");

/* ---------- Eröffnungsduell ---------- */
const duelElo = id => (S.duel[id] && S.duel[id].elo) || Math.round(Object.values(S.duel).reduce((a, d, _, arr) => a + d.elo / arr.length, 0)) || 1000;
route("/duell", el => {
  const f = S._df || (S._df = {side: "", q: "", n: 24});
  el.innerHTML = `<div class="ph">${backBtn("#/trainieren")}<div class="grow"><h1>Eröffnungsduell</h1><p class="sub">Spiel eine Eröffnung gegen den Bot. Er passt sich deiner Elo in dieser Eröffnung an.</p></div>${counters()}</div>
   <div class="row" style="flex-wrap:wrap;margin-bottom:16px"><div class="tabs" id="dS">${[["", "Alle"], ["w", "Weiß"], ["b", "Schwarz"]].map(([v, t]) => `<button data-v="${v}" class="${f.side === v ? "on" : ""}">${t}</button>`).join("")}</div><input class="search" id="dQ" type="search" placeholder="Eröffnung suchen …" aria-label="Eröffnung suchen" value="${esc(f.q)}"></div><div id="dB"></div>`;
  const total = Object.values(S.duel).reduce((a, d) => a + d.games, 0);
  const card = (id, name, fen, flip, sub) => { const d = S.duel[id]; const lines = id === "random" ? 0 : OP[id].l.length;
    return `<a class="card cc" href="#/duell/${id}">${fen ? miniBoard(fen, flip) : `<div class="bw mini" style="display:grid;place-items:center;background:linear-gradient(160deg,#1e3a8a,#0b1220)"><span style="width:40%">${ic("dice")}</span></div>`}
      <div>${sub ? `<h3>${sub}</h3><p class="sub">${name}</p>` : `<h3>${esc(name)}</h3>`}</div>
      <div class="g2" style="gap:6px 12px;font-size:13px"><div><span class="mut">Deine Elo</span><br><b>${d ? Math.round(d.elo) : "-"}</b></div><div><span class="mut">Sitzungen</span><br><b>${d ? d.sess : 0}</b></div>
      <div><span class="mut">Gespielt</span><br><b>${(total ? (d ? d.games : 0) / total * 100 : 0).toFixed(1)}% (${d ? d.games : 0})</b></div><div><span class="mut">Gewinnrate</span><br><b>${d && d.games ? pct(d.w, d.games) + " %" : "-"}</b></div></div></a>`; };
  const draw = () => {
    const list = OPENINGS.filter(o => (!f.side || o.s === f.side) && (!f.q || o.n.toLowerCase().includes(f.q.toLowerCase())));
    $("#dB").innerHTML = `<div class="gA">${!f.q ? card("random", "Spiele zufällige Eröffnungen und verbessere dein Eröffnungswissen", null, false, "Zufällige Eröffnungen") : ""}${list.slice(0, f.n).map(o => card(o.id, o.n, finalFen(o.l[0].split(" ")), o.s === "b")).join("")}</div>
      ${list.length > f.n ? `<div style="text-align:center;margin-top:18px"><button class="btn" id="dMore">Mehr anzeigen</button></div>` : ""}`;
    const m = $("#dMore"); if (m) m.onclick = () => { f.n += 24; draw(); };
  };
  $("#dS").onclick = e => { const b = e.target.closest("button"); if (!b) return; f.side = b.dataset.v; $$("#dS button").forEach(x => x.classList.toggle("on", x === b)); draw(); };
  $("#dQ").oninput = e => { f.q = e.target.value; draw(); };
  draw();
}, "train");
route("/duell/:id", async (el, sid, id) => {
  const o = id === "random" ? pick(OPENINGS) : OP[id]; if (!o) return go("/duell");
  const key = id; const d = S.duel[key] || (S.duel[key] = {elo: duelElo(key), sess: 0, games: 0, w: 0, dr: 0, l: 0, lines: {}});
  if (!d.lines) d.lines = {}; d.sess++; save();
  const lines = [...o.l, ...(COURSES[o.id] || []).map(e => e.l)].map(l => l.split(" ")).filter(l => !playLine(l).game_over());
  const li = Math.floor(Math.random() * lines.length), line = lines[li];
  const side = o.s, g = playLine(line), botElo = Math.round(d.elo + (Math.random() * 120 - 60)), limit = 25;
  shell(el, "#/duell", `Eröffnungsduell: ${esc(o.n)}`, `Gegner ${botElo} · deine Elo ${Math.round(d.elo)}`, `<div class="player">${avatarHTML(botAvatar("Duell" + botElo, botElo))}<div><b>Duell-Bot</b><div class="cap">${botElo}</div></div></div>`);
  const bd = new Board($("#xBoard"), {flip: side === "b", game: new Chess(), side, movable: () => !busy && !g.game_over()});
  let busy = true, my = 0;
  // Eröffnung kurz vorspielen
  say("So beginnt die Partie …"); const show = new Chess();
  for (const m of line) { if (!alive(sid)) return; const r = show.move(m); bd.set(show, r, true); await sleep(280); }
  bd.game = g; moveList(g); say(`Jetzt bist du dran. Spiel bis zum Ende oder ${limit} Züge – dann entscheidet die Bewertung.`);
  bd.o.onMove = m => { const r = g.move(m); if (!r) return; my++; bd.set(g, r, true); after(); };
  $("#xCtl").innerHTML = `<button class="btn danger" id="dG">Aufgeben</button>`; $("#dG").onclick = () => fin(0, "Aufgegeben.");
  let done = false;
  async function after() {
    if (!alive(sid) || done) return; moveList(g); steps(limit, my, Array(my).fill("done"));
    if (g.in_checkmate()) return fin(g.turn() !== side ? 1 : 0, g.turn() !== side ? "Schachmatt – gewonnen!" : "Schachmatt – verloren.");
    if (g.game_over()) return fin(.5, "Remis.");
    if (my >= limit) { busy = true; stat("Bewertung …"); const r = await Engine.eval(g.fen(), 900, sid); if (!alive(sid)) return; const ev = g.turn() === side ? r.cp : -r.cp;
      return fin(ev >= 150 ? 1 : ev <= -150 ? 0 : .5, `Bewertung ${fmtEval(ev)} aus deiner Sicht.`); }
    if (g.turn() !== side) { busy = true; stat("Bot denkt …"); const u = await botMove(g.fen(), botElo, {token: sid}); if (!alive(sid)) return; const r = u && g.move(uciMove(u)); if (r) bd.set(g, r, true); return after(); }
    busy = false; stat(`Dein Zug · ${limit - my} bis zur Wertung`);
  }
  function fin(sc, t) {
    if (done) return; done = true; busy = true;
    const before = d.elo; d.elo = clamp(d.elo + 40 * (sc - eloExp(d.elo, botElo)), 100, 3000); d.games++; if (sc === 1) d.w++; else if (sc === 0) d.l++; else d.dr++; d.lines[li] = 1;
    onboard("train"); routineTick("opening"); addXP(sc === 1 ? 20 : sc ? 10 : 4, null); save();
    const df = Math.round(d.elo - before);
    say(`${t} ${sc === 1 ? "Sieg" : sc ? "Remis" : "Niederlage"} · Elo ${Math.round(d.elo)} (${df >= 0 ? "+" : ""}${df})`, sc === 1 ? "ok" : sc ? "" : "bad"); stat(sc === 1 ? "Sieg" : sc ? "Remis" : "Niederlage", sc === 1 ? "ok" : sc ? "" : "bad");
    if (sc === 1) confetti();
    $("#xCtl").innerHTML = `<button class="btn pri" id="dN">Nächstes Duell</button><a class="btn" href="#/duell">Übersicht</a>`; $("#dN").onclick = () => render();
  }
  after();
}, "train");

/* ---------- Meine Patzer korrigieren ---------- */
route("/meine-patzer", el => {
  reclassifyAll(); const L = S.patzer;
  el.innerHTML = `<div class="ph"><div class="grow"><h1>Meine Patzer korrigieren</h1><p class="sub">Fehler aus deinen analysierten Partien gegen Bots. Finde den besseren Zug – zweimal richtig, dann ist der Patzer erledigt.</p></div>${counters()}</div>
    ${L.length ? `<div style="margin-bottom:18px"><a class="btn pri big" href="#/meine-patzer/los">Training starten (${L.length})</a></div>
    <div class="gA">${L.slice(0, 30).map(p => `<div class="card cc">${miniBoard(p.fen, p.side === "b")}<div class="meta"><span>Gespielt: <b class="bad">${esc(deSan(p.played))}</b></span><span>${p.ok || 0}/2</span></div><span class="mut small">${esc(p.opp || "")} · ${p.ts ? ago(p.ts) : ""}</span></div>`).join("")}</div>`
    : `<div class="card" style="max-width:560px"><h3>Noch keine Patzer</h3><p class="mut">Spiele eine Partie gegen einen Bot. Nach der Analyse landen deine Fehler hier als Aufgaben.</p><a class="btn pri" href="#/spielen">Partie spielen</a></div>`}`;
}, "patzer");
route("/meine-patzer/los", async (el, sid) => {
  const loop = async () => {
    if (!S.patzer.length) return go("/meine-patzer");
    const p = S.patzer[0];
    shell(el, "#/meine-patzer", "Meine Patzer", `${S.patzer.length} offen · gespielt wurde ${esc(deSan(p.played))}`);
    const g = new Chess(p.fen); const bd = new Board($("#xBoard"), {flip: p.side === "b", game: g, side: p.side, movable: () => !busy});
    const pm = new Chess(p.fen).move(p.played), red = pm ? [[pm.from, pm.to, "r"]] : []; // roter Pfeil: der Original-Patzer
    bd.arrows = red.slice(); bd.drawArrows();
    let busy = false; say("Hier hast du gepatzt, der rote Pfeil zeigt deinen Zug. Finde einen guten Zug, es muss nicht der allerbeste sein.");
    $("#xCtl").innerHTML = `<button class="btn" id="mpH">${ic("bulb")} Lösung zeigen</button><button class="btn" id="mpS">Später</button>`;
    $("#mpS").onclick = () => { S.patzer.push(S.patzer.shift()); save(); loop(); };
    $("#mpH").onclick = () => { const u = uciMove(p.best); bd.arrows = [...red, [u.from, u.to, "g"]]; bd.drawArrows(); p.ok = 0; save(); };
    const m = await new Promise(res => { bd.o.onMove = res; }); if (!alive(sid)) return; busy = true;
    const t = new Chess(p.fen); const r = t.move(m); bd.arrows = []; bd.set(t, r, true);
    let good = uciOf(r) === p.best;
    if (!good) { stat("Engine prüft …"); const e = await Engine.eval(t.fen(), 800, sid); if (!alive(sid)) return; const ev = -e.cp;
      good = ev >= p.bestCp - 120 || winPct(ev) >= winPct(p.bestCp) - 8 || ev >= 300; } // jeder klar gute Zug zählt
    if (good) { p.ok = (p.ok || 0) + 1; addXP(6, null); onboard("train"); if (p.ok >= 2) { S.patzer.shift(); toast("Patzer erledigt!"); } else S.patzer.push(S.patzer.shift()); }
    else { p.ok = 0; S.patzer.push(S.patzer.shift()); const u = uciMove(p.best); bd.arrows = [...red, [u.from, u.to, "g"]]; bd.drawArrows(); }
    save(); say(good ? "Sehr gut, das ist besser!" : `Noch nicht. Besser war ${deSan(new Chess(p.fen).move(uciMove(p.best)).san)}.`, good ? "ok" : "bad");
    $("#xCtl").innerHTML = `<button class="btn pri" id="mpN">Weiter</button>`; $("#mpN").onclick = loop;
  };
  loop();
}, "patzer");
