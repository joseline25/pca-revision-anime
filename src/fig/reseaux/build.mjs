// Figure Anatomy : réseaux VPC, trois îlots reliés par des passerelles d’appairage, et un pare-feu.
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { k, tools, writePage, bar3 } from "../common/bench.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const WIDTH = 640, HEIGHT = 350;
const G = {
  PLATE: { x: -144, y: -80, w: 288, d: 122, r: 8 },
  ISL: [[-88, 2], [0, -44], [88, 2]], ISL_W: 78, ISL_D: 46, ISL_H: 8,
  VM: [[-108, 12], [-18, -55], [114, 14]], BR_Z: 15,
  KNOB: [0, 24],
};
const P = k.fitProjection([...k.boxCorners(G.PLATE, -17, 0), [0, -66, 30]], WIDTH, HEIGHT, { pad: 24, azimuth: 58 });
const T = tools(P);
const { at, S, L, Dt, byDepth } = T;
const hub = (i) => G.ISL[i];

function island(i) {
  const [cx, cy] = G.ISL[i];
  const pl = { x: cx - G.ISL_W / 2, y: cy - G.ISL_D / 2, w: G.ISL_W, d: G.ISL_D, r: 6 };
  const out = [T.halo(pl, 0.7)];
  out.push(S(k.slabOf(pl, 0, G.ISL_H, P, 6, 0.8), { tone: "mid", inner: L(k.sideSeam(pl, 2.4, P, 6), { tone: "faint" }) }));
  // deux sous-réseaux gravés
  out.push(L(k.planOutline({ x: pl.x + 5, y: pl.y + 5, w: G.ISL_W / 2 - 7, d: G.ISL_D - 10, r: 3 }, G.ISL_H, P, 4), { tone: "faint" }));
  out.push(L(k.planOutline({ x: cx + 2, y: pl.y + 5, w: G.ISL_W / 2 - 7, d: G.ISL_D - 10, r: 3 }, G.ISL_H, P, 4), { tone: "faint" }));
  for (let j = 0; j <= i; j++) out.push(Dt([at([pl.x + 8 + j * 3.2, pl.y + pl.d, 3])], { size: 0.5 }));
  return out.join("");
}
function vm(i) {
  const [x, y] = G.VM[i];
  const b = { x: x - 9, y: y - 7, w: 18, d: 14, r: 1.2 };
  return S(k.slabOf(b, G.ISL_H, 12, P, 3, 0.5), { tone: "hi", inner: L(k.sideSeam(b, G.ISL_H + 4, P, 3), { tone: "faint" }) }) + Dt([at([x + 6, y + 7, G.ISL_H + 8])], { size: 0.45 });
}
function hubPost(i) {
  const [x, y] = hub(i);
  return S(k.cylinder(x, y, 5, G.ISL_H, 1.6, P, 24), { tone: "lo" }) + S(k.cylinder(x, y, 3, G.ISL_H + 1.6, G.BR_Z - G.ISL_H - 1.6, P, 20), { tone: "mid", crease: "none" });
}
function hubCap(i) {
  const [x, y] = hub(i);
  return S(k.cylinder(x, y, 4.6, G.BR_Z, 2.4, P, 24, 0.4), { tone: "mid" }) + L(k.ring(x, y, 1.6, G.BR_Z + 2.4, P, 12), { tone: "mid" });
}
// passerelle d’appairage entre deux moyeux
function bridge(i, j) {
  const [ax, ay] = hub(i), [bx, by] = hub(j), l = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / l, uy = (by - ay) / l;
  const a = [ax + ux * 4, ay + uy * 4, G.BR_Z], b = [bx - ux * 4, by - uy * 4, G.BR_Z];
  return S(bar3(a, b, 5, 2.2, P), { tone: "mid" });
}
// pare-feu d’entrée de C : barrière entre le moyeu et la VM
function gate(up) {
  const [hx, hy] = hub(2), [vx, vy] = G.VM[2];
  const mx = hx + (vx - hx) * 0.55, my = hy + (vy - hy) * 0.55, l = Math.hypot(vx - hx, vy - hy), nx = -(vy - hy) / l, ny = (vx - hx) / l;
  const h = up ? 12 : 1.6;
  return S(bar3([mx - nx * 8, my - ny * 8, G.ISL_H], [mx + nx * 8, my + ny * 8, G.ISL_H], 2, h, P), { tone: up ? "hi" : "mid", lit: up })
    + Dt([at([mx + nx * 8, my + ny * 8, G.ISL_H + h])], { size: 0.45, tone: up ? "hi" : "mid" });
}

const svg = k.figureSvg({
  width: WIDTH, height: HEIGHT,
  label: "Trois îlots sur un établi, qui représentent trois réseaux VPC : A à gauche, B au fond, C à droite, chacun avec deux sous-réseaux gravés et une VM. Des passerelles relient A à B et B à C : ce sont des appairages. Un paquet part de la VM de A. Il atteint B, mais ne peut pas continuer vers C par B, car l’appairage n’est pas transitif ; il faut une passerelle directe A–C. Sur l’îlot C, une barrière figure une règle de pare-feu d’entrée.",
  body: [
    T.base(G.PLATE, { strip: { x: -120, y: G.PLATE.y + G.PLATE.d - 11, w: 90, d: 7, r: 1 }, tag: { x: 36, y: 22, text: "VPC" } }),
    island(1), vm(1), hubPost(1),
    island(0), vm(0), hubPost(0),
    island(2), hubPost(2), `<g data-gate>${gate(false)}</g>`, vm(2),
    `<g data-under></g>`,
    bridge(0, 1), bridge(1, 2), `<g data-ac style="display:none">${bridge(0, 2)}</g>`,
    hubCap(1), hubCap(0), hubCap(2),
    `<g data-over></g>`,
    T.knob(G.KNOB),
    `<path data-pointer class="iso-line" data-tone="hi" d="${T.needle(G.KNOB[0], G.KNOB[1], 12, 0, 6.4, 0)}" data-free="end" style="stroke-width:1"/>`,
  ],
});
const GATE = { up: gate(true), down: gate(false) };

const live = `
const P = ${JSON.stringify(P)}, FROM = ${T.FROM}, SPAN = ${T.SPAN};
const G = ${JSON.stringify(G)};
const GATE = ${JSON.stringify(GATE)};
const stage = document.querySelector(".iso-stage"), svg = stage.querySelector("svg"), readout = document.querySelector("[data-readout]");
const $ = (s) => svg.querySelector(s);
const gateEl = $("[data-gate]"), acEl = $("[data-ac]"), under = $("[data-under]"), over = $("[data-over]"), ptrEl = $("[data-pointer]");
const H = G.ISL, V = G.VM, up = (p) => [p[0], p[1], G.BR_Z + 2.4], lo = (p) => [p[0], p[1], G.ISL_H];
// le modèle : routes apprises seulement des voisins directs ; pare-feu d’entrée sur C
const CASES = [
  { name: "A → B", ac: false, fw: false, path: [lo(V[0]), up(H[0]), up(H[1]), lo(V[1])], ok: true, why: "appairage direct A–B" },
  { name: "A → C en passant par B", ac: false, fw: false, path: [lo(V[0]), up(H[0]), up(H[1])], ok: false, why: "refusé : l’appairage n’est pas transitif" },
  { name: "appairage A–C ajouté", ac: true, fw: false, path: [lo(V[0]), up(H[0]), up(H[2]), lo(V[2])], ok: true, why: "route directe A–C" },
  { name: "règle de pare-feu sur C", ac: true, fw: true, path: [lo(V[0]), up(H[0]), up(H[2]), [H[2][0] + (V[2][0] - H[2][0]) * 0.45, H[2][1] + (V[2][1] - H[2][1]) * 0.45, G.ISL_H]], ok: false, why: "refusé : entrée interdite par le pare-feu" },
];
const SPEED = 60, LEN = 6.5;
const st = { c: 0, t: 0, touring: !still.matches };
let idle = 0, lastC = -1;
const lenOf = (pts) => { let s = 0; for (let j = 1; j < pts.length; j++) s += Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1], pts[j][2] - pts[j - 1][2]); return s; };
function at3(pts, d) {
  for (let j = 1; j < pts.length; j++) { const a = pts[j - 1], b = pts[j], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); if (d <= l) { const u = d / l; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; } d -= l; }
  return pts[pts.length - 1];
}
function cube(x, y, z, lit) { return solidSvg(slabOf({ x: x - 2.6, y: y - 2.6, w: 5.2, d: 5.2, r: 0.8 }, z, 4, P, 2, 0.3), { tone: "hi", lit }) + lineSvg(ring(x, y, 1, z + 4, P, 10), { tone: lit ? "lit" : "mid" }); }
function step(dt) {
  st.t += still.matches ? LEN : dt;
  if (st.t >= LEN) { if (st.touring) { st.c = (st.c + 1) % CASES.length; st.t = 0; } else st.t = LEN - 0.001; }
  draw();
}
function draw() {
  const C = CASES[st.c];
  if (lastC !== st.c) { lastC = st.c; acEl.style.display = C.ac ? "" : "none"; gateEl.innerHTML = C.fw ? GATE.up : GATE.down; }
  const tot = lenOf(C.path), d = Math.max(0, st.t - 0.4) * SPEED;
  let p = at3(C.path, Math.min(d, tot)), bounce = 0;
  const end = d >= tot;
  if (end && !C.ok) { bounce = Math.min(1, (d - tot) / 20); p = [p[0], p[1], p[2] + Math.sin(bounce * Math.PI) * 4]; }
  const alpha = st.t < 0.4 ? st.t / 0.4 : end ? Math.max(0, 1 - (d - tot) / (C.ok ? 40 : 60)) : 1;
  // sur une passerelle le paquet est au-dessus de tout ; au sol il se range avec les îlots
  const html = '<g opacity="' + alpha.toFixed(2) + '">' + cube(p[0], p[1], p[2], true) + "</g>";
  const high = p[2] > G.ISL_H + 3;
  over.innerHTML = high ? html : ""; under.innerHTML = high ? "" : html;
  ptrEl.setAttribute("d", needleAt(G.KNOB[0], G.KNOB[1], 12, st.c / 3, 6.4, 0));
  const text = (st.c + 1) + "/4 · " + C.name + " · " + (end ? C.why : "en route…");
  if (readout.textContent !== text) readout.textContent = text;
}
const go = runLoop(stage, step);
const pick = (n) => { st.touring = false; st.c = n; st.t = 0; clearTimeout(idle); idle = setTimeout(() => { st.touring = !still.matches; go(); }, 10000); stage.setAttribute("aria-valuenow", String(n)); stage.setAttribute("aria-valuetext", CASES[n].name); go(); };
stage.addEventListener("pointermove", (ev) => { const b = svg.getBoundingClientRect(); const n = Math.round(clamp(((ev.clientX - b.left) / b.width - 0.15) / 0.7, 0, 1) * 3); if (n !== st.c || st.touring) pick(n); });
stage.addEventListener("keydown", (ev) => {
  if (ev.key === "ArrowRight" || ev.key === "ArrowUp") { ev.preventDefault(); pick((st.c + 1) % 4); }
  else if (ev.key === "ArrowLeft" || ev.key === "ArrowDown") { ev.preventDefault(); pick((st.c + 3) % 4); }
  else if (ev.key === " " || ev.key === "Enter") { ev.preventDefault(); pick(st.c); }
});
draw();
`;

writePage({
  out: join(HERE, "../../../sections/s1/reseaux/figure"),
  title: "Appairage et pare-feu",
  hint: "Survolez : scénario",
  readout: "1/4 · A → B · en route…",
  keys: [
    { mark: "lit", label: "Le paquet, parti de la VM de A ; la barrière du pare-feu quand elle est levée" },
    { mark: "raised", label: "Îlots : VPC A (un point), B (deux), C (trois), chacun avec deux sous-réseaux" },
    { mark: "edge", label: "Passerelles : appairages de réseaux VPC" },
  ],
  caption: "Un appairage échange les routes de deux VPC, et seulement de ces deux-là : A apprend les sous-réseaux de B, pas ceux que B a appris de C. Pour que A joigne C, il faut un appairage direct (ou une topologie en étoile avec Network Connectivity Center). Même avec une route, le pare-feu de C décide : une règle d’entrée peut refuser le trafic venu de A. Flèches pour changer de scénario, Entrée pour rejouer.",
  svg,
  live,
  aria: `role="slider" aria-label="Scénario réseau : flèches pour changer, Entrée pour rejouer" aria-valuemin="0" aria-valuemax="3" aria-valuenow="0" aria-valuetext="A vers B"`,
});
