// Pièces qui bougent ou changent de forme : construites ici, utilisées à la fois par build.mjs (Node) et par la page.
// Les fonctions du kit (slabOf, solidSvg, lineSvg, dotsSvg, iso, pathOf, planOutline, sideSeam, ring, lineOnTop, cylinder)
// sont fournies par le contexte.
function podSvg(G, P, cx, cy, z0, lit) {
  const h = G.POD_H;
  const body = { x: cx - 4.5, y: cy - 4.5, w: 9, d: 9, r: 1.2 };
  const cap = { x: cx - 3.4, y: cy - 3.4, w: 6.8, d: 6.8, r: 1 };
  const out = [];
  out.push(solidSvg(slabOf(body, z0, h - 2.2, P, 3, 0.4), { tone: "hi", crease: "lo", lit, inner: lineSvg(sideSeam(body, z0 + 3, P, 3), { tone: "faint" }) }));
  out.push(solidSvg(slabOf(cap, z0 + h - 2.2, 2.2, P, 3, 0.3), { tone: "hi", crease: "lo", lit }));
  out.push(lineSvg(ring(cx, cy, 1.5, z0 + h, P, 14), { tone: lit ? "lit" : "mid" }));
  return out.join("");
}

function traySvg(G, P, i, off) {
  const ox = G.OX[i];
  const f = G.FRONT_Y + off;
  const out = [];
  if (off > 0.4) {
    const tray = { x: ox + 1, y: G.FRONT_Y, w: G.OW - 2, d: off, r: 0.6 };
    const ruleY = f - 3;
    out.push(solidSvg(slabOf(tray, G.TRAY_Z, G.TRAY_TOP - G.TRAY_Z, P, 2, 0.5), {
      tone: "mid",
      inner: lineSvg(onTop([[ox + 1, ruleY], [ox + G.OW - 1, ruleY]], G.TRAY_TOP, P), { tone: "faint" }),
    }));
    G.SOCKET_DX.forEach((dx) => {
      const sy = G.SOCKET_Y - G.OPEN + off;
      if (sy - 6 < G.FRONT_Y) return;
      const sx = ox + G.OW / 2 + dx;
      out.push(lineSvg(ring(sx, sy, 5.8, G.TRAY_TOP, P, 28), { tone: "lo" }));
      out.push(lineSvg(ring(sx, sy, 4.9, G.TRAY_TOP, P, 24), { tone: "faint" }));
    });
  }
  const front = { x: ox, y: f, w: G.OW, d: 2.2, r: 0.8 };
  out.push(solidSvg(slabOf(front, G.FRONT_Z0, G.FRONT_Z1 - G.FRONT_Z0, P, 3, 0.5), { tone: "mid" }));
  const fy = f + 2.2;
  const tag = [[ox + 32, fy, 9], [ox + 40, fy, 9], [ox + 40, fy, 13.2], [ox + 32, fy, 13.2]].map((p) => iso(p, P));
  out.push(lineSvg(pathOf(tag, true), { tone: "lo" }));
  out.push(lineSvg(pathOf([iso([ox + 33.4, fy, 11.1], P), iso([ox + 38.6, fy, 11.1], P)]), { tone: "faint", free: true }));
  [ox + 14, ox + 25].forEach((x) => out.push(solidSvg(slabOf({ x, y: fy, w: 1.6, d: 1.8, r: 0.4 }, 6.2, 1.6, P, 2), { tone: "mid", crease: "none" })));
  out.push(solidSvg(slabOf({ x: ox + 13.2, y: fy + 1.8, w: 13.6, d: 1.5, r: 0.6 }, 6, 2, P, 3), { tone: "mid", crease: "none" }));
  out.push(dotsSvg([iso([ox + 3, fy, 15.2], P), iso([ox + G.OW - 3, fy, 15.2], P), iso([ox + 3, fy, 3.8], P), iso([ox + G.OW - 3, fy, 3.8], P)], { size: 0.4, tone: "mid" }));
  return out.join("");
}

function ledPoint(G, P, i, off) {
  return iso([G.OX[i] + 6, G.FRONT_Y + off + 2.2, 11], P);
}

function gripperSvg(G, P, gx, zh, gap, carry, podAlpha) {
  const y = G.GRIP_Y;
  const out = [];
  const back = { x: gx - 4, y: y - gap - 1.4, w: 8, d: 1.4, r: 0.4 };
  const fore = { x: gx - 4, y: y + gap, w: 8, d: 1.4, r: 0.4 };
  out.push(solidSvg(slabOf(back, zh - 9, 9, P, 2), { tone: "mid" }));
  if (carry) out.push(`<g opacity="${podAlpha.toFixed(2)}">${podSvg(G, P, gx, y, zh - 1 - G.POD_H, true)}</g>`);
  out.push(solidSvg(slabOf(fore, zh - 9, 9, P, 2), { tone: "mid" }));
  const ram = { x: gx - 2.4, y: y - 2.4, w: 4.8, d: 4.8, r: 2.2 };
  out.push(solidSvg(slabOf(ram, zh + 5, G.HOUSING_Z - zh - 5, P, 4), { tone: "mid", crease: "none" }));
  const head = { x: gx - 7, y: y - 6, w: 14, d: 12, r: 1.4 };
  out.push(solidSvg(slabOf(head, zh, 5, P, 3, 0.5), { tone: "mid", inner: lineSvg(sideSeam(head, zh + 1.6, P, 3), { tone: "faint" }) }));
  out.push(dotsSvg([iso([gx - 4.6, y - 3.6, zh + 5], P), iso([gx + 4.6, y + 3.6, zh + 5], P)], { size: 0.4, tone: "mid" }));
  const slot = { x: gx - 0.9, y: y - 4, w: 1.8, d: 8, r: 0.8 };
  out.push(lineSvg(planOutline(slot, zh + 5, P, 3), { tone: "faint" }));
  return out.join("");
}

function needleD(G, P, cx, cy, z, share, length, tail) {
  const a = G.DIAL_FROM + G.DIAL_SPAN * share;
  const sx = Math.sin(a), sy = -Math.cos(a);
  return lineOnTop([cx - sx * tail, cy - sy * tail], [cx + sx * length, cy + sy * length], z, P);
}
