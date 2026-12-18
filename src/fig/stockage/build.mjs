// Figure Anatomy : stockage bloc, fichier et objet ; ce qui survit à l’arrêt d’une VM et ce qui se partage.
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { k, tools, writePage } from "../common/bench.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const WIDTH = 640, HEIGHT = 350;
const G = {
  PLATE: { x: -150, y: -70, w: 300, d: 118, r: 8 },
  VM_X: [-64, 0, 64], VM_Y: -46, VM: { w: 36, d: 26, h: 22 },
  PD: [-64, -10], PD_R: 9, PD_H: 12,
  FS: { x: -128, y: 8, w: 30, d: 22, r: 1.6 }, FS_H: 18,
  GCS: { x: 98, y: 8, w: 30, d: 22, r: 1.6 }, GCS_H: 16,
  LANES_FS: [8, 13, 18], LANES_GCS: [24, 29, 34],
  KNOB: [118, -40],
};
G.FRONT = G.VM_Y + G.VM.d / 2;
const P = k.fitProjection([...k.boxCorners(G.PLATE, -17, 0), [-82, -60, 30], [82, -60, 30]], WIDTH, HEIGHT, { pad: 24, azimuth: 58 });
const T = tools(P);
const { at, S, L, Dt } = T;
const cube = (x, y, z, s = 4) => S(k.slabOf({ x: x - s / 2, y: y - s / 2, w: s, d: s, r: 0.6 }, z, s * 0.8, P, 2, 0.2), { tone: "hi", crease: "lo" });
const triple = (x, y, z) => [[-5, 0], [0, 0], [5, 0]].map(([dx, dy]) => cube(x + dx, y + dy, z)).join("");

function vm(i) {
  const x = G.VM_X[i], B = { x: x - G.VM.w / 2, y: G.VM_Y - G.VM.d / 2, w: G.VM.w, d: G.VM.d, r: 1.6 };
  const out = [T.halo(B)];
  out.push(S(k.slabOf(k.insetPlan(B, -2), 0, 2, P, 3, 0.4), { tone: "lo" }));
  out.push(S(k.slabOf(B, 2, G.VM.h - 2, P, 3, 0.8), { tone: "mid", inner: L(k.sideSeam(B, 12, P, 3), { tone: "faint" }) }));
  const top = G.VM.h;
  out.push(L(k.planOutline(k.insetPlan(B, 2.6), top, P, 3), { tone: "faint" }));
  // grille sur la face avant
  const fy = B.y + B.d;
  for (let j = 0; j < 3; j++) out.push(L(T.face([[x - 10, fy, 6 + j * 4], [x + 2, fy, 6 + j * 4], [x + 2, fy, 8 + j * 4], [x - 10, fy, 8 + j * 4]]), { tone: "lo" }));
  // repère : i+1 points
  for (let j = 0; j <= i; j++) out.push(Dt([at([x + 8 + j * 3, fy, 16])], { size: 0.5 }));
  if (i === 0) { // logement du SSD local, sur le dessus de la VM 1
    out.push(S(k.slabOf({ x: x - 12, y: G.VM_Y - 8, w: 18, d: 10, r: 0.8 }, top, 2, P, 2, 0.3), { tone: "mid" }));
  }
  return out.join("");
}
const lampAt = (i) => [G.VM_X[i] + 12, G.FRONT, 8];
function drum() {
  const [x, y] = G.PD;
  const out = [T.halo({ x: x - 10, y: y - 10, w: 20, d: 20, r: 10 }, 0.6)];
  out.push(S(k.cylinder(x, y, G.PD_R + 1.4, 0, 2, P, 40), { tone: "lo" }));
  out.push(S(k.cylinder(x, y, G.PD_R, 2, G.PD_H - 2, P, 40, 0.6), { tone: "mid", inner: L([5, 9].map((z) => k.sideArc(x, y, G.PD_R, z, P, 30)).join(""), { tone: "faint" }) }));
  out.push(L(k.ring(x, y, G.PD_R - 2.4, G.PD_H, P, 36), { tone: "faint" }));
  return out.join("");
}
function cabinet(B, h, lid) {
  const out = [T.halo(B)];
  out.push(S(k.slabOf(k.insetPlan(B, -2), 0, 2, P, 3, 0.4), { tone: "lo" }));
  out.push(S(k.slabOf(B, 2, h - 2, P, 3, 0.8), { tone: "mid", inner: L(k.sideSeam(B, h - 5, P, 3), { tone: "faint" }) }));
  out.push(L(k.planOutline(k.insetPlan(B, 2.6), h, P, 3), { tone: "faint" }));
  if (lid) out.push(S(k.slabOf(k.insetPlan(B, -0.6), h, 1.6, P, 3, 0.4), { tone: "mid" }));
  out.push(Dt(k.corners(B, 1.8).map(([x, y]) => at([x, y, h + (lid ? 1.6 : 0)])), { size: 0.4 }));
  return out.join("");
}
// câbles posés au sol : du flanc de l’appareil à la face avant de la VM
function fsWire(i) {
  const lane = G.LANES_FS[i], xv = G.VM_X[i] - 12, x0 = G.FS.x + G.FS.w + 2.5;
  return k.wireSvg(at([x0, lane, 0.3]), at([xv, G.FRONT + 3, 0.3]), { via: [at([xv, lane, 0.3])], tone: "lo" });
}
function gcsWire(i) {
  const lane = G.LANES_GCS[i], xv = G.VM_X[i] + 6, x0 = G.GCS.x - 2.5, y0 = Math.min(lane, G.GCS.y + G.GCS.d - 3);
  return k.wireSvg(at([x0, y0, 0.3]), at([xv, G.FRONT + 3, 0.3]), { via: [at([x0 - 4, lane, 0.3]), at([xv, lane, 0.3])], tone: "lo", dotted: true });
}
function pdCable(i) { // du disque à la VM qui l’utilise
  const [x, y] = G.PD, xv = G.VM_X[i] - 4;
  return k.wireSvg(at([x + 4, y - G.PD_R + 1, 9]), at([xv, G.FRONT, 10]), { via: [at([x + 4, y - G.PD_R - 2, 9]), at([xv, y - G.PD_R - 2, 9])], tone: "mid", size: 1.4 });
}

const svg = k.figureSvg({
  width: WIDTH, height: HEIGHT,
  label: "Un banc avec trois VM au fond et trois sortes de stockage. Sur la VM 1, un SSD local enfiché ; devant elle, un disque persistant relié par un câble. À gauche, une armoire Filestore câblée aux trois VM : un partage de fichiers. À droite, un bac Cloud Storage relié aux trois VM par des liaisons en pointillé : des appels d’API. De petits blocs figurent les données. Quand la VM 1 s’arrête, les données du SSD local disparaissent ; le disque persistant les garde et peut être rattaché à une autre VM.",
  body: [
    T.base(G.PLATE, { strip: { x: -80, y: G.PLATE.y + G.PLATE.d - 11, w: 160, d: 7, r: 1 }, tag: { x: -142, y: 32, text: "DISQUES" } }),
    [0, 1, 2].map(fsWire).join(""), [0, 1, 2].map(gcsWire).join(""),
    vm(0), `<g data-ssd>${triple(G.VM_X[0] - 3, G.VM_Y - 3, G.VM.h + 2)}</g>`,
    vm(1), vm(2),
    [0, 1, 2].map((i) => { const [x, y] = at(lampAt(i)); return `<g class="iso-dots st-lamp" data-lamp="${i}" data-tone="hi"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.2"/></g>`; }).join(""),
    `<g data-pdc="0">${pdCable(0)}</g>`, `<g data-pdc="1" style="display:none">${pdCable(1)}</g>`,
    drum(), triple(G.PD[0], G.PD[1], G.PD_H),
    cabinet(G.FS, G.FS_H, false), triple(G.FS.x + G.FS.w / 2, G.FS.y + G.FS.d / 2, G.FS_H),
    cabinet(G.GCS, G.GCS_H, true), triple(G.GCS.x + G.GCS.w / 2, G.GCS.y + G.GCS.d / 2, G.GCS_H + 1.6),
    T.knob(G.KNOB),
    `<path data-pointer class="iso-line" data-tone="hi" d="${T.needle(G.KNOB[0], G.KNOB[1], 12, 0, 6.4, 0)}" data-free="end" style="stroke-width:1"/>`,
  ],
});

const live = `
const P = ${JSON.stringify(P)}, FROM = ${T.FROM}, SPAN = ${T.SPAN};
const G = ${JSON.stringify(G)};
const stage = document.querySelector(".iso-stage"), svg = stage.querySelector("svg"), readout = document.querySelector("[data-readout]");
const $ = (s) => svg.querySelector(s);
const ssdEl = $("[data-ssd]"), pdc = [0, 1].map((i) => $('[data-pdc="' + i + '"]')), lampEl = [0, 1, 2].map((i) => $('[data-lamp="' + i + '"]')), ptrEl = $("[data-pointer]");
// le modèle : l’état de la VM 1 et du disque persistant, et ce qu’il advient de chaque stockage
const STATES = [
  { name: "tout tourne", vm1: true, ssd: 1, pd: 0, say: "SSD local, disque, Filestore, Cloud Storage : données présentes" },
  { name: "VM 1 arrêtée", vm1: false, ssd: 0, pd: 0, say: "SSD local : données perdues · disque persistant : intact" },
  { name: "disque rattaché à la VM 2", vm1: false, ssd: 0, pd: 1, say: "le disque persistant passe à une autre VM" },
  { name: "VM 1 redémarrée", vm1: true, ssd: 0, pd: 1, say: "SSD local vide · Filestore et Cloud Storage partagés par les trois VM" },
];
const st = { s: 0, ssd: 1, touring: !still.matches, clock: 0 };
let idle = 0;
function step(dt) {
  if (st.touring) { st.clock += dt; const n = Math.floor(st.clock / 4) % 4; if (n !== st.s) { st.s = n; if (n === 0) st.ssd = 1; } }
  const S = STATES[st.s];
  st.ssd = still.matches ? S.ssd : S.ssd ? Math.min(1, st.ssd + dt * 3) : Math.max(0, st.ssd - dt * 1.5);
  draw();
}
function draw() {
  const S = STATES[st.s];
  ssdEl.setAttribute("opacity", st.ssd.toFixed(2));
  pdc[0].style.display = S.pd === 0 ? "" : "none"; pdc[1].style.display = S.pd === 1 ? "" : "none";
  lampEl.forEach((el, i) => { const t = i === 0 && !S.vm1 ? "lo" : "hi"; if (el.getAttribute("data-tone") !== t) el.setAttribute("data-tone", t); });
  ptrEl.setAttribute("d", needleAt(G.KNOB[0], G.KNOB[1], 12, st.s / 3, 6.4, 0));
  const text = (st.s + 1) + "/4 · " + S.name + " · " + S.say;
  if (readout.textContent !== text) readout.textContent = text;
}
const go = runLoop(stage, step);
const pick = (n) => { st.touring = false; st.s = n; if (n === 0) st.ssd = Math.max(st.ssd, 0); clearTimeout(idle); idle = setTimeout(() => { st.touring = !still.matches; st.clock = n * 4; go(); }, 9000); stage.setAttribute("aria-valuenow", String(n)); stage.setAttribute("aria-valuetext", STATES[n].name); go(); };
stage.addEventListener("pointermove", (ev) => { const b = svg.getBoundingClientRect(); const n = Math.round(clamp(((ev.clientX - b.left) / b.width - 0.15) / 0.7, 0, 1) * 3); if (n !== st.s || st.touring) pick(n); });
stage.addEventListener("keydown", (ev) => {
  if (ev.key === "ArrowRight" || ev.key === "ArrowUp") { ev.preventDefault(); pick(Math.min(3, st.s + 1)); }
  else if (ev.key === "ArrowLeft" || ev.key === "ArrowDown") { ev.preventDefault(); pick(Math.max(0, st.s - 1)); }
});
draw();
`;

writePage({
  out: join(HERE, "../../../sections/s1/stockage/figure"),
  title: "Bloc, fichier, objet",
  hint: "Survolez : étape",
  readout: "1/4 · tout tourne · SSD local, disque, Filestore, Cloud Storage : données présentes",
  keys: [
    { mark: "raised", label: "Blocs : les données. VM 1 à 3 au fond (un à trois points) ; SSD local sur la VM 1, disque persistant devant elle" },
    { mark: "edge", label: "Câbles pleins : partage Filestore (NFS) ; pointillés : appels d’API vers Cloud Storage" },
    { mark: "lit", label: "Voyants : VM en marche" },
  ],
  caption: "Bloc : le SSD local est collé à la machine et ses données disparaissent quand la VM s’arrête ; le disque persistant est un disque réseau durable, attaché en écriture à une seule VM à la fois, qu’on peut détacher et rattacher ailleurs. Fichier : Filestore offre un partage NFS que les trois VM montent ensemble. Objet : Cloud Storage se lit et s’écrit par API, depuis n’importe où, sans être un système de fichiers. Quatre étapes : la VM 1 s’arrête, son disque passe à la VM 2, puis elle redémarre avec un SSD local vide.",
  svg,
  css: `.st-lamp circle{transition:opacity .3s}.st-lamp[data-tone="hi"] circle{fill:var(--anatomy-lit)}.st-lamp[data-tone="lo"] circle{opacity:.2}`,
  live,
  aria: `role="slider" aria-label="Étape : flèches pour changer" aria-valuemin="0" aria-valuemax="3" aria-valuenow="0" aria-valuetext="tout tourne"`,
});
