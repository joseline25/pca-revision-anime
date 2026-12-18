// Figure Anatomy : Pub/Sub, un sujet qui copie chaque message vers deux abonnements, avec acquittements et lettres mortes.
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { k, tools, writePage } from "../common/bench.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const WIDTH = 640, HEIGHT = 330;
const G = {
  PLATE: { x: -150, y: -66, w: 256, d: 96, r: 8 },
  HOP: { x: -132, y: -34, w: 18, d: 16, r: 1.6 }, HOP_H: 34,
  FEED_Y: -26, FEED_X: [-112, -70],
  SPLIT: { x: -70, y: -52, w: 14, d: 52, r: 1.4 }, SPLIT_H: 18,
  LANES: [-42, -10], BELT_X: [-56, 72], BELT_Z: 7, BELT_W: 9,
  STATION_X: 80, HEAD_X: 64,
  DLQ: { x: 70, y: 8, w: 20, d: 18, r: 1.6 }, DLQ_H: 12,
  KNOB: [-112, 10],
  CAP: [3.0, 2.6], RMAX: 4, MAX_TRIES: 5, BAD_EVERY: 8, DEADLINE: 1.2,
};
const P = k.fitProjection([...k.boxCorners(G.PLATE, -17, 0), [G.HOP.x, G.HOP.y, 40], [G.STATION_X + 12, G.LANES[0] - 8, 40]], WIDTH, HEIGHT, { pad: 24, azimuth: 58 });
const T = tools(P);
const { at, S, L, Dt, byDepth } = T;
const TOK = 5.4, TOK_H = 4.6;

function hopper() {
  const H = G.HOP;
  const out = [T.halo(H)];
  out.push(S(k.slabOf(k.insetPlan(H, -2.5), 0, 2.5, P, 3, 0.4), { tone: "lo" }));
  out.push(S(k.slabOf(H, 2.5, G.HOP_H - 2.5, P, 3, 0.8), { tone: "mid", inner: L(k.sideSeam(H, 26, P, 3), { tone: "faint" }) }));
  // fenêtre de niveau sur la face avant
  const fy = H.y + H.d;
  out.push(L(T.face([[H.x + 5, fy, 8], [H.x + 13, fy, 8], [H.x + 13, fy, 24], [H.x + 5, fy, 24]]), { tone: "lo" }));
  [12, 16, 20].forEach((z) => out.push(L(k.pathOf([at([H.x + 5, fy, z]), at([H.x + 13, fy, z])]), { tone: "faint" })));
  const mouth = k.insetPlan(H, 2.4);
  out.push(`<path class="ps-void" d="${k.onTop(k.ringOf(mouth, 3), G.HOP_H, P, true)}"/>`);
  out.push(L(k.planOutline(mouth, G.HOP_H, P, 3), { tone: "lo" }));
  // jeton en attente au sommet de la colonne
  out.push(T.cart(H.x + H.w / 2, H.y + H.d / 2, G.HOP_H - 3, { h: TOK_H, w: TOK }));
  // trappe de sortie vers le convoyeur
  out.push(S(k.slabOf({ x: H.x + H.w, y: G.FEED_Y - 4, w: 3, d: 8, r: 0.6 }, 4, 6, P, 2), { tone: "mid" }));
  return out.join("");
}
function belt(x0, x1, y, w, z, legs) {
  const out = [];
  for (const x of legs) for (const dy of [-w / 2 + 1.2, w / 2 - 1.2]) out.push(S(k.cylinder(x, y + dy, 1.1, 0, z - 2, P, 10), { tone: "mid", crease: "none" }));
  const b = { x: x0, y: y - w / 2, w: x1 - x0, d: w, r: 1 };
  out.push(S(k.slabOf(b, z - 2, 2, P, 2, 0.3), { tone: "mid" }));
  // rouleaux visibles en bout et lattes de la bande
  out.push(L(k.lineOnTop([x0, y - w / 2 + 1.2], [x1, y - w / 2 + 1.2], z, P), { tone: "faint" }));
  out.push(L(k.lineOnTop([x0, y + w / 2 - 1.2], [x1, y + w / 2 - 1.2], z, P), { tone: "faint" }));
  for (let x = x0 + 6; x < x1 - 2; x += 6) out.push(L(k.lineOnTop([x, y - w / 2 + 1.2], [x, y + w / 2 - 1.2], z, P), { tone: "faint" }));
  return out.join("");
}
function splitter() {
  const B = G.SPLIT;
  const out = [T.halo(B, 0.5)];
  out.push(S(k.slabOf(B, 0, G.SPLIT_H, P, 3, 0.8), { tone: "mid", inner: L(k.sideSeam(B, 12, P, 3), { tone: "faint" }) }));
  out.push(L(k.planOutline(k.insetPlan(B, 2.4), G.SPLIT_H, P, 3), { tone: "faint" }));
  out.push(Dt(k.corners(B, 1.8).map(([x, y]) => at([x, y, G.SPLIT_H])), { size: 0.4 }));
  // trois bouches : l’entrée du sujet, les deux sorties d’abonnement
  [[G.FEED_Y, B.x], ...G.LANES.map((y) => [y, B.x + B.w])].forEach(([y, x]) => {
    out.push(`<path class="ps-void" d="${T.face([[x, y - 4, G.BELT_Z - 1], [x, y + 4, G.BELT_Z - 1], [x, y + 4, G.BELT_Z + 6], [x, y - 4, G.BELT_Z + 6]])}"/>`);
    out.push(L(T.face([[x, y - 4, G.BELT_Z - 1], [x, y + 4, G.BELT_Z - 1], [x, y + 4, G.BELT_Z + 6], [x, y - 4, G.BELT_Z + 6]]), { tone: "lo" }));
  });
  return out.join("");
}
function stationBase(i) {
  const y = G.LANES[i], x = G.STATION_X;
  const box = { x: x - 8, y: y - 9, w: 16, d: 18, r: 1.4 };
  const out = [T.halo(box, 0.6)];
  out.push(S(k.slabOf(box, 0, 12, P, 3, 0.6), { tone: "mid", inner: L(k.sideSeam(box, 4, P, 3), { tone: "faint" }) }));
  out.push(L(k.planOutline(k.insetPlan(box, 2.4), 12, P, 3), { tone: "faint" }));
  // colonne et bras de la presse, au-dessus de la tête de file
  out.push(S(k.cylinder(x + 2, y, 2.2, 12, 23, P, 14), { tone: "mid", crease: "none" }));
  out.push(S(k.slabOf({ x: G.HEAD_X - 3.5, y: y - 2.2, w: x + 2 - G.HEAD_X + 5.5, d: 4.4, r: 0.8 }, 35, 3, P, 2, 0.3), { tone: "mid" }));
  out.push(Dt([at([x + 2, y, 38]), at([G.HEAD_X, y, 38])], { size: 0.4 }));
  return out.join("");
}
function stationLamp(i) { const y = G.LANES[i]; return at([G.STATION_X + 3, y + 9, 8]); }
function press(i) { // tête de presse au repos (haute), déplacée dans la page
  const y = G.LANES[i];
  return S(k.cylinder(G.HEAD_X, y, 1.2, 22, 13, P, 12), { tone: "mid", crease: "none" })
    + S(k.slabOf({ x: G.HEAD_X - 3.6, y: y - 3.6, w: 7.2, d: 7.2, r: 1.2 }, 19, 3, P, 2, 0.3), { tone: "mid" });
}
function dlq() {
  const B = G.DLQ;
  const out = [T.halo(B)];
  out.push(S(k.slabOf(k.insetPlan(B, -2.2), 0, 2.2, P, 3, 0.4), { tone: "lo" }));
  out.push(S(k.slabOf(B, 2.2, G.DLQ_H - 2.2, P, 3, 0.8), { tone: "mid", inner: L(k.sideSeam(B, 7, P, 3), { tone: "faint" }) }));
  const mouth = k.insetPlan(B, 2.2);
  out.push(`<path class="ps-void" d="${k.onTop(k.ringOf(mouth, 3), G.DLQ_H, P, true)}"/>`);
  out.push(L(k.planOutline(mouth, G.DLQ_H, P, 3), { tone: "lo" }));
  // goulotte depuis la file B
  const y0 = G.LANES[1] + G.BELT_W / 2;
  out.push(S(k.slabOf({ x: G.HEAD_X - 4, y: y0, w: 8, d: B.y - y0 + 2, r: 0.6 }, G.DLQ_H - 0.4, 0.8, P, 2), { tone: "lo", crease: "none" }));
  return out.join("");
}

const svg = k.figureSvg({
  width: WIDTH, height: HEIGHT,
  label: "Un distributeur de messages sur un établi, qui représente Pub/Sub. À gauche, une colonne, le sujet, dépose chaque message publié sur un convoyeur jusqu’à un boîtier de copie, qui envoie une copie sur chacun de deux convoyeurs : les abonnements A et B. Les messages font la queue jusqu’à une presse, l’abonné, qui les acquitte un par un. Certains messages sont mal formés pour l’abonné B : il ne les acquitte pas, ils reviennent en fin de file, et après cinq tentatives ils glissent dans un bac de lettres mortes. Une molette règle le débit de publication.",
  body: [
    T.base(G.PLATE, { strip: { x: -70, y: G.PLATE.y + G.PLATE.d - 12, w: 140, d: 7, r: 1 }, tag: { x: -84, y: 0, text: "PUB/SUB" } }),
    hopper(),
    belt(G.FEED_X[0] + 2, G.FEED_X[1], G.FEED_Y, 8, G.BELT_Z, [-100, -80]),
    `<g data-feed></g>`,
    splitter(),
    belt(G.BELT_X[0], G.BELT_X[1], G.LANES[0], G.BELT_W, G.BELT_Z, [-40, 10, 60]), `<g data-lane="0"></g>`, stationBase(0), `<g data-press="0">${press(0)}</g>`,
    belt(G.BELT_X[0], G.BELT_X[1], G.LANES[1], G.BELT_W, G.BELT_Z, [-40, 10, 60]), `<g data-lane="1"></g>`, stationBase(1), `<g data-press="1">${press(1)}</g>`,
    [0, 1].map((i) => { const [x, y] = stationLamp(i); return `<g class="iso-dots ps-lamp" data-lamp="${i}" data-tone="hi"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.3"/></g>`; }).join(""),
    dlq(), `<g data-dlq></g>`,
    T.knob(G.KNOB),
    `<path data-pointer class="iso-line" data-tone="hi" d="${T.needle(G.KNOB[0], G.KNOB[1], 12, 0.4, 6.4, 0)}" data-free="end" style="stroke-width:1"/>`,
  ],
});

const live = `
const P = ${JSON.stringify(P)}, FROM = ${T.FROM}, SPAN = ${T.SPAN};
const G = ${JSON.stringify(G)};
const TOK = ${TOK}, TOK_H = ${TOK_H};
const stage = document.querySelector(".iso-stage"), svg = stage.querySelector("svg"), readout = document.querySelector("[data-readout]");
const $ = (s) => svg.querySelector(s);
const feedEl = $("[data-feed]"), laneEl = [0, 1].map((i) => $('[data-lane="' + i + '"]')), pressEl = [0, 1].map((i) => $('[data-press="' + i + '"]'));
const lampEl = [0, 1].map((i) => $('[data-lamp="' + i + '"]')), dlqEl = $("[data-dlq]"), ptrEl = $("[data-pointer]");
function tok(x, y, z, bad, lit) {
  const b = { x: x - TOK / 2, y: y - TOK / 2, w: TOK, d: TOK, r: 0.8 };
  return solidSvg(slabOf(b, z, TOK_H, P, 2, 0.3), { tone: "hi", crease: "lo", lit }) + (bad ? lineSvg(ring(x, y, 1.4, z + TOK_H, P, 12), { tone: "lo" }) : "");
}
// le modèle : chaque abonnement reçoit une copie ; l’abonné acquitte à son rythme ; un message non acquitté revient après le délai
const st = { r: 1.5, rT: 1.5, up: [true, true], acc: 0, seq: 0, dead: 0, acked: [0, 0], touring: !still.matches, clock: 0 };
const feed = [], q = [[], []], dl = [], wait = [];
const busy = [0, 0], head = [null, null];
const SLOT = TOK + 1.6;
const TOUR = [[0, 1.5, true], [8, 3.4, true], [15, 1.5, false], [24, 1.5, true]], TOUR_LEN = 42;
let idle = 0;
function step(dt) {
  if (st.touring) {
    st.clock += dt; const c = st.clock % TOUR_LEN; let row = TOUR[0];
    for (const r of TOUR) if (c >= r[0]) row = r;
    st.rT = row[1]; st.up = [row[2], true];
  }
  st.r = follow(st.r, st.rT, dt, 0.4);
  // publication
  st.acc += dt * st.r;
  while (st.acc >= 1) { st.acc -= 1; st.seq++; feed.push({ x: G.FEED_X[0], bad: st.seq % G.BAD_EVERY === 0 }); }
  // convoyeur du sujet → boîtier de copie : une copie par abonnement
  for (const m of feed) m.x += dt * 40;
  while (feed.length && feed[0].x >= G.FEED_X[1] - 2) {
    const m = feed.shift();
    for (let i = 0; i < 2; i++) q[i].push({ x: G.BELT_X[0] + 2, bad: m.bad && i === 1, tries: 0, a: 1, back: 0 });
  }
  for (let i = 0; i < 2; i++) {
    const lane = q[i];
    // la tête de file passe sous la presse si l’abonné est en marche
    if (st.up[i] && !head[i] && lane.length && lane[0].x >= G.HEAD_X - SLOT) { head[i] = lane[0]; busy[i] = 0; }
    if (head[i]) {
      busy[i] += dt;
      const m = head[i];
      if (busy[i] >= 1 / G.CAP[i]) {
        lane.shift(); head[i] = null;
        if (!m.bad) st.acked[i]++;
        else { // pas d’acquittement : le message est relivré après le délai, ou part en lettres mortes
          m.tries++;
          if (m.tries >= G.MAX_TRIES) { dl.push({ t: 0 }); st.dead++; }
          else wait.push({ m, i, t: G.DEADLINE });
        }
      }
    }
    // chaque message avance vers sa place dans la file
    lane.forEach((m, j) => {
      const slot = G.HEAD_X - j * SLOT;
      if (m.back) { m.x = slot - 10; m.back = 0; }
      m.x = still.matches ? slot : Math.min(slot, m.x + dt * 70);
    });
  }
  for (const w of wait) { w.t -= dt; if (w.t <= 0) { w.m.back = 1; q[w.i].splice(Math.min(2, q[w.i].length), 0, w.m); } }
  for (let n = wait.length - 1; n >= 0; n--) if (wait[n].t <= 0) wait.splice(n, 1);
  dl.forEach((d) => (d.t += dt));
  while (dl.length > 4) dl.shift();
  draw();
}
function pressDip(i) { if (!head[i]) return 0; const t = busy[i] * G.CAP[i]; return t < 1 ? Math.sin(Math.min(1, t) * Math.PI) : 0; }
function draw() {
  feedEl.innerHTML = feed.map((m) => tok(m.x, G.FEED_Y, G.BELT_Z, false, false)).join("");
  for (let i = 0; i < 2; i++) {
    const lane = q[i].filter((m) => m.x <= G.HEAD_X + 0.5).slice(0, 18);
    const order = [...lane].sort((a, b) => a.x - b.x);
    laneEl[i].innerHTML = order.map((m) => tok(m.x, G.LANES[i], G.BELT_Z, m.bad, m === head[i])).join("");
    pressEl[i].setAttribute("transform", translateAlong(P, [0, 0, -pressDip(i) * 5.4]));
    const t = st.up[i] ? "hi" : "lo"; if (lampEl[i].getAttribute("data-tone") !== t) lampEl[i].setAttribute("data-tone", t);
  }
  // lettres mortes : le message glisse dans le bac
  dlqEl.innerHTML = dl.filter((d) => d.t < 1.2).map((d) => {
    const u = Math.min(1, d.t / 0.8), y = G.LANES[1] + (G.DLQ.y + G.DLQ.d / 2 - G.LANES[1]) * u, z = G.BELT_Z + (G.DLQ_H - 5 - G.BELT_Z) * u;
    return '<g opacity="' + (d.t < 0.8 ? 1 : Math.max(0, 1 - (d.t - 0.8) / 0.4)).toFixed(2) + '">' + tok(G.HEAD_X, y, z, true, false) + "</g>";
  }).join("");
  ptrEl.setAttribute("d", needleAt(G.KNOB[0], G.KNOB[1], 12, st.r / G.RMAX, 6.4, 0));
  const f = (v) => v.toFixed(1).replace(".", ",");
  const text = f(st.r) + " msg/s publiés · A " + (st.up[0] ? "" : "arrêté, ") + q[0].length + " en attente · B " + (q[1].length + wait.length) + " en attente · lettres mortes " + st.dead;
  if (readout.textContent !== text) readout.textContent = text;
}
const go = runLoop(stage, step);
const hold = () => { st.touring = false; clearTimeout(idle); idle = setTimeout(() => { st.touring = !still.matches; st.clock = 0; go(); }, 8000); go(); };
stage.addEventListener("pointermove", (ev) => { const b = svg.getBoundingClientRect(); st.rT = Math.round(clamp(((ev.clientX - b.left) / b.width - 0.15) / 0.7, 0, 1) * G.RMAX * 4) / 4; hold(); });
stage.addEventListener("click", () => { st.up[0] = !st.up[0]; hold(); });
stage.addEventListener("keydown", (ev) => {
  if (ev.key === "ArrowRight" || ev.key === "ArrowUp") { ev.preventDefault(); st.rT = clamp(st.rT + 0.5, 0, G.RMAX); }
  else if (ev.key === "ArrowLeft" || ev.key === "ArrowDown") { ev.preventDefault(); st.rT = clamp(st.rT - 0.5, 0, G.RMAX); }
  else if (ev.key === " " || ev.key === "Enter") { ev.preventDefault(); st.up[0] = !st.up[0]; }
  else return;
  hold();
});
draw();
`;

writePage({
  out: join(HERE, "../../../sections/s2/pubsub-dataflow/figure"),
  title: "Pub/Sub · sujet et abonnements",
  hint: "Survolez · clic : arrêter A",
  readout: "1,5 msg/s publiés · A 0 en attente · B 0 en attente · lettres mortes 0",
  keys: [
    { mark: "lit", label: "Le message sous la presse : en cours de traitement par l’abonné" },
    { mark: "raised", label: "Messages ; un anneau marque ceux que l’abonné B ne sait pas traiter" },
    { mark: "edge", label: "Voyants des presses : abonné en marche" },
  ],
  caption: "Un sujet et deux abonnements. Chaque message publié est copié une fois par abonnement : A et B reçoivent tout, chacun dans sa file. L’abonné A traite 3 msg/s, l’abonné B 2,6 msg/s : au-delà, la file s’allonge, sans rien perdre. Un message sur huit est mal formé pour B : B ne l’acquitte pas, il est relivré après le délai d’acquittement et, après cinq tentatives, part dans le sujet de lettres mortes. Un clic arrête l’abonné A : sa file grossit, celle de B ne bouge pas. Les délais sont raccourcis pour la démonstration.",
  svg,
  css: `.ps-void{fill:var(--anatomy-shade-0);stroke:none}.iso[data-theme="light"] .ps-void{fill:#cfcfcb}.ps-lamp circle{transition:opacity .3s}.ps-lamp[data-tone="hi"] circle{fill:var(--anatomy-lit)}.ps-lamp[data-tone="lo"] circle{opacity:.2}`,
  live,
  aria: `role="application" aria-label="Pub/Sub : flèches pour régler le débit de publication, Espace pour arrêter ou relancer l’abonné A"`,
});
