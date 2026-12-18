// Pièces communes aux figures Anatomy du site : établi, cadran, bouton, plaque, page.
// Nécessite le skill Anatomy (variable ANATOMY_SKILL, sinon le chemin du skill synchronisé).
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const SKILL = process.env.ANATOMY_SKILL || "/root/.claude/skills/synced/74428d0e-58d6-49b8-acf4-1828f8f0e665_743fc0a2-93d6-4d99-99d1-d6029020a1b4/anatomy";
export const k = await import(SKILL + "/kit/iso-kit.mjs");
const { kitScript } = await import(SKILL + "/scripts/inline-kit.mjs");
export const theme = process.argv.includes("--dark") ? "dark" : "light";

export function tools(P) {
  const at = (p) => k.iso(p, P);
  const S = (paths, style) => k.solidSvg(paths, style);
  const L = (d, style) => k.lineSvg(d, style);
  const Dt = (points, style) => k.dotsSvg(points, style);
  const byDepth = (pts) => [...pts].sort((a, b) => k.depthOf([a[0], a[1], a[2] || 0], P) - k.depthOf([b[0], b[1], b[2] || 0], P));
  const face = (pts) => k.pathOf(pts.map(at), true);
  const halo = (plan, op = 0.6) => `<path class="iso-halo" d="${k.haloOf(plan, 0, 2, P)}" style="opacity:${op}"/>`;
  // angle d’un cadran posé : 0 = −y, sens horaire ; le haut apparent est la direction opposée au spectateur
  const tv = k.towardViewer(P);
  const topAngle = Math.atan2(-tv[0], tv[1]);
  const SPAN = Math.PI * 1.5, FROM = topAngle - SPAN / 2;
  const dirOf = (share) => { const a = FROM + SPAN * share; return [Math.sin(a), -Math.cos(a)]; };

  function base(PLATE, { H = 12, FOOT = 5, strip, tag }) {
    const out = [`<path class="iso-halo" d="${k.haloOf(PLATE, -H - FOOT, H, P)}"/>`];
    for (const [x, y] of byDepth(k.corners(PLATE, 22))) {
      out.push(S(k.cylinder(x, y, 7, -H - FOOT, 1.6, P, 28), { tone: "lo" }));
      out.push(S(k.cylinder(x, y, 5.4, -H - FOOT + 1.6, FOOT - 1.6, P, 28), { tone: "mid" }));
    }
    out.push(S(k.slabOf(PLATE, -H, H, P, 8, 1.6), { tone: "mid", inner: L(k.sideSeam(PLATE, -4, P, 8), { tone: "faint" }) }));
    out.push(L(k.planOutline(k.insetPlan(PLATE, 5), 0, P), { tone: "lo" }));
    const screws = k.corners(PLATE, 10);
    out.push(L(screws.map(([x, y]) => k.ring(x, y, 2.2, 0, P, 16)).join(""), { tone: "lo" }));
    out.push(Dt(screws.map(([x, y]) => at([x, y, 0])), { size: 0.5 }));
    if (strip) {
      out.push(S(k.slabOf(strip, 0, 0.6, P, 3), { tone: "lo", crease: "none" }));
      const t = k.topTicks(strip.x + 4, strip.x + strip.w - 4, 4, 5, strip.y + 0.8, 0.6, [2, 3.6], P);
      out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
      out.push(Dt([at([strip.x + 2, strip.y + 3.5, 0.6]), at([strip.x + strip.w - 2, strip.y + 3.5, 0.6])], { size: 0.45 }));
    }
    if (tag) {
      const t = { x: tag.x, y: tag.y, w: 52, d: 16, r: 1.5 };
      out.push(S(k.slabOf(t, 0, 0.8, P, 4), { tone: "lo", crease: "none" }));
      out.push(L(k.planOutline(k.insetPlan(t, 1.6), 0.8, P, 4), { tone: "faint" }));
      out.push(k.faceTextSvg(k.topMatrix([t.x + 5, t.y + 7.4], 0.8, P, "x"), tag.text, { size: 4.2, tone: "mid" }));
      [[46, 5.4], [40, 8.4], [43, 11.4]].forEach(([e, y]) => out.push(L(k.lineOnTop([t.x + 22, t.y + y], [t.x + e, t.y + y], 0.8, P), { tone: "lo", free: true })));
      out.push(Dt([at([t.x + 3, t.y + 3, 0.8]), at([t.x + t.w - 3, t.y + t.d - 3, 0.8])], { size: 0.45 }));
    }
    return out.join("");
  }

  // cadran posé sur un socle ; marks = parts (0..1) mises en valeur
  function dial([x, y], { R = 15, top = 18, ticks = 20, every = 5, marks = [], tickAt = null }) {
    const pad = { x: x - 14, y: y - 14, w: 28, d: 28, r: 3 };
    const out = [halo(pad)];
    out.push(S(k.slabOf(pad, 0, 5, P, 4, 0.6), { tone: "mid" }));
    out.push(Dt(k.corners(pad, 2.6).map(([px, py]) => at([px, py, 5])), { size: 0.4 }));
    out.push(S(k.cylinder(x, y, 4.5, 5, 5, P, 20), { tone: "mid", crease: "none" }));
    out.push(S(k.cylinder(x, y, R, 10, top - 10, P, 64, 0.8), { tone: "hi", crease: "lo" }));
    out.push(L(k.knurl(x, y, R, top - 3, top, 80, P, 0.3), { tone: "lo" }));
    out.push(L(k.sideArc(x, y, R, top - 3, P, 40), { tone: "faint" }));
    out.push(L(k.ring(x, y, R - 2, top, P, 64), { tone: "lo" }));
    if (tickAt) { // graduations à des parts arbitraires (échelle non linéaire)
      const minor = [], major = [];
      tickAt.forEach(([share, big]) => { const [sx, sy] = dirOf(share); (big ? major : minor).push(k.lineOnTop([x + sx * (R - 2 - (big ? 2.6 : 1.2)), y + sy * (R - 2 - (big ? 2.6 : 1.2))], [x + sx * (R - 2), y + sy * (R - 2)], top, P)); });
      out.push(L(minor.join(""), { tone: "lo" }), L(major.join(""), { tone: "mid" }));
    } else {
      const t = k.radialTicks(x, y, R - 2, ticks, every, top, [1.2, 2.6], P, FROM, SPAN);
      out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
    }
    marks.forEach((m) => {
      const [sx, sy] = dirOf(m);
      out.push(L(k.lineOnTop([x + sx * (R - 6.4), y + sy * (R - 6.4)], [x + sx * (R - 2), y + sy * (R - 2)], top, P), { tone: "hi" }));
      out.push(Dt([at([x + sx * (R - 6.6), y + sy * (R - 6.6), top])], { size: 0.7, tone: "hi" }));
    });
    out.push(L(k.ring(x, y, 1.6, top, P, 16), { tone: "mid" }));
    return out.join("");
  }

  function knob([x, y], { R = 8, top = 12 } = {}) {
    const pad = { x: x - 14, y: y - 14, w: 28, d: 28, r: 3 };
    const out = [halo(pad)];
    out.push(S(k.slabOf(pad, 0, 5, P, 4, 0.6), { tone: "mid" }));
    out.push(L(k.ring(x, y, 12.6, 5, P, 48), { tone: "lo" }));
    const t = k.radialTicks(x, y, 12.6, 24, 4, 5, [1.2, 2.4], P, FROM, SPAN);
    out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
    out.push(Dt(k.corners(pad, 2.6).map(([px, py]) => at([px, py, 5])), { size: 0.4 }));
    out.push(S(k.cylinder(x, y, R + 1, 5, 1.4, P, 40), { tone: "lo" }));
    out.push(S(k.cylinder(x, y, R, 6.4, top - 6.4, P, 48, 0.5), { tone: "mid" }));
    out.push(L(k.knurl(x, y, R, 6.4, top, 40, P), { tone: "lo" }));
    return out.join("");
  }

  // aiguille (cadran) ou index (bouton) : chaîne de chemin, recalculée dans la page
  const needle = (cx, cy, z, share, length, tail) => { const [sx, sy] = dirOf(share); return k.lineOnTop([cx - sx * tail, cy - sy * tail], [cx + sx * length, cy + sy * length], z, P); };

  // petite cartouche (objet, pod, message) : corps + capuchon + anneau
  function cart(cx, cy, z0, { h = 11, w = 9, lit = false, tone = "hi" } = {}) {
    const body = { x: cx - w / 2, y: cy - w / 2, w, d: w, r: 1.2 };
    const cap = k.insetPlan(body, 1.1);
    return [
      S(k.slabOf(body, z0, h - 2.2, P, 3, 0.4), { tone, crease: "lo", lit, inner: L(k.sideSeam(body, z0 + 3, P, 3), { tone: "faint" }) }),
      S(k.slabOf(cap, z0 + h - 2.2, 2.2, P, 3, 0.3), { tone, crease: "lo", lit }),
      L(k.ring(cx, cy, 1.5, z0 + h, P, 14), { tone: lit ? "lit" : "mid" }),
    ].join("");
  }

  return { at, S, L, Dt, byDepth, face, halo, base, dial, knob, needle, cart, FROM, SPAN };
}

// Code commun inséré dans la page : boucle, visibilité, mouvement réduit, pilotage au pointeur et au clavier.
export const LIVE = `
const still = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const follow = (cur, to, dt, tau) => still.matches ? to : (Math.abs(to - cur) < 1e-3 ? to : cur + (to - cur) * (1 - Math.exp(-dt / tau)));
function needleAt(cx, cy, z, share, length, tail) {
  const a = FROM + SPAN * share, sx = Math.sin(a), sy = -Math.cos(a);
  return lineOnTop([cx - sx * tail, cy - sy * tail], [cx + sx * length, cy + sy * length], z, P);
}
function runLoop(stage, step) {
  let frame = 0, last = 0, visible = false;
  const tick = (now) => { const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60; last = now; step(dt); frame = visible ? requestAnimationFrame(tick) : 0; };
  const go = () => { if (!frame && visible) { last = 0; frame = requestAnimationFrame(tick); } };
  new IntersectionObserver((e) => { visible = e[e.length - 1].isIntersecting; if (visible) go(); }, { rootMargin: "120px 0px" }).observe(stage);
  return go;
}
`;

export function writePage({ out, title, fig = "Fig 1", hint, readout, keys, caption, label, svg, css = "", live, aria, width = 920 }) {
  const body = `<style>.iso-stage{outline:none;touch-action:pan-y}.iso-stage:focus-visible{outline:1px solid var(--anatomy-muted);outline-offset:6px}${css}@media (max-width:560px){.iso-plate{padding-top:62px!important;padding-bottom:96px!important}.iso-plate-corner[data-corner="title"]{top:16px;left:0;right:0;white-space:normal;line-height:1.35}.iso-plate-corner[data-corner="readout"]{white-space:normal;left:0;text-align:right;line-height:1.35}.iso-plate-corner[data-corner="hint"]{bottom:44px!important}}</style>` + k.plateHtml({
    fig, title, hint, readout, keys, caption,
    body: `<div class="iso-stage" tabindex="0" ${aria}>${svg}</div>`,
  });
  mkdirSync(out, { recursive: true });
  const name = theme === "light" ? "index.html" : "dark.html";
  writeFileSync(join(out, name), k.pageHtml({ title, theme, body, script: kitScript() + LIVE + live, width }));
  console.log("wrote", join(out, name));
}

// Boîte orientée quelconque (pièce inclinée) : 8 coins → chemins au format de solidSvg. Même code dans Node et dans la page.
export const BOX3_SRC = `function box3(c, P) {
  // c : 8 coins [x,y,z] ; 0-3 face « bas » dans l’ordre, 4-7 la même au-dessus
  const F = [[0, 1, 2, 3], [4, 7, 6, 5], [0, 4, 5, 1], [1, 5, 6, 2], [2, 6, 7, 3], [3, 7, 4, 0]];
  const ctr = [0, 1, 2].map((a) => c.reduce((s, p) => s + p[a], 0) / 8);
  const { sinA, cosA, sinE, cosE } = cameraOf(P);
  const view = [cosA * cosE, sinA * cosE, sinE];
  const pr = c.map((p) => iso(p, P));
  const vis = [], shades = [[], [], [], []], edges = new Map();
  let top = "";
  for (const f of F) {
    const [a, b, d] = [c[f[0]], c[f[1]], c[f[3]]];
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
    let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const fc = [0, 1, 2].map((k) => (c[f[0]][k] + c[f[1]][k] + c[f[2]][k] + c[f[3]][k]) / 4);
    if (n[0] * (fc[0] - ctr[0]) + n[1] * (fc[1] - ctr[1]) + n[2] * (fc[2] - ctr[2]) < 0) n = n.map((x) => -x);
    const len = Math.hypot(...n) || 1; n = n.map((x) => x / len);
    if (n[0] * view[0] + n[1] * view[1] + n[2] * view[2] <= 1e-6) continue;
    const d2 = pathOf(f.map((i) => pr[i]), true);
    if (n[2] > 0.7) top = d2;
    else { const h = Math.hypot(n[0], n[1]) || 1, lit = ((n[0] / h) * -sinA + (n[1] / h) * cosA + 1) / 2; shades[Math.min(3, Math.max(0, Math.floor(lit * 4)))].push(d2); }
    for (let i = 0; i < 4; i++) { const e = [f[i], f[(i + 1) % 4]].sort((x, y) => x - y).join("-"); edges.set(e, (edges.get(e) || 0) + 1); }
  }
  // contour : enveloppe convexe des coins projetés
  const pts = pr.map((p) => [p[0], p[1]]).sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], hi = [];
  for (const p of pts) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (const p of [...pts].reverse()) { while (hi.length >= 2 && cross(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop(); hi.push(p); }
  const hull = pathOf([...lo.slice(0, -1), ...hi.slice(0, -1)], true);
  const crease = [...edges].filter(([, n]) => n > 1).map(([e]) => { const [i, j] = e.split("-").map(Number); return pathOf([pr[i], pr[j]]); }).join("");
  return { fill: hull, outline: hull, crease, top, shades: shades.map((s) => s.join("")) };
}
// pièce allongée entre deux points, de section w (horizontale) × h (verticale)
function bar3(a, b, w, h, P) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * w / 2, ny = dx / l * w / 2;
  const base = [[a[0] + nx, a[1] + ny, a[2]], [b[0] + nx, b[1] + ny, b[2]], [b[0] - nx, b[1] - ny, b[2]], [a[0] - nx, a[1] - ny, a[2]]];
  return box3([...base, ...base.map((p) => [p[0], p[1], p[2] + h])], P);
}`;
export const { box3, bar3 } = new Function(...Object.keys(k), BOX3_SRC + "\nreturn { box3, bar3 };")(...Object.values(k));
