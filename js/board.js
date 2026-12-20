"use strict";
/* Brett, Engine, Zug-Erklärungen, Eröffnungsnamen */
const FILES = "abcdefgh";
const deSan = s => String(s).replace(/[KQRBN]/g, c => ({K: "K", Q: "D", R: "T", B: "L", N: "S"})[c]);
const PNAME = {p: "Bauer", n: "Springer", b: "Läufer", r: "Turm", q: "Dame", k: "König"};
const PNAME_A = {p: "den Bauern", n: "den Springer", b: "den Läufer", r: "den Turm", q: "die Dame", k: "den König"};
const VAL = {p: 1, n: 3, b: 3, r: 5, q: 9, k: 0};
const uciOf = m => m.from + m.to + (m.promotion || "");
const uciMove = u => ({from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || "q"});
const sameMove = (a, b) => a && b && a.from === b.from && a.to === b.to && (a.promotion || "q") === (b.promotion || "q");
const posKey = fen => fen.split(" ").slice(0, 2).join(" ");
function sqXY(sq, flip) { const f = FILES.indexOf(sq[0]), r = +sq[1] - 1; return flip ? [7 - f, r] : [f, 7 - r]; }
function xySq(x, y, flip) { return flip ? FILES[7 - x] + (y + 1) : FILES[x] + (8 - y); }
function piecesHTML(game, flip) {
  let h = ""; const b = game.board();
  for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) { const p = b[r][f]; if (!p) continue;
    const sq = FILES[f] + (8 - r); const [x, y] = sqXY(sq, flip);
    h += `<div class="pc" data-sq="${sq}" style="transform:translate(${x * 100}%,${y * 100}%);background-image:url(${PI(p.color, p.type)})"></div>`; }
  return h;
}
const miniBoard = (fen, flip) => `<div class="bw mini"><div class="bg"></div>${piecesHTML(new Chess(fen), flip)}</div>`;
function playLine(moves, fen) { const g = fen ? new Chess(fen) : new Chess(); for (const m of moves) if (!g.move(typeof m === "string" && /^[a-h][1-8][a-h][1-8]/.test(m) ? uciMove(m) : m)) break; return g; }

class Board {
  constructor(el, o = {}) {
    this.el = el; this.o = o; this.flip = !!o.flip; this.game = o.game || new Chess();
    this.sel = null; this.last = null; this.arrows = []; this.marks = []; this.badges = []; this.uid = Board.n = (Board.n || 0) + 1;
    this.ua = []; this.us = []; this.pen = false;
    el.innerHTML = `<div class="bw"><div class="bg"></div><div class="lay"></div><div class="pcs"></div><svg class="arr" viewBox="0 0 8 8"></svg><div class="bdg"></div></div>`;
    this.w = el.firstChild; [, this.lay, this.pcs, this.svg, this.bdg] = this.w.children;
    this.w.addEventListener("pointerdown", e => this.down(e));
    this.w.addEventListener("contextmenu", e => e.preventDefault());
    this.render();
  }
  set(game, last, anim) { this.ua = []; this.us = []; this.game = game; this.last = last || null; this.sel = null; this.render(anim); }
  render(anim) {
    const g = this.game, fl = this.flip; let h = "";
    const box = (sq, c) => { const [x, y] = sqXY(sq, fl); return `<div class="hl ${c}" style="left:${x * 12.5}%;top:${y * 12.5}%"></div>`; };
    if (this.last) h += box(this.last.from, "last") + box(this.last.to, "last");
    if (g.in_check()) { const b = g.board(); for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) { const p = b[r][f]; if (p && p.type === "k" && p.color === g.turn()) h += box(FILES[f] + (8 - r), "chk"); } }
    for (const [sq, c] of this.marks) h += box(sq, c);
    for (const sq of this.us) h += box(sq, "usr");
    if (this.sel) { h += box(this.sel, "sel");
      for (const m of g.moves({square: this.sel, verbose: true})) { const [x, y] = sqXY(m.to, fl);
        h += `<div class="dot${m.captured ? " cap" : ""}" style="left:${x * 12.5}%;top:${y * 12.5}%"></div>`; } }
    for (let i = 0; i < 8; i++) {
      h += `<div class="co" style="right:${(7 - i) * 12.5 + .5}%;bottom:.3%;color:${i % 2 === 0 ? "var(--lt)" : "var(--dk)"}">${fl ? FILES[7 - i] : FILES[i]}</div>`;
      h += `<div class="co" style="left:.6%;top:${i * 12.5 + .5}%;color:${i % 2 === 0 ? "var(--dk)" : "var(--lt)"}">${fl ? i + 1 : 8 - i}</div>`;
    }
    this.lay.innerHTML = h;
    this.pcs.innerHTML = piecesHTML(g, fl);
    if (anim && this.last) { const el = this.pcs.querySelector(`[data-sq="${this.last.to}"]`);
      if (el) { const [fx, fy] = sqXY(this.last.from, fl), to = el.style.transform;
        el.style.transform = `translate(${fx * 100}%,${fy * 100}%)`; el.getBoundingClientRect();
        el.style.transition = "transform .22s ease-out"; el.style.transform = to; } }
    this.bdg.innerHTML = this.badges.map(([sq, txt, col]) => { const [x, y] = sqXY(sq, fl); return `<div class="badge-sq" style="left:${(x + 1) * 12.5}%;top:${y * 12.5}%;background:${col}">${txt}</div>`; }).join("");
    this.drawArrows();
  }
  drawArrows() {
    const mk = (id, c) => `<marker id="${id}${this.uid}" markerWidth="3" markerHeight="3" refX="1.6" refY="1.5" orient="auto"><path d="M0,0 L3,1.5 L0,3z" fill="${c}"/></marker>`;
    const C = {a: "#22d3ee", g: "#4ade80", r: "#f43f5e", y: "#fbbf24"};
    let h = `<defs>${Object.entries(C).map(([k, c]) => mk("ah" + k, c)).join("")}</defs>`;
    const line = ([a, b, k = "a"]) => { const [x1, y1] = sqXY(a, this.flip), [x2, y2] = sqXY(b, this.flip);
      const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy), q = (len - .35) / len;
      return `<line x1="${x1 + .5}" y1="${y1 + .5}" x2="${x1 + .5 + dx * q}" y2="${y1 + .5 + dy * q}" stroke="${C[k]}" stroke-width=".18" stroke-linecap="round" opacity=".88" marker-end="url(#ah${k}${this.uid})"/>`; };
    for (const a of this.arrows) h += line(a);
    for (const a of this.ua) h += line([a[0], a[1], "g"]);
    this.svg.innerHTML = h;
  }
  sqAt(e) { const r = this.w.getBoundingClientRect(); const x = Math.floor((e.clientX - r.left) / r.width * 8), y = Math.floor((e.clientY - r.top) / r.height * 8);
    return x < 0 || x > 7 || y < 0 || y > 7 ? null : xySq(x, y, this.flip); }
  drawStart(e, from) { // Rechtsklick oder Stift: Ziehen = Pfeil, Tippen = Feld markieren
    e.preventDefault(); try { this.w.setPointerCapture(e.pointerId); } catch (x) {}
    const up = ev => { this.w.removeEventListener("pointerup", up); this.w.removeEventListener("pointercancel", up);
      const to = this.sqAt(ev) || from;
      if (to === from) { const i = this.us.indexOf(from); i < 0 ? this.us.push(from) : this.us.splice(i, 1); }
      else { const i = this.ua.findIndex(([a, b]) => a === from && b === to); i < 0 ? this.ua.push([from, to]) : this.ua.splice(i, 1); }
      this.render(); };
    this.w.addEventListener("pointerup", up); this.w.addEventListener("pointercancel", up);
  }
  canMove() { return this.o.movable ? this.o.movable(this.game) : true; }
  down(e) {
    const sq = this.sqAt(e); if (!sq) return;
    if (e.button === 2 || this.pen) return this.drawStart(e, sq);
    if (this.ua.length || this.us.length) { this.ua = []; this.us = []; this.render(); }
    if (this.o.onTap) { this.o.onTap(sq); return; }
    if (!this.canMove()) return;
    const p = this.game.get(sq), mine = p && p.color === this.game.turn() && (!this.o.side || this.o.side === p.color);
    if (this.sel && !mine) { this.tryMove(this.sel, sq); return; }
    if (!mine) { this.sel = null; this.render(); return; }
    const wasSel = this.sel === sq; this.sel = sq; this.render();
    const el = this.pcs.querySelector(`[data-sq="${sq}"]`); if (!el) return;
    e.preventDefault(); this.w.setPointerCapture(e.pointerId);
    const r = this.w.getBoundingClientRect(), s = r.width / 8; let moved = false;
    el.classList.add("drag");
    const mv = ev => { moved = true; el.style.transform = `translate(${(ev.clientX - r.left - s / 2) / s * 100}%,${(ev.clientY - r.top - s / 2) / s * 100}%)`; };
    const up = ev => {
      this.w.removeEventListener("pointermove", mv); this.w.removeEventListener("pointerup", up); this.w.removeEventListener("pointercancel", up);
      el.classList.remove("drag");
      const to = this.sqAt(ev);
      if (moved && to && to !== sq) this.tryMove(sq, to);
      else if (!moved && wasSel) { this.sel = null; this.render(); }
      else this.render();
    };
    this.w.addEventListener("pointermove", mv); this.w.addEventListener("pointerup", up); this.w.addEventListener("pointercancel", up);
  }
  async tryMove(from, to) {
    const legal = this.game.moves({square: from, verbose: true}).filter(m => m.to === to);
    if (!legal.length) { const p = this.game.get(to); this.sel = p && p.color === this.game.turn() ? to : null; this.render(); return; }
    let promotion;
    if (legal[0].flags.includes("p")) { promotion = await this.askPromo(); if (!promotion) { this.render(); return; } }
    this.sel = null;
    if (this.o.onMove) this.o.onMove({from, to, promotion: promotion || "q"}); else this.render();
  }
  askPromo() {
    return new Promise(res => {
      const c = this.game.turn(), d = document.createElement("div"); d.className = "promo";
      d.innerHTML = `<div>${["q", "r", "b", "n"].map(t => `<button data-t="${t}" aria-label="${PNAME[t]}" style="background-image:url(${PI(c, t)})"></button>`).join("")}</div>`;
      d.addEventListener("pointerdown", e => { e.stopPropagation(); const b = e.target.closest("button"); d.remove(); res(b ? b.dataset.t : null); });
      this.w.appendChild(d);
    });
  }
  shake() { this.w.classList.remove("shake"); void this.w.offsetWidth; this.w.classList.add("shake"); }
}
// Knopfleiste unter dem Brett
const navBar = (ids, extra = "") => `<div class="under">
  <button class="ib" id="${ids}First" aria-label="Zum Anfang">${ic("first")}</button><button class="ib" id="${ids}Prev" aria-label="Zug zurück">${ic("prev")}</button>
  <button class="ib" id="${ids}Next" aria-label="Zug vor">${ic("next")}</button><button class="ib" id="${ids}Last" aria-label="Zum Ende">${ic("last")}</button>
  <button class="ib" id="${ids}Pen" aria-label="Zeichnen: Pfeile und Felder" aria-pressed="false">${ic("pen")}</button><button class="ib" id="${ids}Flip" aria-label="Brett drehen">${ic("flip")}</button>${extra}</div>`;
function wirePen(btn, bd) { btn.onclick = () => { bd.pen = !bd.pen; btn.classList.toggle("on", bd.pen); btn.setAttribute("aria-pressed", bd.pen); }; }
function movesHTML(hist, ptr, marks = {}, start = 0) { // start: Halbzug-Index des ersten Zugs (für Stellungen aus Partien)
  let h = start % 2 ? `<span>${Math.floor(start / 2) + 1}.</span><i>…</i>` : "";
  hist.forEach((s, i) => { const k = start + i; if (k % 2 === 0) h += `<span>${k / 2 + 1}.</span>`; h += `<button data-i="${i + 1}" class="${i + 1 === ptr ? "on" : ""}">${esc(deSan(s))}${marks[i] || ""}</button>`; });
  return h || `<span style="grid-column:1/-1">Noch keine Züge.</span>`;
}
const startPly = g => { const f = g.fen().split(" "); return (+f[5] - 1) * 2 + (f[1] === "b" ? 1 : 0) - g.history().length; };

/* ---------- Eröffnungsname ---------- */
function ecoName(g) { // g: Chess mit Verlauf
  const h = g.history(), c = new Chess(); let best = null;
  const st = ECO[posKey(c.fen())]; if (st) best = st;
  for (const m of h) { c.move(m); const e = ECO[posKey(c.fen())]; if (e) best = e; }
  return best ? {eco: best[0], name: best[1]} : null;
}

/* ---------- Zug-Erklärung (Coach) ---------- */
function attacks(g, sq) { // Felder, die die Figur auf sq angreift (Pseudo, über Zugrecht-Tausch)
  const p = g.get(sq); if (!p) return [];
  const f = g.fen().split(" "); f[1] = p.color; f[3] = "-";
  let c; try { c = new Chess(f.join(" ")); } catch (e) { return []; }
  if (!c || c.fen().split(" ")[1] !== p.color) { c = new Chess(); if (!c.load(f.join(" "))) return []; }
  return c.moves({square: sq, verbose: true}).filter(m => m.captured).map(m => m.to);
}
function explain(before, mv) {
  const g = new Chess(before.fen()); const m = g.move(mv); if (!m) return "";
  const who = PNAME[m.piece], to = m.to, parts = [];
  if (m.flags.includes("k")) parts.push("Kurze Rochade: der König geht in Sicherheit, der Turm kommt ins Spiel");
  else if (m.flags.includes("q")) parts.push("Lange Rochade: König in Sicherheit, Turm auf die d-Linie");
  else if (m.captured) parts.push(`${who} schlägt ${PNAME_A[m.captured]} auf ${to}`);
  else if (m.piece === "p" && ["d4", "e4", "d5", "e5", "c4", "c5"].includes(to)) parts.push(`Bauer nach ${to}: kämpft ums Zentrum`);
  else if (m.piece === "p") parts.push(`Bauer nach ${to}`);
  else if ((m.piece === "n" || m.piece === "b") && "18".includes(m.from[1])) parts.push(`${who} nach ${to}: Entwicklung`);
  else parts.push(`${who} nach ${to}`);
  if (m.flags.includes("p")) parts.push(`Umwandlung in ${PNAME[m.promotion]}`);
  if (g.in_checkmate()) return parts[0] + " – Schachmatt!";
  if (g.in_check()) parts.push("mit Schach");
  const hit = attacks(g, to).map(s => g.get(s)).filter(p => p && p.type !== "p" && p.type !== "k" && VAL[p.type] >= (m.piece === "p" ? 1 : VAL[m.piece]));
  if (hit.length) parts.push(`greift ${PNAME_A[hit[0].type]} an`);
  if (m.flags.includes("e")) parts.push("en passant");
  return parts.join(", ") + ".";
}

/* ---------- Engine (Stockfish im Web Worker) ---------- */
const Engine = {
  w: null, ok: null, queue: Promise.resolve(), cur: null, kind: "",
  init() {
    if (this.ok) return this.ok;
    const start = file => new Promise(res => {
      let w; try { w = new Worker(file); } catch (e) { return res(null); }
      const t = setTimeout(() => { w.terminate(); res(null); }, 9000);
      w.onmessage = e => { if (String(e.data) === "uciok") { clearTimeout(t); res(w); } };
      w.onerror = () => { clearTimeout(t); w.terminate(); res(null); };
      w.postMessage("uci");
    });
    this.ok = (async () => {
      let w = typeof WebAssembly === "object" ? await start("vendor/stockfish.wasm.js") : null; this.kind = "wasm";
      if (!w) { w = await start("vendor/stockfish.js"); this.kind = "asm"; }
      if (!w) return false;
      this.w = w; w.onmessage = e => { if (this.cur) this.cur(String(e.data)); };
      w.postMessage("setoption name Hash value 32"); w.postMessage("isready");
      return true;
    })();
    return this.ok;
  },
  // Ergebnis aus Sicht der Seite am Zug: {best, cp, mate, pv, depth}
  run(fen, go, o = {}) {
    const job = this.queue.then(async () => {
      const end = new Chess(fen);
      if (end.game_over()) return {best: null, cp: end.in_checkmate() ? -10000 : 0, mate: end.in_checkmate() ? 0 : null, pv: []};
      if (o.token && o.token !== SID) return {best: null, cp: 0, pv: [], stale: true};
      if (!(await this.init())) return fallback(fen);
      return new Promise(res => {
        let r = {best: null, cp: 0, mate: null, pv: [], depth: 0};
        this.cur = l => {
          if (l.startsWith("info") && l.includes(" pv ") && !l.includes("multipv 2")) {
            const m = l.match(/score (cp|mate) (-?\d+)/), d = l.match(/ depth (\d+)/);
            if (m) { r.mate = m[1] === "mate" ? +m[2] : null; r.cp = m[1] === "cp" ? +m[2] : (+m[2] > 0 ? 10000 - +m[2] : -10000 - +m[2]); }
            r.depth = d ? +d[1] : r.depth; r.pv = l.split(" pv ")[1].trim().split(" ");
            if (o.onInfo) o.onInfo({...r});
          }
          if (l.startsWith("bestmove")) { this.cur = null; const b = l.split(" ")[1]; r.best = b && b !== "(none)" ? b : null; res(r); }
        };
        this.w.postMessage("setoption name Skill Level value " + (o.skill ?? 20));
        this.w.postMessage("position fen " + fen);
        this.w.postMessage("go " + go);
      });
    });
    this.queue = job.catch(() => {});
    return job;
  },
  stop() { if (this.w && this.cur) this.w.postMessage("stop"); },
  eval(fen, ms = 400, token) { return this.run(fen, "movetime " + ms, {token}); },
};
function fallback(fen) { // ohne Engine: schlägt das wertvollste, sonst zufällig
  const g = new Chess(fen); const ms = g.moves({verbose: true}); if (!ms.length) return {best: null, cp: 0, pv: []};
  ms.sort((a, b) => (VAL[b.captured] || 0) - (VAL[a.captured] || 0) + Math.random() - .5);
  return {best: uciOf(ms[0]), cp: 0, pv: []};
}
// Bot mit ungefährer Spielstärke (Elo)
async function botMove(fen, elo, o = {}) {
  const g = new Chess(fen), ms = g.moves({verbose: true});
  if (!ms.length) return null;
  const blunder = elo < 700 ? .22 : elo < 1000 ? .12 : elo < 1300 ? .06 : elo < 1600 ? .025 : 0;
  if (Math.random() < blunder) { await sleep(400 + Math.random() * 600); return uciOf(pick(ms)); }
  const skill = clamp(Math.round((elo - 700) / 90), 0, 20);
  const depth = elo < 900 ? 2 : elo < 1200 ? 4 : elo < 1500 ? 6 : elo < 1800 ? 9 : elo < 2100 ? 12 : 16;
  const ms2 = o.movetime || (elo < 1500 ? 500 : 900);
  const t0 = Date.now();
  const r = await Engine.run(fen, `depth ${depth} movetime ${ms2}`, {skill, token: o.token});
  const wait = (o.minDelay ?? 450) - (Date.now() - t0); if (wait > 0) await sleep(wait);
  return r.best;
}
// Gewinnchance (Lichess-Formel) aus Sicht von Weiß, cp aus Sicht von Weiß
const winPct = cp => 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * clamp(cp, -2000, 2000))) - 1);
const moveAcc = (before, after) => clamp(103.1668 * Math.exp(-0.04354 * Math.max(0, before - after)) - 3.1669, 0, 100);
const fmtEval = (cp, mate) => mate != null ? (mate === 0 ? "#" : "M" + Math.abs(mate)) : (cp >= 0 ? "+" : "") + (cp / 100).toFixed(1);
