// Figure Anatomy : choisir sa base de données, un aiguillage à cinq questions qui envoie chaque cas d’usage dans le bon bac.
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { k, tools, writePage } from "../common/bench.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const WIDTH = 640, HEIGHT = 340;
const G = {
  PLATE: { x: -150, y: -66, w: 296, d: 112, r: 8 },
  TRUNK_Y: -40, X0: -138, GATES: [-100, -60, -20, 20, 60], END_X: 104,
  BIN_Y: 8, BIN: { w: 24, d: 20, h: 12 }, RAIL_Z: 2.2,
  KNOB: [116, 14],
};
const P = k.fitProjection([...k.boxCorners(G.PLATE, -17, 0), [G.X0, G.TRUNK_Y - 6, 30], [G.END_X + 14, G.TRUNK_Y, 20]], WIDTH, HEIGHT, { pad: 24, azimuth: 58 });
const T = tools(P);
const { at, S, L, Dt } = T;
const binX = (n) => (n < 5 ? G.GATES[n] : G.END_X);
const binPlan = (n) => n < 5 ? { x: binX(n) - G.BIN.w / 2, y: G.BIN_Y, w: G.BIN.w, d: G.BIN.d, r: 1.6 } : { x: G.END_X - 4, y: G.TRUNK_Y - G.BIN.d / 2, w: G.BIN.d, d: G.BIN.d, r: 1.6 };

// goulotte : un fond et deux joues, le long de x ou de y
function chan(x0, y0, x1, y1) {
  const alongX = y0 === y1, w = 9;
  const pl = alongX ? { x: Math.min(x0, x1), y: y0 - w / 2, w: Math.abs(x1 - x0), d: w, r: 0.6 } : { x: x0 - w / 2, y: Math.min(y0, y1), w, d: Math.abs(y1 - y0), r: 0.6 };
  const out = [S(k.slabOf(pl, 0, 1.2, P, 2, 0.2), { tone: "lo", crease: "none" })];
  const sides = alongX ? [{ ...pl, d: 1.4 }, { ...pl, y: pl.y + w - 1.4, d: 1.4 }] : [{ ...pl, w: 1.4 }, { ...pl, x: pl.x + w - 1.4, w: 1.4 }];
  sides.forEach((s) => out.push(S(k.slabOf({ ...s, r: 0.3 }, 1.2, 2.4, P, 2), { tone: "mid", crease: "none" })));
  return out.join("");
}
function start() {
  const x = G.X0, y = G.TRUNK_Y;
  const out = [T.halo({ x: x - 9, y: y - 9, w: 18, d: 18, r: 3 })];
  out.push(S(k.slabOf({ x: x - 9, y: y - 9, w: 18, d: 18, r: 2 }, 0, 3, P, 3, 0.4), { tone: "lo" }));
  out.push(S(k.cylinder(x, y, 6.5, 3, 22, P, 32, 0.6), { tone: "mid", inner: L(k.sideArc(x, y, 6.5, 14, P, 24), { tone: "faint" }) }));
  out.push(`<path class="db-void" d="${k.onTop(k.circleRing(x, y, 4.6, 28), 25, P, true)}"/>`);
  out.push(L(k.ring(x, y, 4.6, 25, P, 28), { tone: "lo" }));
  out.push(Dt([[x - 7, y - 7], [x + 7, y - 7], [x - 7, y + 7], [x + 7, y + 7]].map(([a, b]) => at([a, b, 3])), { size: 0.4 }));
  return out.join("");
}
function bin(n) {
  const B = binPlan(n);
  const out = [T.halo(B)];
  out.push(S(k.slabOf(k.insetPlan(B, -2), 0, 2, P, 3, 0.4), { tone: "lo" }));
  out.push(S(k.slabOf(B, 2, G.BIN.h - 2, P, 3, 0.8), { tone: "mid", inner: L(k.sideSeam(B, 6, P, 3), { tone: "faint" }) }));
  const mouth = k.insetPlan(B, 2.4);
  out.push(`<path class="db-void" d="${k.onTop(k.ringOf(mouth, 3), G.BIN.h, P, true)}"/>`);
  out.push(L(k.planOutline(mouth, G.BIN.h, P, 3), { tone: "lo" }));
  // repère : n+1 points gravés sur la face avant (1 = BigQuery … 6 = Memorystore)
  const fy = B.y + B.d, dots = [];
  for (let j = 0; j <= n; j++) dots.push(at([B.x + 4 + j * 3, fy, 8.5]));
  out.push(Dt(dots, { size: 0.5 }));
  return out.join("");
}
const lampAt = (n) => { const B = binPlan(n); return [B.x + B.w - 4, B.y + B.d, 8.5]; };
// tourelle d’aiguillage et sa lame (reconstruite dans la page quand elle bascule)
function gateBase(n) {
  const x = G.GATES[n], y = G.TRUNK_Y - 9;
  return S(k.cylinder(x, y, 4, 0, 6, P, 24, 0.4), { tone: "mid" }) + L(k.ring(x, y, 2.4, 6, P, 16), { tone: "lo" })
    + Dt([at([x + 3, y, 6])], { size: 0.4 });
}
const BLADE_SRC = `function bladeSvg(G, P, n, turn, lit) {
  const x = G.GATES[n], y = G.TRUNK_Y - 9, a = turn * Math.PI / 4, c = Math.cos(a), s = Math.sin(a);
  const pts = [[-1, -1.2], [15, -0.8], [15, 0.8], [-1, 1.2]].map(([u, v]) => [x + 2 + u * c - v * s, y + 4 + u * s + v * c]);
  return solidSvg(cylinder(x, y, 1.6, 6, 3.4, P, 14), { tone: "mid" })
    + solidSvg(extrude(pts, 6, 1.6, P), { tone: "hi", lit })
    + solidSvg(extrude([[x - 1, y - 1], [x + 3, y - 1], [x + 3, y + 5], [x - 1, y + 5]], 6, 1.6, P), { tone: "mid" });
}`;
const bladeSvg = new Function(...Object.keys(k), BLADE_SRC + "\nreturn bladeSvg;")(...Object.values(k));

const svg = k.figureSvg({
  width: WIDTH, height: HEIGHT,
  label: "Un aiguillage sur un établi, qui représente le choix d’une base de données. Une fiche, le cas d’usage, sort d’une colonne à gauche et roule dans une goulotte. Cinq aiguillages posent tour à tour une question : analytique ? relationnel mondial ? relationnel régional ? documents pour applications ? très haut débit clé-valeur ? Le premier qui répond oui bascule sa lame et envoie la fiche dans son bac : BigQuery, Spanner, Cloud SQL, Firestore ou Bigtable. Sinon, la fiche finit au bout, dans le bac Memorystore.",
  body: [
    T.base(G.PLATE, { strip: { x: -112, y: G.PLATE.y + G.PLATE.d - 11, w: 176, d: 7, r: 1 }, tag: { x: 74, y: 28, text: "BDD" } }),
    start(),
    chan(G.X0 + 6, G.TRUNK_Y, G.END_X - 4, G.TRUNK_Y),
    G.GATES.map((x) => gateBase(G.GATES.indexOf(x))).join(""),
    G.GATES.map((_, n) => `<g data-blade="${n}">${bladeSvg(G, P, n, 0, false)}</g>`).join(""),
    G.GATES.map((x) => chan(x, G.TRUNK_Y + 4.5, x, G.BIN_Y + 1)).join(""),
    `<g data-under></g>`,
    [0, 1, 2, 3, 4, 5].map(bin).join(""),
    [0, 1, 2, 3, 4, 5].map((n) => { const [x, y] = at(lampAt(n)); return `<g class="iso-dots db-lamp" data-lamp="${n}" data-tone="lo"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.2"/></g>`; }).join(""),
    `<g data-over></g>`,
    T.knob(G.KNOB),
    `<path data-pointer class="iso-line" data-tone="hi" d="${T.needle(G.KNOB[0], G.KNOB[1], 12, 0, 6.4, 0)}" data-free="end" style="stroke-width:1"/>`,
  ],
});

const live = `
const P = ${JSON.stringify(P)}, FROM = ${T.FROM}, SPAN = ${T.SPAN};
const G = ${JSON.stringify(G)};
${BLADE_SRC}
const stage = document.querySelector(".iso-stage"), svg = stage.querySelector("svg"), readout = document.querySelector("[data-readout]");
const $ = (s) => svg.querySelector(s);
const bladeEl = [0, 1, 2, 3, 4].map((n) => $('[data-blade="' + n + '"]')), lampEl = [0, 1, 2, 3, 4, 5].map((n) => $('[data-lamp="' + n + '"]'));
const under = $("[data-under]"), over = $("[data-over]"), ptrEl = $("[data-pointer]");
const DB = ["BigQuery", "Spanner", "Cloud SQL", "Firestore", "Bigtable", "Memorystore"];
const Q = ["analytique ?", "relationnel mondial ?", "relationnel régional ?", "documents pour applis ?", "très haut débit clé-valeur ?"];
// le modèle : la première question à laquelle le cas répond oui choisit la base
const CASES = [
  { name: "rapports SQL sur 50 To d’historique", yes: 0, why: "entrepôt analytique sans serveur" },
  { name: "commandes mondiales, cohérence forte", yes: 1, why: "relationnel mondial, 99,999 %" },
  { name: "appli web PostgreSQL dans une région", yes: 2, why: "relationnel géré, régional" },
  { name: "appli mobile, synchro hors ligne", yes: 3, why: "documents, temps réel, hors ligne" },
  { name: "capteurs IoT, millions d’écritures/s", yes: 4, why: "colonnes larges, faible latence" },
  { name: "sessions en mémoire, moins d’1 ms", yes: 5, why: "cache en mémoire" },
];
const LEN = 6.5, SPEED = 70;
const st = { c: 0, t: 0, touring: !still.matches };
let idle = 0, lastKey = "";
function routeOf(c) { // points du trajet de la fiche
  const pts = [[G.X0, G.TRUNK_Y, 22], [G.X0, G.TRUNK_Y, G.RAIL_Z], [G.X0 + 8, G.TRUNK_Y, G.RAIL_Z]];
  const yes = CASES[c].yes;
  if (yes < 5) { const x = G.GATES[yes]; pts.push([x, G.TRUNK_Y, G.RAIL_Z], [x, G.BIN_Y + 2, G.RAIL_Z], [x, G.BIN_Y + G.BIN.d / 2, 4]); }
  else pts.push([G.END_X - 2, G.TRUNK_Y, G.RAIL_Z], [G.END_X + 6, G.TRUNK_Y, 4]);
  return pts;
}
function at3(pts, d) {
  for (let j = 1; j < pts.length; j++) { const a = pts[j - 1], b = pts[j], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); if (d <= l) { const u = d / l; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, j]; } d -= l; }
  const e = pts[pts.length - 1]; return [e[0], e[1], e[2], pts.length];
}
const lenOf = (pts) => { let s = 0; for (let j = 1; j < pts.length; j++) s += Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1], pts[j][2] - pts[j - 1][2]); return s; };
function card(x, y, z) {
  const c = { x: x - 3.6, y: y - 3.6, w: 7.2, d: 7.2, r: 1.2 };
  return solidSvg(slabOf(c, z, 4, P, 3, 0.4), { tone: "hi", lit: true }) + lineSvg(ring(x, y, 1.4, z + 4, P, 12), { tone: "lit" });
}
function step(dt) {
  st.t += still.matches ? LEN : dt;
  if (st.t >= LEN) { if (st.touring) { st.c = (st.c + 1) % CASES.length; st.t = 0; } else st.t = LEN; }
  draw();
}
function draw() {
  const C = CASES[st.c], pts = routeOf(st.c), tot = lenOf(pts);
  const d = Math.min(tot, Math.max(0, st.t - 0.3) * SPEED);
  const [x, y, z] = at3(pts, d);
  // aiguillages : ceux que la fiche a dépassés ont répondu non ; le sien bascule dès qu’elle approche
  const turn = C.yes < 5 ? Math.max(0, Math.min(1, 1 - (G.GATES[C.yes] - x) / 18)) : 0;
  const key = st.c + ":" + turn.toFixed(2);
  if (key !== lastKey) { lastKey = key; bladeEl.forEach((el, n) => { el.innerHTML = bladeSvg(G, P, n, n === C.yes ? turn : 0, n === C.yes && turn > 0.5); }); }
  const done = d >= tot - 0.5;
  const alpha = st.t < 0.3 ? st.t / 0.3 : done ? Math.max(0, 1 - (st.t - (0.3 + tot / SPEED)) / 0.6) : 1;
  const host = C.yes < 5 && y > G.TRUNK_Y + 2 ? over : under; // dans une branche, la fiche passe devant le bac quand elle y entre
  const html = '<g opacity="' + alpha.toFixed(2) + '">' + card(x, y, z) + "</g>";
  under.innerHTML = host === under ? html : ""; over.innerHTML = host === over ? html : "";
  lampEl.forEach((el, n) => { const t = done && n === C.yes ? "hi" : "lo"; if (el.getAttribute("data-tone") !== t) el.setAttribute("data-tone", t); });
  ptrEl.setAttribute("d", needleAt(G.KNOB[0], G.KNOB[1], 12, st.c / (CASES.length - 1), 6.4, 0));
  // question en cours : la dernière porte atteinte
  let q = -1; G.GATES.forEach((gx, n) => { if (x >= gx - 6 && n <= C.yes) q = n; });
  const phase = done ? "→ " + DB[C.yes] + " (" + C.why + ")" : q < 0 ? "départ" : Q[q] + (q === C.yes ? " oui" : " non");
  const text = (st.c + 1) + "/6 · " + C.name + " · " + phase;
  if (readout.textContent !== text) readout.textContent = text;
}
const go = runLoop(stage, step);
const pick = (n) => { st.touring = false; st.c = n; st.t = 0; clearTimeout(idle); idle = setTimeout(() => { st.touring = !still.matches; go(); }, 10000); stage.setAttribute("aria-valuenow", String(n)); stage.setAttribute("aria-valuetext", CASES[n].name); go(); };
stage.addEventListener("pointermove", (ev) => { const b = svg.getBoundingClientRect(); const n = Math.round(clamp(((ev.clientX - b.left) / b.width - 0.15) / 0.7, 0, 1) * 5); if (n !== st.c || st.touring) pick(n); });
stage.addEventListener("keydown", (ev) => {
  if (ev.key === "ArrowRight" || ev.key === "ArrowUp") { ev.preventDefault(); pick((st.c + 1) % 6); }
  else if (ev.key === "ArrowLeft" || ev.key === "ArrowDown") { ev.preventDefault(); pick((st.c + 5) % 6); }
  else if (ev.key === " " || ev.key === "Enter") { ev.preventDefault(); pick(st.c); }
});
draw();
`;

writePage({
  out: join(HERE, "../../../sections/s1/bases-de-donnees/figure"),
  title: "Choisir sa base de données",
  hint: "Survolez : cas d’usage",
  readout: "1/6 · rapports SQL sur 50 To d’historique · départ",
  keys: [
    { mark: "lit", label: "La fiche (le cas d’usage) et la lame qui l’aiguille" },
    { mark: "raised", label: "Bacs, de gauche à droite : 1 BigQuery, 2 Spanner, 3 Cloud SQL, 4 Firestore, 5 Bigtable, 6 Memorystore (au bout)" },
    { mark: "edge", label: "Aiguillages : une question chacun, dans l’ordre" },
  ],
  caption: "Cinq questions dans l’ordre : analytique ? relationnel mondial ? relationnel dans une région ? documents pour une application ? très haut débit en clé-valeur ? La première réponse « oui » choisit la base ; si aucune ne s’applique, il reste le cache en mémoire. C’est une simplification de l’arbre de décision : AlloyDB se range à côté de Cloud SQL quand il faut plus de performance PostgreSQL. Le bouton indique le cas ; flèches pour en changer, Entrée pour rejouer.",
  svg,
  css: `.db-void{fill:var(--anatomy-shade-0);stroke:none}.iso[data-theme="light"] .db-void{fill:#cfcfcb}.db-lamp circle{transition:opacity .3s}.db-lamp[data-tone="hi"] circle{fill:var(--anatomy-lit)}.db-lamp[data-tone="lo"] circle{opacity:.2}`,
  live,
  aria: `role="slider" aria-label="Cas d’usage : flèches pour changer, Entrée pour rejouer" aria-valuemin="0" aria-valuemax="5" aria-valuenow="0" aria-valuetext="rapports SQL sur 50 To"`,
});
