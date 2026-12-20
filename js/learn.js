"use strict";
/* Kurse, Lernpfad, Übungen, Üben, Wiederholen, Meine Studien */
const OP = Object.fromEntries(OPENINGS.map(o => [o.id, o]));
// Titel eindeutig machen: letzter eigener Zug mit Zugnummer
const lastOwn = (l, side) => { const ms = l.split(" "); let i = ms.length - 1; if (i % 2 !== (side === "w" ? 0 : 1)) i--; return i < 0 ? "" : `${Math.floor(i / 2) + 1}.${side === "b" ? ".." : ""} ${deSan(ms[i])}`; };
for (const o of OPENINGS) for (const e of COURSES[o.id] || []) e.n = `${e.n} · ${lastOwn(e.l, o.s)}`;
// Eine Quelle ist ein Kurs oder eine eigene Studie: {id, name, side, eco, desc, type, ex:[{n,c,l}]}
function source(id) {
  if (id.startsWith("st_")) {
    const s = S.studies.find(x => "st_" + x.id === id); if (!s) return null;
    return {id, name: s.name, side: s.side, eco: "Studie", desc: "Deine eigene Studie.", type: "s", study: s,
      ex: s.lines.map((l, i) => ({n: (s.names?.[i] || nameForLine(l.split(" ")) || "Linie " + (i + 1)) + " · " + lastOwn(l, s.side), c: s.name, l}))};
  }
  const o = OP[id]; if (!o) return null;
  return {id, name: o.n, side: o.s, eco: o.e, desc: o.d, type: o.t, ex: COURSES[id] || [], main: o.l[0]};
}
function nameForLine(ms) { const g = new Chess(); let n = null; for (const m of ms) { if (!g.move(m)) break; const e = ECO[posKey(g.fen())]; if (e) n = e[1]; } return n; }
const prog = id => (S.courses[id] = S.courses[id] || {ex: {}, play: {}, prac: {ok: 0, n: 0}, last: 0});
const exState = (id, i) => (S.courses[id] && S.courses[id].ex[i]) || null;
const learnedCount = src => src.ex.filter((_, i) => exState(src.id, i)).length;
function allSources() { return [...OPENINGS.map(o => source(o.id)), ...S.studies.map(s => source("st_" + s.id))].filter(Boolean); }
function dueList(only) {
  const t = today(), out = [];
  for (const id in S.courses) { if (only && id !== only) continue; const src = source(id); if (!src) continue;
    for (const i in S.courses[id].ex) { const e = S.courses[id].ex[i]; if (e && e.due <= t && src.ex[i]) out.push({id, i: +i, due: e.due}); } }
  return out.sort((a, b) => a.due < b.due ? -1 : 1);
}
function dueCount() { return dueList().length; }
function memoryPct() { let n = 0, ok = 0; const t = today(); for (const id in S.courses) for (const i in S.courses[id].ex) { n++; if (S.courses[id].ex[i].due > t) ok++; } return n ? Math.round(ok / n * 100) : 0; }
function srsLearn(id, i) { const p = prog(id); if (!p.ex[i]) p.ex[i] = {iv: 1, due: addDays(today(), 1), reps: 0, lapses: 0, at: Date.now()}; p.last = i; save(); }
function srsReview(id, i, ok) {
  const e = prog(id).ex[i]; if (!e) return srsLearn(id, i);
  if (ok) { e.iv = Math.min(180, Math.max(2, Math.round(e.iv * (e.lapses ? 2 : 2.6)))); e.reps++; }
  else { e.iv = 1; e.lapses++; }
  e.due = addDays(today(), e.iv); save();
}
const finalFen = moves => playLine(moves).fen();

/* ---------- Kursliste ---------- */
route("/kurse", (el, sid) => {
  const f = S._kf || (S._kf = {side: "", type: "", q: ""});
  const draw = () => {
    const list = OPENINGS.filter(o => (!f.side || o.s === f.side) && (!f.type || o.t === f.type) && (!f.q || (o.n + " " + o.e).toLowerCase().includes(f.q.toLowerCase())));
    const started = OPENINGS.filter(o => S.courses[o.id] && Object.keys(S.courses[o.id].ex).length).sort((a, b) => (S.courses[b.id].updated || 0) - (S.courses[a.id].updated || 0));
    $("#kBody").innerHTML = `${started.length && !f.q ? `<div class="sec"><h2>Weiterlernen</h2></div><div class="carousel">${started.map(courseCard).join("")}</div><div class="sec"><h2>Alle Kurse</h2><span class="mut small">${list.length} Kurse</span></div>` : ""}
      <div class="gA">${list.map(courseCard).join("") || `<p class="empty">Nichts gefunden.</p>`}</div>`;
  };
  el.innerHTML = `<div class="ph"><div class="grow"><h1>Kurse</h1><p class="sub">Eröffnungen und Gambits Schritt für Schritt lernen, üben und wiederholen.</p></div>${counters()}</div>
    <div class="row" style="flex-wrap:wrap;margin-bottom:6px"><div class="tabs" id="kSide">${[["", "Alle"], ["w", "Weiß"], ["b", "Schwarz"]].map(([v, t]) => `<button data-v="${v}" class="${f.side === v ? "on" : ""}">${t}</button>`).join("")}</div>
    <div class="chips" id="kType">${[["", "Alles"], ["o", "Eröffnungen"], ["g", "Gambits"]].map(([v, t]) => `<button class="chip${f.type === v ? " on" : ""}" data-v="${v}">${t}</button>`).join("")}</div>
    <input class="search" id="kQ" type="search" placeholder="Kurs suchen …" aria-label="Kurs suchen" value="${esc(f.q)}"></div><div id="kBody"></div>`;
  $("#kSide").onclick = e => { const b = e.target.closest("button"); if (!b) return; f.side = b.dataset.v; $$("#kSide button").forEach(x => x.classList.toggle("on", x === b)); draw(); };
  $("#kType").onclick = e => { const b = e.target.closest("button"); if (!b) return; f.type = b.dataset.v; $$("#kType button").forEach(x => x.classList.toggle("on", x === b)); draw(); };
  $("#kQ").oninput = e => { f.q = e.target.value; draw(); };
  draw();
}, "kurse");
function courseCard(o) {
  const src = source(o.id), n = src.ex.length, d = learnedCount(src);
  return `<a class="card cc" href="#/kurs/${o.id}">${miniBoard(finalFen(o.l[0].split(" ")), o.s === "b")}
    <div><div class="row" style="gap:6px;margin-bottom:6px"><span class="pill">${o.e}</span><span class="pill mut">${o.s === "w" ? "Weiß" : "Schwarz"}</span>${o.t === "g" ? `<span class="pill gold">Gambit</span>` : ""}</div><h3>${esc(o.n)}</h3></div>
    <div class="meta"><span>${d} / ${n} Übungen</span><span>${pct(d, n)} %</span></div><div class="bar thin"><i style="width:${pct(d, n)}%"></i></div></a>`;
}

/* ---------- Vorschau-Video (Animation ohne Text) ---------- */
function videoBoard(host, moves, side, sid, o = {}) {
  host.innerHTML = `<div class="vb"></div><div class="under"><button class="ib" data-v="pp" aria-label="Pause">${ic("pause")}</button><button class="ib" data-v="re" aria-label="Von vorn">${ic("replay")}</button></div>`;
  const bd = new Board(host.firstChild, {flip: side === "b", movable: () => false});
  let paused = false, i = 0, g = new Chess(), stop = false;
  const reset = () => { g = new Chess(); let r = null; for (i = 0; i < (o.skip || 0); i++) r = g.move(moves[i]); bd.arrows = []; bd.set(g, r); };
  reset();
  const btn = host.querySelector('[data-v="pp"]');
  btn.onclick = () => { paused = !paused; btn.innerHTML = ic(paused ? "play" : "pause"); btn.setAttribute("aria-label", paused ? "Abspielen" : "Pause"); };
  host.querySelector('[data-v="re"]').onclick = reset;
  (async () => {
    const f = o.fast ? .45 : 1; // Übungen: schnelleres Video
    await sleep(600 * f);
    while (alive(sid) && !stop) {
      if (paused) { await sleep(200); continue; }
      if (i < moves.length) {
        const nx = new Chess(g.fen()).move(moves[i]);
        const mine = g.turn() === side; bd.arrows = mine && nx ? [[nx.from, nx.to]] : []; bd.drawArrows();
        await sleep((mine ? 450 : 150) * f); if (!alive(sid) || stop) break;
        const r = g.move(moves[i++]); bd.arrows = []; bd.set(g, r, true); await sleep(750 * f); continue;
      }
      if (o.once) { if (o.onEnd) o.onEnd(); break; }
      await sleep(2200); if (!alive(sid)) break; reset(); await sleep(700);
    }
  })();
  return {stop: () => { stop = true; }, board: bd};
}

/* ---------- Kursseite mit Lernpfad ---------- */
route("/kurs/:id", (el, sid, id) => {
  const src = source(id); if (!src) return go("/kurse");
  const p = prog(id), t = today();
  const n = src.ex.length, d = learnedCount(src), due = dueList(id).length;
  const chapters = []; src.ex.forEach((e, i) => { let c = chapters[chapters.length - 1]; if (!c || c.name !== e.c) chapters.push(c = {name: e.c, items: []}); c.items.push(i); });
  const next = src.ex.findIndex((_, i) => !p.ex[i]);
  el.innerHTML = `<div class="ph">${backBtn(src.type === "s" ? "#/studien" : "#/kurse")}<div class="grow"><span class="pill">${esc(src.eco)}</span> <span class="pill mut">${src.side === "w" ? "Weiß" : "Schwarz"}</span></div>${counters()}</div>
    <div class="course-head"><div class="card" style="padding:12px"><div id="cVideo"></div></div>
    <div><h1 style="font-size:clamp(26px,3.4vw,36px);font-weight:800">${esc(src.name)}</h1><p class="mut" style="margin:10px 0 16px">${esc(src.desc)}</p>
      <div class="row" style="gap:20px;margin-bottom:12px"><div><div class="num">${n}</div><span class="mut small">Varianten</span></div><div><div class="num">${pct(d, n)} %</div><span class="mut small">Fortschritt</span></div><div><div class="num">${p.prac.n ? pct(p.prac.ok, p.prac.n) + " %" : "–"}</div><span class="mut small">Genauigkeit beim Üben</span></div></div>
      <div class="bar" style="margin-bottom:18px"><i style="width:${pct(d, n)}%"></i></div>
      <p class="mut small" style="margin-top:10px">Jede Lektion bringt eine Variante: Der Gegner wählt wie echte Spieler und weicht nach und nach von dem ab, was du schon kennst. Erst siehst du die Variante, dann spielst du sie mit Pfeilen, am Ende ohne. Fällige Varianten werden wiederholt.${due ? ` <b>${due} Varianten sind heute fällig.</b>` : ""}</p>
      ${src.type === "s" ? `<a class="link" href="#/studie/${src.study.id}" style="margin-top:6px">${ic("pen")} Studie bearbeiten</a>` : ""}</div></div>
    <div class="path" id="cPath">${chapters.map((c, ci) => `<div class="chap"><small>KAPITEL ${ci + 1}</small><b>${esc(c.name)}</b></div>
      ${c.items.map((i, k) => { const e = p.ex[i]; const cls = e ? "done" : i === next ? "cur" : "";
        return `<${e ? `a href="#/lektion/${id}/${i}" title="Lektion nochmal spielen"` : "div"} class="node l${k % 4} ${cls}"><span class="orb">${ic(e ? "check" : i === next ? "play" : "cap")}${e && e.due <= t ? `<span class="due">!</span>` : ""}</span><span><b>${esc(src.ex[i].n)}</b><small>${e ? `gelernt · antippen zum Wiederholen · nächste Wiederholung ${e.due <= t ? "heute" : "in " + daysBetween(t, e.due) + " Tg."}` : "noch offen"}</small></span></${e ? "a" : "div"}>`; }).join("")}`).join("")}</div>
    <div class="dock"><button class="btn pri big" id="cGo">Starten</button></div>`;
  const vid = videoBoard($("#cVideo"), (src.main || src.ex[0]?.l || "").split(" ").filter(Boolean), src.side, sid);
  $("#cGo").textContent = d ? "Nächste Lektion" : "Erste Lektion starten";
  $("#cGo").onclick = () => go(`/lektion/${id}`);
  const cur = $("#cPath .node.cur"); if (cur && d) setTimeout(() => cur.scrollIntoView({block: "center", behavior: "smooth"}), 300);
  return () => vid.stop();
}, "kurse");

/* ---------- Übungs-Runner ---------- */
// Spielt eine Zugfolge: Gegnerzüge automatisch, eigene Züge muss man finden.
class LineRunner {
  constructor(bd, o) { this.bd = bd; this.o = o; this.pending = null; bd.o.onMove = m => this.pending && this.pending(m); bd.o.movable = () => !!this.pending; }
  async run(moves, hintArg, skip = 0, anim = 0) { // hint: "arrow" | "after2" | "none" oder Funktion(g) pro Zug; skip: bekannter Anfang; anim: ms pro Halbzug, um den Anfang vorzuspielen
    const {bd, o} = this; const side = o.side; let g = new Chess(), last = null; bd.arrows = []; bd.marks = []; bd.set(g);
    for (let i = 0; i < skip; i++) { last = g.move(moves[i]); if (anim) { bd.set(g, last, true); o.onAnim && o.onAnim(g); await sleep(anim); if (!alive(o.sid)) return null; } }
    if (!anim) bd.set(g, last);
    let mistakes = 0, myIdx = 0;
    for (let i = skip; i < moves.length; i++) {
      if (!alive(o.sid)) return null;
      const want = new Chess(g.fen()).move(moves[i]);
      if (!want) break;
      if (g.turn() !== side) { await sleep(o.oppDelay ?? 550); if (!alive(o.sid)) return null; const before = g.fen(); const r = g.move(moves[i]); r.before = before; bd.set(g, r, true); o.onOpp && o.onOpp(r, g); continue; }
      let wrong = 0; const hint = typeof hintArg === "function" ? hintArg(g) : hintArg;
      o.onTurn && o.onTurn(myIdx, want, g);
      if (hint === "arrow") { bd.arrows = [[want.from, want.to]]; bd.drawArrows(); }
      for (;;) {
        const m = await new Promise(res => { this.pending = res; }); this.pending = null;
        if (!alive(o.sid)) return null;
        const t = new Chess(g.fen()).move(m);
        if (t && sameMove(t, want)) { const before = g.fen(); const r = g.move(m); r.before = before; bd.arrows = []; bd.marks = []; bd.set(g, r, true); o.onGood && o.onGood(myIdx, r, g, wrong); break; }
        wrong++; mistakes++; bd.marks = [[m.to, "bad"]]; bd.render(); bd.shake(); o.onBad && o.onBad(myIdx, wrong, !!t, want);
        if (hint === "after2" && wrong >= 2) { bd.arrows = [[want.from, want.to]]; bd.drawArrows(); }
        setTimeout(() => { if (alive(o.sid)) { bd.marks = []; bd.render(); } }, 550);
      }
      myIdx++;
    }
    return {mistakes, game: g};
  }
}
const coachImg = `<img src="pieces/wN.svg" alt="">`;
const myMoveCount = (moves, side) => { const g = new Chess(); let n = 0; for (const m of moves) { if (g.turn() === side) n++; if (!g.move(m)) break; } return n; };
function exShell(el, src, title, sub) {
  el.innerHTML = `<div class="ph">${backBtn("#/kurs/" + src.id, "Zurück zum Kurs")}<div class="grow"><span class="pill">${esc(src.name)}</span><h1 style="font-size:clamp(20px,2.6vw,28px);margin-top:6px">${esc(title)}</h1>${sub ? `<p class="sub">${sub}</p>` : ""}</div>${counters()}</div>
   <div class="vname" id="xVar" hidden><small>Variante</small><b></b></div>
   <div class="play"><div><div class="board-wrap" id="xBoard"></div><div class="steps" id="xSteps"></div></div>
   <div class="panel"><div class="coach">${coachImg}<div class="bubble" id="xSay"></div></div><div class="status" id="xSt"></div><div class="stats" id="xStats"></div><div class="moves" id="xMoves"></div><div class="row" style="flex-wrap:wrap" id="xCtl"></div></div></div>`;
}
/* ---------- Was Spieler hier spielen (Lichess-Partien) ---------- */
const STAT = typeof STATS !== "undefined" ? STATS : {};
const statOf = fen => STAT[posKey(fen)] || null;
const statPct = (fen, san) => { const s = statOf(fen); const m = s && s.slice(1).find(x => x[0] === san); return m ? m[1] / 10 : 0; };
// fen: Stellung vor dem Zug, san: gespielter Zug, book: Züge aus dem Kurs
function showStats(fen, san, book = []) {
  const x = $("#xStats"); if (!x) return; const s = statOf(fen);
  const who = new Chess(fen).turn() === "w" ? "Weiß" : "Schwarz";
  if (!s) { x.innerHTML = `<div class="st-h">Was ${who} hier spielt</div><p class="mut small">Zu selten gespielt für eine Statistik.</p>`; return; }
  const rows = s.slice(1); if (san && !rows.some(r => r[0] === san)) rows.push([san, 0]);
  x.innerHTML = `<div class="st-h">Was ${who} hier spielt <span class="mut">· ${s[0].toLocaleString("de-DE")} Partien</span></div>` + rows.map(([m, p]) =>
    `<div class="st-r${m === san ? " on" : ""}"><b>${esc(deSan(m))}</b><span class="st-b"><i style="width:${Math.max(1.5, p / 10)}%"></i></span><span>${p ? (p / 10).toFixed(p < 100 ? 1 : 0) : "<1"} %</span>${book.includes(m) ? `<span class="pill mut">Kurs</span>` : ""}</div>`).join("");
}
function showVar(g, fallback) { const v = $("#xVar"); if (!v) return; const n = nameForLine(g.history()) || fallback; v.hidden = !n; v.querySelector("b").textContent = n || ""; }
const say = (t, cls = "") => { const b = $("#xSay"); if (b) { b.textContent = t; b.className = "bubble " + cls; } };
const stat = (t, cls = "") => { const b = $("#xSt"); if (b) { b.textContent = t; b.className = "status " + cls; } };
function steps(n, cur, st) { const s = $("#xSteps"); if (!s) return; s.innerHTML = Array.from({length: n}, (_, i) => `<i class="${st[i] || (i === cur ? "cur" : "")}">${i + 1}</i>`).join(""); }
const moveList = g => { const h = g.history(); const x = $("#xMoves"); if (x) { x.innerHTML = movesHTML(h, h.length, {}, startPly(g)); x.scrollTop = 1e6; } };

route("/uebung/:id/:i", async (el, sid, id, iStr) => {
  const src = source(id); const i = +iStr; if (!src || !src.ex[i]) return go("/kurs/" + id);
  const ex = src.ex[i], moves = ex.l.split(" "), side = src.side, N = myMoveCount(moves, side);
  exShell(el, src, ex.n, `Übung ${i + 1} von ${src.ex.length} · ${esc(ex.c)}`);
  const bd = new Board($("#xBoard"), {flip: side === "b", movable: () => false});
  const ctl = $("#xCtl");
  const nav = `<button class="ib" id="xPrevEx" aria-label="Vorherige Übung" ${i ? "" : "disabled"}>${ic("prev")}</button><button class="ib" id="xNextEx" aria-label="Nächste Übung" ${i < src.ex.length - 1 ? "" : "disabled"}>${ic("next")}</button>`;
  const wireNav = () => { $("#xPrevEx").onclick = () => go(`/uebung/${id}/${i - 1}`); $("#xNextEx").onclick = () => go(`/uebung/${id}/${i + 1}`); };
  // 1) Vorschau-Video
  ctl.innerHTML = nav; wireNav();
  say("Schau dir die Züge zuerst an."); stat("Vorschau"); steps(N, -1, []);
  let skip; const skipped = new Promise(r => skip = r);
  const vb = videoBoard($("#xBoard"), moves, side, sid, {once: true, fast: true, onEnd: () => setTimeout(skip, 500)});
  await skipped; vb.stop(); if (!alive(sid)) return;
  $("#xBoard").innerHTML = ""; const board = new Board($("#xBoard"), {flip: side === "b"});
  const st = [];
  const run = new LineRunner(board, {side, sid,
    onTurn: (k, want, g) => { steps(N, k, st); moveList(g); },
    onOpp: (r, g) => { moveList(g); showStats(r.before, r.san); showVar(g); },
    onBad: (k, w, legal) => { st[k] = "err"; steps(N, k, st); say(legal ? (w >= 2 ? "Folge dem Pfeil." : "Nicht ganz. Versuch es noch einmal.") : "Das ist kein legaler Zug.", "bad"); },
    onGood: (k, r, g, w) => { if (!w) st[k] = "done"; steps(N, k + 1, st); moveList(g); showStats(r.before, r.san); showVar(g); },
  });
  // 2) Zeigen: mit Pfeil und Erklärung
  ctl.innerHTML = nav; wireNav(); stat("Runde 1 · Mit Pfeilen");
  run.o.onTurn = (k, want, g) => { steps(N, k, st); moveList(g); say(explain(g, want)); };
  const r1 = await run.run(moves, "arrow"); if (!r1 || !alive(sid)) return;
  // 3) Aus dem Gedächtnis
  say("Jetzt ohne Pfeile. Spiel die Züge aus dem Gedächtnis.", "ok"); stat("Runde 2 · Aus dem Kopf"); st.length = 0; await sleep(1200); if (!alive(sid)) return;
  run.o.onTurn = (k, want, g) => { steps(N, k, st); moveList(g); stat(`Runde 2 · Zug ${k + 1} von ${N}`); };
  const r2 = await run.run(moves, "after2"); if (!r2 || !alive(sid)) return;
  const first = !exState(id, i); srsLearn(id, i); prog(id).updated = Date.now(); onboard("learn"); routineTick("learn");
  addXP(first ? 10 : 3, first ? "Übung gelernt" : "Übung wiederholt");
  if (first && Object.keys(prog(id).ex).length === src.ex.length) { achieve("course_" + id, "Kurs abgeschlossen: " + src.name, 30); confetti(); }
  say(r2.mistakes ? `Geschafft mit ${r2.mistakes} Fehler${r2.mistakes === 1 ? "" : "n"}. Die Übung kommt morgen zur Wiederholung.` : "Perfekt! Die Übung kommt morgen zur Wiederholung.", "ok");
  stat("Übung gelernt", "ok");
  const nxt = i + 1 < src.ex.length;
  ctl.innerHTML = `<button class="btn" id="xAgain">Nochmal</button>${nxt ? `<button class="btn pri" id="xNext">Nächste Übung</button>` : `<a class="btn pri" href="#/kurs/${id}">Zum Kurs</a>`}`;
  $("#xAgain").onclick = () => render(); if (nxt) $("#xNext").onclick = () => go(`/uebung/${id}/${i + 1}`);
}, "kurse");

/* ---------- Üben und Wiederholen (Sitzung) ---------- */
async function session(el, sid, src, items, kind) {
  // items: [{id, i}]
  const total = items.length; let ok = 0, k = 0;
  const title = kind === "rev" ? "Wiederholen" : "Üben";
  const srcOf = it => source(it.id);
  const one = async () => {
    if (k >= total) return finish();
    const it = items[k], s = srcOf(it), ex = s.ex[it.i], moves = ex.l.split(" "), N = myMoveCount(moves, s.side);
    exShell(el, s, `${title}: ${ex.n}`, `${k + 1} von ${total} · ${esc(ex.c)}`);
    if (src === null) $(".ph .back").setAttribute("href", "#/wiederholen");
    const bd = new Board($("#xBoard"), {flip: s.side === "b"}); const st = [];
    steps(N, 0, st); say(kind === "rev" ? "Spiel die Linie aus dem Gedächtnis." : "Der Gegner wählt eine Variante. Antworte richtig."); stat(`${title} · ${k + 1}/${total}`);
    $("#xCtl").innerHTML = `<div class="bar" style="flex:1"><i style="width:${pct(k, total)}%"></i></div>`;
    const run = new LineRunner(bd, {side: s.side, sid, oppDelay: 400,
      onTurn: (j, w, g) => { steps(N, j, st); moveList(g); }, onOpp: (r, g) => { moveList(g); showStats(r.before, r.san); showVar(g); },
      onBad: (j, w, legal) => { st[j] = "err"; steps(N, j, st); say(w >= 2 ? "Hinweis: folge dem Pfeil." : legal ? "Falsch. Noch ein Versuch." : "Kein legaler Zug.", "bad"); },
      onGood: (j, r, g, w) => { if (!w) st[j] = "done"; steps(N, j + 1, st); moveList(g); showStats(r.before, r.san); showVar(g); if (!w) say("Richtig.", "ok"); }});
    const r = await run.run(moves, "after2"); if (!r || !alive(sid)) return;
    const good = r.mistakes === 0; if (good) ok++;
    if (kind === "rev") { srsReview(it.id, it.i, good); onboard("review"); routineTick("review"); }
    else { const p = prog(it.id); p.prac.n++; if (good) p.prac.ok++; const e = p.ex[it.i]; if (e && e.due <= today()) srsReview(it.id, it.i, good); routineTick("opening"); }
    addXP(good ? 4 : 1, null);
    say(good ? "Fehlerfrei!" : `${r.mistakes} Fehler. ${kind === "rev" ? "Kommt morgen wieder." : ""}`, good ? "ok" : "bad");
    await sleep(1100); if (!alive(sid)) return; k++; one();
  };
  const finish = () => {
    onboard("train"); save();
    const p = pct(ok, total); if (p === 100 && total >= 5) confetti();
    addXP(total * 2, `${title} abgeschlossen`);
    el.innerHTML = `<div class="card big-res" style="max-width:520px;margin:40px auto"><div class="hero-ic" style="width:80px;height:80px;margin:0 auto 10px;border-radius:24px;display:grid;place-items:center;background:linear-gradient(160deg,#1e40af,#0b1220)">${ic(kind === "rev" ? "repeat" : "target")}</div>
      <h2>${title} abgeschlossen</h2><div class="num" style="margin:14px 0">${ok} / ${total}</div><p class="mut">fehlerfrei gespielt · Genauigkeit ${p} %</p>
      <div class="row" style="justify-content:center;margin-top:18px"><a class="btn" href="${src ? "#/kurs/" + src.id : "#/wiederholen"}">Zurück</a><button class="btn pri" id="sAgain">Nochmal</button></div></div>`;
    $("#sAgain").onclick = () => render();
  };
  one();
}
route("/ueben/:id", (el, sid, id) => {
  const src = source(id); if (!src) return go("/kurse");
  const learned = src.ex.map((_, i) => i).filter(i => exState(id, i));
  if (!learned.length) return go("/kurs/" + id);
  session(el, sid, src, shuffle(learned).slice(0, 5).map(i => ({id, i})), "prac");
}, "kurse");
route("/wiederholen/:id", (el, sid, id) => {
  const src = source(id); if (!src) return go("/wiederholen");
  const due = dueList(id); if (!due.length) return go("/kurs/" + id);
  session(el, sid, src, due.slice(0, 20), "rev");
}, "wdh");
route("/wiederholen", (el, sid) => {
  const due = dueList(), mem = memoryPct();
  const per = {}; due.forEach(d => per[d.id] = (per[d.id] || 0) + 1);
  const upcoming = []; for (let k = 1; k <= 7; k++) { const d = addDays(today(), k); let n = 0; for (const id in S.courses) for (const i in S.courses[id].ex) if (S.courses[id].ex[i].due === d) n++; upcoming.push([d, n]); }
  el.innerHTML = `<div class="ph"><div class="grow"><h1>Wiederholung</h1><p class="sub">Verteiltes Wiederholen: was du gut kannst, kommt seltener dran.</p></div>${counters()}</div>
    <div class="g3"><div class="card"><span class="mut small">Heute fällig</span><div class="num">${due.length}</div></div><div class="card"><span class="mut small">Gedächtnis</span><div class="num">${mem} %</div><div class="bar thin" style="margin-top:8px"><i style="width:${mem}%"></i></div></div><div class="card"><span class="mut small">Gelernte Übungen</span><div class="num">${Object.values(S.courses).reduce((a, c) => a + Object.keys(c.ex).length, 0)}</div></div></div>
    <div style="margin:22px 0"><button class="btn pri big" id="wGo" ${due.length ? "" : "disabled"}>${due.length ? "Mein Gedächtnis stärken" : "Heute ist nichts fällig"}</button></div>
    <div class="g2"><div class="card"><h3>Fällig nach Kurs</h3><div class="list" style="margin-top:10px">${Object.keys(per).map(id => `<a class="kv" href="#/lektion/${id}"><span>${esc(source(id).name)}</span><b>${per[id]}</b></a>`).join("") || `<p class="mut">Nichts fällig.</p>`}</div></div>
    <div class="card"><h3>Die nächsten 7 Tage</h3><div class="list" style="margin-top:10px">${upcoming.map(([d, n]) => `<div class="kv"><span>${new Date(d + "T12:00").toLocaleDateString("de-DE", {weekday: "long", day: "numeric", month: "short"})}</span><b>${n}</b></div>`).join("")}</div></div></div>`;
  // Wiederholt wird in der Lektion des Kurses mit den meisten fälligen Varianten
  $("#wGo").onclick = () => go("/lektion/" + Object.keys(per).sort((a, b) => per[b] - per[a])[0]);
}, "wdh");

/* ---------- Variantentraining: Gegner wählt wie echte Spieler, danach Bot ---------- */
// Der Kurs als Baum: alle Übungslinien, die mit der bisherigen Zugfolge beginnen.
function bookNext(src, hist) {
  const pre = hist.length ? hist.join(" ") + " " : "", out = new Map();
  src.ex.forEach((e, i) => { if (!(e.l + " ").startsWith(pre)) return; const m = e.l.split(" ")[hist.length]; if (!m) return;
    const o = out.get(m) || {n: 0, open: 0, due: 0}; o.n++; const st = exState(src.id, i); if (!st) o.open++; else if (st.due <= today()) o.due++; out.set(m, o); });
  return out; // Zug -> {n: Linien, open: noch nicht gelernt, due: heute fällig}
}
function pickOpp(src, g, hist) {
  const opts = [...bookNext(src, hist)];
  // echte Häufigkeit; Fälliges und Neues zuerst, damit pro Lektion eine neue Variante dazukommt
  const w = opts.map(([m, o]) => Math.max(2, statPct(g.fen(), m)) * (o.due ? 30 : o.open ? 15 : 1));
  let r = Math.random() * w.reduce((a, b) => a + b, 0);
  for (let k = 0; k < opts.length; k++) if ((r -= w[k]) <= 0) return opts[k][0];
  return opts[0]?.[0] || null;
}
async function lesson(el, sid, id, fixed) { // fixed: Index einer gelernten Variante zum Wiederholen
  const src = source(id); if (!src || !src.ex.length) return go("/kurse");
  const side = src.side, p = prog(id); p.seen = p.seen || {}; p.opp = p.opp || {}; p.lessons = p.lessons || 0;
  // Variante festlegen: Gegner wählt wie echte Spieler, Neues und Fälliges bevorzugt
  const g0 = new Chess(), moves = fixed != null && src.ex[fixed] ? src.ex[fixed].l.split(" ") : [];
  if (!moves.length) for (;;) { const nx = bookNext(src, moves); if (!nx.size) break;
    const m = g0.turn() === side ? [...nx].sort((a, b) => b[1].n - a[1].n)[0][0] : pickOpp(src, g0, moves);
    if (!m || !g0.move(m)) break; moves.push(m); }
  if (!moves.length) return go("/kurs/" + id);
  // Erste neue Stelle: eigener Zug noch nie gespielt oder Gegner weicht ab. Davor wird automatisch gezogen.
  let from = moves.length; { const g = new Chess(); for (let i = 0; i < moves.length; i++) { const k = posKey(g.fen()), r = g.move(moves[i]);
    if (r.color === side ? !p.seen[k] : !(p.opp[k] || []).includes(r.san)) { from = i; break; } } }
  const known = from >= moves.length, skipN = fixed != null || known ? 0 : from;
  const N = (() => { const g = new Chess(); let n = 0; moves.forEach((m, i) => { if (i >= skipN && g.turn() === side) n++; g.move(m); }); return n; })();
  const varName = nameForLine(moves) || src.name;
  exShell(el, src, fixed != null ? "Lektion wiederholen" : `Lektion ${p.lessons + 1}`, `${learnedCount(src)} von ${src.ex.length} Varianten gelernt`);
  const v = $("#xVar"); v.hidden = false; v.querySelector("b").textContent = varName;
  const ctl = $("#xCtl");
  // Wo weicht der Gegner von bisher Gelerntem ab?
  const dev = []; { const g = new Chess(); moves.forEach(m => { const k = posKey(g.fen()), r = g.move(m);
    if (g.turn() === side) { const seen = p.opp[k] || []; if (seen.length && !seen.includes(r.san)) dev.push({k, san: r.san, before: seen[0]}); } }); }
  // 1) Vorschau-Video (bei bekannten Varianten entfällt es; bekannter Anfang wird übersprungen)
  ctl.innerHTML = "";
  if (!known) {
    say(dev.length ? `Neue Variante: Der Gegner spielt diesmal ${deSan(dev[0].san)} statt ${deSan(dev[0].before)}. Schau dir an, wie du darauf reagierst.` : skipN ? "Den Anfang kennst du schon. Schau dir die neue Fortsetzung an." : "Schau dir die Variante zuerst an."); stat("Vorschau"); steps(N, -1, []);
    let skip; const skipped = new Promise(r => skip = r);
    const vb = videoBoard($("#xBoard"), moves, side, sid, {once: true, fast: true, skip: skipN, onEnd: () => setTimeout(skip, 500)});
    await skipped; vb.stop(); if (!alive(sid)) return;
  }
  $("#xBoard").innerHTML = ""; const board = new Board($("#xBoard"), {flip: side === "b"});
  const st = []; let round = 1, ply = 0; const errPly = new Set(); // Halbzüge mit Fehlern, werden am Ende einzeln geübt
  const run = new LineRunner(board, {side, sid,
    onTurn: (k, want, g) => { ply = g.history().length; moveList(g); if (round === 3) return; steps(N, k, st); if (round === 1) { const fresh = !p.seen[posKey(g.fen())]; say(fresh ? explain(g, want) : "Diesen Zug kennst du schon. Spiel ihn ohne Pfeil."); stat(fresh ? "Runde 1 · Neuer Zug, folge dem Pfeil" : "Runde 1 · Bekannter Zug"); } else stat(`Runde 2 · Zug ${k + 1} von ${N} · ohne Pfeile`); },
    onAnim: g => moveList(g),
    onOpp: (r, g) => { moveList(g); showStats(r.before, r.san, [...bookNext(src, g.history().slice(0, -1)).keys()]); showVar(g, varName);
      const d = round === 1 && dev.find(x => x.k === posKey(r.before) && x.san === r.san);
      if (d) say(`Achtung: Der Gegner spielt hier ${deSan(r.san)} statt ${deSan(d.before)}, das du schon kennst. Darauf reagierst du anders.`, "bad"); },
    onBad: (k, w, legal) => { errPly.add(ply); if (round !== 3) { st[k] = "err"; steps(N, k, st); } say(legal ? (w >= 2 ? "Folge dem Pfeil." : "Nicht der Zug dieser Variante. Noch ein Versuch.") : "Das ist kein legaler Zug.", "bad"); },
    onGood: (k, r, g, w) => { if (!w) st[k] = "done"; steps(N, k + 1, st); moveList(g); showStats(r.before, r.san); showVar(g, varName); },
  });
  // 2) Runde 1: neue Züge mit Pfeil, bekannte aus dem Kopf (Pfeil nach 2 Fehlern)
  ctl.innerHTML = `<button class="btn" id="xRe">Neu starten</button>`; $("#xRe").onclick = () => render();
  if (!known) { const r1 = await run.run(moves, g => p.seen[posKey(g.fen())] ? "after2" : "arrow", skipN); if (!r1 || !alive(sid)) return; }
  // 3) Runde 2: ohne Pfeile (bekannte Varianten: nur dieser eine Durchgang)
  round = 2; st.length = 0;
  if (!known) { say(skipN ? "Jetzt die neue Fortsetzung noch einmal, ganz ohne Pfeile." : "Jetzt die ganze Variante noch einmal, ganz ohne Pfeile.", "ok"); await sleep(1300); if (!alive(sid)) return; }
  else say("Diese Variante kennst du. Spiel sie einmal ohne Pfeile.");
  const r2 = await run.run(moves, "after2", skipN); if (!r2 || !alive(sid)) return;
  // 4) Fehlerzüge einzeln nachüben, bis jeder einmal ohne Fehler sitzt
  const drill = [...errPly].sort((a, b) => a - b), errN = drill.length;
  if (errN) { round = 3; say(`Bestanden! Jetzt noch ${errN === 1 ? "der Zug" : `die ${errN} Züge`}, bei ${errN === 1 ? "dem" : "denen"} du einen Fehler hattest.`, "ok"); await sleep(1500); if (!alive(sid)) return; }
  while (drill.length) {
    const i = drill.shift(); errPly.clear();
    stat(`Fehler üben · noch ${drill.length + 1} Zug${drill.length ? "e" : ""}`);
    say("Hier hattest du einen Fehler. Welcher Zug ist richtig?");
    const rd = await run.run(moves.slice(0, i + 1), "after2", i, 260); if (!rd || !alive(sid)) return;
    if (rd.mistakes) drill.push(i); else { say("Richtig!", "ok"); await sleep(700); if (!alive(sid)) return; }
  }
  // Gelerntes speichern
  { const g = new Chess(); moves.forEach(m => { const k = posKey(g.fen()), r = g.move(m);
    if (r.color === side) p.seen[k] = 1; else { const a = p.opp[k] = p.opp[k] || []; if (!a.includes(r.san)) a.push(r.san); } }); }
  const line = moves.join(" "); let learned = 0;
  src.ex.forEach((e, i) => { if (!(line + " ").startsWith(e.l + " ")) return; const s = exState(id, i);
    if (!s) { srsLearn(id, i); learned++; } else if (s.due <= today()) srsReview(id, i, !r2.mistakes); });
  p.lessons++; p.updated = Date.now(); save(); onboard("learn"); routineTick("learn");
  if (learned && Object.keys(p.ex).length === src.ex.length) { achieve("course_" + id, "Kurs abgeschlossen: " + src.name, 30); confetti(); }
  addXP(5 + learned * 5, learned ? `${learned} Variante${learned > 1 ? "n" : ""} gelernt` : "Variante wiederholt");
  say(r2.mistakes ? `Geschafft mit ${r2.mistakes} Fehler${r2.mistakes === 1 ? "" : "n"} in Runde 2. Die Variante kommt bald wieder.` : "Perfekt! Ohne Fehler.", "ok");
  stat("Lektion geschafft", "ok");
  ctl.innerHTML = `<a class="btn" href="#/kurs/${id}">Zum Kurs</a>${fixed != null ? `<button class="btn" id="xAgain">Nochmal</button>` : ""}`;
  $("#xVar").insertAdjacentHTML("afterend", `<button class="btn pri next-big" id="xNext">Nächste Lektion ${ic("next")}</button>`);
  $("#xNext").scrollIntoView({behavior: "smooth", block: "center"});
  $("#xNext").onclick = () => go(`/lektion/${id}`); if (fixed != null) $("#xAgain").onclick = () => render();
}
route("/lektion/:id", (el, sid, id) => lesson(el, sid, id), "kurse");
route("/lektion/:id/:i", (el, sid, id, i) => lesson(el, sid, id, +i), "kurse");

/* ---------- Kapitel spielen (gegen den Bot) ---------- */
route("/kurs-spiel/:id/:ch", async (el, sid, id, chS) => {
  const src = source(id); const ch = +chS; if (!src) return go("/kurse");
  const chapters = []; src.ex.forEach((e, i) => { if (!chapters.length || chapters[chapters.length - 1].name !== e.c) chapters.push({name: e.c, items: []}); chapters[chapters.length - 1].items.push(i); });
  const c = chapters[ch]; if (!c) return go("/kurs/" + id);
  const cands = c.items.map(i => playLine(src.ex[i].l.split(" "))).filter(g => !g.game_over());
  const startG = cands.length ? cands[cands.length - 1] : playLine(src.ex[c.items[0]].l.split(" "));
  const side = src.side, limit = 12, elo = duelElo(id), g = new Chess(startG.fen());
  exShell(el, src, `Spiel die Stellung: ${c.name}`, `Gegen den Bot (${elo}) · ${limit} eigene Züge`);
  $(".ph .back").setAttribute("href", "#/kurs/" + id);
  let my = 0, busy = true, startEv = 0;
  const bd = new Board($("#xBoard"), {flip: side === "b", game: g, side, movable: () => !busy, onMove: m => { const r = g.move(m); if (!r) return; my++; bd.set(g, r, true); after(); }});
  say("Halte die Stellung: verliere nicht mehr als anderthalb Bauern, oder gewinne."); stat("Engine lädt …");
  $("#xCtl").innerHTML = `<button class="btn" id="xRe">Neu starten</button>`; $("#xRe").onclick = () => render();
  const sideEval = async () => { const r = await Engine.eval(g.fen(), 700); return g.turn() === side ? r.cp : -r.cp; };
  async function after() {
    if (!alive(sid)) return; moveList(g); steps(limit, my, Array.from({length: my}, () => "done"));
    if (g.game_over() || my >= limit) return judge();
    if (g.turn() !== side) { busy = true; stat("Bot denkt …"); const u = await botMove(g.fen(), elo, {token: sid}); if (!alive(sid)) return; const r = u && g.move(uciMove(u)); if (r) bd.set(g, r, true); return after(); }
    busy = false; stat(`Dein Zug · noch ${limit - my}`);
  }
  async function judge() {
    busy = true;
    if (g.in_checkmate()) { if (g.turn() !== side) return win("Schachmatt! Stark gespielt."); say("Schachmatt verloren. Versuch es nochmal.", "bad"); stat("Verloren", "bad"); return; }
    stat("Bewerte die Stellung …"); const ev = await sideEval(); if (!alive(sid)) return;
    const txt = `Bewertung ${fmtEval(ev)} (Start ${fmtEval(startEv)})`;
    if (ev >= startEv - 150) win(`Stellung gehalten. ${txt}`); else { say(`Zu viel verloren. ${txt}`, "bad"); stat("Nicht geschafft", "bad"); }
  }
  function win(t) { say(t, "ok"); stat("Geschafft!", "ok"); const p = prog(id); const first = !p.play[ch]; p.play[ch] = true; addXP(first ? 30 : 8, "Kapitel gespielt"); onboard("train"); confetti();
    $("#xCtl").innerHTML = `<button class="btn" id="xRe">Nochmal</button><a class="btn pri" href="#/kurs/${id}">Zum Kurs</a>`; $("#xRe").onclick = () => render(); }
  startEv = await sideEval(); if (!alive(sid)) return; after();
}, "kurse");

/* ---------- Meine Studien ---------- */
route("/studien", el => {
  el.innerHTML = `<div class="ph"><div class="grow"><h1>Meine Studien</h1><p class="sub">Dein eigenes Repertoire: Linien eingeben, dann wie einen Kurs lernen und wiederholen.</p></div>${counters()}</div>
    <div class="row" style="margin-bottom:18px"><button class="btn pri" id="sNew">${ic("plus")} Neue Studie</button></div>
    <div class="gA">${S.studies.map(s => { const src = source("st_" + s.id), d = learnedCount(src);
      return `<div class="card cc">${miniBoard(s.lines[0] ? finalFen(s.lines[0].split(" ")) : new Chess().fen(), s.side === "b")}<div><span class="pill mut">${s.side === "w" ? "Weiß" : "Schwarz"}</span><h3 style="margin-top:6px">${esc(s.name)}</h3></div>
      <div class="meta"><span>${s.lines.length} Linien · ${d} gelernt</span><span>${due(src)}</span></div>
      <div class="row"><a class="btn pri" style="flex:1" href="#/kurs/st_${s.id}" ${s.lines.length ? "" : "hidden"}>Lernen</a><a class="btn" style="flex:1" href="#/studie/${s.id}">Bearbeiten</a></div></div>`; }).join("") || `<p class="empty" style="grid-column:1/-1">Noch keine Studie. Lege eine an und gib deine Lieblingslinien ein.</p>`}</div>`;
  function due(src) { const n = dueList(src.id).length; return n ? `<span class="pill bad">${n} fällig</span>` : ""; }
  $("#sNew").onclick = () => {
    const b = openModal(`<h2 style="margin-bottom:14px">Neue Studie</h2><label class="mut small" for="nsName">Name</label><input id="nsName" style="width:100%;margin:6px 0 14px" placeholder="z. B. Mein Weiß-Repertoire" autofocus>
      <div class="mut small">Ich spiele mit</div><div class="chips" id="nsSide" style="margin:8px 0 18px"><button class="chip on" data-v="w">Weiß</button><button class="chip" data-v="b">Schwarz</button></div>
      <div class="row" style="justify-content:flex-end"><button class="btn" data-mclose>Abbrechen</button><button class="btn pri" id="nsOk">Anlegen</button></div>`);
    let side = "w"; $("#nsSide", b).onclick = e => { const c = e.target.closest("button"); if (!c) return; side = c.dataset.v; $$("#nsSide button", b).forEach(x => x.classList.toggle("on", x === c)); };
    $("#nsOk", b).onclick = () => { const name = $("#nsName", b).value.trim() || "Meine Studie"; const id = Date.now().toString(36); S.studies.push({id, name, side, lines: [], names: []}); onboard("rep"); save(); closeModal(); go("/studie/" + id); };
  };
}, "studien");
route("/studie/:id", (el, sid, id) => {
  const s = S.studies.find(x => x.id === id); if (!s) return go("/studien");
  let hist = [], ptr = 0, flip = s.side === "b";
  el.innerHTML = `<div class="ph">${backBtn("#/studien")}<div class="grow"><h1>${esc(s.name)}</h1><p class="sub">Spiel eine Linie für beide Seiten auf dem Brett und speichere sie. Oder füge Züge als Text ein.</p></div>
    <button class="btn danger" id="sDel">${ic("trash")} Löschen</button></div>
    <div class="play"><div><div class="board-wrap" id="sBoard"></div>${navBar("s")}</div>
    <div class="panel"><div class="status" id="sName"></div><div class="moves" id="sMoves"></div>
      <div class="row" style="flex-wrap:wrap"><button class="btn pri" id="sSave">Linie speichern</button><button class="btn" id="sClear">Neu</button></div>
      <details><summary class="link" style="cursor:pointer">Züge als Text einfügen (PGN)</summary><textarea id="sPgn" rows="3" style="width:100%;margin-top:8px" placeholder="1. e4 c6 2. d4 d5 3. Nc3"></textarea><button class="btn" id="sPgnOk" style="margin-top:8px">Übernehmen</button></details>
      <h3 style="margin-top:6px">Gespeicherte Linien (${s.lines.length})</h3><div class="list" id="sLines"></div>
      ${s.lines.length ? `<a class="btn pri" href="#/kurs/st_${s.id}">Studie lernen</a>` : ""}</div></div>`;
  const gameAt = n => playLine(hist.slice(0, n));
  const bd = new Board($("#sBoard"), {flip, onMove: m => { const g = gameAt(ptr); const r = g.move(m); if (!r) return; hist = hist.slice(0, ptr); hist.push(r.san); ptr++; draw(true); }});
  function draw(anim) {
    const g = gameAt(ptr); bd.flip = flip; bd.set(g, g.history({verbose: true}).pop(), anim);
    $("#sMoves").innerHTML = movesHTML(hist, ptr); const e = ecoName(g); $("#sName").textContent = e ? `${e.eco} · ${e.name}` : (hist.length ? "Eigene Linie" : "Startstellung");
    $("#sLines").innerHTML = s.lines.map((l, i) => `<div class="kv"><button class="link" data-load="${i}" style="text-align:left">${esc(s.names?.[i] || nameForLine(l.split(" ")) || "Linie " + (i + 1))}<br><small class="mut">${esc(l.split(" ").slice(0, 10).map(deSan).join(" "))}${l.split(" ").length > 10 ? " …" : ""}</small></button><button class="ib" data-del="${i}" aria-label="Linie löschen">${ic("trash")}</button></div>`).join("") || `<p class="mut">Noch keine Linie.</p>`;
  }
  $("#sMoves").onclick = e => { const b = e.target.closest("button"); if (b) { ptr = +b.dataset.i; draw(); } };
  $("#sFirst").onclick = () => { ptr = 0; draw(); }; $("#sPrev").onclick = () => { ptr = Math.max(0, ptr - 1); draw(); };
  $("#sNext").onclick = () => { ptr = Math.min(hist.length, ptr + 1); draw(true); }; $("#sLast").onclick = () => { ptr = hist.length; draw(); };
  $("#sFlip").onclick = () => { flip = !flip; draw(); }; wirePen($("#sPen"), bd);
  $("#sClear").onclick = () => { hist = []; ptr = 0; draw(); };
  $("#sSave").onclick = () => {
    const line = hist.slice(0, ptr); if (myMoveCount(line, s.side) < 1) return toast("Die Linie braucht mindestens einen eigenen Zug.");
    // Übung soll mit eigenem Zug enden
    const g = new Chess(); let lastMine = -1; line.forEach((m, i) => { if (g.turn() === s.side) lastMine = i; g.move(m); });
    const cut = line.slice(0, lastMine + 1).join(" ");
    // eigene Züge müssen zu den bisherigen Linien passen
    const rep = {}; for (const l of s.lines) { const c = new Chess(); for (const m of l.split(" ")) { const k = posKey(c.fen()), t = c.turn(); const r = c.move(m); if (t === s.side) rep[k] = r.san; } }
    const c = new Chess(); for (const m of cut.split(" ")) { const k = posKey(c.fen()), t = c.turn(); const r = c.move(m); if (t === s.side && rep[k] && rep[k] !== r.san) return toast(`Widerspruch: an dieser Stelle spielst du sonst ${deSan(rep[k])}.`); }
    if (s.lines.includes(cut)) return toast("Diese Linie gibt es schon.");
    s.lines.push(cut); onboard("rep"); save(); toast("Linie gespeichert"); render();
  };
  $("#sLines").onclick = e => { const l = e.target.closest("[data-load]"), d = e.target.closest("[data-del]");
    if (l) { hist = s.lines[+l.dataset.load].split(" "); ptr = hist.length; draw(); }
    if (d) { const i = +d.dataset.del; s.lines.splice(i, 1); if (s.names) s.names.splice(i, 1); delete S.courses["st_" + s.id]; save(); render(); } };
  $("#sPgnOk").onclick = () => { const c = new Chess(); const txt = $("#sPgn").value.trim();
    if (!c.load_pgn(txt) && !c.load_pgn(txt.replace(/\d+\.(\.\.)?/g, " ").trim().split(/\s+/).map((m, i) => (i % 2 ? "" : (i / 2 + 1) + ". ") + m).join(" "))) return toast("Die Züge konnte ich nicht lesen.");
    hist = c.history(); ptr = hist.length; draw(); };
  $("#sDel").onclick = async () => { if (await confirmBox(`Studie „${s.name}“ mit allen Linien löschen?`, "Löschen")) { S.studies = S.studies.filter(x => x !== s); delete S.courses["st_" + s.id]; save(); go("/studien"); } };
  draw();
}, "studien");
