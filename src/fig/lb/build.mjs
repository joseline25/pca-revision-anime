// Figure Anatomy : Cloud Load Balancing, un trieur qui envoie chaque requête vers la région saine la plus proche.
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { k, tools, writePage } from "../common/bench.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const WIDTH = 640, HEIGHT = 350;
const G = {
  PLATE: { x: -146, y: -84, w: 292, d: 122, r: 8 },
  REG: [{ x: -100, u: 0.1 }, { x: 0, u: 0.5 }, { x: 100, u: 0.9 }],
  RACK_Y: -70, RACK_D: 22, RACK_W: 32, RACK_H: 30,
  HUB: [0, 2], HUB_R: 11, ARM: 19,
  RAIL_Y: 24, RAIL_X: [-96, 96],
  CAP: 100, PER_PACKET: 20,
};
G.FRONT = G.RACK_Y + G.RACK_D;
const P = k.fitProjection([...k.boxCorners(G.PLATE, -17, 0), [-130, -80, 52], [130, -80, 52]], WIDTH, HEIGHT, { pad: 24, azimuth: 58 });
const T = tools(P);
const { at, S, L, Dt, byDepth } = T;
const railX = (u) => G.RAIL_X[0] + (G.RAIL_X[1] - G.RAIL_X[0]) * u;

// rectangle tourné posé au sol : sert aux goulottes
function stripRing([ax, ay], [bx, by], w) {
  const dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy), nx = -dy / l * w / 2, ny = dx / l * w / 2;
  return [[ax + nx, ay + ny], [bx + nx, by + ny], [bx - nx, by - ny], [ax - nx, ay - ny]];
}
function chute(i) {
  const r = G.REG[i];
  const from = [G.HUB[0] + (r.x - G.HUB[0]) * 0.16, G.HUB[1] - 6], to = [r.x, G.FRONT + 3];
  const out = [S(k.extrude(stripRing(from, to, 12), 0, 1, P), { tone: "lo", crease: "none" })];
  out.push(S(k.extrude(stripRing(from, to, 7), 1, 0.01, P), { tone: "lo", flat: true, crease: "none" }));
  return out.join("");
}

// ---------- baies régionales (backends) ----------
function rack(i) {
  const r = G.REG[i], x0 = r.x - G.RACK_W / 2;
  const box = { x: x0, y: G.RACK_Y, w: G.RACK_W, d: G.RACK_D, r: 1.4 };
  const out = [T.halo(box)];
  out.push(S(k.slabOf(k.insetPlan(box, -2.4), 0, 2.4, P, 3, 0.4), { tone: "lo" }));
  out.push(S(k.slabOf(box, 2.4, G.RACK_H - 2.4, P, 3, 0.8), { tone: "mid", inner: L(k.sideSeam(box, 16, P, 3), { tone: "faint" }) }));
  const top = G.RACK_H;
  out.push(L(k.planOutline(k.insetPlan(box, 3), top, P, 3), { tone: "faint" }));
  out.push(Dt(k.corners(box, 1.8).map(([x, y]) => at([x, y, top])), { size: 0.4 }));
  // grille d’aération sur le dessus
  for (let j = 0; j < 4; j++) out.push(L(k.planOutline({ x: x0 + 7 + j * 5, y: G.RACK_Y + 5, w: 2, d: 9, r: 0.9 }, top, P, 3), { tone: "lo" }));
  // bouche d’entrée sur la face avant
  const fy = G.FRONT;
  out.push(`<path class="lb-void" d="${T.face([[r.x - 5, fy, 3], [r.x + 5, fy, 3], [r.x + 5, fy, 9], [r.x - 5, fy, 9]])}"/>`);
  out.push(L(T.face([[r.x - 5, fy, 3], [r.x + 5, fy, 3], [r.x + 5, fy, 9], [r.x - 5, fy, 9]]), { tone: "lo" }));
  // jauge de charge : cinq barres sur la face avant (allumées dans la page)
  for (let b = 0; b < 5; b++) {
    const z = 13 + b * 3;
    out.push(`<path class="iso-line" data-bar="${i}-${b}" data-tone="lo" d="${k.pathOf([at([r.x - 8, fy, z]), at([r.x + 8, fy, z])])}" style="stroke-width:1.6"/>`);
  }
  out.push(L(T.face([[r.x - 8, fy, 11], [r.x + 8, fy, 11], [r.x + 8, fy, 27], [r.x - 8, fy, 27]]), { tone: "faint" }));
  out.push(Dt([at([x0 + 3, fy, 5]), at([x0 + G.RACK_W - 3, fy, 5]), at([x0 + 3, fy, 26]), at([x0 + G.RACK_W - 3, fy, 26])], { size: 0.4 }));
  // voyant de santé sur le dessus
  out.push(S(k.cylinder(x0 + G.RACK_W - 7, G.RACK_Y + 11, 2.8, top, 1.4, P, 20), { tone: "mid" }));
  return out.join("");
}
const lampAt = (i) => [G.REG[i].x - G.RACK_W / 2 + G.RACK_W - 7, G.RACK_Y + 11, G.RACK_H + 1.4];
// sonde de contrôle d’état : potence derrière la baie, palpeur qui descend sur le voyant
function probePost(i) {
  const [lx, ly] = lampAt(i);
  const px = lx, py = G.RACK_Y - 6;
  const out = [S(k.cylinder(px, py, 3.4, 0, 2, P, 20), { tone: "lo" })];
  out.push(S(k.cylinder(px, py, 1.6, 2, 44, P, 16), { tone: "mid", crease: "none" }));
  out.push(S(k.slabOf({ x: px - 2, y: py - 2, w: 4, d: ly - py + 2 + 2, r: 0.8 }, 44, 3, P, 2), { tone: "mid" }));
  return out.join("");
}
function probeTip(i) { // construit au repos, haut ; déplacé verticalement dans la page
  const [lx, ly] = lampAt(i);
  const out = [S(k.cylinder(lx, ly, 1, 36, 8, P, 12), { tone: "mid", crease: "none" })];
  out.push(S(k.cylinder(lx, ly, 1.8, 34, 2, P, 14), { tone: "mid" }));
  return out.join("");
}

// ---------- moyeu d’aiguillage ----------
function hub() {
  const [x, y] = G.HUB;
  const out = [T.halo({ x: x - 14, y: y - 14, w: 28, d: 28, r: 12 }, 0.7)];
  out.push(S(k.cylinder(x, y, G.HUB_R + 3, 0, 2.4, P, 48), { tone: "lo" }));
  out.push(Dt([0, 1, 2, 3, 4, 5].map((n) => { const a = n * Math.PI / 3; return at([x + Math.cos(a) * (G.HUB_R + 1.4), y + Math.sin(a) * (G.HUB_R + 1.4), 2.4]); }), { size: 0.4 }));
  out.push(S(k.cylinder(x, y, G.HUB_R, 2.4, 2.2, P, 48, 0.5), { tone: "mid" }));
  out.push(L(k.ring(x, y, G.HUB_R - 2.4, 4.6, P, 40), { tone: "lo" }));
  const t = k.radialTicks(x, y, G.HUB_R - 2.4, 24, 6, 4.6, [1, 2], P);
  out.push(L(t.minor, { tone: "faint" }), L(t.major, { tone: "lo" }));
  return out.join("");
}
// bras tournant (reconstruit dans la page) : même code des deux côtés
const ARM_SRC = `function armSvg(G, P, ang) {
  const [x, y] = G.HUB, c = Math.cos(ang), s = Math.sin(ang), w = 2.6;
  const poly = [[-3, -w], [G.ARM, -w * 0.7], [G.ARM, w * 0.7], [-3, w]].map(([a, b]) => [x + a * c - b * s, y + a * s + b * c]);
  const tip = [x + G.ARM * c, y + G.ARM * s];
  return solidSvg(cylinder(x, y, 2.4, 4.6, 5, P, 16), { tone: "mid", crease: "none" })
    + solidSvg(extrude(poly, 9.6, 2, P), { tone: "hi", lit: true })
    + solidSvg(cylinder(x, y, 4.2, 9.6, 3, P, 24, 0.4), { tone: "mid" })
    + lineSvg(ring(x, y, 1.6, 12.6, P, 14), { tone: "mid" })
    + dotsSvg([iso([tip[0], tip[1], 11.6], P)], { size: 0.5, tone: "mid" });
}`;
const armSvg = new Function(...Object.keys(k), ARM_SRC + "\nreturn armSvg;")(...Object.values(k));

// ---------- rail des clients (géographie) ----------
function rail() {
  const out = [];
  const r = { x: G.RAIL_X[0] - 8, y: G.RAIL_Y - 3, w: G.RAIL_X[1] - G.RAIL_X[0] + 16, d: 6, r: 1.2 };
  out.push(S(k.slabOf(r, 0, 3, P, 3, 0.4), { tone: "mid" }));
  out.push(L(k.lineOnTop([r.x + 3, G.RAIL_Y], [r.x + r.w - 3, G.RAIL_Y], 3, P), { tone: "faint" }));
  for (const x of [r.x + 1, r.x + r.w - 5]) out.push(S(k.slabOf({ x, y: r.y - 0.5, w: 4, d: 7, r: 0.8 }, 3, 3, P, 2), { tone: "mid" }));
  // repères des trois régions sous le rail
  G.REG.forEach((g, i) => { for (let n = 0; n <= i; n++) out.push(Dt([at([railX(g.u) - i * 1.6 + n * 3.2, G.RAIL_Y + 6, 0])], { size: 0.5, tone: "mid" })); });
  return out.join("");
}
function sled() { // chariot client construit à u = 0
  const x = railX(0), y = G.RAIL_Y;
  const out = [S(k.slabOf({ x: x - 7, y: y - 5, w: 14, d: 10, r: 1.4 }, 3, 4, P, 3, 0.5), { tone: "mid" })];
  out.push(S(k.slabOf({ x: x - 4, y: y - 3.5, w: 8, d: 7, r: 1 }, 7, 3, P, 3, 0.4), { tone: "hi", lit: true }));
  out.push(L(k.ring(x, y, 1.6, 10, P, 14), { tone: "lit" }));
  out.push(Dt([at([x - 5.4, y + 5, 5]), at([x + 5.4, y + 5, 5])], { size: 0.4 }));
  return out.join("");
}

const svg = k.figureSvg({
  width: WIDTH, height: HEIGHT,
  label: "Un trieur sur un établi, qui représente un load balancer d’application externe global. Au fond, trois baies régionales (Amériques, Europe, Asie), chacune avec une jauge de charge à cinq barres et un voyant de santé testé par un palpeur, le contrôle d’état. Au premier plan, un chariot sur un rail représente la position de l’utilisateur. Ses requêtes arrivent au moyeu central, l’adresse IP unique, dont le bras les aiguille vers la région saine la plus proche ; quand une région est pleine ou en panne, le surplus part vers la suivante.",
  body: [
    T.base(G.PLATE, { strip: null, tag: { x: -132, y: -8, text: "LB" } }),
    [0, 1, 2].map(probePost).join(""),
    [0, 1, 2].map(rack).join(""),
    [0, 1, 2].map((i) => { const [x, y] = at(lampAt(i)); return `<g class="iso-dots lb-lamp" data-lamp="${i}" data-tone="hi"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.3"/></g>`; }).join(""),
    [0, 1, 2].map((i) => `<g data-tip="${i}">${probeTip(i)}</g>`).join(""),
    [0, 1, 2].map(chute).join(""),
    hub(),
    rail(),
    `<g data-layer="packets"></g>`,
    `<g data-arm>${armSvg(G, P, -Math.PI / 2)}</g>`,
    `<g data-sled>${sled()}</g>`,
  ],
});

const live = `
const P = ${JSON.stringify(P)}, FROM = ${T.FROM}, SPAN = ${T.SPAN};
const G = ${JSON.stringify(G)};
${ARM_SRC}
const stage = document.querySelector(".iso-stage"), svg = stage.querySelector("svg"), readout = document.querySelector("[data-readout]");
const $ = (s) => svg.querySelector(s);
const layer = $('[data-layer="packets"]'), armEl = $("[data-arm]"), sledEl = $("[data-sled]");
const tipEl = [0, 1, 2].map((i) => $('[data-tip="' + i + '"]'));
const lampEl = [0, 1, 2].map((i) => $('[data-lamp="' + i + '"]'));
const barEl = [0, 1, 2].map((i) => [0, 1, 2, 3, 4].map((b) => $('[data-bar="' + i + '-' + b + '"]')));
const NAMES = ["Amériques", "Europe", "Asie"];
const railX = (u) => G.RAIL_X[0] + (G.RAIL_X[1] - G.RAIL_X[0]) * u;
// le modèle : chaque région a une capacité ; on remplit la région saine la plus proche, puis la suivante
const st = { u: 0.5, uT: 0.5, D: 60, DT: 60, healthy: [true, true, true], ang: -Math.PI / 2, angT: -Math.PI / 2, spawn: 0, touring: !still.matches, clock: 0, probe: 0 };
function split() {
  const order = [0, 1, 2].filter((i) => st.healthy[i]).sort((a, b) => Math.abs(G.REG[a].u - st.u) - Math.abs(G.REG[b].u - st.u) || a - b);
  const load = [0, 0, 0]; let left = st.D;
  for (const i of order) { const take = Math.min(left, G.CAP); load[i] = take; left -= take; }
  return { load, order, lost: left };
}
// requêtes en vol (chaque cube représente ${G.PER_PACKET} req/s)
const pool = [];
for (let n = 0; n < 18; n++) { const g = document.createElementNS("http://www.w3.org/2000/svg", "g"); g.style.display = "none"; layer.appendChild(g); pool.push({ el: g, on: false }); }
function cube(x, y, z) {
  const b = { x: x - 2.6, y: y - 2.6, w: 5.2, d: 5.2, r: 0.8 };
  return solidSvg(slabOf(b, z, 4.4, P, 2, 0.3), { tone: "hi", crease: "lo" });
}
function launch(r) {
  const p = pool.find((q) => !q.on); if (!p) return;
  const sx = railX(st.u);
  const R = G.REG[r];
  const hx = G.HUB[0] + (R.x - G.HUB[0]) * 0.16, hy = G.HUB[1] - 6;
  const ex = G.HUB[0] + (sx - G.HUB[0]) * 0.12;
  p.path = [[sx, G.RAIL_Y - 6, 1], [ex, G.HUB[1] + G.HUB_R + 6, 1], [ex * 0.6, G.HUB[1] + G.HUB_R - 1, 4.6], [hx * 0.5, G.HUB[1] - G.HUB_R + 3, 4.6], [hx, hy, 1.2], [R.x, G.FRONT + 2, 1.2], [R.x, G.FRONT - 2, 3.4]];
  p.len = []; let tot = 0; for (let j = 1; j < p.path.length; j++) { const a = p.path[j - 1], b = p.path[j]; tot += Math.hypot(b[0] - a[0], b[1] - a[1]); p.len.push(tot); }
  p.tot = tot; p.s = 0; p.on = true; p.r = r; p.el.style.display = "";
  st.angT = Math.atan2(G.FRONT - G.HUB[1], R.x - G.HUB[0]);
}
function where(p) {
  const d = p.s * p.tot; let j = 0; while (j < p.len.length - 1 && p.len[j] < d) j++;
  const a = p.path[j], b = p.path[j + 1], d0 = j ? p.len[j - 1] : 0, t = Math.min(1, (d - d0) / (p.len[j] - d0 || 1));
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}
const TOUR = [[0, 0.5, 60, -1], [7, 0.12, 60, -1], [13, 0.88, 60, -1], [19, 0.5, 160, -1], [27, 0.5, 60, 1], [35, 0.5, 60, -1]], TOUR_LEN = 38;
let idle = 0, rot = 0;
function step(dt) {
  if (st.touring) {
    st.clock += dt; const c = st.clock % TOUR_LEN; let row = TOUR[0];
    for (const r of TOUR) if (c >= r[0]) row = r;
    st.uT = row[1]; st.DT = row[2]; st.healthy = [true, row[3] !== 1, true];
  }
  st.u = follow(st.u, st.uT, dt, 0.45); st.D = follow(st.D, st.DT, dt, 0.5);
  const { load, order, lost } = split();
  // aiguillage : une requête part vers une région tirée selon la répartition
  st.spawn += dt * (st.D / G.PER_PACKET);
  while (st.spawn >= 1) {
    st.spawn -= 1; rot += 1;
    const tot = load[0] + load[1] + load[2]; if (!tot) break;
    let pick = (rot * 0.618) % 1 * tot, r = 0; while (r < 2 && pick >= load[r]) { pick -= load[r]; r++; }
    if (!still.matches) launch(r);
  }
  for (const p of pool) if (p.on) { p.s += dt * 120 / p.tot; if (p.s >= 1) { p.on = false; p.el.style.display = "none"; } }
  let da = st.angT - st.ang; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
  st.ang = still.matches ? st.angT : st.ang + da * (1 - Math.exp(-dt / 0.08));
  st.probe = (st.probe + dt) % 2.4;
  draw(load, order, lost);
}
let lastAng = 99;
function draw(load, order, lost) {
  sledEl.setAttribute("transform", translateAlong(P, [railX(st.u) - railX(0), 0, 0]));
  if (Math.abs(st.ang - lastAng) > 0.002) { armEl.innerHTML = armSvg(G, P, st.ang); lastAng = st.ang; }
  const live = pool.filter((p) => p.on).map((p) => ({ p, w: where(p) })).sort((a, b) => depthOf(a.w, P) - depthOf(b.w, P));
  for (const { p, w } of live) { p.el.innerHTML = cube(w[0], w[1], w[2]); layer.appendChild(p.el); }
  for (let i = 0; i < 3; i++) {
    const lit = st.healthy[i] ? Math.ceil(load[i] / G.CAP * 5 - 0.01) : 0;
    barEl[i].forEach((el, b) => { const t = b < lit ? "hi" : "lo"; if (el.getAttribute("data-tone") !== t) el.setAttribute("data-tone", t); });
    // palpeur : descend toucher le voyant toutes les 2,4 s, décalé par région ; ne remonte pas d’une région en panne
    const ph = (st.probe + i * 0.8) % 2.4, dip = ph < 0.5 ? Math.sin(ph / 0.5 * Math.PI) : 0;
    tipEl[i].setAttribute("transform", translateAlong(P, [0, 0, -dip * 2.2]));
    tipEl[i].setAttribute("data-sick", st.healthy[i] ? "0" : "1");
    const lt = st.healthy[i] ? "hi" : "lo"; if (lampEl[i].getAttribute("data-tone") !== lt) lampEl[i].setAttribute("data-tone", lt);
  }
  const near = [0, 1, 2].sort((a, b) => Math.abs(G.REG[a].u - st.u) - Math.abs(G.REG[b].u - st.u) || a - b)[0];
  const parts = order.filter((i) => load[i] > 0.5).map((i) => NAMES[i] + " " + Math.round(load[i]));
  const ok = st.healthy.filter(Boolean).length;
  const text = "client " + NAMES[near] + " · " + Math.round(st.D) + " req/s → " + (parts.join(" + ") || "aucune région") + (lost > 0.5 ? " · " + Math.round(lost) + " refusées" : "") + " · " + ok + "/3 saines";
  if (readout.textContent !== text) readout.textContent = text;
}
const go = runLoop(stage, step);
const hold = () => { st.touring = false; clearTimeout(idle); idle = setTimeout(() => { st.touring = !still.matches; st.clock = 0; st.healthy = [true, true, true]; go(); }, 8000); go(); };
stage.addEventListener("pointermove", (ev) => { const b = svg.getBoundingClientRect(); st.uT = clamp(((ev.clientX - b.left) / b.width - 0.12) / 0.76, 0, 1); hold(); });
stage.addEventListener("click", () => { const near = [0, 1, 2].sort((a, b) => Math.abs(G.REG[a].u - st.uT) - Math.abs(G.REG[b].u - st.uT))[0]; st.healthy[near] = !st.healthy[near]; hold(); });
stage.addEventListener("keydown", (ev) => {
  if (ev.key === "ArrowLeft" || ev.key === "ArrowRight") { ev.preventDefault(); st.uT = clamp(st.uT + (ev.key === "ArrowRight" ? 0.1 : -0.1), 0, 1); }
  else if (ev.key === "ArrowUp" || ev.key === "ArrowDown") { ev.preventDefault(); st.DT = clamp(st.DT + (ev.key === "ArrowUp" ? 20 : -20), 20, 300); }
  else if (ev.key === " " || ev.key === "Enter") { ev.preventDefault(); const near = [0, 1, 2].sort((a, b) => Math.abs(G.REG[a].u - st.uT) - Math.abs(G.REG[b].u - st.uT))[0]; st.healthy[near] = !st.healthy[near]; }
  else return;
  hold();
});
draw(split().load, split().order, 0);
`;

writePage({
  out: join(HERE, "../../../sections/s2/load-balancing/figure"),
  title: "Load balancing · région la plus proche",
  hint: "Survolez · clic : panne",
  readout: "client Europe · 60 req/s → Europe 60 · 3/3 saines",
  keys: [
    { mark: "lit", label: "L’utilisateur (chariot) et le bras d’aiguillage : l’adresse IP unique" },
    { mark: "raised", label: "Baies régionales : jauge de charge à cinq barres, voyant testé par le palpeur" },
    { mark: "edge", label: "Repères sous le rail : un, deux, trois points pour Amériques, Europe, Asie" },
  ],
  caption: "Un load balancer d’application externe global avec un backend par région, chacun capable de 100 req/s dans ce modèle. Le chariot place l’utilisateur ; chaque cube représente 20 req/s. Le bras envoie les requêtes vers la région saine la plus proche ; quand elle est pleine, le surplus déborde vers la suivante (pendant la visite guidée, un pic à 160 req/s le montre). Un clic coupe la région la plus proche : les palpeurs du contrôle d’état la marquent en panne et plus rien n’y est envoyé. Flèches gauche et droite : position ; haut et bas : trafic ; Espace : panne.",
  svg,
  css: `.lb-void{fill:var(--anatomy-shade-0);stroke:none}.iso[data-theme="light"] .lb-void{fill:#cfcfcb}[data-sick="1"]{opacity:.35}.lb-lamp circle{transition:opacity .3s}.lb-lamp[data-tone="hi"] circle{fill:var(--anatomy-lit)}.lb-lamp[data-tone="lo"] circle{opacity:.2}`,
  live,
  aria: `role="application" aria-label="Load balancer : flèches gauche et droite pour déplacer l’utilisateur, haut et bas pour le trafic, Espace pour mettre la région la plus proche en panne"`,
});
