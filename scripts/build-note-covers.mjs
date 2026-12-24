// Draws the covers of the notes page: one isometric scene per type of note, four variations
// each and one set per theme, in the flat colours of the site. Run: node scripts/build-note-covers.mjs
import { mkdirSync, writeFileSync } from "node:fs";

const W = 800;
const H = 416;
const DARK = { deep: "#3f3063", night: "#4b3b76", card: "#62509c", plum: "#7360b8", rose: "#a08fd0", mauve: "#cdc0e6", bone: "#f5f2f9", brass: "#e6c48f", brassDark: "#b08d57", brassMid: "#cba870" };
const LIGHT = { deep: "#f1edf7", night: "#dfd6ee", card: "#b5a4d6", plum: "#cbbde6", rose: "#9f8bc8", mauve: "#e6def3", bone: "#ffffff", brass: "#7a4fc0", brassDark: "#4f2f86", brassMid: "#643da5" };
let C = DARK;
const VARIANTS = 4;

function random(seed) {
  let a = seed * 7919 + 13;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A small isometric drawing board: x goes down-right, y down-left, z up. */
function board(bg, scale, ox = W / 2, oy = 60) {
  const out = [];
  const at = (x, y, z = 0) => [ox + (x - y) * 0.866 * scale, oy + (x + y) * 0.5 * scale - z * scale];
  const str = (pts) => pts.map((p) => at(...p).map((v) => v.toFixed(1)).join(" ")).join("L");
  const api = {
    face: (pts, fill) => out.push(`<path fill="${fill}" d="M${str(pts)}z"/>`),
    line: (pts, stroke, width = 2) => out.push(`<path fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round" d="M${str(pts)}"/>`),
    flat: (x, y, w, d, fill, z = 0) => api.face([[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]], fill),
    box: (x, y, w, d, h, [top, left, right], z = 0) => {
      const t = z + h;
      api.face([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, t], [x, y + d, t]], left);
      api.face([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, t], [x + w, y, t]], right);
      api.flat(x, y, w, d, top, t);
    },
    ring: (x, y, r, stroke, width) => api.line([[x - r, y - r], [x + r, y - r], [x + r, y + r], [x - r, y + r], [x - r, y - r]], stroke, width),
    svg: () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"><path fill="${bg}" d="M0 0h${W}v${H}H0z"/>${out.join("")}</svg>\n`,
  };
  return api;
}

const brass = () => [C.brass, C.brassDark, C.brassMid];
const grid = (n, fn) => {
  for (let s = 0; s <= 2 * (n - 1); s++) for (let x = Math.max(0, s - n + 1); x <= Math.min(s, n - 1); x++) fn(x, s - x);
};

const scenes = {
  // Agents on a floor, linked to the one that gives the orders.
  agents(v, r) {
    const b = board(C.deep, 58, 400, -70);
    const hub = [[4, 4], [5, 3], [3, 5], [5, 5]][v];
    const on = new Set();
    grid(9, (x, y) => { if ((x + y) % 2 === 0 && r() > 0.3) on.add(`${x},${y}`); b.flat(x + 0.04, y + 0.04, 0.92, 0.92, C.night); });
    for (const k of on) {
      const [x, y] = k.split(",").map(Number);
      if (Math.abs(x - hub[0]) + Math.abs(y - hub[1]) <= 4) b.line([[x + 0.5, y + 0.5], [hub[0] + 0.5, y + 0.5], [hub[0] + 0.5, hub[1] + 0.5]], C.rose, 2.5);
    }
    grid(9, (x, y) => {
      if (x === hub[0] && y === hub[1]) b.box(x + 0.14, y + 0.14, 0.72, 0.72, 0.85, brass());
      else if (on.has(`${x},${y}`)) b.box(x + 0.22, y + 0.22, 0.56, 0.56, 0.32, x + y > 8 ? [C.mauve, C.plum, C.rose] : [C.plum, C.night, C.card]);
    });
    return b.svg();
  },
  // Piles of written pages; one page is being pulled out.
  memory(v, r) {
    const b = board(C.plum, 74, 400, 66);
    const pick = [[1, 2], [2, 1], [2, 2], [1, 1]][v];
    grid(4, (x, y) => {
      const n = 2 + Math.floor(r() * 6);
      const px = x * 1.35 - 0.6;
      const py = y * 1.35 - 0.6;
      for (let i = 0; i < n; i++) b.box(px, py, 1.05, 1.05, 0.1, i % 2 ? [C.mauve, C.night, C.card] : [C.rose, C.night, C.card], i * 0.16);
      const z = n * 0.16;
      if (x === pick[0] && y === pick[1]) b.box(px, py, 1.05, 1.05, 0.1, brass(), z + 0.5);
      else {
        b.box(px, py, 1.05, 1.05, 0.1, [C.bone, C.night, C.card], z);
        for (let i = 0; i < 4; i++) b.line([[px + 0.18, py + 0.24 + i * 0.19, z + 0.1], [px + 0.5 + r() * 0.38, py + 0.24 + i * 0.19, z + 0.1]], C.rose, 3);
      }
    });
    return b.svg();
  },
  // The jammer: signals stop at the ring around the device.
  reliability(v, r) {
    const b = board(C.deep, 78, 400, -140);
    const [cx, cy] = [[4.5, 4.5], [5.2, 3.8], [3.8, 5.2], [5, 5]][v];
    for (let i = 5; i >= 1; i--) b.ring(cx, cy, i * 0.92, [C.brass, C.mauve, C.rose, C.plum, C.card][i - 1], i === 1 ? 8 : 5);
    for (let i = 0; i < 9; i++) {
      const side = i % 2;
      const o = -3.2 + r() * 6.4;
      const near = 1.5 + r() * 0.9;
      const p = (d) => (side ? [cx + o * 0.5, cy + d] : [cx + d, cy + o * 0.5]);
      const s = i % 4 < 2 ? 1 : -1;
      b.line([p(s * 6.5), p(s * near)], C.rose, 4);
      const [ex, ey] = p(s * near);
      b.flat(ex - 0.13, ey - 0.13, 0.26, 0.26, C.bone);
    }
    b.box(cx - 0.55, cy - 0.55, 1.1, 1.1, 0.8, [C.card, C.night, C.plum]);
    b.box(cx - 0.3, cy - 0.3, 0.6, 0.6, 0.18, brass(), 0.8);
    return b.svg();
  },
  // Columns of different heights: what each model costs.
  models(v, r) {
    const b = board(C.mauve, 56, 400, 72);
    const pick = [[3, 4], [4, 3], [2, 4], [4, 2]][v];
    grid(7, (x, y) => {
      const h = 0.15 + (r() ** 2) * 2.1;
      const special = x === pick[0] && y === pick[1];
      b.box(x + 0.1 - 0.5, y + 0.1 - 0.5, 0.8, 0.8, special ? 1.9 : h, special ? brass() : h > 0.9 ? [C.bone, C.plum, C.rose] : [C.plum, C.night, C.card]);
    });
    return b.svg();
  },
  // Screens laid side by side.
  interface(v, r) {
    const b = board(C.deep, 100, 400, -130 + v * 14);
    for (let col = 0; col < 3; col++) for (let row = 0; row < 3; row++) {
      const x = col * 2.3 - 0.3;
      const y = row * 1.75 + (col % 2) * 0.5 - 0.4;
      const main = col === 1 && row === (v % 2) + 1;
      b.flat(x, y, 2.15, 1.6, main ? C.bone : [C.mauve, C.rose, C.plum][(col + row + v) % 3]);
      const ink = main ? C.rose : C.card;
      b.flat(x, y, 0.42, 1.6, main ? C.mauve : C.card);
      for (let i = 0; i < 3; i++) b.flat(x + 0.56 + i * 0.52, y + 0.16, 0.42, 0.34, main && i === v % 3 ? C.brass : ink);
      if ((col + row + v) % 2) {
        const pts = Array.from({ length: 7 }, (_, i) => [x + 0.58 + i * 0.23, y + 0.85 + r() * 0.5]);
        b.line(pts, main ? C.plum : C.bone, 4);
      } else for (let i = 0; i < 4; i++) b.line([[x + 0.6, y + 0.74 + i * 0.2], [x + 1.1 + r() * 0.85, y + 0.74 + i * 0.2]], ink, 5);
    }
    return b.svg();
  },
  // Messages standing in rows, one of them unread.
  messages(v, r) {
    const b = board(C.plum, 70, 400, 10);
    const pick = [[2, 2], [1, 3], [3, 1], [2, 1]][v];
    grid(5, (x, y) => {
      const special = x === pick[0] && y === pick[1];
      if (!special && r() < 0.22) return;
      const px = x * 1.3 - 0.5;
      const py = y * 1.3 - 0.5;
      const [top, ink] = special ? [C.brass, C.night] : (x + y) % 2 ? [C.bone, C.plum] : [C.mauve, C.night];
      const z = special ? 0.55 : 0;
      b.box(px, py, 1.05, 0.72, 0.14, [top, C.night, C.card], z);
      b.face([[px + 0.16, py + 0.72, z + 0.14], [px + 0.42, py + 0.72, z + 0.14], [px + 0.16, py + 1.0, z + 0.14]], top);
      b.line([[px + 0.18, py + 0.26, z + 0.14], [px + 0.84, py + 0.26, z + 0.14]], ink, 4);
      b.line([[px + 0.18, py + 0.48, z + 0.14], [px + 0.4 + r() * 0.3, py + 0.48, z + 0.14]], ink, 4);
    });
    return b.svg();
  },
  // Blocks that plug into a base; one is on its way in.
  tools(v, r) {
    const b = board(C.mauve, 78, 400, 62);
    const pick = [[2, 1], [1, 2], [2, 2], [1, 1]][v];
    b.box(-0.35, -0.35, 4.7, 4.7, 0.2, [C.rose, C.plum, C.card], -0.2);
    grid(4, (x, y) => {
      const special = x === pick[0] && y === pick[1];
      b.flat(x + 0.12, y + 0.12, 0.76, 0.76, C.plum);
      if (!special && r() < 0.28) return;
      const z = special ? 0.85 : 0;
      const col = special ? brass() : r() < 0.4 ? [C.bone, C.rose, C.mauve] : [C.plum, C.night, C.card];
      b.box(x + 0.12, y + 0.12, 0.76, 0.76, 0.5, col, z);
      b.box(x + 0.34, y + 0.34, 0.32, 0.32, 0.12, col, z + 0.5);
    });
    return b.svg();
  },
  // Sheets with their boxes ticked.
  quality(v, r) {
    const b = board(C.night, 92, 400, -100);
    for (let col = 0; col < 4; col++) for (let row = 0; row < 3; row++) {
      const x = col * 1.7 - 0.6;
      const y = row * 2.1 - 0.5 + (col % 2) * 0.6;
      const main = col === 1 + (v % 2) && row === 1;
      b.box(x, y, 1.5, 1.9, 0.08, [main ? C.bone : (col + row) % 2 ? C.plum : C.rose, C.deep, C.card]);
      for (let i = 0; i < 4; i++) {
        const ly = y + 0.3 + i * 0.4;
        const hot = main && i === (v + 1) % 4;
        b.flat(x + 0.16, ly - 0.1, 0.24, 0.24, hot ? C.brass : main ? C.mauve : C.card, 0.08);
        if (hot || r() > 0.35) b.line([[x + 0.2, ly + 0.02, 0.08], [x + 0.27, ly + 0.09, 0.08], [x + 0.37, ly - 0.06, 0.08]], hot ? C.night : main ? C.night : C.bone, 3);
        b.line([[x + 0.54, ly + 0.02, 0.08], [x + 0.9 + r() * 0.45, ly + 0.02, 0.08]], main ? C.rose : C.card, 5);
      }
    }
    return b.svg();
  },
};

let bytes = 0;
for (const [folder, colors] of [["../public/notes/", DARK], ["../public/notes/light/", LIGHT]]) {
  C = colors;
  const dir = new URL(folder, import.meta.url);
  mkdirSync(dir, { recursive: true });
  for (const [i, [type, draw]] of Object.entries(scenes).entries())
    for (let v = 0; v < VARIANTS; v++) {
      const svg = draw(v, random(i * 31 + v + 1));
      bytes += svg.length;
      writeFileSync(new URL(`${type}-${v + 1}.svg`, dir), svg);
    }
}
console.log(`${Object.keys(scenes).length * VARIANTS * 2} covers, ${Math.round(bytes / 1024)} kB in total`);
