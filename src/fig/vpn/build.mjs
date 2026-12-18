// Figure Anatomy : VPN HA, deux tunnels entre le site et le VPC, et ce qui se passe quand l’un tombe.
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { k, tools, writePage } from "../common/bench.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const WIDTH = 640, HEIGHT = 340;
const G = {
  PLATE: { x: -160, y: -70, w: 320, d: 108, r: 8 },
  SITE: { x: -148, y: -54, w: 30, d: 56, r: 1.6 }, VPC: { x: 118, y: -54, w: 30, d: 56, r: 1.6 }, CAB_H: 40,
  TY: [-38, -12], DUCT_Z: 10, DUCT_H: 4, X0: -118, X1: 118,
  BRK_X: 0, POSTS: [-70, 70],
  DIAL: [-74, 18], KNOB: [74, 18],
  CAP: 3, DMAX: 6, PER: 0.5,
};
const P = k.fitProjection([...k.boxCorners(G.PLATE, -17, 0), [G.SITE.x, G.SITE.y, 48], [G.VPC.x + G.VPC.w, G.VPC.y, 48]], WIDTH, HEIGHT, { pad: 24, azimuth: 58 });
const T = tools(P);
const { at, S, L, Dt, byDepth } = T;

function cabinet(C, side) {
  const out = [T.halo(C)];
  out.push(S(k.slabOf(k.insetPlan(C, -2.4), 0, 2.4, P, 3, 0.4), { tone: "lo" }));
  out.push(S(k.slabOf(C, 2.4, G.CAB_H - 2.4, P, 3, 0.8), { tone: "mid", inner: L(k.sideSeam(C, 24, P, 3), { tone: "faint" }) }));
  const top = G.CAB_H;
  out.push(L(k.planOutline(k.insetPlan(C, 3), top, P, 3), { tone: "faint" }));
  out.push(Dt(k.corners(C, 1.8).map(([x, y]) => at([x, y, top])), { size: 0.4 }));
  // façade avant (+y) : grille de ventilation
  const fy = C.y + C.d;
  for (let j = 0; j < 4; j++) out.push(L(T.face([[C.x + 5, fy, 8 + j * 5], [C.x + C.w - 5, fy, 8 + j * 5], [C.x + C.w - 5, fy, 10 + j * 5], [C.x + 5, fy, 10 + j * 5]]), { tone: "lo" }));
  // deux interfaces (une par tunnel) sur la face tournée vers les conduits
  const fx = side < 0 ? C.x + C.w : C.x;
  G.TY.forEach((ty) => {
    const flange = { x: side < 0 ? fx : fx - 3, y: ty - 6, w: 3, d: 12, r: 0.8 };
    if (side < 0) out.push(S(k.slabOf(flange, G.DUCT_Z - 3, G.DUCT_H + 6, P, 2, 0.4), { tone: "mid" }));
  });
  // voyants BGP sur le dessus (allumés dans la page)
  return out.join("");
}
const lampAt = (side, i) => side < 0 ? [G.SITE.x + G.SITE.w - 8, G.TY[i] - 4, G.CAB_H] : [G.VPC.x + 8, G.TY[i] - 4, G.CAB_H];
function lampBases(side) {
  return G.TY.map((_, i) => { const [x, y, z] = lampAt(side, i); return S(k.cylinder(x, y, 2.6, z, 1.2, P, 18), { tone: "mid" }); }).join("");
}
function vpcFlanges() { // brides côté VPC, devant le meuble mais derrière les conduits qu’elles reçoivent
  return G.TY.map((ty) => S(k.slabOf({ x: G.VPC.x - 3, y: ty - 6, w: 3, d: 12, r: 0.8 }, G.DUCT_Z - 3, G.DUCT_H + 6, P, 2, 0.4), { tone: "mid" })).join("");
}
// routeur Cloud Router : tourelle sur le meuble VPC
function router() {
  const cx = G.VPC.x + 18, cy = G.VPC.y + 40, z = G.CAB_H;
  const out = [S(k.cylinder(cx, cy, 6, z, 2, P, 32, 0.4), { tone: "mid" })];
  out.push(S(k.cylinder(cx, cy, 4.4, z + 2, 4, P, 32, 0.4), { tone: "hi" }));
  out.push(L(k.knurl(cx, cy, 4.4, z + 2, z + 6, 24, P), { tone: "lo" }));
  out.push(L(k.ring(cx, cy, 1.4, z + 6, P, 12), { tone: "mid" }));
  return out.join("");
}

// conduit (tunnel) : un fourreau posé sur deux supports
function duct(i) {
  const ty = G.TY[i];
  const out = [];
  for (const x of G.POSTS) {
    out.push(S(k.cylinder(x, ty, 3.4, 0, 1.6, P, 18), { tone: "lo" }));
    out.push(S(k.cylinder(x, ty, 1.8, 1.6, G.DUCT_Z - 1.6, P, 14), { tone: "mid", crease: "none" }));
  }
  const d = { x: G.X0 + 2, y: ty - 3, w: G.X1 - G.X0 - 4, d: 6, r: 1 };
  out.push(S(k.slabOf(d, G.DUCT_Z, G.DUCT_H, P, 2, 0.4), { tone: "mid", inner: L(k.sideSeam(d, G.DUCT_Z + 1.4, P, 2), { tone: "faint" }) }));
  out.push(L(k.lineOnTop([d.x, ty], [d.x + d.w, ty], G.DUCT_Z + G.DUCT_H, P), { tone: "faint" }));
  // colliers
  for (const x of [-96, -40, 40, 96]) out.push(S(k.slabOf({ x: x - 1.2, y: ty - 3.6, w: 2.4, d: 7.2, r: 0.6 }, G.DUCT_Z - 0.4, G.DUCT_H + 0.8, P, 2), { tone: "mid", crease: "none" }));
  // boîtier du disjoncteur au milieu
  const b = { x: G.BRK_X - 6, y: ty + 3, w: 12, d: 10, r: 1.2 };
  out.push(S(k.slabOf(b, 0, G.DUCT_Z + G.DUCT_H + 3, P, 3, 0.5), { tone: "mid", inner: L(k.sideSeam(b, 6, P, 3), { tone: "faint" }) }));
  out.push(L(k.planOutline({ x: G.BRK_X - 1.4, y: ty + 4.6, w: 2.8, d: 6.8, r: 1.2 }, G.DUCT_Z + G.DUCT_H + 3, P, 3), { tone: "lo" }));
  out.push(Dt([at([b.x + 2, b.y + 2, G.DUCT_Z + G.DUCT_H + 3]), at([b.x + b.w - 2, b.y + b.d - 2, G.DUCT_Z + G.DUCT_H + 3])], { size: 0.4 }));
  return out.join("");
}
// levier du disjoncteur : dressé (fermé, le tunnel passe) ou couché (ouvert)
function lever(i, on) {
  const ty = G.TY[i] + 8, z = G.DUCT_Z + G.DUCT_H + 3;
  const tip = on ? [G.BRK_X, ty, z + 9] : [G.BRK_X + 7, ty, z + 2];
  const out = [S(k.cylinder(G.BRK_X, ty, 1.2, z, 1.2, P, 12), { tone: "mid" })];
  out.push(L(k.pathOf([at([G.BRK_X, ty, z + 1.2]), at(tip)]), { tone: on ? "hi" : "lo" }));
  out.push(`<g class="iso-dots" data-tone="${on ? "hi" : "lo"}"><circle cx="${at(tip)[0].toFixed(1)}" cy="${at(tip)[1].toFixed(1)}" r="1.4"/></g>`);
  return out.join("");
}

const svg = k.figureSvg({
  width: WIDTH, height: HEIGHT,
  label: "Un banc de liaison qui représente un VPN HA. À gauche, le meuble du site sur site ; à droite, le meuble du VPC avec la passerelle VPN HA et sa tourelle Cloud Router. Deux conduits, les tunnels IPsec, relient leurs deux interfaces ; chacun porte au milieu un disjoncteur et, à chaque bout, un voyant de session BGP. Des paquets circulent dans les tunnels actifs. Un cadran affiche le débit écoulé, avec un repère à 3 Gbit/s, la capacité d’un seul tunnel ; une molette règle la demande.",
  body: [
    T.base(G.PLATE, { strip: { x: -46, y: G.PLATE.y + G.PLATE.d - 11, w: 92, d: 7, r: 1 }, tag: { x: -26, y: 6, text: "VPN HA" } }),
    cabinet(G.SITE, -1), lampBases(-1),
    G.TY.map((_, i) => `<g data-lamp="s${i}" class="iso-dots vp-lamp" data-tone="hi"><circle cx="${at(lampAt(-1, i))[0].toFixed(1)}" cy="${at([...lampAt(-1, i).slice(0, 2), G.CAB_H + 1.2])[1].toFixed(1)}" r="1.3"/></g>`).join(""),
    duct(0), `<g data-lever="0">${lever(0, true)}</g>`, `<g data-pk="0"></g>`,
    duct(1), `<g data-lever="1">${lever(1, true)}</g>`, `<g data-pk="1"></g>`,
    vpcFlanges(),
    cabinet(G.VPC, 1), lampBases(1), router(),
    G.TY.map((_, i) => `<g data-lamp="v${i}" class="iso-dots vp-lamp" data-tone="hi"><circle cx="${at(lampAt(1, i))[0].toFixed(1)}" cy="${at([...lampAt(1, i).slice(0, 2), G.CAB_H + 1.2])[1].toFixed(1)}" r="1.3"/></g>`).join(""),
    T.dial(G.DIAL, { ticks: 24, every: 4, marks: [0.5] }),
    `<path data-needle class="iso-line" data-tone="hi" d="${T.needle(G.DIAL[0], G.DIAL[1], 18.2, 0.33, 11, 3)}" data-free="" style="stroke-width:1.1"/>`,
    T.knob(G.KNOB),
    `<path data-pointer class="iso-line" data-tone="hi" d="${T.needle(G.KNOB[0], G.KNOB[1], 12, 0.33, 6.4, 0)}" data-free="end" style="stroke-width:1"/>`,
  ],
});
const LEVER_ON = [0, 1].map((i) => lever(i, true)), LEVER_OFF = [0, 1].map((i) => lever(i, false));

const live = `
const P = ${JSON.stringify(P)}, FROM = ${T.FROM}, SPAN = ${T.SPAN};
const G = ${JSON.stringify(G)};
const LEVER = { on: ${JSON.stringify(LEVER_ON)}, off: ${JSON.stringify(LEVER_OFF)} };
const stage = document.querySelector(".iso-stage"), svg = stage.querySelector("svg"), readout = document.querySelector("[data-readout]");
const $ = (s) => svg.querySelector(s);
const pkEl = [0, 1].map((i) => $('[data-pk="' + i + '"]')), levEl = [0, 1].map((i) => $('[data-lever="' + i + '"]'));
const lampEl = ["s0", "s1", "v0", "v1"].map((n) => $('[data-lamp="' + n + '"]'));
const needleEl = $("[data-needle]"), ptrEl = $("[data-pointer]");
// le modèle : chaque tunnel porte au plus G.CAP Gbit/s ; le trafic se répartit sur les tunnels actifs (actif-actif)
const st = { D: 2, DT: 2, up: [true, true], carried: 2, touring: !still.matches, clock: 0, spawn: 0, turn: 0 };
const pk = [[], []];
function cube(x, y, z) { return solidSvg(slabOf({ x: x - 2, y: y - 2, w: 4, d: 4, r: 0.6 }, z, 3.2, P, 2, 0.3), { tone: "hi", crease: "lo" }); }
const TOUR = [[0, 2, true], [6, 2, false], [13, 4.5, false], [20, 4.5, true], [27, 2, true]], TOUR_LEN = 30;
let idle = 0, lastUp = "";
function step(dt) {
  if (st.touring) {
    st.clock += dt; const c = st.clock % TOUR_LEN; let row = TOUR[0];
    for (const r of TOUR) if (c >= r[0]) row = r;
    st.DT = row[1]; st.up = [row[2], true];
  }
  st.D = follow(st.D, st.DT, dt, 0.5);
  const n = st.up.filter(Boolean).length;
  st.carried = Math.min(st.D, n * G.CAP);
  // émission : un cube toutes les G.PER Gbit/s, alterné entre les tunnels actifs
  st.spawn += dt * st.carried / G.PER * 0.9;
  while (st.spawn >= 1 && n) {
    st.spawn -= 1; st.turn++;
    const i = n === 2 ? st.turn % 2 : st.up.indexOf(true);
    if (!still.matches && pk[i].length < 14) pk[i].push({ x: G.X0 + 2 });
  }
  for (let i = 0; i < 2; i++) {
    pk[i].forEach((p) => { p.x += dt * 70; });
    // tunnel coupé : les paquets qui n’ont pas passé le disjoncteur sont perdus
    pk[i] = pk[i].filter((p) => p.x < G.X1 - 3 && (st.up[i] || p.x > G.BRK_X + 7));
  }
  draw(n);
}
function draw(n) {
  for (let i = 0; i < 2; i++) pkEl[i].innerHTML = pk[i].map((p) => cube(p.x, G.TY[i], G.DUCT_Z + G.DUCT_H)).join("");
  const key = st.up.join();
  if (key !== lastUp) {
    lastUp = key;
    for (let i = 0; i < 2; i++) {
      levEl[i].innerHTML = st.up[i] ? LEVER.on[i] : LEVER.off[i];
      [lampEl[i], lampEl[i + 2]].forEach((el) => el.setAttribute("data-tone", st.up[i] ? "hi" : "lo"));
    }
  }
  needleEl.setAttribute("d", needleAt(G.DIAL[0], G.DIAL[1], 18.2, st.carried / G.DMAX, 11, 3));
  ptrEl.setAttribute("d", needleAt(G.KNOB[0], G.KNOB[1], 12, st.D / G.DMAX, 6.4, 0));
  const lost = st.D - st.carried;
  const f = (v) => v.toFixed(1).replace(".", ",");
  const text = f(st.D) + " Gbit/s → " + f(st.carried) + " écoulés" + (lost > 0.05 ? ", " + f(lost) + " perdus" : "") + " · " + n + " tunnel" + (n > 1 ? "s" : "") + (n === 2 ? " · 99,99 %" : n === 1 ? " · sans redondance" : "");
  if (readout.textContent !== text) readout.textContent = text;
}
const go = runLoop(stage, step);
const hold = () => { st.touring = false; clearTimeout(idle); idle = setTimeout(() => { st.touring = !still.matches; st.clock = 0; go(); }, 8000); go(); };
stage.addEventListener("pointermove", (ev) => { const b = svg.getBoundingClientRect(); st.DT = Math.round(clamp(((ev.clientX - b.left) / b.width - 0.15) / 0.7, 0, 1) * G.DMAX * 4) / 4; hold(); });
stage.addEventListener("click", () => { st.up[0] = !st.up[0]; hold(); });
stage.addEventListener("keydown", (ev) => {
  if (ev.key === "ArrowRight" || ev.key === "ArrowUp") { ev.preventDefault(); st.DT = clamp(st.DT + 0.5, 0, G.DMAX); }
  else if (ev.key === "ArrowLeft" || ev.key === "ArrowDown") { ev.preventDefault(); st.DT = clamp(st.DT - 0.5, 0, G.DMAX); }
  else if (ev.key === "1" || ev.key === " ") { ev.preventDefault(); st.up[0] = !st.up[0]; }
  else if (ev.key === "2") { ev.preventDefault(); st.up[1] = !st.up[1]; }
  else return;
  hold();
});
draw(2);
`;

writePage({
  out: join(HERE, "../../../sections/s2/vpn-interconnect/figure"),
  title: "VPN HA · deux tunnels",
  hint: "Survolez · clic : couper un tunnel",
  readout: "2,0 Gbit/s → 2,0 écoulés · 2 tunnels · 99,99 %",
  keys: [
    { mark: "lit", label: "Leviers des disjoncteurs et voyants BGP : tunnel et session actifs" },
    { mark: "raised", label: "Conduits : les deux tunnels IPsec entre les deux interfaces de la passerelle VPN HA" },
    { mark: "edge", label: "Repère du cadran : 3 Gbit/s, la capacité d’un seul tunnel dans ce modèle" },
  ],
  caption: "Une passerelle VPN HA a deux interfaces ; avec un tunnel sur chacune et des sessions BGP, Google offre 99,99 % de disponibilité. Dans ce modèle, chaque tunnel porte au plus 3 Gbit/s (de 1,5 à 3 selon le chemin) et le trafic se répartit sur les tunnels actifs ; chaque cube vaut 0,5 Gbit/s. Couper un tunnel retire sa session BGP : tout passe par l’autre, mais au-delà de 3 Gbit/s le surplus est perdu. C’est pourquoi on dimensionne souvent en actif-passif, ou on ajoute des tunnels. Flèches : demande ; 1 ou Espace, 2 : couper un tunnel.",
  svg,
  css: `.vp-lamp circle{transition:opacity .3s}.vp-lamp[data-tone="hi"] circle{fill:var(--anatomy-lit)}.vp-lamp[data-tone="lo"] circle{opacity:.2}`,
  live,
  aria: `role="application" aria-label="VPN HA : flèches pour régler la demande, 1 ou Espace pour couper le tunnel 0, 2 pour le tunnel 1"`,
});
