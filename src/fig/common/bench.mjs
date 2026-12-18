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
