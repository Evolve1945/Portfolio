// Writes jobs.json: the jammer opening while the camera rises around it. Run: node jobs.mjs [number of frames]
import { writeFileSync } from "node:fs";
const N = +process.argv[2] || 40, e = (t) => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t, J = [];
for (let i = 0; i < N; i++) {
  const t = i / (N - 1), k = e(t), a = mix(-2.62, -1.98, k), h = mix(0.62, 1.42, k), d = 3.1;   // turn, height, distance
  J.push({ name: "f" + String(i).padStart(2, "0"), scene: 0, w: 1280, h: 860, spp: 1100, cam: [d * Math.cos(a), h, d * Math.sin(a)], tgt: [0, mix(0.0, 0.17, k), 0], fov: mix(6.3, 5.5, k), fold: 1 - e(Math.min(1, Math.max(0, (t - 0.12) / 0.76))), seed: i + 2 });
}
writeFileSync(new URL("jobs.json", import.meta.url), JSON.stringify(J));
