// Figure Anatomy : choisir son calcul, un escalier du plus contrôlé au plus géré, gravi tant que les contraintes le permettent.
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { k, tools, writePage, bar3 } from "../common/bench.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const WIDTH = 640, HEIGHT = 360;
const G = {
  PLATE: { x: -150, y: -96, w: 300, d: 154, r: 8 },
  STEP_W: 50, STEP_D: 40, STEP_H: [8, 18, 28, 38], GAP: 62,
  MANAGED: [4, 3, 2, 1], // couches que vous gérez : OS, orchestration, conteneur, code
  KNOB: [104, 32],
};
// les marches s’alignent sur l’horizontale de l’écran : aucune ne cache l’autre
const cam = k.cameraOf({ azimuth: 58, elevation: 30, scale: 1 });
const U = [cam.sinA, -cam.cosA], V = [cam.cosA, cam.sinA];
G.C = [0, 1, 2, 3].map((i) => [U[0] * G.GAP * (i - 1.5), -24 + U[1] * G.GAP * (i - 1.5)]);
G.PAWN = G.C.map(([x, y]) => [x - 10, y + 9]);
G.STACK = G.C.map(([x, y]) => [x + 10, y - 9]);
const P = k.fitProjection([...k.boxCorners(G.PLATE, -17, 0), ...G.C.map(([x, y], i) => [x, y, G.STEP_H[i] + 22])], WIDTH, HEIGHT, { pad: 24, azimuth: 58 });
const T = tools(P);
const { at, S, L, Dt } = T;

function step(i) {
  const [cx, cy] = G.C[i];
  const pl = { x: cx - G.STEP_W / 2, y: cy - G.STEP_D / 2, w: G.STEP_W, d: G.STEP_D, r: 1.2 };
  const h = G.STEP_H[i];
  const out = [T.halo(pl, 0.5)];
  out.push(S(k.slabOf(pl, 0, h, P, 3, 0.6), { tone: "mid", inner: L(k.sideSeam(pl, Math.min(5, h - 2), P, 3), { tone: "faint" }) }));
  out.push(L(k.planOutline(k.insetPlan(pl, 3), h, P, 3), { tone: "faint" }));
  // repère : i+1 points sur le nez de marche
  const dots = []; for (let j = 0; j <= i; j++) dots.push(at([pl.x + 5 + j * 3.2, pl.y + pl.d, h - 2.2]));
  out.push(Dt(dots, { size: 0.5 }));
  // pile des quatre couches : pleines si vous les gérez, creuses (contour seul) si Google les gère
  const [sx, sy] = G.STACK[i];
  for (let j = 0; j < 4; j++) {
    const yours = j >= 4 - G.MANAGED[i];
    const p = k.insetPlan({ x: sx - 10, y: sy - 8, w: 20, d: 16, r: 1 }, j * 0.8);
    out.push(S(k.slabOf(p, h + j * 4, 3.2, P, 3, 0.3), yours ? { tone: "hi", crease: "lo" } : { tone: "lo", crease: "faint", flat: true }));
  }
  out.push(L(k.ring(sx, sy, 1.4, h + 15.2, P, 12), { tone: "mid" }));
  // emplacement du pion
  out.push(L(k.ring(G.PAWN[i][0], G.PAWN[i][1], 4.6, h, P, 24), { tone: "lo" }));
  return out.join("");
}
// barrière au bord de la marche suivante, en travers du chemin du pion ; levée quand une contrainte interdit de monter
function gate(i, up, lit) {
  const [ax, ay] = G.PAWN[i], [bx, by] = G.PAWN[i + 1], z = G.STEP_H[i + 1];
  const mx = ax + (bx - ax) * 0.8, my = ay + (by - ay) * 0.8;
  const h = up ? 14 : 2;
  const a = [mx - V[0] * 7, my - V[1] * 7, z], b = [mx + V[0] * 7, my + V[1] * 7, z];
  return S(bar3(a, b, 2.4, h, P), { tone: up ? "hi" : "mid", lit: up && lit }) + Dt([at([b[0], b[1], z + h])], { size: 0.45, tone: up ? "hi" : "mid" });
}
const PAWN_SRC = `function pawnSvg(P, x, y, z) {
  return solidSvg(cylinder(x, y, 4, z, 2, P, 24, 0.4), { tone: "hi", lit: true })
    + solidSvg(cylinder(x, y, 2.2, z + 2, 6, P, 18), { tone: "hi", lit: true, crease: "none" })
    + solidSvg(cylinder(x, y, 3.4, z + 8, 3.4, P, 24, 1.2), { tone: "hi", lit: true })
    + lineSvg(ring(x, y, 1.2, z + 11.4, P, 12), { tone: "lit" });
}`;
const pawnSvg = new Function(...Object.keys(k), PAWN_SRC + "\nreturn pawnSvg;")(...Object.values(k));

const svg = k.figureSvg({
  width: WIDTH, height: HEIGHT,
  label: "Un escalier de quatre marches sur un établi, qui représente les plateformes de calcul, de la plus contrôlée à la plus gérée : Compute Engine, GKE, Cloud Run et fonctions Cloud Run. Sur chaque marche, une pile de quatre couches (infrastructure et OS, orchestration, conteneur, code) : les couches pleines sont celles que vous gérez, les couches creuses celles que Google gère. Un pion, le besoin, gravit l’escalier aussi haut que ses contraintes le permettent ; une barrière se lève là où il doit s’arrêter.",
  body: [
    T.base(G.PLATE, { strip: { x: -120, y: G.PLATE.y + G.PLATE.d - 11, w: 190, d: 7, r: 1 }, tag: { x: -140, y: -44, text: "CALCUL" } }),
    [0, 1, 2, 3].map((i) => step(i) + (i > 0 ? `<g data-gate="${i - 1}">${gate(i - 1, false, false)}</g>` : "") + `<g data-pawn="${i}"></g>`).join(""),
    T.knob(G.KNOB),
    `<path data-pointer class="iso-line" data-tone="hi" d="${T.needle(G.KNOB[0], G.KNOB[1], 12, 0, 6.4, 0)}" data-free="end" style="stroke-width:1"/>`,
  ],
});
const GATE = [0, 1, 2].map((i) => ({ down: gate(i, false, false), up: gate(i, true, true) }));

const live = `
const P = ${JSON.stringify(P)}, FROM = ${T.FROM}, SPAN = ${T.SPAN};
const G = ${JSON.stringify(G)};
const GATE = ${JSON.stringify(GATE)};
${PAWN_SRC}
const stage = document.querySelector(".iso-stage"), svg = stage.querySelector("svg"), readout = document.querySelector("[data-readout]");
const $ = (s) => svg.querySelector(s);
const pawnEl = [0, 1, 2, 3].map((i) => $('[data-pawn="' + i + '"]')), gateEl = [0, 1, 2].map((i) => $('[data-gate="' + i + '"]')), ptrEl = $("[data-pointer]");
const NAMES = ["Compute Engine", "GKE", "Cloud Run", "fonctions Cloud Run"];
const YOURS = ["OS, orchestration, conteneur, code", "orchestration, conteneur, code", "conteneur, code", "code seulement"];
// le modèle : on monte tant qu’aucune contrainte ne l’interdit ; « stop » = plus haute marche permise
const CASES = [
  { name: "licence par cœur physique", stop: 0, why: "nœuds à locataire unique" },
  { name: "OS Windows avec agent noyau", stop: 0, why: "contrôle de l’OS" },
  { name: "microservices et outils Kubernetes", stop: 1, why: "API Kubernetes" },
  { name: "API HTTP conteneurisée sans état", stop: 2, why: "conteneur à la demande" },
  { name: "code déclenché par un fichier", stop: 3, why: "fonction sur événement" },
];
const HOP = 0.7, LEN = 6.5;
const st = { c: 0, t: 0, touring: !still.matches };
let idle = 0, lastKey = "";
function tick(dt) {
  st.t += still.matches ? LEN : dt;
  if (st.t >= LEN) { if (st.touring) { st.c = (st.c + 1) % CASES.length; st.t = 0; } else st.t = LEN - 0.001; }
  draw();
}
const posOf = (i) => [G.PAWN[i][0], G.PAWN[i][1], G.STEP_H[i]];
function draw() {
  const C = CASES[st.c], t = Math.max(0, st.t - 0.5);
  const f = Math.min(C.stop, t / HOP), i = Math.floor(f), u = f - i;
  let p = posOf(i);
  if (u > 0 && i < C.stop) { const a = posOf(i), b = posOf(i + 1), e = u * u * (3 - 2 * u); p = [a[0] + (b[0] - a[0]) * e, a[1], a[2] + (b[2] - a[2]) * e + Math.sin(u * Math.PI) * 10]; }
  const arrived = t >= C.stop * HOP;
  // le pion est dessiné après la marche qu’il survole
  const host = Math.min(3, Math.floor(f + (u > 0.35 ? 1 : 0)));
  const html = pawnSvg(P, p[0], p[1], p[2]);
  pawnEl.forEach((el, n) => { el.innerHTML = n === host ? html : ""; });
  const key = st.c + ":" + arrived;
  if (key !== lastKey) { lastKey = key; gateEl.forEach((el, n) => { el.innerHTML = arrived && n === C.stop ? GATE[n].up : GATE[n].down; }); }
  ptrEl.setAttribute("d", needleAt(G.KNOB[0], G.KNOB[1], 12, st.c / (CASES.length - 1), 6.4, 0));
  const text = (st.c + 1) + "/5 · " + C.name + (arrived ? " → " + NAMES[C.stop] + " · " + G.MANAGED[C.stop] + (G.MANAGED[C.stop] > 1 ? " couches" : " couche") + " à gérer" : " · monte… " + NAMES[Math.min(3, Math.round(f))]);
  if (readout.textContent !== text) readout.textContent = text;
}
const go = runLoop(stage, tick);
const pick = (n) => { st.touring = false; st.c = n; st.t = 0; clearTimeout(idle); idle = setTimeout(() => { st.touring = !still.matches; go(); }, 10000); stage.setAttribute("aria-valuenow", String(n)); stage.setAttribute("aria-valuetext", CASES[n].name); go(); };
stage.addEventListener("pointermove", (ev) => { const b = svg.getBoundingClientRect(); const n = Math.round(clamp(((ev.clientX - b.left) / b.width - 0.15) / 0.7, 0, 1) * 4); if (n !== st.c || st.touring) pick(n); });
stage.addEventListener("keydown", (ev) => {
  if (ev.key === "ArrowRight" || ev.key === "ArrowUp") { ev.preventDefault(); pick((st.c + 1) % 5); }
  else if (ev.key === "ArrowLeft" || ev.key === "ArrowDown") { ev.preventDefault(); pick((st.c + 4) % 5); }
  else if (ev.key === " " || ev.key === "Enter") { ev.preventDefault(); pick(st.c); }
});
draw();
`;

writePage({
  out: join(HERE, "../../../sections/s1/calcul/figure"),
  title: "L’escalier du calcul",
  hint: "Survolez : besoin",
  readout: "1/5 · licence par cœur physique · monte… Compute Engine",
  keys: [
    { mark: "lit", label: "Le pion (le besoin) et la barrière qui l’arrête" },
    { mark: "raised", label: "Couches pleines : ce que vous gérez ; creuses : ce que Google gère (de bas en haut : OS, orchestration, conteneur, code)" },
    { mark: "edge", label: "Marches : 1 Compute Engine, 2 GKE, 3 Cloud Run, 4 fonctions Cloud Run" },
  ],
  caption: "Plus on monte, moins on a de couches à gérer, et moins on peut régler. La règle de l’examen : choisir la marche la plus haute que les contraintes permettent. Une licence liée au matériel ou un OS particulier arrête le pion sur Compute Engine ; un besoin d’outils Kubernetes, sur GKE ; un service HTTP sans état monte jusqu’à Cloud Run ; un petit traitement déclenché par un événement, jusqu’aux fonctions. La répartition des couches est simplifiée : sur GKE, par exemple, Google gère le plan de contrôle et, en Autopilot, les nœuds.",
  svg,
  live,
  aria: `role="slider" aria-label="Besoin : flèches pour changer, Entrée pour rejouer" aria-valuemin="0" aria-valuemax="4" aria-valuenow="0" aria-valuetext="licence liée aux cœurs physiques"`,
});
