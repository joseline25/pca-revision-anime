// Figure Anatomy : RPO et RTO, un dérouleur de bande où l’on marque les sauvegardes et où un incident coupe la bande.
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { k, tools, writePage } from "../common/bench.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const WIDTH = 640, HEIGHT = 350;
const G = {
  PLATE: { x: -150, y: -72, w: 300, d: 112, r: 8 },
  REEL: [[-112, -36], [112, -36]], REEL_R: 20, REEL_Z: 8,
  TAPE_Y: -36, TAPE_W: 10, TAPE_Z: 12, X0: -88, X1: 88, HEAD_X: 44, UPH: 4,
  DIAL: [-96, 18], KNOB: [96, 18], RTO_MAX: 12,
};
const P = k.fitProjection([...k.boxCorners(G.PLATE, -17, 0), [-112, -56, 24], [112, -56, 24], [G.HEAD_X, G.TAPE_Y, 40]], WIDTH, HEIGHT, { pad: 24, azimuth: 58 });
const T = tools(P);
const { at, S, L, Dt } = T;

function reel(i) {
  const [x, y] = G.REEL[i], R = G.REEL_R;
  const out = [T.halo({ x: x - R, y: y - R, w: 2 * R, d: 2 * R, r: R }, 0.6)];
  out.push(S(k.cylinder(x, y, 6, 0, 3, P, 24), { tone: "lo" }));
  out.push(S(k.cylinder(x, y, 3, 3, G.REEL_Z - 3, P, 16), { tone: "mid", crease: "none" }));
  out.push(S(k.cylinder(x, y, R, G.REEL_Z, 1.4, P, 64, 0.4), { tone: "mid" }));
  out.push(S(k.cylinder(x, y, R - 5, G.REEL_Z + 1.4, 7, P, 56), { tone: "lo", crease: "none" })); // bobinage
  out.push(S(k.cylinder(x, y, R, G.REEL_Z + 8.4, 1.4, P, 64, 0.4), { tone: "mid" }));
  out.push(L(k.ring(x, y, R - 3, G.REEL_Z + 9.8, P, 56), { tone: "faint" }));
  out.push(S(k.cylinder(x, y, 4.4, G.REEL_Z + 9.8, 2, P, 24, 0.3), { tone: "mid" }));
  return out.join("");
}
const SPOKES_SRC = `function spokesSvg(G, P, i, ang) {
  const [x, y] = G.REEL[i], z = G.REEL_Z + 9.8, out = [];
  for (let n = 0; n < 3; n++) { const a = ang + n * Math.PI * 2 / 3, c = Math.cos(a), s = Math.sin(a);
    out.push(lineOnTop([x + c * 4.4, y + s * 4.4], [x + c * (G.REEL_R - 3), y + s * (G.REEL_R - 3)], z, P)); }
  const a = ang + Math.PI / 3;
  return lineSvg(out.join(""), { tone: "lo" }) + dotsSvg([iso([x + Math.cos(a) * (G.REEL_R - 6), y + Math.sin(a) * (G.REEL_R - 6), z], P)], { size: 0.6, tone: "mid" });
}`;
const spokesSvg = new Function(...Object.keys(k), SPOKES_SRC + "\nreturn spokesSvg;")(...Object.values(k));
function guide() {
  const g = { x: G.X0 - 4, y: G.TAPE_Y - 8, w: G.X1 - G.X0 + 8, d: 16, r: 1.6 };
  const out = [S(k.slabOf(g, 0, G.TAPE_Z - 1, P, 3, 0.6), { tone: "mid", inner: L(k.sideSeam(g, 4, P, 3), { tone: "faint" }) })];
  out.push(Dt(k.corners(g, 2.4).map(([x, y]) => at([x, y, G.TAPE_Z - 1])), { size: 0.4 }));
  // galets d’entraînement aux deux bouts
  for (const x of [G.X0 - 1, G.X1 + 1]) out.push(S(k.cylinder(x, G.TAPE_Y + 7.5, 2.4, G.TAPE_Z - 1, 4, P, 16), { tone: "mid" }));
  return out.join("");
}
function tapeBase() {
  const t = { x: G.X0, y: G.TAPE_Y - G.TAPE_W / 2, w: G.X1 - G.X0, d: G.TAPE_W, r: 0.3 };
  return S(k.slabOf(t, G.TAPE_Z - 1, 1, P, 2), { tone: "hi", crease: "lo" });
}
// tête d’écriture (le présent) avec la presse de sauvegarde et le couteau d’incident
function headBack() {
  const x = G.HEAD_X, y = G.TAPE_Y;
  const out = [S(k.slabOf({ x: x - 7, y: y - 18, w: 14, d: 8, r: 1.2 }, 0, 36, P, 3, 0.5), { tone: "mid", inner: L(k.sideSeam({ x: x - 7, y: y - 18, w: 14, d: 8, r: 1.2 }, 24, P, 3), { tone: "faint" }) })];
  out.push(S(k.slabOf({ x: x - 5, y: y - 11, w: 10, d: 11, r: 1 }, 30, 5, P, 2, 0.4), { tone: "mid" }));
  return out.join("");
}
function stamp() { // au repos, haut
  const x = G.HEAD_X - 3, y = G.TAPE_Y;
  return S(k.cylinder(x, y, 1, 21, 9, P, 12), { tone: "mid", crease: "none" }) + S(k.slabOf({ x: x - 2.5, y: y - 2.5, w: 5, d: 5, r: 0.8 }, 18, 3, P, 2, 0.3), { tone: "mid" });
}
function blade() { // au repos, haut
  const x = G.HEAD_X + 4, y = G.TAPE_Y;
  return S(k.slabOf({ x: x - 0.6, y: y - 7, w: 1.2, d: 14, r: 0.2 }, 18, 10, P, 2), { tone: "mid" }) + S(k.slabOf({ x: x - 1.6, y: y - 3, w: 3.2, d: 6, r: 0.4 }, 28, 4, P, 2), { tone: "mid" });
}

const svg = k.figureSvg({
  width: WIDTH, height: HEIGHT,
  label: "Un dérouleur de bande sur un établi, qui représente les données dans le temps. La bande défile de gauche à droite sous une tête d’écriture, le présent ; une presse y marque chaque sauvegarde. Quand survient un incident, un couteau coupe la bande : tout ce qui a été écrit depuis la dernière marque est perdu, c’est le RPO. Un cadran mesure ensuite le temps de remise en service, le RTO. Un bouton choisit la stratégie : sauvegarde quotidienne, sauvegardes toutes les six heures, réplication asynchrone, réplication synchrone.",
  body: [
    T.base(G.PLATE, { strip: { x: -60, y: G.PLATE.y + G.PLATE.d - 11, w: 120, d: 7, r: 1 }, tag: { x: -26, y: 8, text: "RPO/RTO" } }),
    reel(0), `<g data-spokes="0">${spokesSvg(G, P, 0, 0)}</g>`,
    headBack(),
    guide(), tapeBase(), `<g data-tape></g>`,
    `<g data-stamp>${stamp()}</g>`, `<g data-blade>${blade()}</g>`,
    reel(1), `<g data-spokes="1">${spokesSvg(G, P, 1, 0)}</g>`,
    T.dial(G.DIAL, { tickAt: [0, 0.25, 0.5, 1, 2, 3, 4, 6, 8, 10, 12].map((h) => [Math.sqrt(h / G.RTO_MAX), [0, 1, 4, 12].includes(h)]), marks: [] }),
    `<path data-needle class="iso-line" data-tone="hi" d="${T.needle(G.DIAL[0], G.DIAL[1], 18.2, 0, 11, 3)}" data-free="" style="stroke-width:1.1"/>`,
    T.knob(G.KNOB),
    `<path data-pointer class="iso-line" data-tone="hi" d="${T.needle(G.KNOB[0], G.KNOB[1], 12, 0, 6.4, 0)}" data-free="end" style="stroke-width:1"/>`,
  ],
});

const live = `
const P = ${JSON.stringify(P)}, FROM = ${T.FROM}, SPAN = ${T.SPAN};
const G = ${JSON.stringify(G)};
${SPOKES_SRC}
const stage = document.querySelector(".iso-stage"), svg = stage.querySelector("svg"), readout = document.querySelector("[data-readout]");
const $ = (s) => svg.querySelector(s);
const tapeEl = $("[data-tape]"), stampEl = $("[data-stamp]"), bladeEl = $("[data-blade]"), needleEl = $("[data-needle]"), ptrEl = $("[data-pointer]");
const spokeEl = [0, 1].map((i) => $('[data-spokes="' + i + '"]'));
// le modèle : intervalle entre deux copies (h), instant de l’incident (h), et ordre de grandeur du RTO (h)
const STRAT = [
  { name: "sauvegarde quotidienne", every: 24, inc: 17, rto: 8, how: "reprise à froid" },
  { name: "sauvegarde toutes les 6 h", every: 6, inc: 16.5, rto: 1, how: "veille réduite (tiède)" },
  { name: "réplication asynchrone", every: 0, lag: 0.1, inc: 16, rto: 0.25, how: "bascule vers la réplique" },
  { name: "réplication synchrone", every: 0, lag: 0, inc: 16, rto: 0, how: "actif-actif, bascule automatique" },
];
const RUN = 5, CUT = 0.6, REST = 3, LEN = RUN + CUT + REST + 1.4;
const st = { s: 0, t: 0, touring: !still.matches };
let idle = 0;
const xOf = (now, h) => G.HEAD_X - (now - h) * G.UPH;
const fmtH = (h) => h <= 0 ? "0" : h < 1 ? Math.round(h * 60) + " min" : (Math.round(h * 10) / 10).toString().replace(".", ",") + " h";
function step(dt) {
  st.t += still.matches ? LEN : dt;
  if (st.t >= LEN) { if (st.touring) { st.s = (st.s + 1) % 4; st.t = 0; } else st.t = LEN - 0.001; }
  draw();
}
function draw() {
  const S = STRAT[st.s], t = st.t;
  const now = S.inc - 8 + 8 * Math.min(1, t / RUN);
  const cut = t > RUN, past = (h) => h <= now;
  const lastCopy = S.every ? Math.floor(now / S.every) * S.every : now - S.lag;
  const parts = [];
  // graduations horaires sur la bande, du passé visible au présent
  const z = G.TAPE_Z, y0 = G.TAPE_Y - G.TAPE_W / 2, y1 = G.TAPE_Y + G.TAPE_W / 2;
  const ticks = [], major = [];
  for (let h = Math.ceil(now - (G.HEAD_X - G.X0) / G.UPH); h <= now; h++) { const x = xOf(now, h); if (x > G.X0 + 0.5) (h % 6 === 0 ? major : ticks).push(lineOnTop([x, y0], [x, y1], z, P)); }
  parts.push(lineSvg(ticks.join(""), { tone: "faint" }), lineSvg(major.join(""), { tone: "lo" }));
  // données écrites : du bord gauche jusqu’à la tête
  const xa = G.X0, xn = G.HEAD_X;
  // copies : marques de sauvegarde, ou bande répliquée en continu
  if (S.every) {
    for (let h = Math.floor((now - 30) / S.every) * S.every; h <= now; h += S.every) { const x = xOf(now, h); if (x > G.X0 + 2) parts.push(solidSvg(slabOf({ x: x - 1.6, y: y0 + 1.2, w: 3.2, d: G.TAPE_W - 2.4, r: 0.4 }, z, 0.8, P, 2), { tone: "hi", lit: true })); }
  } else {
    const xr = xOf(now, now - S.lag);
    parts.push(solidSvg(slabOf({ x: xa, y: G.TAPE_Y - 1.4, w: Math.max(0.5, xr - xa), d: 2.8, r: 0.3 }, z, 0.6, P, 2), { tone: "hi", lit: true }));
  }
  // après l’incident : la partie non copiée est perdue
  if (cut) {
    const xl = Math.max(G.X0, xOf(now, lastCopy) + (S.every ? 1.6 : 0));
    if (xn - xl > 0.3) parts.push('<path class="tq-lost" d="' + onTop([[xl, y0 + 0.6], [xn, y0 + 0.6], [xn, y1 - 0.6], [xl, y1 - 0.6]], z + 0.05, P, true) + '"/>' + lineSvg(onTop([[xl, y0 + 0.6], [xn, y0 + 0.6], [xn, y1 - 0.6], [xl, y1 - 0.6]], z + 0.05, P, true), { tone: "hi" }));
  }
  tapeEl.innerHTML = parts.join("");
  // presse : frappe à chaque sauvegarde ; couteau : tombe à l’incident
  let dip = 0;
  if (S.every && !cut) { const since = (now - Math.floor(now / S.every) * S.every) / 8 * RUN; dip = since < 0.35 && now >= S.every * Math.floor(now / S.every) && t > 0.05 ? Math.sin(since / 0.35 * Math.PI) : 0; }
  stampEl.setAttribute("transform", translateAlong(P, [0, 0, -dip * 5]));
  const bd = cut ? Math.min(1, (t - RUN) / 0.25) : 0;
  bladeEl.setAttribute("transform", translateAlong(P, [0, 0, -bd * 5.6]));
  const ang = -now * 0.9;
  spokeEl[0].innerHTML = spokesSvg(G, P, 0, ang); spokeEl[1].innerHTML = spokesSvg(G, P, 1, ang * 0.8);
  // remise en service : l’aiguille court jusqu’au RTO
  const rp = cut ? Math.min(1, Math.max(0, (t - RUN - CUT) / REST)) : 0;
  needleEl.setAttribute("d", needleAt(G.DIAL[0], G.DIAL[1], 18.2, Math.sqrt(S.rto * rp / G.RTO_MAX), 11, 3));
  ptrEl.setAttribute("d", needleAt(G.KNOB[0], G.KNOB[1], 12, st.s / 3, 6.4, 0));
  const rpo = S.every ? S.inc - Math.floor(S.inc / S.every) * S.every : S.lag;
  const text = (st.s + 1) + "/4 · " + S.name + (cut ? " · RPO " + (rpo > 0 ? fmtH(rpo) : "0") + " · RTO " + (S.rto > 0 ? "≈ " + fmtH(S.rto) : "≈ 0") + " (" + S.how + ")" : " · en production");
  if (readout.textContent !== text) readout.textContent = text;
}
const go = runLoop(stage, step);
const pick = (n) => { st.touring = false; st.s = n; st.t = 0; clearTimeout(idle); idle = setTimeout(() => { st.touring = !still.matches; go(); }, 12000); stage.setAttribute("aria-valuenow", String(n)); stage.setAttribute("aria-valuetext", STRAT[n].name); go(); };
stage.addEventListener("pointermove", (ev) => { const b = svg.getBoundingClientRect(); const n = Math.round(clamp(((ev.clientX - b.left) / b.width - 0.15) / 0.7, 0, 1) * 3); if (n !== st.s || st.touring) pick(n); });
stage.addEventListener("keydown", (ev) => {
  if (ev.key === "ArrowRight" || ev.key === "ArrowUp") { ev.preventDefault(); pick((st.s + 1) % 4); }
  else if (ev.key === "ArrowLeft" || ev.key === "ArrowDown") { ev.preventDefault(); pick((st.s + 3) % 4); }
  else if (ev.key === " " || ev.key === "Enter") { ev.preventDefault(); pick(st.s); }
});
draw();
`;

writePage({
  out: join(HERE, "../../../sections/s1/exigences-techniques/figure"),
  title: "RPO et RTO",
  hint: "Survolez : stratégie",
  readout: "1/4 · sauvegarde quotidienne · en production",
  keys: [
    { mark: "lit", label: "Marques de sauvegarde, ou bande répliquée en continu" },
    { mark: "edge", label: "Zone encadrée après l’incident : données perdues depuis la dernière copie (RPO)" },
    { mark: "raised", label: "Cadran : temps de remise en service (RTO), gradué jusqu’à 12 h" },
  ],
  caption: "La bande avance d’une graduation par heure sous la tête d’écriture, le présent. Quatre stratégies : une sauvegarde par jour, une toutes les six heures, une réplication asynchrone (quelques minutes de retard), une réplication synchrone. À l’incident, tout ce qui suit la dernière copie est perdu : c’est le RPO réel. Le cadran mesure ensuite le RTO. Les RTO affichés sont des ordres de grandeur ; ils dépendent de l’automatisation de la reprise. Plus les deux sont courts, plus la solution coûte.",
  svg,
  css: `.tq-lost{fill:var(--anatomy-shade-0);stroke:none}.iso[data-theme="light"] .tq-lost{fill:#cfcfcb}`,
  live,
  aria: `role="slider" aria-label="Stratégie de reprise : flèches pour changer, Entrée pour rejouer" aria-valuemin="0" aria-valuemax="3" aria-valuenow="0" aria-valuetext="sauvegarde quotidienne"`,
});
