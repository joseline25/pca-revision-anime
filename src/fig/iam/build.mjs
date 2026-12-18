// Figure Anatomy : IAM, une tour à quatre étages (organisation, dossier, projet, ressource) lue par un palpeur.
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { k, tools, writePage } from "../common/bench.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const WIDTH = 640, HEIGHT = 360;
const G = {
  PLATE: { x: -122, y: -76, w: 214, d: 104, r: 8 },
  TX: [-50, 10], TY0: -64, DEPTH: [53, 40, 27, 14], STEP: 13,
  TIERS: [12, 28, 44, 60], TIER_T: 2.4, // 0 ressource (bas) → 3 organisation (haut)
  PEG_X: -38, FLAP_X: -22,
  PROBE: [20, -34], PROBE_TOP: 70,
  GATE_Y: -4, GATE_X: [-46, -6], RAIL_Y: 4, RAIL_X: [-40, 56],
  KNOB: [70, 12],
};
G.TOWER = { x: G.TX[0], y: G.TY0, w: G.TX[1] - G.TX[0], d: G.DEPTH[0], r: 2 };
const P = k.fitProjection([...k.boxCorners(G.PLATE, -17, 0), [G.TX[0], G.TY0, 70], [G.PROBE[0], G.PROBE[1], G.PROBE_TOP + 4]], WIDTH, HEIGHT, { pad: 22, azimuth: 58 });
const T = tools(P);
const { at, S, L, Dt, byDepth } = T;
const TW = G.TOWER;
const planOf = (i) => ({ x: G.TX[0], y: G.TY0, w: G.TX[1] - G.TX[0], d: G.DEPTH[i], r: 1.6 });
const stripY = (i) => G.TY0 + (i < 3 ? (G.DEPTH[i + 1] + G.DEPTH[i]) / 2 : G.DEPTH[3] / 2 + 1); // milieu de la bande visible de l’étage

function towerBase() {
  const b = k.insetPlan(planOf(0), -3);
  const out = [T.halo(b, 0.7)];
  out.push(S(k.slabOf(b, 0, 3, P, 3, 0.5), { tone: "lo" }));
  // dos de la tour qui porte les étages en console
  out.push(S(k.slabOf({ x: G.TX[0], y: G.TY0 - 3, w: G.TX[1] - G.TX[0], d: 3, r: 0.4 }, 3, G.TIERS[3] + 6, P, 2), { tone: "lo" }));
  // coffre de la ressource sous l’étage du bas, avec sa bouche
  const vault = { x: G.TX[0] + 4, y: G.TY0, w: G.TX[1] - G.TX[0] - 8, d: G.DEPTH[0] - 4, r: 1 };
  out.push(S(k.slabOf(vault, 3, G.TIERS[0] - G.TIER_T - 3, P, 2, 0.4), { tone: "mid", inner: L(k.sideSeam(vault, 5, P, 2), { tone: "faint" }) }));
  const fy = vault.y + vault.d;
  out.push(`<path class="ia-void" d="${T.face([[-36, fy, 3.6], [-18, fy, 3.6], [-18, fy, 7.4], [-36, fy, 7.4]])}"/>`);
  out.push(L(T.face([[-36, fy, 3.6], [-18, fy, 3.6], [-18, fy, 7.4], [-36, fy, 7.4]]), { tone: "lo" }));
  return out.join("");
}
const backPosts = () => "";
const frontPosts = () => "";
function tier(i) {
  const z = G.TIERS[i], pl = planOf(i);
  const out = [S(k.slabOf(pl, z - G.TIER_T, G.TIER_T, P, 3, 0.4), { tone: "mid" })];
  // repère : un point gravé par niveau sur le chant avant (1 = ressource … 4 = organisation)
  const dots = []; for (let n = 0; n <= i; n++) dots.push(at([pl.x + 6 + n * 3.2, pl.y + pl.d, z - 1.2]));
  out.push(Dt(dots, { size: 0.5 }));
  // équerres sous le chant avant
  [pl.x + 2, pl.x + pl.w - 4].forEach((x) => out.push(S(k.slabOf({ x, y: pl.y, w: 2, d: pl.d - 2, r: 0.3 }, z - G.TIER_T - 1.4, 1.4, P, 2), { tone: "lo", crease: "none" })));
  // douille de liaison et logement du volet de refus
  const y = stripY(i);
  out.push(L(k.ring(G.PEG_X, y, 3.4, z, P, 24), { tone: "lo" }));
  out.push(L(k.planOutline({ x: G.FLAP_X - 1, y: y - 1.6, w: 14, d: 3.2, r: 0.6 }, z, P, 2), { tone: "lo" }));
  return out.join("");
}
// liaison IAM : un plot sur l’étage ; refus : un volet dressé. Deux versions (normale, lue).
function peg(i, lit) {
  const z = G.TIERS[i], y = stripY(i);
  return S(k.cylinder(G.PEG_X, y, 2.6, z, 7, P, 20, 0.5), { tone: "hi", lit }) + L(k.ring(G.PEG_X, y, 1, z + 7, P, 10), { tone: lit ? "lit" : "mid" });
}
function flap(i, lit) {
  const z = G.TIERS[i], y = stripY(i);
  const f = { x: G.FLAP_X, y: y - 0.6, w: 12, d: 1.2, r: 0.3 };
  return S(k.slabOf(f, z, 10, P, 2), { tone: "hi", lit, inner: L(k.sideSeam(f, z + 6.5, P, 2), { tone: lit ? "lo" : "faint" }) });
}

// palpeur : colonne et curseur
function probePost() {
  const [x, y] = G.PROBE;
  return [T.halo({ x: x - 6, y: y - 6, w: 12, d: 12, r: 5 }), S(k.cylinder(x, y, 5, 0, 2.4, P, 24), { tone: "lo" }),
    S(k.cylinder(x, y, 2, 2.4, G.PROBE_TOP - 2.4, P, 16), { tone: "mid", crease: "none" }),
    S(k.cylinder(x, y, 3.2, G.PROBE_TOP, 2.4, P, 16, 0.3), { tone: "mid" }),
    S(k.slabOf({ x: G.TX[1] - 4, y: y - 2, w: x - G.TX[1] + 4, d: 4, r: 0.8 }, G.PROBE_TOP - 3, 3, P, 2), { tone: "mid" })].join("");
}
function collar(lit) { // à la hauteur du premier étage ; déplacé verticalement
  const [x, y] = G.PROBE, z = G.TIERS[0];
  const c = { x: x - 4.5, y: y - 4.5, w: 9, d: 9, r: 1.6 };
  return S(k.slabOf(c, z - 2, 6, P, 3, 0.4), { tone: "hi", lit }) + S(k.slabOf({ x: G.TX[1] - 1, y: y - 1.4, w: x - 4.5 - G.TX[1] + 1, d: 2.8, r: 0.6 }, z + 0.6, 1.6, P, 2), { tone: "mid" });
}

// barrière : deux montants et une lisse (basse ou levée)
function gatePosts(front) {
  const ys = G.GATE_Y;
  return G.GATE_X.filter((_, n) => (n === 1) === front).map((x) => S(k.slabOf({ x: x - 2.5, y: ys - 2.5, w: 5, d: 5, r: 0.8 }, 0, 14, P, 2, 0.4), { tone: "mid" }) + Dt([at([x, ys + 2.5, 11])], { size: 0.5, tone: "mid" })).join("");
}
function bar(up) {
  const [a, b] = G.GATE_X, y = G.GATE_Y;
  const pts = up ? [[a + 2.5, y, 12], [a + 9, y, 36]] : [[a + 2.5, y, 12], [b - 2.5, y, 12]];
  const d = k.pathOf(pts.map(at));
  return `<path class="iso-line" data-tone="hi" d="${d}" style="stroke-width:2.2;stroke-linecap:round"/>` + Dt([at(pts[0])], { size: 0.9, tone: "hi" });
}
function rail() {
  const r = { x: G.RAIL_X[0], y: G.RAIL_Y - 3, w: G.RAIL_X[1] - G.RAIL_X[0], d: 6, r: 1.2 };
  return S(k.slabOf(r, 0, 1.2, P, 3), { tone: "lo", crease: "none" }) + L(k.lineOnTop([r.x, G.RAIL_Y], [r.x + r.w, G.RAIL_Y], 1.2, P), { tone: "faint" });
}
const CARD_SRC = `function cardSvg(P, x, y, z) {
  const c = { x: x - 7, y: y - 4.5, w: 14, d: 9, r: 1.2 };
  return solidSvg(slabOf(c, z, 1.6, P, 3, 0.3), { tone: "hi", lit: true }) + lineSvg(planOutline({ x: x - 4.6, y: y - 2.6, w: 5, d: 5.2, r: 0.8 }, z + 1.6, P, 2), { tone: "lit" });
}`;
const cardSvg = new Function(...Object.keys(k), CARD_SRC + "\nreturn cardSvg;")(...Object.values(k));

const layer = (name, inner) => `<g data-${name}>${inner}</g>`;
const svg = k.figureSvg({
  width: WIDTH, height: HEIGHT,
  label: "Une tour à quatre étages sur un établi, qui représente la hiérarchie des ressources : la ressource en bas, puis le projet, le dossier et l’organisation en haut. Sur chaque étage, un plot représente une liaison IAM qui accorde la permission, et un volet dressé une stratégie de refus. Une carte, la requête, arrive sur un rail jusqu’à une barrière ; un curseur monte le long de la tour et lit chaque étage. S’il trouve un refus, la barrière reste baissée ; sinon, il suffit d’un plot à n’importe quel étage pour que la barrière se lève et que la carte entre dans le coffre de la ressource.",
  body: [
    T.base(G.PLATE, { strip: { x: -96, y: G.PLATE.y + G.PLATE.d - 11, w: 120, d: 7, r: 1 }, tag: { x: -112, y: -8, text: "IAM" } }),
    towerBase(), backPosts(),
    [0, 1, 2, 3].map((i) => tier(i) + layer(`peg="${i}" style="display:none"`, peg(i, false)) + layer(`pegl="${i}" style="display:none"`, peg(i, true)) + layer(`flap="${i}" style="display:none"`, flap(i, false)) + layer(`flapl="${i}" style="display:none"`, flap(i, true))).join(""),
    frontPosts(),
    probePost(),
    layer("collar", collar(false)), layer(`collarl style="display:none"`, collar(true)),
    `<g data-behind></g>`,
    gatePosts(false), layer("bar", bar(false)), gatePosts(true),
    rail(),
    `<g data-front>${layer("card", cardSvg(P, G.RAIL_X[1] - 8, G.RAIL_Y, 1.2))}</g>`,
    T.knob(G.KNOB),
    `<path data-pointer class="iso-line" data-tone="hi" d="${T.needle(G.KNOB[0], G.KNOB[1], 12, 0, 6.4, 0)}" data-free="end" style="stroke-width:1"/>`,
  ],
});
const BAR = { up: bar(true), down: bar(false) };

const live = `
const P = ${JSON.stringify(P)}, FROM = ${T.FROM}, SPAN = ${T.SPAN};
const G = ${JSON.stringify(G)};
${CARD_SRC}
const BAR = ${JSON.stringify(BAR)};
const stage = document.querySelector(".iso-stage"), svg = stage.querySelector("svg"), readout = document.querySelector("[data-readout]");
const $ = (s) => svg.querySelector(s);
const el = (n, i) => $("[data-" + n + '="' + i + '"]');
const cardEl = $("[data-card]"), behind = $("[data-behind]"), front = $("[data-front]"), barEl = $("[data-bar]");
const collarEl = $("[data-collar]"), collarL = $("[data-collarl]"), ptrEl = $("[data-pointer]");
const LEVELS = ["la ressource", "le projet", "le dossier", "l’organisation"], OF = ["de la ressource", "du projet", "du dossier", "de l’organisation"];
// scénarios : étages qui portent une liaison (allow) ou un refus (deny)
const SCEN = [
  { name: "aucun rôle", allow: [], deny: [] },
  { name: "rôle sur le dossier", allow: [2], deny: [] },
  { name: "rôle sur le projet", allow: [1], deny: [] },
  { name: "rôle dossier + refus projet", allow: [2], deny: [1] },
  { name: "rôle sur l’organisation", allow: [3], deny: [] },
];
// le modèle : refus d’abord, puis union des autorisations héritées
function verdict(s) {
  if (s.deny.length) return { ok: false, why: "refusé (refus sur " + LEVELS[s.deny[0]] + ")" };
  if (s.allow.length) { const t = s.allow[0]; return { ok: true, why: t <= 1 ? "accordé (liaison directe)" : "accordé (hérité " + OF[t] + ")" }; }
  return { ok: false, why: "refusé (aucun rôle)" };
}
const LEN = 7.5;
const st = { s: 0, t: 0, touring: !still.matches };
let idle = 0, shown = -1;
function setScen(n) {
  st.s = n; st.t = 0;
  const s = SCEN[n];
  for (let i = 0; i < 4; i++) {
    el("peg", i).style.display = s.allow.includes(i) ? "" : "none"; el("pegl", i).style.display = "none";
    el("flap", i).style.display = s.deny.includes(i) ? "" : "none"; el("flapl", i).style.display = "none";
  }
  stage.setAttribute("aria-valuenow", String(n)); stage.setAttribute("aria-valuetext", s.name);
}
const ease = (x) => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
function step(dt) {
  st.t += still.matches ? LEN : dt;
  if (st.t >= LEN) { if (st.touring) setScen((st.s + 1) % SCEN.length); else st.t = LEN; }
  draw();
}
function draw() {
  const s = SCEN[st.s], v = verdict(s), t = st.t;
  // 1) la carte arrive à la barrière
  const a = ease(t / 1.2);
  // 2) le curseur monte et lit chaque étage
  const rise = ease((t - 1.4) / 2.6), zc = G.TIERS[0] + rise * (G.TIERS[3] - G.TIERS[0]);
  const read = t > 1.4 ? Math.min(3, Math.floor(rise * 3.0001 + 0.02)) : -1;
  let stopped = -1;
  for (let i = 0; i < 4; i++) {
    const seen = i <= read;
    if (s.allow.includes(i)) { el("pegl", i).style.display = seen ? "" : "none"; el("peg", i).style.display = seen ? "none" : ""; }
    if (s.deny.includes(i)) { el("flapl", i).style.display = seen ? "" : "none"; el("flap", i).style.display = seen ? "none" : ""; if (seen && stopped < 0) stopped = i; }
  }
  const zMove = still.matches ? 0 : zc - G.TIERS[0];
  collarEl.setAttribute("transform", translateAlong(P, [0, 0, zMove])); collarL.setAttribute("transform", translateAlong(P, [0, 0, zMove]));
  const reading = t > 1.4 && t < 4.1; collarEl.style.display = reading ? "none" : ""; collarL.style.display = reading ? "" : "none";
  // 3) décision, 4) la carte entre ou repart
  const decided = t > 4.2, open = decided && v.ok;
  const key = open ? "up" : "down"; if (barEl.dataset.k !== key) { barEl.innerHTML = BAR[key]; barEl.dataset.k = key; }
  const go = ease((t - 4.6) / 1.8);
  const x0 = G.RAIL_X[1] - 8, xg = G.GATE_X[1] + 10;
  let x = x0 + (xg - x0) * a, y = G.RAIL_Y, alpha = 1;
  if (decided && v.ok) { x = xg + (-27 - xg) * go; y = G.RAIL_Y + (G.TY0 + G.DEPTH[0] - 6 - G.RAIL_Y) * go; alpha = go > 0.85 ? (1 - go) / 0.15 : 1; }
  else if (decided) { x = xg + (x0 - xg) * go; alpha = go > 0.8 ? (1 - go) / 0.2 : 1; }
  if (t < 0.25) alpha = t / 0.25;
  const inside = decided && v.ok && y < G.GATE_Y;
  const host = inside ? behind : front; if (cardEl.parentNode !== host) host.appendChild(cardEl);
  cardEl.innerHTML = cardSvg(P, x, y, 1.2); cardEl.setAttribute("opacity", alpha.toFixed(2));
  ptrEl.setAttribute("d", needleAt(G.KNOB[0], G.KNOB[1], 12, st.s / (SCEN.length - 1), 6.4, 0));
  const phase = t < 1.4 ? "requête…" : t < 4.2 ? (stopped >= 0 ? "refus trouvé" : "lecture : " + LEVELS[Math.max(0, read)]) : v.why;
  const text = (st.s + 1) + "/5 · " + s.name + " · " + phase;
  if (readout.textContent !== text) readout.textContent = text;
}
const go = runLoop(stage, step);
const pick = (n) => { st.touring = false; setScen(n); clearTimeout(idle); idle = setTimeout(() => { st.touring = !still.matches; go(); }, 12000); go(); };
stage.addEventListener("pointermove", (ev) => { const b = svg.getBoundingClientRect(); const n = Math.round(clamp(((ev.clientX - b.left) / b.width - 0.15) / 0.7, 0, 1) * 4); if (n !== st.s || st.touring) pick(n); });
stage.addEventListener("keydown", (ev) => {
  if (ev.key === "ArrowRight" || ev.key === "ArrowUp") { ev.preventDefault(); pick((st.s + 1) % 5); }
  else if (ev.key === "ArrowLeft" || ev.key === "ArrowDown") { ev.preventDefault(); pick((st.s + 4) % 5); }
  else if (ev.key === " " || ev.key === "Enter") { ev.preventDefault(); pick(st.s); }
});
setScen(0); draw();
`;

writePage({
  out: join(HERE, "../../../sections/s3/iam/figure"),
  title: "IAM · héritage et refus",
  hint: "Survolez : scénario",
  readout: "1/5 · aucun rôle · requête…",
  keys: [
    { mark: "lit", label: "La requête (carte), le curseur qui lit, et les plots ou volets qu’il a lus" },
    { mark: "raised", label: "Plot : liaison qui accorde la permission ; volet dressé : stratégie de refus" },
    { mark: "edge", label: "Étages : 1 point ressource, 2 projet, 3 dossier, 4 organisation" },
  ],
  caption: "Cinq scénarios pour une même permission. Le curseur lit la tour de la ressource jusqu’à l’organisation : les stratégies de refus sont évaluées avant les autorisations, donc un volet dressé, à n’importe quel étage, garde la barrière baissée. Sinon, un seul plot suffit, quel que soit l’étage : les autorisations s’héritent vers le bas et s’additionnent. Le bouton indique le scénario ; flèches pour en changer, Entrée pour rejouer.",
  svg,
  css: `.ia-void{fill:var(--anatomy-shade-0);stroke:none}.iso[data-theme="light"] .ia-void{fill:#cfcfcb}`,
  live,
  aria: `role="slider" aria-label="Scénario IAM : flèches pour changer, Entrée pour rejouer" aria-valuemin="0" aria-valuemax="4" aria-valuenow="0" aria-valuetext="aucun rôle"`,
});
