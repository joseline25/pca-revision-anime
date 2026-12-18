// Figure Anatomy : Cloud Run, des guichets qui s’ouvrent selon la concurrence demandée, avec démarrage à froid et minimum d’instances.
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { k, tools, writePage } from "../common/bench.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const WIDTH = 640, HEIGHT = 340;
const G = {
  PLATE: { x: -150, y: -66, w: 300, d: 108, r: 8 },
  BAY_X: [-100, -60, -20, 20, 60, 100], BAY_Y: -36, BOX: { w: 30, d: 22, h: 16 },
  TRAY: { x: -128, y: 8, w: 52, d: 20, r: 1.6 },
  SWITCH: [-46, 18], DIAL: [52, 18], KNOB: [116, 18],
  CONC: 80, SLOT: 20, DUR: 0.2, RMAX: 2000, COLD: 2.5, IDLE: 5,
};
const P = k.fitProjection([...k.boxCorners(G.PLATE, -17, 0), [-100, -48, 30], [100, -48, 30]], WIDTH, HEIGHT, { pad: 24, azimuth: 58 });
const T = tools(P);
const { at, S, L, Dt } = T;
const bayPlan = (i) => ({ x: G.BAY_X[i] - G.BOX.w / 2, y: G.BAY_Y - G.BOX.d / 2, w: G.BOX.w, d: G.BOX.d, r: 1.6 });
const SLOTS = [[-6, -4], [6, -4], [-6, 5], [6, 5]];

function bay(i) {
  const B = bayPlan(i), pad = k.insetPlan(B, -3);
  const out = [S(k.slabOf(pad, 0, 1.2, P, 3, 0.3), { tone: "lo", crease: "none" })];
  out.push(L(k.planOutline(k.insetPlan(B, 1), 1.2, P, 3), { tone: "lo" }));
  for (let j = 0; j <= i; j++) out.push(Dt([at([pad.x + 3 + j * 2.6, pad.y + pad.d, 0.6])], { size: 0.4 }));
  return out.join("");
}
// guichet (instance) construit debout ; la page le fait monter et apparaître
function inst(i) {
  const B = bayPlan(i), h = G.BOX.h, z0 = 1.2;
  const out = [S(k.slabOf(B, z0, h, P, 3, 0.8), { tone: "mid", inner: L(k.sideSeam(B, z0 + 5, P, 3), { tone: "faint" }) })];
  out.push(L(k.planOutline(k.insetPlan(B, 2.2), z0 + h, P, 3), { tone: "faint" }));
  SLOTS.forEach(([dx, dy]) => out.push(L(k.ring(G.BAY_X[i] + dx, G.BAY_Y + dy, 3.2, z0 + h, P, 20), { tone: "lo" })));
  const fy = B.y + B.d;
  for (let j = 0; j < 3; j++) out.push(L(T.face([[B.x + 4, fy, z0 + 7 + j * 2.6], [B.x + 12, fy, z0 + 7 + j * 2.6], [B.x + 12, fy, z0 + 8.4 + j * 2.6], [B.x + 4, fy, z0 + 8.4 + j * 2.6]]), { tone: "lo" }));
  return out.join("");
}
const lampAt = (i) => { const B = bayPlan(i); return [B.x + B.w - 5, B.y + B.d, 1.2 + 10]; };
const tok = (x, y, z, lit) => S(k.cylinder(x, y, 2.6, z, 3.4, P, 16, 0.4), { tone: "hi", lit }) + L(k.ring(x, y, 1, z + 3.4, P, 10), { tone: lit ? "lit" : "mid" });

function tray() {
  const B = G.TRAY;
  const out = [T.halo(B, 0.6), S(k.slabOf(B, 0, 4, P, 3, 0.6), { tone: "mid" })];
  const well = k.insetPlan(B, 2.4);
  out.push(`<path class="rn-void" d="${k.onTop(k.ringOf(well, 3), 4, P, true)}"/>`, L(k.planOutline(well, 4, P, 3), { tone: "lo" }));
  return out.join("");
}
// interrupteur du minimum d’instances : levier à gauche (0) ou à droite (1)
function sw(on) {
  const [x, y] = G.SWITCH, b = { x: x - 10, y: y - 7, w: 20, d: 14, r: 2 };
  const tip = on ? [x + 5, y, 12] : [x - 5, y, 12];
  return S(k.slabOf(b, 0, 5, P, 3, 0.6), { tone: "mid" }) + L(k.planOutline({ x: x - 7, y: y - 1.6, w: 14, d: 3.2, r: 1.4 }, 5, P, 3), { tone: "lo" })
    + L(k.pathOf([at([x, y, 5]), at(tip)]), { tone: "hi" }) + Dt([at([x, y, 5])], { size: 0.8, tone: "hi" }) + `<g class="iso-dots" data-tone="hi"><circle cx="${at(tip)[0].toFixed(1)}" cy="${at(tip)[1].toFixed(1)}" r="1.6"/></g>`
    + Dt([at([x - 7, y + 7, 2.5]), at([x + 7, y + 7, 2.5]), at([x + 6, y + 7, 2.5])].slice(0, on ? 3 : 1), { size: 0.4 });
}

const svg = k.figureSvg({
  width: WIDTH, height: HEIGHT,
  label: "Six emplacements de guichets sur un établi, qui représentent les instances d’un service Cloud Run. Chaque guichet a quatre places sur le dessus, une par tranche de 20 requêtes simultanées, soit 80, la concurrence par défaut. Quand la demande dépasse la capacité, un nouveau guichet monte de son emplacement : son voyant clignote pendant le démarrage à froid, et les requêtes attendent dans le bac devant. Sans trafic, les guichets redescendent jusqu’à zéro, sauf si l’interrupteur du minimum d’instances en garde un. Une molette règle le trafic ; un cadran affiche les requêtes en attente.",
  body: [
    T.base(G.PLATE, { strip: { x: -116, y: G.PLATE.y + G.PLATE.d - 10, w: 100, d: 6, r: 1 }, tag: { x: -20, y: 6, text: "RUN" } }),
    G.BAY_X.map((_, i) => bay(i) + `<g data-inst="${i}" style="display:none">${inst(i)}</g><g data-tok="${i}"></g>`).join(""),
    G.BAY_X.map((_, i) => { const [x, y] = at(lampAt(i)); return `<g class="iso-dots rn-lamp" data-lamp="${i}" data-tone="lo" style="display:none"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.2"/></g>`; }).join(""),
    tray(), `<g data-queue></g>`,
    `<g data-switch>${sw(false)}</g>`,
    T.dial(G.DIAL, { ticks: 16, every: 4, marks: [] }),
    `<path data-needle class="iso-line" data-tone="hi" d="${T.needle(G.DIAL[0], G.DIAL[1], 18.2, 0, 11, 3)}" data-free="" style="stroke-width:1.1"/>`,
    T.knob(G.KNOB),
    `<path data-pointer class="iso-line" data-tone="hi" d="${T.needle(G.KNOB[0], G.KNOB[1], 12, 0, 6.4, 0)}" data-free="end" style="stroke-width:1"/>`,
  ],
});
const TOKS = G.BAY_X.map((_, i) => SLOTS.map(([dx, dy]) => tok(G.BAY_X[i] + dx, G.BAY_Y + dy, 1.2 + G.BOX.h, true)));
const QTOK = Array.from({ length: 8 }, (_, n) => tok(G.TRAY.x + 8 + (n % 4) * 12, G.TRAY.y + 6 + Math.floor(n / 4) * 8, 1.2, false));
const SW = { off: sw(false), on: sw(true) };

const live = `
const P = ${JSON.stringify(P)}, FROM = ${T.FROM}, SPAN = ${T.SPAN};
const G = ${JSON.stringify(G)};
const TOKS = ${JSON.stringify(TOKS)}, QTOK = ${JSON.stringify(QTOK)}, SW = ${JSON.stringify(SW)};
const stage = document.querySelector(".iso-stage"), svg = stage.querySelector("svg"), readout = document.querySelector("[data-readout]");
const $ = (s) => svg.querySelector(s);
const instEl = G.BAY_X.map((_, i) => $('[data-inst="' + i + '"]')), tokEl = G.BAY_X.map((_, i) => $('[data-tok="' + i + '"]'));
const lampEl = G.BAY_X.map((_, i) => $('[data-lamp="' + i + '"]')), qEl = $("[data-queue]"), swEl = $("[data-switch]"), needleEl = $("[data-needle]"), ptrEl = $("[data-pointer]");
// le modèle : concurrence demandée = débit × durée ; instances = concurrence / 80 ; une instance neuve démarre à froid
const st = { r: 0, rT: 0, min: 0, touring: !still.matches, clock: 0, inst: G.BAY_X.map(() => ({ s: "off", t: 0, rise: 0, idle: 0 })) };
const TOUR = [[0, 0, 0], [3, 300, 0], [10, 1100, 0], [18, 0, 0], [28, 0, 1], [31, 700, 1], [38, 0, 1]], TOUR_LEN = 44;
let idle = 0, lastSw = -1;
function step(dt) {
  if (st.touring) {
    st.clock += dt; const c = st.clock % TOUR_LEN; let row = TOUR[0];
    for (const r of TOUR) if (c >= r[0]) row = r;
    st.rT = row[1]; st.min = row[2];
  }
  st.r = follow(st.r, st.rT, dt, 0.4);
  const C = st.r * G.DUR, need = Math.max(st.min, Math.ceil(C / G.CONC - 1e-6));
  const I = st.inst;
  // démarrer ce qui manque, arrêter ce qui reste inactif trop longtemps
  let alive = I.filter((x) => x.s !== "off").length;
  for (const x of I) if (alive < need && x.s === "off") { x.s = "cold"; x.t = 0; alive++; }
  I.forEach((x) => { x.t += dt; if (x.s === "cold" && x.t >= G.COLD) { x.s = "up"; x.t = 0; } });
  const ready = I.filter((x) => x.s === "up");
  let left = C;
  ready.forEach((x) => { x.load = Math.min(G.CONC, left); left -= x.load; });
  I.forEach((x, n) => {
    if (x.s !== "up") return;
    const keep = I.filter((y, m) => y.s !== "off" && m < n).length < st.min;
    x.idle = x.load > 0 || keep ? 0 : x.idle + dt;
    if (x.idle > G.IDLE) { x.s = "off"; x.t = 0; x.idle = 0; }
  });
  I.forEach((x) => { x.rise = follow(x.rise, x.s === "off" ? 0 : 1, dt, 0.35); });
  st.wait = Math.max(0, left);
  draw(C);
}
function draw(C) {
  const I = st.inst;
  I.forEach((x, i) => {
    const show = x.rise > 0.02;
    instEl[i].style.display = show ? "" : "none";
    instEl[i].setAttribute("opacity", (x.s === "cold" ? 0.55 : x.rise).toFixed(2));
    instEl[i].setAttribute("transform", translateAlong(P, [0, 0, (x.rise - 1) * 8]));
    const lit = x.s === "up" ? Math.ceil((x.load || 0) / G.SLOT - 1e-6) : 0;
    tokEl[i].innerHTML = TOKS[i].slice(0, lit).join("");
    lampEl[i].style.display = show ? "" : "none";
    const t = x.s === "up" ? "hi" : "lo"; if (lampEl[i].getAttribute("data-tone") !== t) lampEl[i].setAttribute("data-tone", t);
    lampEl[i].classList.toggle("rn-boot", x.s === "cold");
  });
  qEl.innerHTML = QTOK.slice(0, Math.min(8, Math.ceil(st.wait / G.SLOT - 1e-6))).join("");
  if (lastSw !== st.min) { lastSw = st.min; swEl.innerHTML = st.min ? SW.on : SW.off; }
  needleEl.setAttribute("d", needleAt(G.DIAL[0], G.DIAL[1], 18.2, Math.min(1, st.wait / 160), 11, 3));
  ptrEl.setAttribute("d", needleAt(G.KNOB[0], G.KNOB[1], 12, st.r / G.RMAX, 6.4, 0));
  const up = I.filter((x) => x.s === "up").length, cold = I.filter((x) => x.s === "cold").length;
  const text = Math.round(st.r) + " req/s → " + Math.round(C) + " simultanées · " + up + " instance" + (up > 1 ? "s" : "") + (cold ? " + " + cold + " à froid" : "") + (st.wait > 1 ? " · " + Math.round(st.wait) + " en attente" : "") + " · min " + st.min;
  if (readout.textContent !== text) readout.textContent = text;
}
const go = runLoop(stage, step);
const hold = () => { st.touring = false; clearTimeout(idle); idle = setTimeout(() => { st.touring = !still.matches; st.clock = 0; go(); }, 9000); go(); };
stage.addEventListener("pointermove", (ev) => { const b = svg.getBoundingClientRect(); st.rT = Math.round(clamp(((ev.clientX - b.left) / b.width - 0.15) / 0.7, 0, 1) * G.RMAX / 50) * 50; hold(); });
stage.addEventListener("click", () => { st.min = st.min ? 0 : 1; hold(); });
stage.addEventListener("keydown", (ev) => {
  if (ev.key === "ArrowRight" || ev.key === "ArrowUp") { ev.preventDefault(); st.rT = clamp(st.rT + 100, 0, G.RMAX); }
  else if (ev.key === "ArrowLeft" || ev.key === "ArrowDown") { ev.preventDefault(); st.rT = clamp(st.rT - 100, 0, G.RMAX); }
  else if (ev.key === " " || ev.key === "Enter") { ev.preventDefault(); st.min = st.min ? 0 : 1; }
  else return;
  hold();
});
draw(0);
`;

writePage({
  out: join(HERE, "../../../sections/s2/cloud-run/figure"),
  title: "Cloud Run · concurrence et démarrage à froid",
  hint: "Survolez · clic : minimum",
  readout: "0 req/s → 0 simultanées · 0 instance · min 0",
  keys: [
    { mark: "lit", label: "Places occupées : 20 requêtes simultanées chacune, 4 par instance (concurrence 80)" },
    { mark: "raised", label: "Guichets : instances ; voyant clignotant : démarrage à froid ; bac devant : requêtes en attente" },
    { mark: "edge", label: "Interrupteur : minimum d’instances (0 ou 1) ; cadran : requêtes en attente" },
  ],
  caption: "Chaque requête dure 0,2 s : la concurrence demandée vaut le débit multiplié par 0,2. Avec une concurrence de 80 par instance, Cloud Run ouvre autant d’instances que nécessaire ; une instance neuve démarre à froid et, pendant ce temps, les requêtes attendent. Sans trafic, les instances s’arrêtent jusqu’à zéro, sauf si un minimum d’instances en garde une au chaud. Dans la réalité, Cloud Run tient aussi compte du CPU, et le démarrage à froid dure de quelques centaines de millisecondes à quelques secondes ; ici il est ralenti pour être visible.",
  svg,
  css: `.rn-void{fill:var(--anatomy-shade-0);stroke:none}.iso[data-theme="light"] .rn-void{fill:#cfcfcb}.rn-lamp[data-tone="hi"] circle{fill:var(--anatomy-lit)}.rn-lamp[data-tone="lo"] circle{opacity:.35}.rn-boot circle{animation:rnb .5s steps(2) infinite}@keyframes rnb{50%{opacity:.1}}@media (prefers-reduced-motion:reduce){.rn-boot circle{animation:none}}`,
  live,
  aria: `role="application" aria-label="Cloud Run : flèches pour régler le trafic, Espace pour basculer le minimum d’instances"`,
});
