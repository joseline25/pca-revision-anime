import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const SKILL = process.env.ANATOMY_SKILL || "/root/.claude/skills/synced/74428d0e-58d6-49b8-acf4-1828f8f0e665_743fc0a2-93d6-4d99-99d1-d6029020a1b4/anatomy";
const k = await import(SKILL + "/kit/iso-kit.mjs");
const { kitScript } = await import(SKILL + "/scripts/inline-kit.mjs");

const HERE = dirname(fileURLToPath(import.meta.url));
const theme = process.argv.includes("--dark") ? "dark" : "light";
const DYN = readFileSync(join(HERE, "dyn.js"), "utf8");
const D = new Function(...Object.keys(k), DYN + "\nreturn { podSvg, traySvg, ledPoint, gripperSvg, needleD };")(...Object.values(k));

const WIDTH = 640, HEIGHT = 360;
// ---------- géométrie (unités du monde, z vers le haut) ----------
const G = {
  PLATE: { x: -160, y: -80, w: 334, d: 126, r: 8 }, PLATE_H: 12, FOOT_H: 5,
  RACK: { x: -74, y: -72, w: 196, d: 44, r: 2 }, RACK_H: 30, FRONT_Y: -28,
  OX: [-70, -22, 26, 74], OW: 44, OPEN: 40,
  TRAY_Z: 4, TRAY_TOP: 14, FRONT_Z0: 2.4, FRONT_Z1: 16.6,
  SOCKET_DX: [-13, 0, 13], SOCKET_Y: -8, POD_H: 11, POD_Z: 14.6,
  GRIP_Y: -8, HOUSING_Z: 66, RAIL_Z: 70, ZUP: 58, PICK: 46.6, PLACE: 26.6, DROP: 33,
  HOP: { x: -108, y: -16, w: 16, d: 16, r: 1.6 }, HOP_H: 34, HOP_X: -100,
  BIN: { x: 128, y: -16, w: 16, d: 16, r: 1.6 }, BIN_H: 20, BIN_X: 136,
  POST_X: [-128, 160], RAIL_Y: [-20, 0],
  DIAL: [-124, 22], DIAL_R: 15, DIAL_TOP: 18, KNOB: [140, 22], KNOB_R: 8, KNOB_TOP: 12,
  DIAL_FROM: 0, DIAL_SPAN: Math.PI * 1.5,
};
const P = k.fitProjection(
  [...k.boxCorners(G.PLATE, -G.PLATE_H - G.FOOT_H, 0), [-131, -22, 80], [163, 4, 80], [-131, 4, 80], [163, -22, 80]],
  WIDTH, HEIGHT, { pad: 26, azimuth: 58 },
);
// angle 0 = −y ; sens horaire vu de dessus. Le haut apparent d’un cadran posé est la direction opposée au spectateur.
{
  const tv = k.towardViewer(P); // [cos a, sin a] → direction du spectateur ; on veut l’angle qui pointe à l’opposé
  const ux = -tv[0], uy = -tv[1];
  const top = Math.atan2(ux, -uy);
  G.DIAL_FROM = top - G.DIAL_SPAN / 2;
}
const at = (p) => k.iso(p, P);
const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const Dt = (points, style) => k.dotsSvg(points, style);
const byDepth = (pts) => [...pts].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));
const face = (pts) => k.pathOf(pts.map(at), true);

// ---------- socle ----------
function base() {
  const { PLATE } = G;
  const out = [`<path class="iso-halo" d="${k.haloOf(PLATE, -G.PLATE_H - G.FOOT_H, G.PLATE_H, P)}"/>`];
  for (const [x, y] of byDepth(k.corners(PLATE, 22))) {
    out.push(S(k.cylinder(x, y, 7, -G.PLATE_H - G.FOOT_H, 1.6, P, 28), { tone: "lo" }));
    out.push(S(k.cylinder(x, y, 5.4, -G.PLATE_H - G.FOOT_H + 1.6, G.FOOT_H - 1.6, P, 28), { tone: "mid" }));
  }
  out.push(S(k.slabOf(PLATE, -G.PLATE_H, G.PLATE_H, P, 8, 1.6), { tone: "mid", inner: L(k.sideSeam(PLATE, -4, P, 8), { tone: "faint" }) }));
  out.push(L(k.planOutline(k.insetPlan(PLATE, 5), 0, P), { tone: "lo" }));
  const screws = k.corners(PLATE, 10);
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2.2, 0, P, 16)).join(""), { tone: "lo" }));
  out.push(Dt(screws.map(([x, y]) => at([x, y, 0])), { size: 0.5 }));
  const strip = { x: -100, y: G.PLATE.y + G.PLATE.d - 13, w: 216, d: 7, r: 1 };
  out.push(S(k.slabOf(strip, 0, 0.6, P, 3), { tone: "lo", crease: "none" }));
  const t = k.topTicks(strip.x + 4, strip.x + strip.w - 4, 4, 5, strip.y + 0.8, 0.6, [2, 3.6], P);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  out.push(Dt([at([strip.x + 2, strip.y + 3.5, 0.6]), at([strip.x + strip.w - 2, strip.y + 3.5, 0.6])], { size: 0.45 }));
  // plaque d’identification
  const tag = { x: -60, y: 16, w: 52, d: 16, r: 1.5 };
  out.push(S(k.slabOf(tag, 0, 0.8, P, 4), { tone: "lo", crease: "none" }));
  out.push(L(k.planOutline(k.insetPlan(tag, 1.6), 0.8, P, 4), { tone: "faint" }));
  out.push(k.faceTextSvg(k.topMatrix([tag.x + 5, tag.y + 7.4], 0.8, P, "x"), "GKE", { size: 4.2, tone: "mid" }));
  out.push(L(k.lineOnTop([tag.x + 22, tag.y + 5.4], [tag.x + 46, tag.y + 5.4], 0.8, P), { tone: "lo", free: true }));
  out.push(L(k.lineOnTop([tag.x + 22, tag.y + 8.4], [tag.x + 40, tag.y + 8.4], 0.8, P), { tone: "lo", free: true }));
  out.push(L(k.lineOnTop([tag.x + 22, tag.y + 11.4], [tag.x + 43, tag.y + 11.4], 0.8, P), { tone: "lo", free: true }));
  out.push(Dt([at([tag.x + 3, tag.y + 3, 0.8]), at([tag.x + tag.w - 3, tag.y + tag.d - 3, 0.8])], { size: 0.45 }));
  return out.join("");
}

// ---------- baie de nœuds (les tiroirs sont dessinés à part) ----------
function rack() {
  const { RACK } = G;
  const out = [`<path class="iso-halo" d="${k.haloOf(k.insetPlan(RACK, 2), 0, 2, P)}" style="opacity:.5"/>`];
  out.push(S(k.slabOf(k.insetPlan(RACK, -1.5), 0, 2.2, P, 3, 0.4), { tone: "lo" }));
  out.push(S(k.slabOf(RACK, 2.2, G.RACK_H - 2.2, P, 3, 1), { tone: "mid", inner: L(k.sideSeam(RACK, 22, P, 3), { tone: "faint" }) }));
  const top = G.RACK_H;
  out.push(L(k.planOutline(k.insetPlan(RACK, 4), top, P, 3), { tone: "faint" }));
  const sc = k.corners(RACK, 2.6);
  out.push(Dt(sc.map(([x, y]) => at([x, y, top])), { size: 0.45 }));
  for (let i = 0; i < 9; i++) {
    const slot = { x: RACK.x + 14 + i * 19.6, y: RACK.y + 9, w: 11, d: 2.2, r: 1 };
    out.push(L(k.planOutline(slot, top, P, 3), { tone: "lo" }));
  }
  // ouvertures des tiroirs sur la face avant
  G.OX.forEach((ox) => {
    out.push(`<path class="gk-void" d="${face([[ox, G.FRONT_Y, 3], [ox + G.OW, G.FRONT_Y, 3], [ox + G.OW, G.FRONT_Y, 16], [ox, G.FRONT_Y, 16]])}"/>`);
    out.push(L(face([[ox, G.FRONT_Y, 3], [ox + G.OW, G.FRONT_Y, 3], [ox + G.OW, G.FRONT_Y, 16], [ox, G.FRONT_Y, 16]]), { tone: "lo" }));
  });
  return out.join("");
}

// ---------- magasin d’images (gauche) et bac de suppression (droite) ----------
function hopper() {
  const { HOP } = G;
  const out = [`<path class="iso-halo" d="${k.haloOf(HOP, 0, 2, P)}" style="opacity:.6"/>`];
  out.push(S(k.slabOf(k.insetPlan(HOP, -3), 0, 3, P, 3, 0.4), { tone: "lo" }));
  out.push(S(k.slabOf(HOP, 3, G.HOP_H - 3, P, 3, 0.8), { tone: "mid", inner: L(k.sideSeam(HOP, 26, P, 3), { tone: "faint" }) }));
  const fy = HOP.y + HOP.d;
  out.push(L(face([[HOP.x + 4, fy, 6], [HOP.x + 12, fy, 6], [HOP.x + 12, fy, 23], [HOP.x + 4, fy, 23]]), { tone: "lo" }));
  [9.5, 13.5, 17.5].forEach((z) => out.push(L(k.pathOf([at([HOP.x + 4, fy, z]), at([HOP.x + 12, fy, z])]), { tone: "faint" })));
  out.push(L(k.planOutline(k.insetPlan(HOP, 2.4), G.HOP_H, P, 3), { tone: "lo" }));
  out.push(Dt(k.corners(HOP, 1.4).map(([x, y]) => at([x, y, G.HOP_H])), { size: 0.4 }));
  return out.join("");
}
function bin() {
  const { BIN } = G;
  const out = [`<path class="iso-halo" d="${k.haloOf(BIN, 0, 2, P)}" style="opacity:.6"/>`];
  out.push(S(k.slabOf(k.insetPlan(BIN, -3), 0, 3, P, 3, 0.4), { tone: "lo" }));
  out.push(S(k.slabOf(BIN, 3, G.BIN_H - 3, P, 3, 0.8), { tone: "mid", inner: L(k.sideSeam(BIN, 8, P, 3), { tone: "faint" }) }));
  const mouth = k.insetPlan(BIN, 2.2);
  out.push(`<path class="gk-void" d="${k.onTop(k.ringOf(mouth, 3), G.BIN_H, P, true)}"/>`);
  out.push(L(k.planOutline(mouth, G.BIN_H, P, 3), { tone: "lo" }));
  return out.join("");
}

// ---------- portique (planificateur) ----------
function postsAt(y) {
  return byDepth(G.POST_X.map((x) => [x, y])).map(([x, py]) => [
    S(k.cylinder(x, py, 4.2, 0, 2.4, P, 24), { tone: "lo" }),
    S(k.cylinder(x, py, 2.4, 2.4, G.RAIL_Z - 6.4, P, 20), { tone: "mid", crease: "none", inner: L([20, 44].map((z) => k.sideArc(x, py, 2.4, z, P, 12)).join(""), { tone: "faint" }) }),
  ].join("")).join("");
}
function beams() {
  return byDepth(G.POST_X.map((x) => [x, 0])).map(([x]) => {
    const beam = { x: x - 3, y: -24, w: 6, d: 30, r: 1 };
    return S(k.slabOf(beam, G.RAIL_Z - 4, 4, P, 2, 0.4), { tone: "mid" }) + Dt([at([x, -22, G.RAIL_Z]), at([x, 4, G.RAIL_Z])], { size: 0.4 });
  }).join("");
}
function railAt(y) {
  const rail = { x: G.POST_X[0] - 3, y, w: G.POST_X[1] - G.POST_X[0] + 6, d: 4, r: 1 };
  const out = [S(k.slabOf(rail, G.RAIL_Z, 3, P, 2, 0.4), { tone: "mid" })];
  out.push(Dt([-100, -40, 20, 80, 140].map((x) => at([x, y + 2, G.RAIL_Z + 3])), { size: 0.35, tone: "lo" }));
  for (const x of [G.POST_X[0] + 5, G.POST_X[1] - 9]) out.push(S(k.slabOf({ x, y: y - 0.5, w: 4, d: 5, r: 0.8 }, G.RAIL_Z + 3, 3, P, 2), { tone: "mid" }));
  return out.join("");
}
function bridge() { // construit à x = 0, déplacé avec translateAlong
  const out = [];
  const plate = { x: -14, y: -23, w: 28, d: 30, r: 2 };
  for (const [x, y] of byDepth([[-9, -18], [9, -18], [-9, 2], [9, 2]])) out.push(S(k.slabOf({ x: x - 3.5, y: y - 3, w: 7, d: 6, r: 1 }, G.RAIL_Z + 3, 2.4, P, 2), { tone: "mid" }));
  out.push(S(k.slabOf(plate, G.RAIL_Z + 5.4, 3.6, P, 4, 0.6), { tone: "mid" }));
  const z = G.RAIL_Z + 9;
  out.push(L(k.planOutline(k.insetPlan(plate, 2.6), z, P, 4), { tone: "faint" }));
  out.push(Dt(k.corners(plate, 4).map(([x, y]) => at([x, y, z])), { size: 0.4 }));
  out.push(S(k.cylinder(6, -8, 3.4, z, 2.6, P, 20), { tone: "mid" }));
  out.push(L(k.knurl(6, -8, 3.4, z, z + 2.6, 18, P), { tone: "lo" }));
  out.push(S(k.slabOf({ x: -9, y: -12, w: 8, d: 8, r: 1 }, z, 1.6, P, 2), { tone: "mid", crease: "none" }));
  out.push(L(k.planOutline({ x: -7.6, y: -10.6, w: 5.2, d: 5.2, r: 0.6 }, z + 1.6, P, 2), { tone: "faint" }));
  return out.join("");
}
function housing() { // sous le pont, entre les rails ; se déplace avec lui
  const h = { x: -6, y: G.GRIP_Y - 6, w: 12, d: 12, r: 1.4 };
  return S(k.slabOf(h, G.HOUSING_Z, G.RAIL_Z + 5.4 - G.HOUSING_Z, P, 3, 0.4), { tone: "mid", inner: L(k.sideSeam(h, G.HOUSING_Z + 4, P, 3), { tone: "faint" }) });
}

// ---------- cadran HPA et bouton de trafic ----------
function dial() {
  const [x, y] = G.DIAL, R = G.DIAL_R, top = G.DIAL_TOP;
  const out = [`<path class="iso-halo" d="${k.haloOf({ x: x - 14, y: y - 14, w: 28, d: 28, r: 3 }, 0, 2, P)}" style="opacity:.6"/>`];
  out.push(S(k.slabOf({ x: x - 14, y: y - 14, w: 28, d: 28, r: 3 }, 0, 5, P, 4, 0.6), { tone: "mid" }));
  out.push(Dt(k.corners({ x: x - 14, y: y - 14, w: 28, d: 28 }, 2.6).map(([px, py]) => at([px, py, 5])), { size: 0.4 }));
  out.push(S(k.cylinder(x, y, 4.5, 5, 5, P, 20), { tone: "mid", crease: "none" }));
  out.push(S(k.cylinder(x, y, R, 10, top - 10, P, 64, 0.8), { tone: "hi", crease: "lo" }));
  out.push(L(k.knurl(x, y, R, top - 3, top, 80, P, 0.3), { tone: "lo" }));
  out.push(L(k.sideArc(x, y, R, top - 3, P, 40), { tone: "faint" }));
  out.push(L(k.ring(x, y, R - 2, top, P, 64), { tone: "lo" }));
  const t = k.radialTicks(x, y, R - 2, 20, 5, top, [1.2, 2.6], P, G.DIAL_FROM, G.DIAL_SPAN);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  // repère de la cible HPA à 60 %
  const a = G.DIAL_FROM + G.DIAL_SPAN * 0.6, sx = Math.sin(a), sy = -Math.cos(a);
  out.push(L(k.lineOnTop([x + sx * (R - 6.4), y + sy * (R - 6.4)], [x + sx * (R - 2), y + sy * (R - 2)], top, P), { tone: "hi" }));
  out.push(Dt([at([x + sx * (R - 7.4), y + sy * (R - 7.4), top])], { size: 0.7, tone: "hi" }));
  out.push(L(k.ring(x, y, 1.6, top, P, 16), { tone: "mid" }));
  return out.join("");
}
function knob() {
  const [x, y] = G.KNOB, R = G.KNOB_R, top = G.KNOB_TOP;
  const out = [`<path class="iso-halo" d="${k.haloOf({ x: x - 14, y: y - 14, w: 28, d: 28, r: 3 }, 0, 2, P)}" style="opacity:.6"/>`];
  out.push(S(k.slabOf({ x: x - 14, y: y - 14, w: 28, d: 28, r: 3 }, 0, 5, P, 4, 0.6), { tone: "mid" }));
  out.push(L(k.ring(x, y, 12.6, 5, P, 48), { tone: "lo" }));
  const t = k.radialTicks(x, y, 12.6, 24, 4, 5, [1.2, 2.4], P, G.DIAL_FROM, G.DIAL_SPAN);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  out.push(Dt(k.corners({ x: x - 14, y: y - 14, w: 28, d: 28 }, 2.6).map(([px, py]) => at([px, py, 5])), { size: 0.4 }));
  out.push(S(k.cylinder(x, y, R + 1, 5, 1.4, P, 40), { tone: "lo" }));
  out.push(S(k.cylinder(x, y, R, 6.4, top - 6.4, P, 48, 0.5), { tone: "mid" }));
  out.push(L(k.knurl(x, y, R, 6.4, top, 40, P), { tone: "lo" }));
  return out.join("");
}

// ---------- assemblage ----------
const podMarkup = [];
G.OX.forEach((ox, i) => G.SOCKET_DX.forEach((dx, s) => podMarkup.push({ i, s, x: ox + G.OW / 2 + dx, svg: D.podSvg(G, P, ox + G.OW / 2 + dx, G.SOCKET_Y, G.POD_Z, false) })));
const pods = podMarkup.map((p, n) => `<g data-pod="${n}" style="display:none">${p.svg}</g>`).join("");
const hopPod = `<g data-hop>${D.podSvg(G, P, G.HOP_X, G.HOP.y + G.HOP.d / 2, G.HOP_H + 0.6, false)}</g>`;
const START_OPEN = [G.OPEN, 0, 0, 0];
const trays = G.OX.map((_, i) => `<g data-tray="${i}">${D.traySvg(G, P, i, START_OPEN[i])}</g><g class="iso-dots gk-led" data-led="${i}" data-tone="lo"><circle r="1"/></g>`).join("");
const dialNeedle = `<path data-needle class="iso-line" data-tone="hi" d="${D.needleD(G, P, G.DIAL[0], G.DIAL[1], G.DIAL_TOP + 0.2, 0.3, G.DIAL_R - 4, 3)}" data-free="" style="stroke-width:1.1"/>`;
const knobPointer = `<path data-pointer class="iso-line" data-tone="hi" d="${D.needleD(G, P, G.KNOB[0], G.KNOB[1], G.KNOB_TOP, 0.2, G.KNOB_R - 1.6, 0)}" data-free="end" style="stroke-width:1"/>`;

const svg = k.figureSvg({
  width: WIDTH, height: HEIGHT,
  label: "Une machine de placement sur un établi, qui représente un cluster GKE. À l’arrière, une baie de quatre tiroirs : chaque tiroir ouvert est un nœud avec trois emplacements. Un portique sur deux rails, le planificateur, prend des cartouches (les pods) dans un magasin d’images à gauche et les pose dans les emplacements libres, ou les retire vers un bac à droite. Un cadran indique l’utilisation CPU des pods avec un repère à 60 %, la cible de l’autoscaler horizontal, et un bouton règle le trafic. Quand aucun emplacement n’est libre, un nouveau tiroir s’ouvre : l’autoscaler de cluster ajoute un nœud.",
  body: [
    base(), rack(),
    `<g data-layer="trays">${trays}</g>`,
    postsAt(G.RAIL_Y[0] + 2),
    beams(),
    railAt(G.RAIL_Y[0]),
    `<g data-layer="floor">${hopper()}${bin()}</g>`,
    `<g data-layer="sorted"><g data-item="hop">${hopPod}</g>${pods}<g data-item="grip" data-grip></g></g>`,
    `<g data-housing>${housing()}</g>`,
    railAt(G.RAIL_Y[1]),
    `<g data-bridge>${bridge()}</g>`,
    postsAt(G.RAIL_Y[1] + 2),
    dial(), dialNeedle,
    knob(), knobPointer,
  ],
});

const CSS = `<style>
.gk-void{fill:var(--anatomy-shade-0);stroke:none}
.iso[data-theme="light"] .gk-void{fill:#cfcfcb}
.gk-led circle{opacity:.25}
.gk-led[data-tone="hi"] circle{fill:var(--anatomy-lit);opacity:1}
.gk-led[data-tone="mid"] circle{fill:var(--anatomy-lit);animation:gk-blink 900ms ease-in-out infinite}
@keyframes gk-blink{0%,100%{opacity:.15}50%{opacity:.9}}
@media (prefers-reduced-motion:reduce){.gk-led[data-tone="mid"] circle{animation:none;opacity:.6}}
.iso-stage{outline:none;touch-action:pan-y}
.iso-stage:focus-visible{outline:1px solid var(--anatomy-muted);outline-offset:6px}
@media (max-width:560px){.iso-plate{padding-top:62px!important;padding-bottom:96px!important}.iso-plate-corner[data-corner="title"]{top:16px;left:0;right:0;white-space:normal;line-height:1.35}.iso-plate-corner[data-corner="readout"]{white-space:normal;left:0;text-align:right;line-height:1.35}.iso-plate-corner[data-corner="hint"]{bottom:44px!important}}
</style>`;

const live = `
${DYN}
const G = ${JSON.stringify(G)};
const P = ${JSON.stringify(P)};
const SLOTS = ${JSON.stringify(podMarkup.map(({ i, s, x }) => ({ i, s, x })))};
const stage = document.querySelector(".iso-stage");
const svg = stage.querySelector("svg");
const readout = document.querySelector("[data-readout]");
const still = matchMedia("(prefers-reduced-motion: reduce)");
const $ = (s) => svg.querySelector(s);
const trayEl = G.OX.map((_, i) => $('[data-tray="' + i + '"]'));
const ledEl = G.OX.map((_, i) => $('[data-led="' + i + '"]'));
const podEl = SLOTS.map((_, n) => $('[data-pod="' + n + '"]'));
const sorted = $('[data-layer="sorted"]');
const gripEl = $("[data-grip]"), hopEl = $("[data-hop]"), housingEl = $("[data-housing]"), bridgeEl = $("[data-bridge]");
const needleEl = $("[data-needle]"), pointerEl = $("[data-pointer]");
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// ---------- le modèle (temps simulé = 20 × temps réel) ----------
const SIM = 20, PER_POD = 100, TARGET = 0.6, MIN_PODS = 2, MAX_PODS = 12, MIN_NODES = 1;
const HPA_EVERY = 15, STABILIZE = 300, NODE_BOOT = 80, UNNEEDED = 600;
const state = {
  load: 150, loadTarget: 150, simT: 0, nextHpa: 0, desired: 3, recs: [],
  nodes: G.OX.map((_, i) => ({ off: i === 0 ? G.OPEN : 0, want: i === 0, ready: i === 0, bootLeft: 0, emptyFor: 0 })),
  slots: SLOTS.map(() => ({ pod: false, mark: false, reserved: false })),
  g: { x: G.HOP_X, z: G.ZUP, gap: 7, carry: false, alpha: 1, task: null, step: 0, hopAlpha: 1 },
};
[0, 1, 2].forEach((n) => (state.slots[n].pod = true));
const running = () => state.slots.filter((s) => s.pod).length;
const nodeReady = () => state.nodes.filter((n) => n.ready).length;

function hpa() {
  const run = Math.max(1, running());
  const util = state.load / (run * PER_POD);
  const ratio = util / TARGET;
  let rec = Math.abs(ratio - 1) <= 0.1 ? state.desired : Math.ceil(run * ratio);
  rec = clamp(rec, MIN_PODS, MAX_PODS);
  rec = Math.min(rec, Math.max(state.desired * 2, state.desired + 4));
  state.recs.push({ t: state.simT, rec });
  state.recs = state.recs.filter((r) => state.simT - r.t <= STABILIZE);
  state.desired = rec >= state.desired ? rec : Math.max(...state.recs.map((r) => r.rec));
}

function freeSlot() {
  for (let n = 0; n < SLOTS.length; n++) { const s = state.slots[n]; if (state.nodes[SLOTS[n].i].ready && !s.pod && !s.reserved) return n; }
  return -1;
}
function busySlot() {
  for (let n = SLOTS.length - 1; n >= 0; n--) { const s = state.slots[n]; if (s.pod && !s.mark) return n; }
  return -1;
}
function plan() {
  const placing = state.g.task && state.g.task.kind === "place" ? 1 : 0;
  const removing = state.slots.filter((s) => s.mark).length;
  const need = state.desired - (running() - removing + placing);
  state.pending = Math.max(0, need);
  if (!state.g.task) {
    if (need > 0) {
      const n = freeSlot();
      if (n >= 0) { state.slots[n].reserved = true; startTask("place", n); }
    } else if (need < 0) {
      const n = busySlot();
      if (n >= 0) { state.slots[n].mark = true; startTask("remove", n); }
    }
  }
  // autoscaler de cluster : pods en attente sans place → un nœud de plus
  const opening = state.nodes.some((n) => n.want && !n.ready);
  if (state.pending > 0 && freeSlot() < 0 && !opening && !(state.g.task && state.g.task.kind === "place")) {
    const next = state.nodes.findIndex((n) => !n.want);
    if (next >= 0) { state.nodes[next].want = true; state.nodes[next].bootLeft = NODE_BOOT; }
  }
}
function caScaleDown(simDt) {
  state.nodes.forEach((node, i) => {
    if (!node.ready || i < MIN_NODES) { node.emptyFor = 0; return; }
    const used = state.slots.some((s, n) => SLOTS[n].i === i && (s.pod || s.reserved));
    node.emptyFor = used ? 0 : node.emptyFor + simDt;
    const later = state.nodes.some((m, j) => j > i && m.want);
    if (node.emptyFor >= UNNEEDED && !later) { node.want = false; node.ready = false; node.emptyFor = 0; }
  });
}

// ---------- le portique ----------
const PLACE = [["z", "up"], ["x", "hop"], ["z", "pick"], ["grip", 1], ["z", "up"], ["x", "slot"], ["z", "place"], ["grip", 0], ["z", "up"]];
const REMOVE = [["z", "up"], ["x", "slot"], ["z", "place"], ["grip", 1], ["z", "up"], ["x", "bin"], ["z", "drop"], ["grip", 0], ["z", "up"]];
function startTask(kind, n) { state.g.task = { kind, n, steps: kind === "place" ? PLACE : REMOVE }; state.g.step = 0; state.g.hold = 0; }
function stepGantry(dt, calm) {
  const g = state.g, t = g.task;
  if (!t) { g.hopAlpha = Math.min(1, g.hopAlpha + dt * 2.5); return; }
  const [what, arg] = t.steps[g.step];
  let done = false;
  const go = (cur, to, speed) => { const d = to - cur; const s = speed * dt; return calm || Math.abs(d) <= s ? to : cur + Math.sign(d) * Math.max(s * Math.min(1, Math.abs(d) / 12), Math.min(s, 0.15)); };
  if (what === "x") {
    const to = arg === "hop" ? G.HOP_X : arg === "bin" ? G.BIN_X : SLOTS[t.n].x;
    g.x = go(g.x, to, 230); done = g.x === to;
  } else if (what === "z") {
    const to = arg === "up" ? G.ZUP : arg === "pick" ? G.PICK : arg === "drop" ? G.DROP : G.PLACE;
    g.z = go(g.z, to, 110); done = g.z === to;
  } else if (what === "grip") {
    const to = arg ? 5.2 : 7;
    g.gap = calm ? to : g.gap + (to - g.gap) * (1 - Math.exp(-dt / 0.06));
    if (Math.abs(g.gap - to) < 0.05) { g.gap = to; g.hold += dt; done = g.hold > (calm ? 0 : 0.12); }
    if (done) {
      g.hold = 0;
      const s = state.slots[t.n];
      if (t.kind === "place" && arg) { g.carry = true; g.alpha = 1; g.hopAlpha = 0; }
      if (t.kind === "place" && !arg) { g.carry = false; s.pod = true; s.reserved = false; }
      if (t.kind === "remove" && arg) { g.carry = true; g.alpha = 1; s.pod = false; s.mark = false; }
      if (t.kind === "remove" && !arg) { g.drop = 1; }
    }
  }
  if (g.drop) { g.alpha = Math.max(0, g.alpha - dt * 3); if (g.alpha === 0) { g.carry = false; g.drop = 0; } }
  if (!g.carry || t.kind === "remove") g.hopAlpha = Math.min(1, g.hopAlpha + dt * 2.5);
  if (done) { g.step++; if (g.step >= t.steps.length) { g.task = null; } }
}

// ---------- dessin ----------
let lastOff = state.nodes.map(() => -1), lastOrder = "";
function draw() {
  const g = state.g;
  state.nodes.forEach((node, i) => {
    if (Math.abs(node.off - lastOff[i]) > 0.01) { trayEl[i].innerHTML = traySvg(G, P, i, node.off); lastOff[i] = node.off; }
    const [lx, ly] = ledPoint(G, P, i, node.off);
    const c = ledEl[i].firstChild; c.setAttribute("cx", lx.toFixed(1)); c.setAttribute("cy", ly.toFixed(1));
    const tone = node.ready ? "hi" : node.want ? "mid" : "lo";
    if (ledEl[i].getAttribute("data-tone") !== tone) ledEl[i].setAttribute("data-tone", tone);
  });
  SLOTS.forEach((slot, n) => {
    const on = state.slots[n].pod;
    podEl[n].style.display = on ? "" : "none";
    if (on) podEl[n].setAttribute("transform", translateAlong(P, [0, state.nodes[slot.i].off - G.OPEN, 0]));
  });
  hopEl.setAttribute("opacity", g.hopAlpha.toFixed(2));
  gripEl.innerHTML = gripperSvg(G, P, g.x, g.z, g.gap, g.carry, g.alpha);
  const move = translateAlong(P, [g.x, 0, 0]);
  housingEl.setAttribute("transform", move); bridgeEl.setAttribute("transform", move);
  // ordre du peintre dans la couche triée
  const items = [{ el: $('[data-item="hop"]'), key: depthOf([G.HOP_X, G.HOP.y + 8, G.HOP_H], P) }, { el: gripEl.parentNode === sorted ? gripEl : gripEl, key: depthOf([g.x, G.GRIP_Y, g.z - 4], P) + 0.5 }];
  SLOTS.forEach((slot, n) => items.push({ el: podEl[n], key: depthOf([slot.x, G.SOCKET_Y + state.nodes[slot.i].off - G.OPEN, G.POD_Z + 5], P) }));
  items.sort((a, b) => a.key - b.key);
  const order = items.map((it) => it.el.getAttribute("data-pod") ?? it.el.getAttribute("data-item") ?? "g").join(",");
  if (order !== lastOrder) { items.forEach((it) => sorted.appendChild(it.el)); lastOrder = order; }
  const run = running();
  const util = run ? state.load / (run * PER_POD) : 0;
  needleEl.setAttribute("d", needleD(G, P, G.DIAL[0], G.DIAL[1], G.DIAL_TOP + 0.2, clamp(util, 0, 1), G.DIAL_R - 4, 3));
  pointerEl.setAttribute("d", needleD(G, P, G.KNOB[0], G.KNOB[1], G.KNOB_TOP, state.load / 720, G.KNOB_R - 1.6, 0));
  const nodes = nodeReady();
  const boot = state.nodes.filter((n) => n.want && !n.ready).length;
  const wait = (state.pending > 0 && freeSlot() < 0 ? " · " + state.pending + " en attente" : "") + (boot ? " · nœud en démarrage" : "");
  const text = Math.round(state.load) + " req/s · " + run + "/" + state.desired + " pods · " + nodes + (nodes > 1 ? " nœuds" : " nœud") + " · CPU " + Math.round(util * 100) + " %" + wait;
  if (readout.textContent !== text) readout.textContent = text;
}

// ---------- boucle, visite guidée, contrôles ----------
const TOUR = [[0, 150], [5, 480], [17, 690], [34, 240], [70, 90], [100, 150]];
const TOUR_LEN = 110;
const tourAt = (t) => { const c = t % TOUR_LEN; let v = TOUR[0][1]; for (const [at, load] of TOUR) if (c >= at) v = load; return v; };
let frame = 0, last = 0, clock = 0, touring = !still.matches, visible = false, idle = 0;
function tick(now) {
  const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
  last = now;
  const calm = still.matches;
  if (touring) { clock += dt; state.loadTarget = tourAt(clock); }
  state.load = calm ? state.loadTarget : state.load + (state.loadTarget - state.load) * (1 - Math.exp(-dt / 0.35));
  if (Math.abs(state.load - state.loadTarget) < 0.5) state.load = state.loadTarget;
  const simDt = dt * SIM;
  state.simT += simDt;
  if (state.simT >= state.nextHpa) { hpa(); state.nextHpa = state.simT + HPA_EVERY; }
  state.nodes.forEach((node) => {
    const to = node.want ? G.OPEN : 0;
    node.off = calm ? to : node.off + (to - node.off) * (1 - Math.exp(-dt / 0.55));
    if (Math.abs(node.off - to) < 0.05) node.off = to;
    if (node.want && !node.ready) { node.bootLeft -= simDt; if (node.bootLeft <= 0 && node.off === G.OPEN) node.ready = true; }
  });
  caScaleDown(simDt);
  plan();
  stepGantry(dt, calm);
  draw();
  frame = visible ? requestAnimationFrame(tick) : 0;
}
const run = () => { if (!frame && visible) { last = 0; frame = requestAnimationFrame(tick); } };
const steer = (load) => { touring = false; state.loadTarget = clamp(Math.round(load / 30) * 30, 0, 720); clearTimeout(idle); idle = setTimeout(() => { touring = !still.matches; clock = 0; run(); }, 6000); run(); };
new IntersectionObserver((e) => { visible = e[e.length - 1].isIntersecting; if (visible) run(); }, { rootMargin: "120px 0px" }).observe(stage);
stage.addEventListener("pointermove", (ev) => { const b = svg.getBoundingClientRect(); steer(clamp(((ev.clientX - b.left) / b.width - 0.15) / 0.7, 0, 1) * 720); });
stage.addEventListener("keydown", (ev) => {
  const step = ev.shiftKey ? 180 : 60;
  const map = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step };
  if (ev.key in map) { ev.preventDefault(); steer(state.loadTarget + map[ev.key]); }
  else if (ev.key === "Home") { ev.preventDefault(); steer(0); }
  else if (ev.key === "End") { ev.preventDefault(); steer(720); }
  else return;
  stage.setAttribute("aria-valuenow", String(state.loadTarget));
  stage.setAttribute("aria-valuetext", state.loadTarget + " requêtes par seconde");
});
draw();
`;

const body = CSS + k.plateHtml({
  fig: "Fig 1",
  title: "GKE · autoscaling",
  hint: "Survolez pour régler le trafic",
  readout: "150 req/s · 3/3 pods · 1 nœud · CPU 50 %",
  keys: [
    { mark: "lit", label: "Pod en cours de placement : ce que fait le planificateur" },
    { mark: "raised", label: "Pods (cartouches) dans les nœuds (tiroirs)" },
    { mark: "edge", label: "Repère du cadran : cible HPA de 60 % de CPU" },
  ],
  caption: "Un cluster GKE vu comme une machine de placement. Le bouton règle le trafic ; chaque pod demande 500 m de CPU et traite 100 req/s à 100 %. Toutes les 15 s, l’autoscaler horizontal (HPA) calcule le nombre de pods : ⌈pods × CPU actuel / 60 %⌉, entre 2 et 12. Le portique (le planificateur) pose chaque nouveau pod dans un emplacement libre d’un nœud prêt ; s’il n’y en a plus, l’autoscaler de cluster ouvre un tiroir et le nœud démarre en environ 80 s. La baisse est volontairement lente : le HPA garde sa plus haute recommandation des 5 dernières minutes, et un nœud vide n’est retiré qu’après 10 min. Temps accéléré 20 fois ; trois pods par nœud est une simplification.",
  body: `<div class="iso-stage" tabindex="0" role="slider" aria-label="Trafic envoyé au service : flèches pour modifier, Maj pour aller plus vite" aria-valuemin="0" aria-valuemax="720" aria-valuenow="150" aria-valuetext="150 requêtes par seconde">${svg}</div>`,
});
const OUT = join(HERE, "../../../sections/s2/gke/figure");
mkdirSync(OUT, { recursive: true });
const name = theme === "light" ? "index.html" : "dark.html";
writeFileSync(join(OUT, name), k.pageHtml({ title: "GKE · autoscaling", theme, body, script: kitScript() + live, width: 920 }));
console.log("wrote", name);
