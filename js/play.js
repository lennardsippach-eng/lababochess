"use strict";
/* Spielen gegen Bots, Uhr, Partie-Auswertung, Meine Partien, Analysebrett */
const BOTS = [
  ["Pim", 400, "Fängt gerade an und lässt gern Figuren stehen."], ["Lotta", 600, "Kennt die Regeln, übersieht aber vieles."], ["Ben", 800, "Spielt munter drauflos."],
  ["Mira", 1000, "Solide Anfängerin mit Blick für Gabeln."], ["Jonas", 1200, "Vereinsspieler, mag offene Stellungen."], ["Klara", 1400, "Spielt ruhig und positionell."],
  ["Viktor", 1600, "Aggressiv, opfert gern."], ["Selma", 1800, "Starke Taktikerin."], ["Arvid", 2000, "Experte mit gutem Endspiel."],
  ["Nova", 2200, "Meisterniveau, wenig Fehler."], ["Titan", 2600, "Stockfish fast ohne Bremse."],
];
const TCS = [["1+0", "Bullet", 60, 0], ["3+2", "Blitz", 180, 2], ["5+0", "Blitz", 300, 0], ["10+0", "Schnell", 600, 0], ["0", "Ohne Uhr", 0, 0]];
const tcInfo = k => TCS.find(t => t[0] === k) || TCS[4];
const fmtClock = s => s >= 60 ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}` : s >= 10 ? `0:${String(Math.floor(s)).padStart(2, "0")}` : s.toFixed(1);

route("/spielen", el => {
  const b = S.bot;
  if (S.live) return go("/partie");
  el.innerHTML = `<div class="ph"><div class="grow"><h1>Spiele gegen einen Bot</h1><p class="sub">Deine Partie-Elo: <b>${Math.round(S.elo.r)}</b> · ${S.games.length} Partien</p></div>${counters()}</div>
    <a class="card tool" href="#/elo-guesser" style="margin-bottom:16px">${ic("star")}<div><h3>Elo Guesser</h3><p class="sub">Spiel gegen einen unbekannten Bot und erfahre danach, welcher chess.com-Elo deine Partie entspricht.</p></div></a>
    <div class="play"><div class="hide-narrow"><div class="board-wrap" id="pB"></div></div><div class="panel">
      <h3>Gegner</h3><div class="list" id="pBots" style="max-height:330px;overflow:auto">${BOTS.map(([n, e, d]) => `<button class="card tool" data-e="${e}" style="padding:10px 12px;${b.elo === e ? "border-color:var(--ac);background:#3b82f61a" : ""}">${avatarHTML(botAvatar(n, e))}<div><h3 style="font-size:15px">${n} <span class="pill mut">${e}</span></h3><p class="sub">${d}</p></div></button>`).join("")}</div>
      <h3>Bedenkzeit</h3><div class="chips" id="pTc">${TCS.map(t => `<button class="chip${b.tc === t[0] ? " on" : ""}" data-v="${t[0]}">${t[0] === "0" ? t[1] : t[0] + " " + t[1]}</button>`).join("")}</div>
      <h3>Ich spiele</h3><div class="chips" id="pCol">${[["w", "Weiß"], ["r", "Zufall"], ["b", "Schwarz"]].map(([v, t]) => `<button class="chip${b.color === v ? " on" : ""}" data-v="${v}">${t}</button>`).join("")}</div>
      <button class="btn pri big wide" id="pGo">Spielen</button></div></div>`;
  new Board($("#pB"), {flip: b.color === "b", movable: () => false});
  $("#pBots").onclick = e => { const c = e.target.closest("[data-e]"); if (!c) return; b.elo = +c.dataset.e; save(); render(); };
  $("#pTc").onclick = e => { const c = e.target.closest("[data-v]"); if (!c) return; b.tc = c.dataset.v; save(); $$("#pTc .chip").forEach(x => x.classList.toggle("on", x === c)); };
  $("#pCol").onclick = e => { const c = e.target.closest("[data-v]"); if (!c) return; b.color = c.dataset.v; save(); $$("#pCol .chip").forEach(x => x.classList.toggle("on", x === c)); };
  $("#pGo").onclick = () => {
    const bot = BOTS.find(x => x[1] === b.elo) || BOTS[4], tc = tcInfo(b.tc), color = b.color === "r" ? (Math.random() < .5 ? "w" : "b") : b.color;
    S.live = {bot: bot[0], elo: bot[1], tc: tc[0], color, moves: [], clock: {w: tc[2], b: tc[2]}, start: Date.now()}; save(); go("/partie");
  };
}, "spielen");

route("/partie", (el, sid) => {
  const L = S.live; if (!L) return go("/spielen");
  const tc = tcInfo(L.tc), timed = tc[2] > 0, me = L.color, bc = me === "w" ? "b" : "w";
  const g = playLine(L.moves.map(uciMove));
  el.innerHTML = `<div class="play"><div><div class="board-wrap">
      <div class="player" id="gTop">${avatarHTML(botAvatar(L.bot, L.guess ? 0 : L.elo))}<div><b>${esc(L.bot)}</b> <span class="mut small">(${L.guess ? "?" : L.elo})</span><div class="cap" id="capT"></div></div>${timed ? `<div class="clock" id="clk${bc}"></div>` : ""}</div>
      <div id="gB"></div>
      <div class="player">${avatarHTML()}<div><b>${esc(S.name)}</b> <span class="mut small">(${Math.round(S.elo.r)})</span><div class="cap" id="capB"></div></div>${timed ? `<div class="clock" id="clk${me}"></div>` : ""}</div>
      <div class="under"><button class="ib" id="vFirst" aria-label="Zum Anfang">${ic("first")}</button><button class="ib" id="vPrev" aria-label="Zug zurück ansehen">${ic("prev")}</button><button class="ib" id="vNext" aria-label="Zug vor">${ic("next")}</button><button class="ib" id="vLast" aria-label="Zur aktuellen Stellung">${ic("last")}</button></div></div></div>
    <div class="panel"><div class="status" id="gSt"></div><div class="mut small" id="gOp"></div><div class="moves" id="gMv"></div>
      <div class="row" style="flex-wrap:wrap"><button class="btn" id="gFlip" aria-label="Brett drehen">${ic("flip")}</button><button class="btn" id="gDraw">Remis anbieten</button><button class="btn danger" id="gRes">Aufgeben</button></div></div></div>`;
  let over = false, thinking = false, last = Date.now(), tick = null, view = null;
  const bd = new Board($("#gB"), {flip: me === "b", game: g, side: me, movable: () => !over && g.turn() === me && !thinking && view === null, onMove: m => { const r = g.move(m); if (!r) return; moved(r); }});
  bd.last = g.history({verbose: true}).pop() || null; bd.render();
  function caps() {
    const cnt = {w: {}, b: {}}; for (const row of g.board()) for (const p of row) if (p) cnt[p.color][p.type] = (cnt[p.color][p.type] || 0) + 1;
    const full = {p: 8, n: 2, b: 2, r: 2, q: 1}; let mat = {w: 0, b: 0};
    const lost = c => Object.keys(full).map(t => { const n = Math.max(0, full[t] - (cnt[c][t] || 0)); mat[c === "w" ? "b" : "w"] += n * VAL[t]; return n ? `${PNAME[t].slice(0, 1)}×${n}` : ""; }).filter(Boolean).join(" ");
    const lb = lost(bc), lw = lost(me); const d = mat[me] - mat[bc];
    $("#capB").textContent = lb + (d > 0 ? ` +${d}` : ""); $("#capT").textContent = lw + (d < 0 ? ` +${-d}` : "");
  }
  function ui() {
    const h = g.history(); $("#gMv").innerHTML = movesHTML(h, h.length); $("#gMv").scrollTop = 1e6;
    const e = ecoName(g); $("#gOp").textContent = e ? `${e.eco} · ${e.name}` : "";
    if (!over) $("#gSt").textContent = g.turn() === me ? "Dein Zug" + (g.in_check() ? " · Schach!" : "") : `${L.bot} denkt …`;
    caps(); clocks();
  }
  function clocks() { if (!timed) return; for (const c of ["w", "b"]) { const t = $("#clk" + c); if (!t) continue; const run = !over && g.turn() === c; let v = L.clock[c] - (run ? (Date.now() - last) / 1000 : 0); v = Math.max(0, v); t.textContent = fmtClock(v); t.className = "clock" + (run ? " run" : "") + (v < 20 && run ? " low" : ""); if (run && v <= 0) flag(c); } }
  function flag(c) { if (over) return; L.clock[c] = 0; const other = new Chess(g.fen()); finish(c === me ? "l" : "w", "Zeit abgelaufen"); }
  function spend() { if (!timed) return; const c = g.turn() === "w" ? "b" : "w"; L.clock[c] = Math.max(0, L.clock[c] - (Date.now() - last) / 1000) + tc[3]; last = Date.now(); }
  function moved(r) {
    spend(); L.moves.push(uciOf(r)); save(); view = null; bd.set(g, r, true); ui();
    if (checkEnd()) return; if (g.turn() !== me) botTurn();
  }
  function checkEnd() {
    if (g.in_checkmate()) { finish(g.turn() === me ? "l" : "w", "Schachmatt"); return true; }
    if (g.in_stalemate()) { finish("d", "Patt"); return true; }
    if (g.in_threefold_repetition()) { finish("d", "Stellungswiederholung"); return true; }
    if (g.insufficient_material()) { finish("d", "Zu wenig Material"); return true; }
    if (g.in_draw()) { finish("d", "50-Züge-Regel"); return true; }
    return false;
  }
  async function botTurn() {
    thinking = true; ui();
    const left = timed ? L.clock[bc] : 999; const mt = timed ? clamp(left / 40 * 1000, 150, 2500) : undefined;
    const u = await botMove(g.fen(), L.elo, {token: sid, movetime: mt, minDelay: timed ? 200 : 500});
    if (!alive(sid) || over) return; thinking = false;
    const r = u && g.move(uciMove(u)); if (r) moved(r);
  }
  function finish(res, why) {
    if (over) return; over = true; clearInterval(tick);
    const score = res === "w" ? 1 : res === "d" ? .5 : 0, before = S.elo.r;
    if (!L.guess) S.elo.r = clamp(S.elo.r + 32 * (score - eloExp(S.elo.r, L.elo)), 100, 3000); if (!L.guess) { S.elo.n++; S.elo.hist.push([today(), Math.round(S.elo.r)]); if (S.elo.hist.length > 300) S.elo.hist.shift(); }
    const e = ecoName(g);
    const rec = {id: Date.now().toString(36), ts: Date.now(), bot: L.bot, elo: L.elo, color: me, tc: L.tc, res, why, moves: L.moves.slice(), opening: e ? e.name : "", eco: e ? e.eco : "", acc: null, myElo: Math.round(S.elo.r), dElo: Math.round(S.elo.r - before), guess: !!L.guess, realBot: L.realBot};
    S.games.unshift(rec); if (S.games.length > 60) S.games.pop(); S.live = null; save();
    onboard("train"); addXP(res === "w" ? 25 : res === "d" ? 12 : 6, res === "w" ? "Sieg" : null);
    if (res === "w") { confetti(); achieve("beat" + L.elo, `${L.bot} (${L.elo}) besiegt`, Math.round(L.elo / 100)); }
    ui(); $("#gSt").innerHTML = `<span class="${res === "w" ? "ok" : res === "l" ? "bad" : ""}">${res === "w" ? "Gewonnen" : res === "l" ? "Verloren" : "Remis"} · ${why}</span>`;
    if (L.guess) return go("/elo-guesser/" + rec.id);
    const b = openModal(`<div class="intro"><div class="hero-ic">${ic(res === "w" ? "trophy" : res === "l" ? "flag" : "hand")}</div><h2>${res === "w" ? "Gewonnen!" : res === "l" ? "Verloren" : "Remis"}</h2><p class="mut">${why} · Elo ${Math.round(S.elo.r)} (${rec.dElo >= 0 ? "+" : ""}${rec.dElo})</p>
      <div class="col" style="margin-top:16px"><a class="btn pri big" href="#/partie/${rec.id}">Partie analysieren</a><button class="btn" id="mAgain">Revanche</button><a class="btn ghost" href="#/spielen">Neuer Gegner</a></div></div>`);
    $("#mAgain", b).onclick = () => { const tcI = tcInfo(L.tc); S.live = {bot: L.bot, elo: L.elo, tc: L.tc, color: me === "w" ? "b" : "w", moves: [], clock: {w: tcI[2], b: tcI[2]}, start: Date.now()}; save(); closeModal(); render(); };
    $("#gRes").disabled = $("#gDraw").disabled = true;
  }
  $("#gFlip").onclick = () => { bd.flip = !bd.flip; bd.render(); };
  $("#gRes").onclick = async () => { if (await confirmBox("Wirklich aufgeben?", "Aufgeben")) finish("l", "Aufgegeben"); };
  $("#gDraw").onclick = async () => {
    if (over || g.history().length < 20) return toast(`${L.bot} lehnt ab: zu früh.`);
    const r = await Engine.eval(g.fen(), 500, sid); if (!alive(sid)) return; const ev = g.turn() === bc ? r.cp : -r.cp;
    if (Math.abs(ev) < 60 || ev < -150) finish("d", "Remis vereinbart"); else toast(`${L.bot} lehnt das Remis ab.`);
  };
  // Blättern: nur ansehen, gezogen wird in der aktuellen Stellung
  const showAt = n => { const h = g.history({verbose: true}); n = clamp(n, 0, h.length);
    if (n >= h.length) { view = null; bd.set(g, h[h.length - 1] || null); }
    else { view = n; const t = new Chess(); let lm = null; for (let i = 0; i < n; i++) lm = t.move(h[i]); bd.set(t, lm); }
    const hs = g.history(); $("#gMv").innerHTML = movesHTML(hs, view ?? hs.length); };
  $("#vFirst").onclick = () => showAt(0); $("#vPrev").onclick = () => showAt((view ?? g.history().length) - 1);
  $("#vNext").onclick = () => showAt((view ?? g.history().length) + 1); $("#vLast").onclick = () => showAt(1e9);
  $("#gMv").onclick = e => { const b = e.target.closest("button"); if (b) showAt(+b.dataset.i); };
  const key = e => { if (e.target.tagName === "INPUT" || !$("#modal").hidden) return; const f = {ArrowLeft: "#vPrev", ArrowRight: "#vNext", ArrowUp: "#vFirst", ArrowDown: "#vLast"}[e.key]; if (f) { e.preventDefault(); $(f).click(); } };
  addEventListener("keydown", key);
  if (timed) tick = setInterval(() => { if (!alive(sid)) return clearInterval(tick); clocks(); }, 100);
  ui();
  if (!checkEnd() && g.turn() !== me) botTurn();
  return () => { clearInterval(tick); removeEventListener("keydown", key); if (S.live && timed) { spend(); save(); } };
}, "spielen");

/* ---------- Auswertung ---------- */
const CLS = {brill: ["Brillant", "#22d3ee", "!!"], great: ["Großartig", "#60a5fa", "!"], best: ["Bester Zug", "#34d399", "★"], book: ["Buch", "#c8a97e", "≡"], exc: ["Exzellent", "#4ade80", "✓"],
  good: ["Gut", "#93c5fd", ""], inacc: ["Ungenau", "#fbbf24", "?!"], mist: ["Fehler", "#fb923c", "?"], blun: ["Patzer", "#f43f5e", "??"]};
const BAD = ["inacc", "mist", "blun"];
// Opfer: die gezogene Figur kann geschlagen werden und man verliert dabei Material
function isSacrifice(fen, r) {
  if (r.piece === "p" || r.piece === "k") return false;
  const t = new Chess(fen); t.move(r); const caps = t.moves({verbose: true}).filter(m => m.to === r.to && m.captured);
  if (!caps.length) return false;
  const low = caps.reduce((a, m) => VAL[m.piece] < VAL[a.piece] ? m : a), gain = r.captured ? VAL[r.captured] : 0;
  if (VAL[low.piece] < VAL[r.piece]) return VAL[r.piece] - gain - VAL[low.piece] >= 2;
  t.move(low); const back = t.moves({verbose: true}).some(m => m.to === r.to && m.captured);
  return !back && VAL[r.piece] - gain >= 2;
}
// Einstufung aus fertigen Engine-Werten (milder als vorher, wie bei chess.com)
function classify(rec) {
  const g = new Chess(), fens = [g.fen()], mv = [];
  for (const u of rec.moves) { mv.push(g.move(uciMove(u))); fens.push(g.fen()); }
  const cls = [], accs = {w: [], b: []}, counts = {w: {}, b: {}}, cpW = rec.cpW, best = rec.best;
  for (let i = 0; i < rec.moves.length; i++) {
    const c = fens[i].split(" ")[1], sg = c === "w" ? 1 : -1;
    const before = winPct(sg * cpW[i]), after = winPct(sg * cpW[i + 1]), drop = before - after, cpLoss = sg * (cpW[i] - cpW[i + 1]);
    let k;
    if (i < 24 && drop < 10 && ECO[posKey(fens[i + 1])]) k = "book"; // Eröffnungstheorie zuerst, wie bei chess.com
    else if (rec.moves[i] === best[i]) {
      if (isSacrifice(fens[i], mv[i]) && after >= 50 && before < 97) k = "brill";
      else if (i > 0 && ["mist", "blun"].includes(cls[i - 1])) k = "great"; // Fehler des Gegners bestraft
      else k = "best";
    } else k = drop < 2 ? "exc" : drop < 6 ? "good" : drop < 12 ? "inacc" : drop < 22 ? "mist" : "blun";
    if (BAD.includes(k) && cpLoss < 40) k = "good";                       // Messrauschen der Engine
    if (["mist", "blun"].includes(k) && (after >= 85 || before <= 15)) k = "inacc"; // Ergebnis ändert sich nicht
    cls.push(k); accs[c].push(moveAcc(before, after)); counts[c][k] = (counts[c][k] || 0) + 1;
  }
  // Meine Patzer: nur echte Patzer aus nicht schon verlorenen Stellungen
  S.patzer = S.patzer.filter(p => p.gid !== rec.id);
  for (let i = 0; i < rec.moves.length; i++) {
    const c = fens[i].split(" ")[1], sg = c === "w" ? 1 : -1;
    if (c !== rec.color || cls[i] !== "blun" || !best[i] || winPct(sg * cpW[i]) < 30) continue;
    if (!S.patzer.some(p => p.fen === fens[i])) S.patzer.push({fen: fens[i], side: c, played: mv[i].san, best: best[i], bestCp: sg * cpW[i], opp: rec.realBot || rec.bot, ts: rec.ts, gid: rec.id});
  }
  if (S.patzer.length > 60) S.patzer = S.patzer.slice(-60);
  const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
  rec.acc = {w: Math.round(avg(accs.w) * 10) / 10, b: Math.round(avg(accs.b) * 10) / 10}; rec.cls = cls; rec.counts = counts; rec.av = 2;
}
// Ältere Analysen mit den neuen, milderen Regeln neu einstufen (ohne Engine)
function reclassifyAll() { let n = 0; for (const r of S.games) if (r.cpW && r.av !== 2) { classify(r); n++; } if (n) save(); }
async function analyseGame(rec, onProg, sid) {
  const g = new Chess(), fens = [g.fen()];
  for (const u of rec.moves) { g.move(uciMove(u)); fens.push(g.fen()); }
  const cpW = [], best = [];
  for (let i = 0; i < fens.length; i++) {
    if (!alive(sid)) return false;
    const r = await Engine.run(fens[i], "movetime " + (Engine.kind === "asm" ? 500 : 380), {});
    const turn = fens[i].split(" ")[1]; const cp = clamp(r.cp, -1500, 1500);
    cpW.push(turn === "w" ? cp : -cp); best.push(r.best); onProg && onProg(i + 1, fens.length);
  }
  rec.cpW = cpW; rec.best = best; classify(rec); save();
  return true;
}
async function reviewGame(el, sid, id, jump) {
  const rec = S.games.find(x => x.id === id); if (!rec) return go("/partien");
  const head = () => `<div class="ph">${backBtn("#/partien")}<div class="grow"><h1>${rec.res === "w" ? "Sieg" : rec.res === "l" ? "Niederlage" : "Remis"} gegen ${esc(rec.realBot || rec.bot)}</h1><p class="sub">${rec.why} · ${tcInfo(rec.tc)[0] === "0" ? "Ohne Uhr" : rec.tc} · ${esc(rec.opening || "")} · ${ago(rec.ts)}</p></div>${counters()}</div>`;
  if (rec.acc && rec.av !== 2 && rec.cpW) classify(rec);
  if (!rec.acc) {
    el.innerHTML = head() + `<div class="card" style="max-width:520px"><h3>Partie wird analysiert …</h3><p class="mut">Stockfish prüft jeden Zug.</p><div class="bar" style="margin-top:12px"><i id="anP" style="width:0"></i></div></div>`;
    const ok = await analyseGame(rec, (a, b) => { const p = $("#anP"); if (p) p.style.width = pct(a, b) + "%"; }, sid);
    if (!ok || !alive(sid)) return; renderNav();
  }
  const me = rec.color, opp = me === "w" ? "b" : "w";
  let ptr = rec.moves.length; const g0 = new Chess(); const hist = []; const fens = [g0.fen()]; for (const u of rec.moves) { hist.push(g0.move(uciMove(u)).san); fens.push(g0.fen()); }
  const row = (c, name) => `<div class="card" style="padding:14px"><div class="row">${c === me ? avatarHTML() : avatarHTML(botAvatar(rec.bot, rec.elo))}<div class="grow" style="flex:1"><b>${esc(name)}</b><div class="mut small">${c === "w" ? "Weiß" : "Schwarz"}</div></div><div style="text-align:right"><span class="mut small">Genauigkeit</span><div class="num">${rec.acc[c]}%</div></div></div>
    <div class="row clsrow" style="flex-wrap:wrap;gap:6px;margin-top:10px">${Object.keys(CLS).map(k => { const n = rec.counts[c][k] || 0; return `<button class="pill cls" data-c="${c}" data-k="${k}" ${n ? "" : "disabled"} style="background:${CLS[k][1]}22;color:${CLS[k][1]}" title="${n ? "Zu diesen Zügen springen" : ""}">${CLS[k][2] ? CLS[k][2] + " " : ""}${CLS[k][0]} ${n}</button>`; }).join("")}</div></div>`;
  el.innerHTML = head() + `<div class="play"><div><div class="board-wrap"><div style="display:flex;gap:8px"><div class="evalbar" id="rEv"><i></i></div><div id="rB" style="flex:1"></div></div>${navBar("r")}</div></div>
    <div class="col">${row(me, S.name)}${row(opp, (rec.realBot || rec.bot) + " (" + rec.elo + ")")}
    <div class="card" style="padding:10px">${lineChart(rec.cpW.map(v => clamp(v, -800, 800)), {color: "#7cb4ff"})}</div>
    <div class="panel"><div class="status" id="rSt"></div><div class="moves" id="rMv"></div><div class="row" style="flex-wrap:wrap"><button class="btn" id="rAn">${ic("scope")} Im Analysebrett öffnen</button><button class="btn" id="rPgn">${ic("copy")} PGN kopieren</button></div></div></div></div>`;
  const bd = new Board($("#rB"), {flip: me === "b", movable: () => false});
  const marks = {}; rec.cls.forEach((k, i) => { if (CLS[k][2]) marks[i] = `<span class="q" style="color:${CLS[k][1]}">${CLS[k][2]}</span>`; });
  function draw() {
    const g = new Chess(fens[ptr]); const lastMv = ptr ? new Chess(fens[ptr - 1]).move(uciMove(rec.moves[ptr - 1])) : null;
    bd.badges = []; bd.arrows = [];
    if (ptr) { const k = rec.cls[ptr - 1]; if (k !== "good") bd.badges = [[lastMv.to, CLS[k][2] || "✓", CLS[k][1]]];
      if (BAD.includes(k) && rec.best[ptr - 1]) { const u = uciMove(rec.best[ptr - 1]); bd.arrows = [[u.from, u.to, "g"]]; } }
    bd.set(g, lastMv); bd.arrows = bd.arrows; bd.drawArrows();
    $("#rMv").innerHTML = movesHTML(hist, ptr, marks);
    const cp = rec.cpW[ptr]; const wp = winPct(cp); $("#rEv i").style.height = (100 - wp) + "%";
    let t = `Bewertung ${fmtEval(cp)}`; if (ptr) { const k = rec.cls[ptr - 1]; t = `${deSan(hist[ptr - 1])}: ${CLS[k][0]} · ${t}`; if (BAD.includes(k) && rec.best[ptr - 1]) t += ` · besser ${deSan(new Chess(fens[ptr - 1]).move(uciMove(rec.best[ptr - 1])).san)}`; }
    $("#rSt").textContent = t;
  }
  $("#rMv").onclick = e => { const b = e.target.closest("button"); if (b) { ptr = +b.dataset.i; draw(); } };
  // Klick auf eine Kategorie: zum nächsten Zug dieser Art springen
  const colorOf = i => i % 2 === 0 ? "w" : "b";
  const jumpTo = (c, k) => { const idx = rec.cls.map((x, i) => i).filter(i => rec.cls[i] === k && colorOf(i) === c); if (!idx.length) return;
    const nx = idx.find(i => i + 1 > ptr) ?? idx[0]; ptr = nx + 1; draw(); $$(".cls").forEach(b => b.classList.toggle("on", b.dataset.c === c && b.dataset.k === k));
    $("#rSt").textContent += ` · ${idx.indexOf(nx) + 1} von ${idx.length}`; };
  $$(".cls").forEach(b => b.onclick = () => jumpTo(b.dataset.c, b.dataset.k));
  $("#rFirst").onclick = () => { ptr = 0; draw(); }; $("#rPrev").onclick = () => { ptr = Math.max(0, ptr - 1); draw(); };
  $("#rNext").onclick = () => { ptr = Math.min(hist.length, ptr + 1); draw(); }; $("#rLast").onclick = () => { ptr = hist.length; draw(); };
  $("#rFlip").onclick = () => { bd.flip = !bd.flip; draw(); }; wirePen($("#rPen"), bd);
  $("#rAn").onclick = () => { S._an = {moves: hist.slice()}; go("/analyse"); };
  $("#rPgn").onclick = () => copyPgn(hist, {White: me === "w" ? S.name : rec.bot, Black: me === "b" ? S.name : rec.bot, Result: rec.res === "d" ? "1/2-1/2" : (rec.res === "w") === (me === "w") ? "1-0" : "0-1"});
  const key = e => { if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return; const f = {ArrowLeft: "#rPrev", ArrowRight: "#rNext", ArrowUp: "#rFirst", ArrowDown: "#rLast"}[e.key]; if (f) { e.preventDefault(); $(f).click(); } };
  addEventListener("keydown", key); draw(); if (jump) jumpTo(me, jump);
  return () => removeEventListener("keydown", key);
}
route("/partie/:id", (el, sid, id) => reviewGame(el, sid, id), "partien");
route("/partie/:id/:k", (el, sid, id, k) => reviewGame(el, sid, id, k), "partien");
async function copyPgn(hist, tags = {}) {
  const g = new Chess(); hist.forEach(m => g.move(m)); for (const k in tags) g.header(k, tags[k]);
  try { await navigator.clipboard.writeText(g.pgn()); toast("PGN kopiert"); } catch (e) { toast("Kopieren nicht erlaubt"); }
}

/* ---------- Meine Partien ---------- */
const gameRow = r => `<a class="card game-row" href="#/partie/${r.id}"><span class="res ${r.res}">${r.res === "w" ? "Sieg" : r.res === "l" ? "Niederlage" : "Remis"}</span>
  <div class="row" style="gap:10px">${avatarHTML(botAvatar(r.bot, r.elo))}<div><b>${esc(r.bot)}</b> <span class="mut small">${r.elo}</span><div class="mut small">${tcInfo(r.tc)[1]} · ${ago(r.ts)}${r.opening ? " · " + esc(r.opening) : ""}</div></div></div>
  <div style="text-align:right"><span class="mut small">GENAUIGKEIT</span><div><b>${r.acc ? r.acc[r.color] + "%" : "–"}</b></div></div></a>`;
route("/partien", el => {
  const w = S.games.filter(g => g.res === "w").length, d = S.games.filter(g => g.res === "d").length, l = S.games.length - w - d;
  el.innerHTML = `<div class="ph"><div class="grow"><h1>Meine Partien</h1><p class="sub">${S.games.length} Partien · ${w} Siege · ${d} Remis · ${l} Niederlagen · Elo ${Math.round(S.elo.r)}</p></div>${counters()}</div>
    ${S.live ? `<a class="card tool" href="#/partie" style="margin-bottom:14px;border-color:var(--ac)"><span class="ic-tile">${ic("play")}</span><div><h3>Laufende Partie gegen ${esc(S.live.bot)}</h3><p class="sub">Fortsetzen</p></div></a>` : ""}
    <div class="list">${S.games.map(gameRow).join("") || `<div class="card"><p class="mut">Noch keine Partien.</p><a class="btn pri" href="#/spielen">Jetzt spielen</a></div>`}</div>`;
}, "partien");

/* ---------- Analysebrett (auch freies Spiel für beide Seiten) ---------- */
route("/analyse", (el, sid) => {
  const A = S._an || {moves: []}; let hist = A.moves || [], ptr = hist.length, flip = false, eng = A.eng !== false; S._an = null;
  let startFen = A.fen || null;
  el.innerHTML = `<div class="ph"><div class="grow"><h1>Analysebrett</h1><p class="sub">Zieh für beide Seiten. Rechtsklick oder Stift zeichnet Pfeile und markiert Felder. Pfeiltasten blättern.</p></div>${counters()}</div>
   <div class="play"><div><div class="board-wrap"><div style="display:flex;gap:8px"><div class="evalbar" id="aEv"><i style="height:50%"></i></div><div id="aB" style="flex:1"></div></div>${navBar("a")}</div></div>
   <div class="panel"><div class="row" style="justify-content:space-between"><b>Stockfish</b><button class="chip${eng ? " on" : ""}" id="aEng">${eng ? "An" : "Aus"}</button></div>
     <div id="aLine" class="mut small" style="min-height:2.6em"></div><div class="status" id="aSt"></div><div class="mut small" id="aOp"></div><div class="moves" id="aMv"></div>
     <div class="row" style="flex-wrap:wrap"><button class="btn" id="aNew">Neue Partie</button><button class="btn" id="aPgn">${ic("copy")} PGN</button><button class="btn" id="aImp">${ic("ul")} FEN/PGN laden</button><button class="btn" id="aPlay">${ic("sword")} Gegen Bot weiterspielen</button></div></div></div>`;
  const gameAt = n => { const g = startFen ? new Chess(startFen) : new Chess(); for (let i = 0; i < n; i++) g.move(hist[i]); return g; };
  const bd = new Board($("#aB"), {flip, onMove: m => { const g = gameAt(ptr); const r = g.move(m); if (!r) return; hist = hist.slice(0, ptr); hist.push(r.san); ptr++; draw(true); }});
  let anaT = 0;
  function draw(anim) {
    const g = gameAt(ptr); bd.flip = flip; bd.set(g, g.history({verbose: true}).pop(), anim);
    $("#aMv").innerHTML = movesHTML(hist, ptr); const on = $("#aMv .on"); if (on) on.scrollIntoView({block: "nearest"});
    let st = (g.turn() === "w" ? "Weiß" : "Schwarz") + " am Zug";
    if (g.in_checkmate()) st = "Schachmatt · " + (g.turn() === "w" ? "Schwarz" : "Weiß") + " gewinnt"; else if (g.in_stalemate()) st = "Patt · Remis"; else if (g.in_draw()) st = "Remis"; else if (g.in_check()) st += " · Schach";
    $("#aSt").textContent = st; const e = startFen ? null : ecoName(g); $("#aOp").textContent = e ? `${e.eco} · ${e.name}` : "";
    clearTimeout(anaT); Engine.stop(); $("#aLine").textContent = eng ? "Rechnet …" : "";
    if (eng && !g.game_over()) anaT = setTimeout(() => analyse(g), 150);
    else if (g.in_checkmate()) setBar(g.turn() === "w" ? -10000 : 10000, null);
  }
  function setBar(cpW, mate) { const wp = winPct(cpW); $("#aEv i").style.height = (100 - wp) + "%"; }
  async function analyse(g) {
    const fen = g.fen(), my = ++anaSeq;
    await Engine.run(fen, "depth 18", {token: sid, onInfo: r => {
      if (my !== anaSeq || !alive(sid)) return;
      const cpW = g.turn() === "w" ? r.cp : -r.cp; setBar(cpW);
      const pv = []; const c = new Chess(fen); for (const u of r.pv.slice(0, 8)) { const m = c.move(uciMove(u)); if (!m) break; pv.push(deSan(m.san)); }
      $("#aLine").innerHTML = `<b style="color:var(--ink);font-size:16px">${fmtEval(cpW, r.mate != null ? (g.turn() === "w" ? r.mate : -r.mate) : null)}</b> · Tiefe ${r.depth}<br>${esc(pv.join(" "))}`;
      if (r.pv[0]) { const u = uciMove(r.pv[0]); bd.arrows = [[u.from, u.to]]; bd.drawArrows(); }
    }});
  }
  let anaSeq = 0;
  $("#aMv").onclick = e => { const b = e.target.closest("button"); if (b) { ptr = +b.dataset.i; draw(); } };
  $("#aFirst").onclick = () => { ptr = 0; draw(); }; $("#aPrev").onclick = () => { ptr = Math.max(0, ptr - 1); draw(); };
  $("#aNext").onclick = () => { ptr = Math.min(hist.length, ptr + 1); draw(true); }; $("#aLast").onclick = () => { ptr = hist.length; draw(); };
  $("#aFlip").onclick = () => { flip = !flip; draw(); }; wirePen($("#aPen"), bd);
  $("#aEng").onclick = () => { eng = !eng; $("#aEng").textContent = eng ? "An" : "Aus"; $("#aEng").classList.toggle("on", eng); if (!eng) { anaSeq++; Engine.stop(); bd.arrows = []; bd.drawArrows(); } draw(); };
  $("#aNew").onclick = () => { hist = []; ptr = 0; startFen = null; draw(); };
  $("#aPgn").onclick = () => copyPgn(hist.slice(0, hist.length));
  $("#aPlay").onclick = () => { const g = gameAt(ptr); if (g.game_over()) return toast("Die Partie ist schon vorbei."); if (startFen) return toast("Weiterspielen geht nur ab der Grundstellung.");
    const tc = tcInfo("0"); S.live = {bot: "Jonas", elo: S.bot.elo || 1200, tc: "0", color: g.turn(), moves: g.history({verbose: true}).map(uciOf), clock: {w: 0, b: 0}, start: Date.now()}; const bot = BOTS.find(b => b[1] === S.live.elo); if (bot) S.live.bot = bot[0]; save(); go("/partie"); };
  $("#aImp").onclick = () => {
    const b = openModal(`<h2 style="margin-bottom:12px">Stellung oder Partie laden</h2><textarea id="impT" rows="5" style="width:100%" placeholder="FEN oder PGN einfügen" autofocus></textarea><div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-mclose>Abbrechen</button><button class="btn pri" id="impOk">Laden</button></div>`, {wide: true});
    $("#impOk", b).onclick = () => { const t = $("#impT", b).value.trim(); const c = new Chess();
      if (t.split("/").length === 8 && c.load(t)) { startFen = c.fen(); hist = []; ptr = 0; closeModal(); draw(); return; }
      if (c.load_pgn(t)) { startFen = null; hist = c.history(); ptr = hist.length; closeModal(); draw(); return; }
      toast("Das konnte ich nicht lesen."); };
  };
  const key = e => { if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA" || !$("#modal").hidden) return; const f = {ArrowLeft: "#aPrev", ArrowRight: "#aNext", ArrowUp: "#aFirst", ArrowDown: "#aLast"}[e.key]; if (f) { e.preventDefault(); $(f).click(); } };
  addEventListener("keydown", key); draw();
  return () => { removeEventListener("keydown", key); clearTimeout(anaT); anaSeq++; };
}, "analyse");

/* ---------- Elo Guesser: nach der Partie schätzt Stockfish deine Elo ---------- */
// Durchschnittlicher Centipawn-Verlust → ungefähre chess.com-Elo (grobe Erfahrungswerte)
const ACPL_ELO = [[5, 2800], [12, 2500], [20, 2250], [30, 2000], [42, 1750], [55, 1500], [72, 1250], [95, 1000], [130, 750], [180, 500], [260, 300]];
function eloFromAcpl(a) {
  if (a <= ACPL_ELO[0][0]) return ACPL_ELO[0][1];
  for (let i = 1; i < ACPL_ELO.length; i++) { const [x1, y1] = ACPL_ELO[i - 1], [x2, y2] = ACPL_ELO[i]; if (a <= x2) return y1 + (y2 - y1) * (a - x1) / (x2 - x1); }
  return ACPL_ELO[ACPL_ELO.length - 1][1];
}
// Bedenkzeit: in schnellen Partien sind mehr Fehler normal, ohne Uhr wird strenger bewertet
function tcKind(tc) {
  const [m, inc] = String(tc).split("+").map(Number); if (!m) return {name: "Ohne Uhr", label: "Schnellschach", f: 1.15};
  const est = m * 60 + 40 * (inc || 0); // geschätzte Sekunden pro Spieler wie bei chess.com
  return est < 180 ? {name: "Bullet", label: "Bullet", f: 0.55} : est < 600 ? {name: "Blitz", label: "Blitz", f: 0.75} : {name: "Schnellschach", label: "Schnellschach", f: 1};
}
function guessElo(rec) {
  const me = rec.color, sg = me === "w" ? 1 : -1, loss = [];
  for (let i = 0; i < rec.moves.length; i++) if ((i % 2 === 0 ? "w" : "b") === me) loss.push(clamp(sg * (rec.cpW[i] - rec.cpW[i + 1]), 0, 500)); // Ausreißer gedeckelt
  const acpl = loss.length ? loss.reduce((a, b) => a + b, 0) / loss.length : 100, kind = tcKind(rec.tc);
  let elo = eloFromAcpl(acpl * kind.f);
  if (rec.res === "w") elo = Math.max(elo, rec.elo - 150); else if (rec.res === "l") elo = Math.min(elo, rec.elo + 250); // Ergebnis zählt leicht mit
  elo = Math.round(clamp(elo, 100, 2900) / 25) * 25;
  const spread = loss.length < 12 ? 300 : loss.length < 25 ? 200 : 150;
  return {elo, lo: Math.max(100, elo - spread), hi: elo + spread, acpl: Math.round(acpl), n: loss.length, kind};
}
route("/elo-guesser", el => {
  if (S.live) return go("/partie");
  const h = S.guessHist || [], last = h.slice(-5);
  const avg = last.length ? Math.round(last.reduce((a, x) => a + x.elo, 0) / last.length / 25) * 25 : null;
  const tc = S.guessTc || "10+0";
  el.innerHTML = `<div class="ph">${backBtn("#/spielen")}<div class="grow"><h1>Elo Guesser</h1><p class="sub">Spiel eine ganze Partie gegen einen unbekannten Bot. Danach prüft Stockfish jeden Zug und schätzt, welcher chess.com-Elo dein Spiel entspricht.</p></div>${counters()}</div>
    <div class="g2"><div class="card"><h3>Neue Partie</h3><p class="mut small" style="margin:6px 0 12px">Gegner und Farbe werden zufällig gewählt. Wer der Bot war, erfährst du erst am Ende. Die Bewertung passt sich der Bedenkzeit an: Bullet milder, ohne Uhr strenger.</p>
      <div class="mut small">Bedenkzeit</div><div class="chips" id="eTc" style="margin:8px 0 18px">${TCS.map(t => `<button class="chip${tc === t[0] ? " on" : ""}" data-v="${t[0]}">${t[0] === "0" ? t[1] : t[0] + " " + t[1]}</button>`).join("")}</div>
      <button class="btn pri big wide" id="eGo">Partie starten</button></div>
    <div class="card"><h3>Deine Schätzungen</h3>${avg ? `<div class="num" style="margin:8px 0">${avg}</div><p class="mut small">Schnitt der letzten ${last.length} Partien</p>` : `<p class="mut" style="margin-top:8px">Noch keine Partie gespielt.</p>`}
      <div class="list" style="margin-top:12px">${h.slice(-8).reverse().map(x => `<a class="kv" href="#/elo-guesser/${x.id}"><span>${new Date(x.ts).toLocaleDateString("de-DE")} · ${x.kind || ""} · ${x.res === "w" ? "Sieg" : x.res === "l" ? "Niederlage" : "Remis"}</span><b>${x.elo}</b></a>`).join("")}</div></div></div>`;
  $("#eTc").onclick = e => { const c = e.target.closest("[data-v]"); if (!c) return; S.guessTc = c.dataset.v; save(); $$("#eTc .chip").forEach(x => x.classList.toggle("on", x === c)); };
  $("#eGo").onclick = () => {
    const bot = pick(BOTS.filter(b => b[1] >= 600 && b[1] <= 2200)), t = tcInfo(S.guessTc || "10+0"), color = Math.random() < .5 ? "w" : "b";
    S.live = {bot: "Unbekannter Bot", realBot: bot[0], elo: bot[1], tc: t[0], color, moves: [], clock: {w: t[2], b: t[2]}, start: Date.now(), guess: true}; save(); go("/partie");
  };
}, "guess");
route("/elo-guesser/:id", async (el, sid, id) => {
  const rec = S.games.find(x => x.id === id); if (!rec) return go("/elo-guesser");
  if (!rec.acc) {
    el.innerHTML = `<div class="card big-res" style="max-width:520px;margin:40px auto"><h2>Stockfish bewertet deine Partie …</h2><p class="mut" style="margin:8px 0 14px">Jeder Zug wird geprüft.</p><div class="bar"><i id="eP" style="width:0"></i></div></div>`;
    const ok = await analyseGame(rec, (a, b) => { const p = $("#eP"); if (p) p.style.width = pct(a, b) + "%"; }, sid); if (!ok || !alive(sid)) return;
  }
  if (rec.av !== 2 && rec.cpW) { classify(rec); save(); }
  const r = guessElo(rec), c = (rec.counts && rec.counts[rec.color]) || {};
  if (!rec.guessed) { rec.guessed = r.elo; S.guessHist = (S.guessHist || []).concat({id: rec.id, ts: rec.ts, elo: r.elo, res: rec.res, kind: r.kind.name}).slice(-50); addXP(15, "Elo geschätzt"); save(); }
  el.innerHTML = `<div class="ph">${backBtn("#/elo-guesser")}<div class="grow"><h1>Elo Guesser</h1><p class="sub">${rec.res === "w" ? "Sieg" : rec.res === "l" ? "Niederlage" : "Remis"} · ${esc(rec.why)}${rec.opening ? " · " + esc(rec.opening) : ""}</p></div>${counters()}</div>
    <div class="card big-res" style="max-width:640px;margin:0 auto;text-align:center"><span class="mut small">DU HAST GESPIELT WIE ETWA</span>
      <div class="num" style="font-size:64px;margin:6px 0">${r.elo}</div><p class="mut">chess.com-${r.kind.label}-Elo · wahrscheinlich zwischen ${r.lo} und ${r.hi}</p><p class="mut small" style="margin-top:4px">Bedenkzeit ${rec.tc === "0" ? "ohne Uhr" : rec.tc}: ${r.kind.f < 1 ? "bei so wenig Zeit werden Fehler milder bewertet" : r.kind.f > 1 ? "mit unbegrenzter Zeit wird strenger bewertet" : "normale Bewertung"}.</p>
      <div class="g3" style="margin:20px 0;text-align:left"><div class="card"><span class="mut small">Genauigkeit</span><div class="num">${rec.acc[rec.color]} %</div></div><div class="card"><span class="mut small">Ø Verlust pro Zug</span><div class="num">${r.acpl}</div><span class="mut small">Centipawns</span></div><div class="card"><span class="mut small">Gegner war</span><div class="num" style="font-size:22px">${esc(rec.realBot || rec.bot)}</div><span class="mut small">${rec.elo} Elo</span></div></div>
      <div class="row" style="justify-content:center;flex-wrap:wrap;gap:8px;margin-bottom:16px">${Object.keys(CLS).map(k => c[k] ? `<a class="pill cls" href="#/partie/${rec.id}/${k}" style="background:${CLS[k][1]}22;color:${CLS[k][1]}">${CLS[k][2] ? CLS[k][2] + " " : ""}${CLS[k][0]} ${c[k]}</a>` : "").join("")}</div>
      <p class="mut small">Tippe auf eine Kategorie, um die Züge am Brett zu sehen. Grobe Schätzung aus ${r.n} eigenen Zügen. Je länger die Partie, desto genauer.</p>
      <div class="row" style="justify-content:center;margin-top:18px"><a class="btn" href="#/partie/${rec.id}">Partie ansehen</a><button class="btn pri" id="eAgain">Nochmal spielen</button></div></div>`;
  $("#eAgain").onclick = () => go("/elo-guesser");
}, "guess");
