// Figure Anatomy : migration, un convoyeur qui fait passer les applications du datacenter au cloud en quatre postes et trois vagues.
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { k, tools, writePage, bar3 } from "../common/bench.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const WIDTH = 640, HEIGHT = 340;
const G = {
  PLATE: { x: -160, y: -64, w: 320, d: 104, r: 8 },
  BELT_Y: -22, BELT_X: [-104, 104], BELT_Z: 8, BELT_W: 16,
  ST_X: [-66, -22, 22, 66],
  DC: { x: -152, y: -46, w: 40, d: 48, r: 1.6 }, DC_H: 30,
  CLOUD: { x: 112, y: -46, w: 40, d: 48, r: 1.6 },
  KNOB: [-110, 20],
};
const P = k.fitProjection([...k.boxCorners(G.PLATE, -17, 0), [G.DC.x, G.DC.y, 36], [G.CLOUD.x + G.CLOUD.w, G.CLOUD.y, 36], [0, G.BELT_Y - 12, 34]], WIDTH, HEIGHT, { pad: 24, azimuth: 58 });
const T = tools(P);
const { at, S, L, Dt } = T;
// cases de rangement : 3 niveaux × 3 colonnes, dans le datacenter et dans le cloud
const slot = (B, n) => [B.x + 8 + (n % 3) * 12, B.y + B.d / 2 + 2, 2 + Math.floor(n / 3) * 10];

function shelfUnit(B, cloud) {
  const out = [T.halo(B)];
  out.push(S(k.slabOf(k.insetPlan(B, -2), 0, 2, P, 3, 0.4), { tone: "lo" }));
  out.push(S(k.slabOf({ x: B.x, y: B.y, w: B.w, d: 3, r: 0.4 }, 2, G.DC_H, P, 2), { tone: cloud ? "mid" : "lo" })); // dos
  for (let lv = 0; lv < 3; lv++) out.push(S(k.slabOf({ x: B.x, y: B.y, w: B.w, d: B.d - 16, r: 0.6 }, 2 + lv * 10 - 1.4, 1.4, P, 2), { tone: "mid" }));
  out.push(S(k.slabOf({ x: B.x, y: B.y, w: 2.4, d: B.d - 16, r: 0.4 }, 2, G.DC_H, P, 2), { tone: "mid" }));
  return out.join("");
}
function shelfFront(B, cloud) {
  const out = [S(k.slabOf({ x: B.x + B.w - 2.4, y: B.y, w: 2.4, d: B.d - 16, r: 0.4 }, 2, G.DC_H, P, 2), { tone: "mid" })];
  out.push(S(k.slabOf({ x: B.x - 1, y: B.y - 1, w: B.w + 2, d: B.d - 14, r: 1 }, G.DC_H + 2, 2.4, P, 3, 0.4), { tone: "mid" }));
  out.push(Dt(k.corners({ x: B.x - 1, y: B.y - 1, w: B.w + 2, d: B.d - 14 }, 2).map(([x, y]) => at([x, y, G.DC_H + 4.4])), { size: 0.4 }));
  return out.join("");
}
function belt() {
  const [x0, x1] = G.BELT_X, y = G.BELT_Y, w = G.BELT_W, z = G.BELT_Z;
  const out = [];
  for (const x of [-90, -44, 0, 44, 90]) for (const dy of [-w / 2 + 2, w / 2 - 2]) out.push(S(k.cylinder(x, y + dy, 1.4, 0, z - 2, P, 10), { tone: "mid", crease: "none" }));
  const b = { x: x0, y: y - w / 2, w: x1 - x0, d: w, r: 1 };
  out.push(S(k.slabOf(b, z - 2, 2, P, 2, 0.3), { tone: "mid" }));
  for (let x = x0 + 8; x < x1 - 2; x += 8) out.push(L(k.lineOnTop([x, y - w / 2], [x, y + w / 2], z, P), { tone: "faint" }));
  return out.join("");
}
// portique d’un poste : montant arrière (dessiné avant les caisses) et avant (après)
function archBack(i) { const x = G.ST_X[i], y = G.BELT_Y - G.BELT_W / 2 - 4; return S(k.cylinder(x, y, 3, 0, 2, P, 16), { tone: "lo" }) + S(k.cylinder(x, y, 1.8, 2, 26, P, 14), { tone: "mid", crease: "none" }); }
function archFront(i) {
  const x = G.ST_X[i], y0 = G.BELT_Y - G.BELT_W / 2 - 4, y1 = G.BELT_Y + G.BELT_W / 2 + 4;
  const out = [S(k.cylinder(x, y1, 3, 0, 2, P, 16), { tone: "lo" }), S(k.cylinder(x, y1, 1.8, 2, 26, P, 14), { tone: "mid", crease: "none" })];
  out.push(S(bar3([x, y0 - 2, 28], [x, y1 + 2, 28], 5, 3, P), { tone: "mid" }));
  // tête du poste, différente pour chacun
  const hz = 21, y = G.BELT_Y;
  if (i === 0) out.push(S(k.slabOf({ x: x - 4, y: y - 7, w: 8, d: 14, r: 1 }, hz + 2, 5, P, 2, 0.4), { tone: "mid" }), L(k.lineOnTop([x - 2.4, y - 7], [x - 2.4, y + 7], hz + 7, P), { tone: "lo" }));
  if (i === 1) out.push(S(k.cylinder(x, y, 4.4, hz + 1, 6, P, 24, 0.4), { tone: "mid" }), L(k.radialTicks(x, y, 4.4, 12, 3, hz + 7, [0.8, 1.6], P).major, { tone: "lo" }));
  if (i === 3) out.push(S(k.slabOf({ x: x - 6, y: y - 7, w: 3, d: 14, r: 0.6 }, hz - 2, 9, P, 2), { tone: "mid" }), S(k.slabOf({ x: x + 3, y: y - 7, w: 3, d: 14, r: 0.6 }, hz - 2, 9, P, 2), { tone: "mid" }));
  for (let j = 0; j <= i; j++) out.push(Dt([at([x - 3 + j * 2.4, y1 + 3.5, 2])], { size: 0.45 }));
  return out.join("");
}
function press() { const x = G.ST_X[2], y = G.BELT_Y; return S(k.cylinder(x, y, 1.2, 22, 6, P, 12), { tone: "mid", crease: "none" }) + S(k.slabOf({ x: x - 5, y: y - 5, w: 10, d: 10, r: 1.2 }, 19, 3, P, 2, 0.3), { tone: "mid" }); }

const CRATE_SRC = `function crateSvg(P, x, y, z, s, kind, lit) {
  const w = 9 * s, h = 8 * s;
  if (kind === 2) return solidSvg(cylinder(x, y, w / 2, z, h, P, 24, 0.5), { tone: "hi", lit }) + lineSvg(ring(x, y, w / 4, z + h, P, 14), { tone: lit ? "lit" : "mid" });
  const b = { x: x - w / 2, y: y - w / 2, w, d: w, r: 1 };
  let out = solidSvg(slabOf(b, z, h, P, 3, 0.4), { tone: "hi", lit, inner: lineSvg(sideSeam(b, z + h * 0.45, P, 3), { tone: "faint" }) });
  if (kind === 1) out += solidSvg(slabOf(insetPlan(b, -0.6), z + h, 1.6, P, 3, 0.3), { tone: "mid" });
  return out;
}`;
const crateSvg = new Function(...Object.keys(k), CRATE_SRC + "\nreturn crateSvg;")(...Object.values(k));

const svg = k.figureSvg({
  width: WIDTH, height: HEIGHT,
  label: "Un convoyeur sur un établi, qui représente une migration vers Google Cloud. À gauche, l’étagère grise du datacenter contient neuf caisses, les applications. Elles partent en trois vagues et passent sous quatre portiques : évaluer (un scanner), planifier (un compteur de vagues), migrer (une presse qui change la caisse selon la stratégie : telle quelle, avec un couvercle de service géré, ou en conteneur cylindrique) et optimiser (un gabarit qui la redimensionne). À droite, l’étagère du cloud se remplit.",
  body: [
    T.base(G.PLATE, { strip: { x: -60, y: G.PLATE.y + G.PLATE.d - 11, w: 160, d: 7, r: 1 }, tag: { x: 60, y: 8, text: "MIGRATION" } }),
    shelfUnit(G.DC, false), `<g data-dc></g>`, shelfFront(G.DC, false),
    [0, 1, 2, 3].map(archBack).join(""),
    belt(),
    `<g data-crates></g>`,
    `<g data-press>${press()}</g>`,
    [0, 1, 2, 3].map(archFront).join(""),
    shelfUnit(G.CLOUD, true), `<g data-cloud></g>`, shelfFront(G.CLOUD, true),
    T.knob(G.KNOB),
    `<path data-pointer class="iso-line" data-tone="hi" d="${T.needle(G.KNOB[0], G.KNOB[1], 12, 0, 6.4, 0)}" data-free="end" style="stroke-width:1"/>`,
  ],
});

const live = `
const P = ${JSON.stringify(P)}, FROM = ${T.FROM}, SPAN = ${T.SPAN};
const G = ${JSON.stringify(G)};
${CRATE_SRC}
const stage = document.querySelector(".iso-stage"), svg = stage.querySelector("svg"), readout = document.querySelector("[data-readout]");
const $ = (s) => svg.querySelector(s);
const dcEl = $("[data-dc]"), cloudEl = $("[data-cloud]"), cratesEl = $("[data-crates]"), pressEl = $("[data-press]"), ptrEl = $("[data-pointer]");
const slot = (B, n) => [B.x + 8 + (n % 3) * 12, B.y + B.d / 2 + 2, 2 + Math.floor(n / 3) * 10];
// le modèle : 9 applications, 3 vagues (simples d’abord, critiques à la fin), une stratégie chacune
const KIND = [0, 0, 0, 0, 1, 1, 1, 2, 0]; // 0 rehost, 1 replatform, 2 refactor
const NAMES = ["rehost", "replatform", "refactor"];
const STN = ["évaluer", "planifier", "migrer", "optimiser"];
const dep = (n) => Math.floor(n / 3) * 0.3 + (n % 3) * 0.06, TRIP = 0.16;
const st = { p: 0, target: 0, touring: !still.matches, clock: 0 };
let idle = 0;
function step(dt) {
  if (st.touring) { st.clock += dt; const c = st.clock % 30; st.target = Math.min(1, c / 26); if (c < dt * 1.5) st.p = 0; }
  st.p = follow(st.p, st.target, dt, 0.2);
  draw();
}
function draw() {
  const p = st.p, dc = [], cloud = [], moving = [];
  let done = 0, wave = 0, press = 0, last = "";
  for (let n = 0; n < 9; n++) {
    const u = (p - dep(n)) / TRIP;
    if (u <= 0) { const s = slot(G.DC, n); dc.push(crateSvg(P, s[0], s[1], s[2], 1, 0, false)); continue; }
    wave = Math.max(wave, Math.floor(n / 3) + 1);
    if (u >= 1) { const s = slot(G.CLOUD, n); cloud.push(crateSvg(P, s[0], s[1], s[2], 0.8, KIND[n], false)); done++; continue; }
    // trajet : sortie du datacenter → convoyeur → entrée du cloud
    const x = G.BELT_X[0] + 4 + (G.BELT_X[1] - G.BELT_X[0] - 8) * u, y = G.BELT_Y, z = G.BELT_Z;
    const kind = x > G.ST_X[2] ? KIND[n] : 0, s = x > G.ST_X[3] ? 0.8 : 1;
    moving.push({ x, html: crateSvg(P, x, y, z, s, kind, true) });
    if (Math.abs(x - G.ST_X[2]) < 6) press = 1 - Math.abs(x - G.ST_X[2]) / 6;
    const k = [3, 2, 1, 0].find((j) => x >= G.ST_X[j] - 6); last = (k === undefined ? "départ" : STN[k]) + " (" + NAMES[KIND[n]] + ")";
  }
  dcEl.innerHTML = dc.join(""); cloudEl.innerHTML = cloud.join("");
  cratesEl.innerHTML = moving.sort((a, b) => a.x - b.x).map((m) => m.html).join("");
  pressEl.setAttribute("transform", translateAlong(P, [0, 0, -press * 3]));
  ptrEl.setAttribute("d", needleAt(G.KNOB[0], G.KNOB[1], 12, p, 6.4, 0));
  const text = (wave ? "vague " + wave + "/3" : "évaluation du parc") + " · " + done + " applis migrées sur 9 · " + (9 - done - moving.length) + " au datacenter" + (last ? " · " + last : "");
  if (readout.textContent !== text) readout.textContent = text;
}
const go = runLoop(stage, step);
const steer = (v) => { st.touring = false; st.target = clamp(v, 0, 1); clearTimeout(idle); idle = setTimeout(() => { st.touring = !still.matches; st.clock = st.p * 26; go(); }, 8000); stage.setAttribute("aria-valuenow", String(Math.round(st.target * 100))); go(); };
stage.addEventListener("pointermove", (ev) => { const b = svg.getBoundingClientRect(); steer(((ev.clientX - b.left) / b.width - 0.15) / 0.7); });
stage.addEventListener("keydown", (ev) => {
  if (ev.key === "ArrowRight" || ev.key === "ArrowUp") { ev.preventDefault(); steer(st.target + 0.05); }
  else if (ev.key === "ArrowLeft" || ev.key === "ArrowDown") { ev.preventDefault(); steer(st.target - 0.05); }
  else if (ev.key === "Home") { ev.preventDefault(); steer(0); }
  else if (ev.key === "End") { ev.preventDefault(); steer(1); }
});
draw();
`;

writePage({
  out: join(HERE, "../../../sections/s1/migration/figure"),
  title: "Le convoyeur de migration",
  hint: "Survolez pour avancer le programme",
  readout: "évaluation du parc · 0 applis migrées sur 9 · 9 au datacenter",
  keys: [
    { mark: "lit", label: "Les applications en cours de migration" },
    { mark: "raised", label: "Portiques : 1 évaluer, 2 planifier, 3 migrer, 4 optimiser ; datacenter à gauche, cloud à droite" },
    { mark: "edge", label: "Après la presse : caisse telle quelle (rehost), avec couvercle (replatform), cylindre (refactor)" },
  ],
  caption: "Neuf applications, trois vagues : les plus simples d’abord, pour apprendre, les critiques à la fin. Chacune passe par les quatre étapes du parcours de migration de Google Cloud. À la presse, sa forme suit la stratégie choisie : déplacée telle quelle, posée sur un service géré (un couvercle), ou réécrite en conteneur (un cylindre). Le gabarit d’optimisation la redimensionne à l’arrivée. Les proportions de stratégies sont un exemple.",
  svg,
  live,
  aria: `role="slider" aria-label="Avancement du programme de migration : flèches pour avancer" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"`,
});
