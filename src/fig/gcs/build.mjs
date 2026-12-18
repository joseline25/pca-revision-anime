// Figure Anatomy : Cloud Storage, le cycle de vie d’un objet vu comme un monte-charge devant un casier à quatre étages.
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { k, tools, writePage } from "../common/bench.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const WIDTH = 640, HEIGHT = 360;
const G = {
  PLATE: { x: -146, y: -70, w: 284, d: 102, r: 8 },
  UNIT: { x0: -78, x1: 52, y0: -60, y1: -30 },
  LEVELS: [64, 46, 28, 10], // Standard (haut) → Archive (bas)
  SHELF_T: 2,
  COL: [76, -56], COL_TOP: 86,
  FORK: { x: 62, y: -52, w: 28, d: 22, r: 1.2 }, FORK_T: 2, OBJ: [76, -41],
  BIN: { x: 102, y: -50, w: 20, d: 20, r: 1.6 }, BIN_H: 14,
  DIAL: [-110, 6], KNOB: [110, 8],
  AGE_MAX: 800, DELETE_AT: 730,
  RULES: [[30, 1], [90, 2], [365, 3]],
};
const P = k.fitProjection(
  [...k.boxCorners(G.PLATE, -17, 0), [G.UNIT.x0, G.UNIT.y0, 84], [G.COL[0] + 6, G.COL[1], G.COL_TOP + 6], [G.UNIT.x0, G.UNIT.y1, 84]],
  WIDTH, HEIGHT, { pad: 24, azimuth: 58 },
);
const T = tools(P);
const { at, S, L, Dt, byDepth, face } = T;
const share = (age) => Math.sqrt(Math.min(age, G.AGE_MAX) / G.AGE_MAX); // cadran non linéaire : les premiers jours restent lisibles

// ---------- le casier ----------
function unitBack() {
  const { x0, x1, y0, y1 } = G.UNIT;
  const out = [T.halo({ x: x0 - 2, y: y0 - 2, w: x1 - x0 + 4, d: y1 - y0 + 4, r: 2 }, 0.5)];
  out.push(S(k.slabOf({ x: x0 - 3, y: y0 - 2, w: x1 - x0 + 6, d: y1 - y0 + 3, r: 1 }, 0, 2, P, 2, 0.4), { tone: "lo" })); // socle
  out.push(S(k.slabOf({ x: x0, y: y0, w: x1 - x0, d: 2, r: 0.4 }, 2, 78, P, 2), { tone: "lo" })); // dos
  // rainures verticales du dos
  [x0 + 20, x0 + 52, x0 + 84, x0 + 116].forEach((x) => out.push(L(k.pathOf([at([x, y0 + 2, 2]), at([x, y0 + 2, 80])]), { tone: "faint" })));
  out.push(S(k.slabOf({ x: x0, y: y0, w: 4, d: y1 - y0, r: 0.6 }, 2, 78, P, 2, 0.3), { tone: "mid" })); // flanc gauche
  return out.join("");
}
function shelf(level, n) {
  const { x0, x1, y0, y1 } = G.UNIT;
  const z = G.LEVELS[level];
  const plate = { x: x0 + 4, y: y0 + 2, w: x1 - x0 - 8, d: y1 - y0 - 2, r: 0.4 };
  const out = [S(k.slabOf(plate, z - G.SHELF_T, G.SHELF_T, P, 2), { tone: "mid" })];
  // repère d’étage : un point gravé par étage sur le chant avant
  const dots = [];
  for (let i = 0; i <= level; i++) dots.push(at([x0 + 8 + i * 3.2, y1, z - 1]));
  out.push(Dt(dots, { size: 0.5, tone: "mid" }));
  // objets déjà rangés à cet étage
  const xs = [];
  for (let i = 0; i < n; i++) xs.push(x0 + 16 + i * 13.5);
  for (const x of byDepth(xs.map((x) => [x, y0 + 15, z]))) out.push(T.cart(x[0], x[1], z, { h: 11, w: 9, tone: level === 0 ? "hi" : level === 3 ? "mid" : "hi" }));
  return out.join("");
}
function unitFront() {
  const { x0, x1, y0, y1 } = G.UNIT;
  const out = [S(k.slabOf({ x: x1 - 4, y: y0, w: 4, d: y1 - y0, r: 0.6 }, 2, 78, P, 2, 0.3), { tone: "mid", inner: L(k.sideSeam({ x: x1 - 4, y: y0, w: 4, d: y1 - y0, r: 0.6 }, 40, P, 2), { tone: "faint" }) })]; // flanc droit
  const cap = { x: x0 - 2, y: y0 - 1, w: x1 - x0 + 4, d: y1 - y0 + 2, r: 1 };
  out.push(S(k.slabOf(cap, 80, 3, P, 3, 0.5), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(cap, 3), 83, P, 3), { tone: "faint" }));
  out.push(Dt(k.corners(cap, 2.2).map(([x, y]) => at([x, y, 83])), { size: 0.4 }));
  // vis de flanc
  [12, 30, 48, 66].forEach((z) => out.push(Dt([at([x1, y1 - 4, z]), at([x1, y0 + 4, z])], { size: 0.4, tone: "lo" })));
  return out.join("");
}

// ---------- monte-charge (colonne, chariot, fourche) ----------
function column() {
  const [cx, cy] = G.COL;
  const out = [T.halo({ x: cx - 8, y: cy - 8, w: 16, d: 16, r: 4 }, 0.6)];
  out.push(S(k.cylinder(cx, cy, 7, 0, 2.4, P, 28), { tone: "lo" }));
  out.push(Dt([[cx - 5, cy], [cx + 5, cy], [cx, cy + 5]].map(([x, y]) => at([x, y, 2.4])), { size: 0.4 }));
  out.push(S(k.cylinder(cx, cy, 2.8, 2.4, G.COL_TOP - 2.4, P, 24), { tone: "mid", crease: "none", inner: L([30, 60].map((z) => k.sideArc(cx, cy, 2.8, z, P, 12)).join(""), { tone: "faint" }) }));
  // potence : bras reliant la colonne au chapeau du casier
  const arm = { x: G.UNIT.x1 - 4, y: cy - 2.5, w: cx - G.UNIT.x1 + 4, d: 5, r: 1 };
  out.push(S(k.slabOf(arm, G.COL_TOP - 4, 4, P, 2, 0.3), { tone: "mid" }));
  out.push(S(k.cylinder(cx, cy, 4.6, G.COL_TOP - 4.5, 5, P, 24, 0.4), { tone: "mid" }));
  out.push(S(k.cylinder(cx, cy, 2.6, G.COL_TOP + 0.5, 2.6, P, 20), { tone: "mid" }));
  out.push(L(k.knurl(cx, cy, 2.6, G.COL_TOP + 0.5, G.COL_TOP + 3.1, 14, P), { tone: "lo" }));
  return out.join("");
}
function carriage(z) { // construit à la hauteur z (dessus de fourche)
  const [cx, cy] = G.COL;
  const out = [];
  const block = { x: cx - 7, y: cy - 6, w: 14, d: 12, r: 1.4 };
  out.push(S(k.slabOf(block, z - 10, 14, P, 3, 0.5), { tone: "mid", inner: L(k.sideSeam(block, z - 6, P, 3), { tone: "faint" }) }));
  out.push(Dt([at([cx - 4.4, cy + 6, z]), at([cx + 4.4, cy + 6, z]), at([cx - 4.4, cy + 6, z - 7]), at([cx + 4.4, cy + 6, z - 7])], { size: 0.4 }));
  out.push(S(k.slabOf(G.FORK, z - G.FORK_T, G.FORK_T, P, 2, 0.3), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(G.FORK, 2), z, P, 2), { tone: "faint" }));
  // butées de fourche
  [[G.FORK.x + 1, G.FORK.y + G.FORK.d - 2.4], [G.FORK.x + G.FORK.w - 3, G.FORK.y + G.FORK.d - 2.4]].forEach(([x, y]) => out.push(S(k.slabOf({ x, y, w: 2, d: 2.4, r: 0.4 }, z, 2.2, P, 2), { tone: "mid", crease: "none" })));
  return out.join("");
}

// ---------- bac de suppression ----------
function bin() {
  const B = G.BIN;
  const out = [T.halo(B)];
  out.push(S(k.slabOf(k.insetPlan(B, -2.5), 0, 2.4, P, 3, 0.4), { tone: "lo" }));
  out.push(S(k.slabOf(B, 2.4, G.BIN_H - 2.4, P, 3, 0.8), { tone: "mid", inner: L(k.sideSeam(B, 8, P, 3), { tone: "faint" }) }));
  const mouth = k.insetPlan(B, 2.4);
  out.push(`<path class="gc-void" d="${k.onTop(k.ringOf(mouth, 3), G.BIN_H, P, true)}"/>`);
  out.push(L(k.planOutline(mouth, G.BIN_H, P, 3), { tone: "lo" }));
  return out.join("");
}

// ---------- cadran d’âge et manivelle du temps ----------
const tickAt = [];
for (let d = 0; d <= G.AGE_MAX; d += d < 100 ? 10 : 50) tickAt.push([share(d), d % 100 === 0]);
const marks = [...G.RULES.map(([d]) => share(d)), share(G.DELETE_AT)];

const level0 = G.LEVELS[0];
const svg = k.figureSvg({
  width: WIDTH, height: HEIGHT,
  label: "Un casier à quatre étages sur un établi, qui représente les classes de Cloud Storage : Standard en haut, puis Nearline, Coldline et Archive en bas. Un monte-charge, à droite du casier, porte un objet mis en valeur ; il descend d’un étage chaque fois que l’âge de l’objet atteint une règle de cycle de vie (30, 90 puis 365 jours) et, à 730 jours, l’objet glisse dans le bac de suppression. Un cadran affiche l’âge de l’objet, avec un repère à chaque règle ; une manivelle fait avancer le temps.",
  body: [
    T.base(G.PLATE, { strip: { x: -96, y: G.PLATE.y + G.PLATE.d - 13, w: 200, d: 7, r: 1 }, tag: { x: -60, y: -2, text: "GCS" } }),
    unitBack(),
    [3, 2, 1, 0].map((lv) => shelf(lv, [6, 4, 3, 5][lv])).join(""),
    unitFront(),
    column(),
    `<g data-carriage>${carriage(level0)}</g>`,
    `<g data-obj>${T.cart(G.OBJ[0], G.OBJ[1], level0, { lit: true })}</g>`,
    bin(),
    T.dial(G.DIAL, { tickAt, marks }),
    `<path data-needle class="iso-line" data-tone="hi" d="${T.needle(G.DIAL[0], G.DIAL[1], 18.2, 0, 11, 3)}" data-free="" style="stroke-width:1.1"/>`,
    T.knob(G.KNOB),
    `<path data-pointer class="iso-line" data-tone="hi" d="${T.needle(G.KNOB[0], G.KNOB[1], 12, 0, 6.4, 0)}" data-free="end" style="stroke-width:1"/>`,
  ],
});

const live = `
const P = ${JSON.stringify(P)}, FROM = ${T.FROM}, SPAN = ${T.SPAN};
const G = ${JSON.stringify(G)};
const stage = document.querySelector(".iso-stage"), svg = stage.querySelector("svg"), readout = document.querySelector("[data-readout]");
const carEl = svg.querySelector("[data-carriage]"), objEl = svg.querySelector("[data-obj]"), needleEl = svg.querySelector("[data-needle]"), ptrEl = svg.querySelector("[data-pointer]");
const NAMES = ["Standard", "Nearline", "Coldline", "Archive"];
const share = (age) => Math.sqrt(Math.min(age, G.AGE_MAX) / G.AGE_MAX);
const ageOf = (s) => G.AGE_MAX * s * s;
// le modèle : les règles de cycle de vie du bucket
const classOf = (age) => age >= 365 ? 3 : age >= 90 ? 2 : age >= 30 ? 1 : 0;
const st = { age: 0, target: 0, z: G.LEVELS[0], slide: 0, alpha: 1, gone: 0, touring: !still.matches, clock: 0 };
let idle = 0;
const TOUR = 32; // secondes pour une vie complète d’objet
function step(dt) {
  if (st.touring) {
    st.clock += dt;
    const t = st.clock % (TOUR + 3);
    st.target = t < TOUR ? ageOf(Math.min(1, t / TOUR)) : G.AGE_MAX;
    if (t < dt * 1.5 && st.clock > 1) { st.age = 0; st.slide = 0; st.alpha = 0; }
  }
  st.age = follow(st.age, st.target, dt, 0.25);
  const dead = st.age >= G.DELETE_AT;
  const cls = classOf(st.age);
  st.z = follow(st.z, G.LEVELS[cls], dt, 0.35);
  st.slide = follow(st.slide, dead ? 1 : 0, dt, 0.3);
  st.alpha = follow(st.alpha, dead ? (st.slide > 0.95 ? 0 : 1) : 1, dt, 0.18);
  draw(cls, dead);
}
function draw(cls, dead) {
  carEl.setAttribute("transform", translateAlong(P, [0, 0, st.z - G.LEVELS[0]]));
  // l’objet suit la fourche, puis glisse vers le bac et s’y enfonce
  const dx = st.slide * (G.BIN.x + G.BIN.w / 2 - G.OBJ[0]);
  const dz = st.z - G.LEVELS[0] + st.slide * (G.BIN_H - 4 - st.z);
  objEl.setAttribute("transform", translateAlong(P, [dx, st.slide * (G.BIN.y + G.BIN.d / 2 - G.OBJ[1]), dz]));
  objEl.setAttribute("opacity", st.alpha.toFixed(2));
  needleEl.setAttribute("d", needleAt(G.DIAL[0], G.DIAL[1], 18.2, share(st.age), 11, 3));
  ptrEl.setAttribute("d", needleAt(G.KNOB[0], G.KNOB[1], 12, share(st.age), 6.4, 0));
  const days = Math.round(st.age);
  const rule = cls ? " (règle : âge ≥ " + [0, 30, 90, 365][cls] + " j)" : "";
  const text = dead ? "âge " + days + " j · supprimé (règle : âge ≥ 730 j)" : "âge " + days + " j · " + NAMES[cls] + rule;
  if (readout.textContent !== text) readout.textContent = text;
}
const go = runLoop(stage, step);
const steer = (age) => {
  st.touring = false; st.target = clamp(age, 0, G.AGE_MAX); if (st.target < G.DELETE_AT) st.alpha = Math.max(st.alpha, 0.01);
  clearTimeout(idle); idle = setTimeout(() => { st.touring = !still.matches; st.clock = Math.sqrt(st.age / G.AGE_MAX) * TOUR; go(); }, 6000);
  stage.setAttribute("aria-valuenow", String(Math.round(st.target))); stage.setAttribute("aria-valuetext", Math.round(st.target) + " jours");
  go();
};
stage.addEventListener("pointermove", (ev) => { const b = svg.getBoundingClientRect(); steer(ageOf(clamp(((ev.clientX - b.left) / b.width - 0.15) / 0.7, 0, 1))); });
stage.addEventListener("keydown", (ev) => {
  const d = ev.shiftKey ? 90 : 10, map = { ArrowRight: d, ArrowUp: d, ArrowLeft: -d, ArrowDown: -d };
  if (ev.key in map) { ev.preventDefault(); steer(st.target + map[ev.key]); }
  else if (ev.key === "Home") { ev.preventDefault(); steer(0); }
  else if (ev.key === "End") { ev.preventDefault(); steer(G.AGE_MAX); }
});
draw(0, false);
`;

writePage({
  out: join(HERE, "../../../sections/s2/cloud-storage/figure"),
  title: "Cloud Storage · cycle de vie",
  hint: "Survolez pour faire vieillir l’objet",
  readout: "âge 0 j · Standard",
  keys: [
    { mark: "lit", label: "L’objet suivi, porté par le monte-charge" },
    { mark: "raised", label: "Étages : Standard (haut), Nearline, Coldline, Archive (bas) ; un point gravé par étage" },
    { mark: "edge", label: "Repères du cadran : règles à 30, 90, 365 et 730 jours" },
  ],
  caption: "Un bucket avec quatre règles de cycle de vie : à 30 jours l’objet passe en Nearline, à 90 jours en Coldline, à 365 jours en Archive, et il est supprimé à 730 jours. La manivelle fait avancer l’âge ; le cadran est gradué en racine carrée pour que les premiers jours restent lisibles. Plus l’étage est bas, moins le stockage coûte et plus la lecture coûte ; la latence reste la même. Dans un vrai bucket, une règle s’applique en général dans les 24 heures qui suivent la condition.",
  svg,
  css: `.gc-void{fill:var(--anatomy-shade-0);stroke:none}.iso[data-theme="light"] .gc-void{fill:#cfcfcb}`,
  live,
  aria: `role="slider" aria-label="Âge de l’objet : flèches pour modifier, Maj pour aller plus vite" aria-valuemin="0" aria-valuemax="${G.AGE_MAX}" aria-valuenow="0" aria-valuetext="0 jour"`,
});
