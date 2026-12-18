// Figure Anatomy : exigences métier, la balance entre disponibilité visée et coût de l’architecture.
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { k, tools, writePage, BOX3_SRC, bar3 } from "../common/bench.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const WIDTH = 640, HEIGHT = 360;
const G = {
  PLATE: { x: -136, y: -98, w: 272, d: 146, r: 8 },
  PIV: [0, -40, 62], HALF: 64, HANG: 24, PAN_R: 14,
  MAP: [{ x: -104, y: 18 }, { x: -24, y: 18 }], MAP_W: 68, MAP_D: 20, SOCK: [-20, 0, 20],
  KNOB: [92, 26],
};
const P = k.fitProjection([...k.boxCorners(G.PLATE, -17, 0), [-58, -2, 80], [58, -78, 80]], WIDTH, HEIGHT, { pad: 24, azimuth: 58 });
const T = tools(P);
const { at, S, L, Dt, byDepth } = T;

function pillar() {
  const [x, y] = G.PIV;
  const foot = { x: x - 16, y: y - 10, w: 32, d: 20, r: 2 };
  const out = [T.halo(foot)];
  out.push(S(k.slabOf(foot, 0, 4, P, 3, 0.6), { tone: "mid" }));
  out.push(Dt(k.corners(foot, 2.4).map(([a, b]) => at([a, b, 4])), { size: 0.4 }));
  out.push(S(k.cylinder(x, y, 5, 4, 3, P, 28, 0.4), { tone: "mid" }));
  out.push(S(k.cylinder(x, y, 3.2, 7, G.PIV[2] - 13, P, 20), { tone: "mid", crease: "none", inner: L([20, 40].map((z) => k.sideArc(x, y, 3.2, z, P, 12)).join(""), { tone: "faint" }) }));
  // chape du pivot
  out.push(S(k.slabOf({ x: x - 5, y: y - 6, w: 10, d: 12, r: 1 }, G.PIV[2] - 6, 4, P, 2, 0.4), { tone: "mid" }));
  out.push(S(k.slabOf({ x: x - 5, y: y - 6, w: 10, d: 2, r: 0.4 }, G.PIV[2] - 2, 8, P, 2), { tone: "mid" }));
  return out.join("");
}
function pillarFront() { // joue avant de la chape et son axe, devant le fléau
  const [x, y, z] = G.PIV;
  return S(k.slabOf({ x: x - 5, y: y + 4, w: 10, d: 2, r: 0.4 }, z - 2, 8, P, 2), { tone: "mid" }) + L(k.ring(x, y + 6, 1.4, z + 2, P, 12), { tone: "mid" })
    + Dt([at([x, y + 6, z + 2])], { size: 0.5, tone: "hi" });
}
// fléau, tiges et plateaux : reconstruits dans la page selon l’inclinaison
const PARTS_SRC = `function beamParts(G, P, th) {
  const [px, py, pz] = G.PIV, c = Math.cos(th), s = Math.sin(th);
  const cam = cameraOf(P), ux = cam.sinA, uy = -cam.cosA; // axe horizontal à l’écran
  const ends = [-1, 1].map((sg) => [px + sg * G.HALF * c * ux, py + sg * G.HALF * c * uy, pz - sg * G.HALF * s]);
  const L2 = G.HALF + 3;
  const beam = solidSvg(bar3([px - L2 * c * ux, py - L2 * c * uy, pz + L2 * s - 1.4], [px + L2 * c * ux, py + L2 * c * uy, pz - L2 * s - 1.4], 4, 2.8, P), { tone: "mid" });
  const knife = dotsSvg(ends.map((e) => iso([e[0], e[1] + 2, e[2] + 1.4], P)), { size: 0.5, tone: "mid" });
  const pans = ends.map((e) => [e[0], e[1], e[2] - G.HANG]);
  return { ends, pans, beam: beam + knife };
}
function panSvg(G, P, x, y, z) {
  return solidSvg(cylinder(x, y, G.PAN_R, z - 2.4, 2.4, P, 40, 0.6), { tone: "mid" })
    + lineSvg(ring(x, y, G.PAN_R - 2.4, z, P, 36), { tone: "faint" })
    + solidSvg(cylinder(x, y, 2.4, z, 1.2, P, 16), { tone: "mid", crease: "none" });
}
function rodsSvg(G, P, end, pan) {
  // trois suspentes du crochet au bord du plateau
  const top = [end[0], end[1], end[2] - 1.4];
  const ds = [[-G.PAN_R + 2, 0], [G.PAN_R - 2, 0], [0, G.PAN_R - 2]];
  return ds.map(([dx, dy]) => lineSvg(pathOf([iso(top, P), iso([pan[0] + dx, pan[1] + dy, pan[2] - 1.2], P)]), { tone: "lo" })).join("")
    + dotsSvg([iso(top, P)], { size: 0.7, tone: "mid" });
}
function weightsSvg(G, P, pan, n, lit) {
  const spots = [[-5, -5], [5, -5], [-5, 5], [5, 5]].slice(0, n).sort((a, b) => (a[0] + a[1]) - (b[0] + b[1]));
  return spots.map(([dx, dy]) => {
    const b = { x: pan[0] + dx - 3.5, y: pan[1] + dy - 3.5, w: 7, d: 7, r: 1 };
    return solidSvg(slabOf(b, pan[2] + 1.2, 6, P, 3, 0.4), { tone: "hi", lit }) + lineSvg(ring(pan[0] + dx, pan[1] + dy, 1.2, pan[2] + 7.2, P, 10), { tone: lit ? "lit" : "mid" });
  }).join("");
}`;
const H = new Function(...Object.keys(k), "bar3", PARTS_SRC + "\nreturn { beamParts, panSvg, rodsSvg, weightsSvg };")(...Object.values(k), bar3);

// carte des déploiements : deux régions de trois zones
function mapTray(r) {
  const M = G.MAP[r];
  const tray = { x: M.x, y: M.y, w: G.MAP_W, d: G.MAP_D, r: 2 };
  const out = [T.halo(tray, 0.5)];
  out.push(S(k.slabOf(tray, 0, 3, P, 3, 0.6), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(tray, 2.4), 3, P, 3), { tone: "faint" }));
  G.SOCK.forEach((dx) => out.push(L(k.ring(M.x + G.MAP_W / 2 + dx, M.y + G.MAP_D / 2, 4.2, 3, P, 24), { tone: "lo" })));
  // repère de région : un ou deux points
  for (let j = 0; j <= r; j++) out.push(Dt([at([M.x + 4 + j * 3, M.y + G.MAP_D, 1.5])], { size: 0.5 }));
  return out.join("");
}
const tokenSvg = (r, z, lit) => { const M = G.MAP[r], x = M.x + G.MAP_W / 2 + G.SOCK[z], y = M.y + G.MAP_D / 2; return S(k.cylinder(x, y, 3.4, 3, 5, P, 20, 0.5), { tone: "hi", lit }) + L(k.ring(x, y, 1.2, 8, P, 10), { tone: lit ? "lit" : "mid" }); };

const th0 = 0.12;
const parts0 = H.beamParts(G, P, th0);
const svg = k.figureSvg({
  width: WIDTH, height: HEIGHT,
  label: "Une balance à fléau sur un établi, qui représente l’arbitrage entre disponibilité et coût. Sur le plateau de gauche, des poids figurent les copies d’infrastructure à payer ; sur celui de droite, des poids figurent le temps d’arrêt toléré, un poids par facteur dix. Un bouton choisit la disponibilité visée : 99 %, 99,9 %, 99,99 % ou 99,999 %. Devant, une carte de deux régions de trois zones montre où l’architecture est déployée.",
  body: [
    T.base(G.PLATE, { strip: { x: -104, y: G.PLATE.y + G.PLATE.d - 9, w: 150, d: 6, r: 1 }, tag: { x: 60, y: -30, text: "SLA" } }),
    `<g data-right></g>`,
    pillar(),
    `<g data-beam>${parts0.beam}</g>`,
    pillarFront(),
    `<g data-left></g>`,
    mapTray(0), mapTray(1),
    [0, 1].map((r) => G.SOCK.map((_, z) => `<g data-tok="${r}-${z}" style="display:none">${tokenSvg(r, z, true)}</g>`).join("")).join(""),
    T.knob(G.KNOB),
    `<path data-pointer class="iso-line" data-tone="hi" d="${T.needle(G.KNOB[0], G.KNOB[1], 12, 0, 6.4, 0)}" data-free="end" style="stroke-width:1"/>`,
  ],
});

const live = `
const P = ${JSON.stringify(P)}, FROM = ${T.FROM}, SPAN = ${T.SPAN};
const G = ${JSON.stringify(G)};
${BOX3_SRC}
${PARTS_SRC}
const stage = document.querySelector(".iso-stage"), svg = stage.querySelector("svg"), readout = document.querySelector("[data-readout]");
const $ = (s) => svg.querySelector(s);
const leftEl = $("[data-left]"), rightEl = $("[data-right]"), beamEl = $("[data-beam]"), ptrEl = $("[data-pointer]");
const tok = (r, z) => $('[data-tok="' + r + "-" + z + '"]');
// le modèle : temps d’arrêt mensuel autorisé (43 800 min par mois) et architecture minimale correspondante
const LV = [
  { a: "99 %", down: 438, arch: "une zone", copies: 1, deploy: [[0, 1]] },
  { a: "99,9 %", down: 43.8, arch: "une zone", copies: 1, deploy: [[0, 1]] },
  { a: "99,99 %", down: 4.38, arch: "plusieurs zones d’une région", copies: 2, deploy: [[0, 0], [0, 2]] },
  { a: "99,999 %", down: 0.438, arch: "plusieurs régions", copies: 4, deploy: [[0, 0], [0, 2], [1, 0], [1, 2]] },
];
const st = { lv: 0, th: 0.12, touring: !still.matches, clock: 0 };
let idle = 0, lastTh = 9;
const fmt = (m) => m >= 60 ? (m / 60).toFixed(1).replace(".", ",") + " h" : m >= 1 ? m.toFixed(1).replace(".", ",") + " min" : Math.round(m * 60) + " s";
function step(dt) {
  if (st.touring) { st.clock += dt; const n = Math.floor(st.clock / 4.5) % 4; if (n !== st.lv) setLv(n); }
  const L = LV[st.lv], left = L.copies, right = 4 - st.lv; // poids : copies payées, et un poids par décade de temps d’arrêt
  const target = Math.max(-0.2, Math.min(0.2, (right - left) * 0.07));
  st.th = follow(st.th, target, dt, 0.5);
  draw();
}
function setLv(n) {
  st.lv = n; const L = LV[n];
  for (let r = 0; r < 2; r++) for (let z = 0; z < 3; z++) tok(r, z).style.display = L.deploy.some(([a, b]) => a === r && b === z) ? "" : "none";
  stage.setAttribute("aria-valuenow", String(n)); stage.setAttribute("aria-valuetext", L.a);
}
function draw() {
  const L = LV[st.lv];
  if (Math.abs(st.th - lastTh) > 0.0005) {
    lastTh = st.th;
    const p = beamParts(G, P, st.th);
    leftEl.innerHTML = panSvg(G, P, ...p.pans[0]) + weightsSvg(G, P, p.pans[0], L.copies, true) + rodsSvg(G, P, p.ends[0], p.pans[0]);
    rightEl.innerHTML = panSvg(G, P, ...p.pans[1]) + weightsSvg(G, P, p.pans[1], 4 - st.lv, false) + rodsSvg(G, P, p.ends[1], p.pans[1]);
    beamEl.innerHTML = p.beam;
  }
  ptrEl.setAttribute("d", needleAt(G.KNOB[0], G.KNOB[1], 12, st.lv / 3, 6.4, 0));
  const text = L.a + " · " + fmt(L.down) + " d’arrêt par mois · " + L.arch + " · ×" + L.copies + " en ressources";
  if (readout.textContent !== text) readout.textContent = text;
}
const go = runLoop(stage, step);
const pick = (n) => { st.touring = false; setLv(n); lastTh = 9; clearTimeout(idle); idle = setTimeout(() => { st.touring = !still.matches; st.clock = 0; go(); }, 9000); go(); };
stage.addEventListener("pointermove", (ev) => { const b = svg.getBoundingClientRect(); const n = Math.round(clamp(((ev.clientX - b.left) / b.width - 0.15) / 0.7, 0, 1) * 3); if (n !== st.lv || st.touring) pick(n); });
stage.addEventListener("keydown", (ev) => {
  if (ev.key === "ArrowRight" || ev.key === "ArrowUp") { ev.preventDefault(); pick(Math.min(3, st.lv + 1)); }
  else if (ev.key === "ArrowLeft" || ev.key === "ArrowDown") { ev.preventDefault(); pick(Math.max(0, st.lv - 1)); }
});
setLv(0); lastTh = 9; draw();
`;

writePage({
  out: join(HERE, "../../../sections/s1/exigences-metier/figure"),
  title: "Disponibilité contre coût",
  hint: "Survolez : niveau visé",
  readout: "99 % · 7,3 h d’arrêt par mois · une zone · ×1 en ressources",
  keys: [
    { mark: "lit", label: "Plateau de gauche : copies d’infrastructure à payer ; jetons de la carte : où elles tournent" },
    { mark: "raised", label: "Plateau de droite : temps d’arrêt toléré, un poids par facteur dix" },
    { mark: "edge", label: "Carte : région 1 (un point) et région 2 (deux points), trois zones chacune" },
  ],
  caption: "Chaque « 9 » de plus divise par dix le temps d’arrêt toléré (sur 43 800 minutes par mois) et pousse vers une architecture plus redondante : une zone, puis plusieurs zones, puis plusieurs régions. Le nombre de copies est une simplification (une copie par zone ou par région utilisée, en actif-actif) qui montre l’ordre de grandeur du coût. La balance ne dit pas quel niveau choisir : c’est l’exigence métier qui le fixe, et l’architecte qui montre ce qu’il coûte.",
  svg,
  live,
  aria: `role="slider" aria-label="Disponibilité visée : flèches pour changer" aria-valuemin="0" aria-valuemax="3" aria-valuenow="0" aria-valuetext="99 %"`,
});
