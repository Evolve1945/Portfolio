"""Turn the linear renders in raw/ into the page's images. Run: python design/render/grade.py
hero and ledge: one picture per palette and theme (the sky takes the palette's colour, the subject keeps its own
materials with a light tint). sheet and deploy: cut-outs with a soft shadow, in WebP with transparency."""
import json, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import cv2, numpy as np

HERE = Path(__file__).resolve().parent
RAW, OUT = HERE / "raw", HERE.parent / "mockups/06-mute-palettes/img"
OUT.mkdir(parents=True, exist_ok=True)
PAL = json.loads((HERE.parent / "palettes/mute-10.json").read_text(encoding="utf-8"))
LUM = np.array([.2126, .7152, .0722], np.float32)

def load(name):
    m = json.loads((RAW / f"{name}.json").read_text())
    return np.fromfile(RAW / f"{name}.f32", np.float32).reshape(m["h"], m["w"], 4)[::-1].copy()

def tone(x, ev=1.0):
    x = x * ev
    return np.clip(np.clip((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0, 1) ** (1 / 2.2), 0, 1).astype(np.float32)

def denoise(img, h):
    u = (img[:, :, ::-1] * 255).round().astype(np.uint8)
    return cv2.fastNlMeansDenoisingColored(u, None, h, h, 5, 13)[:, :, ::-1].astype(np.float32) / 255

def rgb(h): return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255
def mix(a, b, t): return a + (b - a) * t
def step(x, a, b): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

def scene(name, ev, h):
    a = load(name); img = denoise(tone(a[:, :, :3], ev), h)
    return img, np.clip(a[:, :, 3], 0, 1)

def grade(img, al, pal, light, grain):
    bg, su, ink, mu, ac = map(rgb, pal); one = np.ones(3, np.float32)
    y = (img @ LUM)[..., None]; sky = 1 - step(al, .0, .7)[..., None]
    hi, lo = img.max(2), img.min(2); sat = (hi - lo) / np.maximum(hi, .04)
    keep = (step(sat, .26, .50) * (img[:, :, 1] > img[:, :, 2]) * (al > .55))[..., None]    # gold, screen, rust
    screen = keep * (img[:, :, 1] > img[:, :, 0] * 1.04)[..., None] * (hi > .45)[..., None]
    k = np.clip((y - .05) / .90, 0, 1); k = k ** 1.42 * 1.08 if not light else k ** 1.05 * 1.12; k = np.clip(k, 0, 1)
    a, b, c = (mix(ink, bg * 0, .25), mix(ink, mu, .75), mix(su, one, .4)) if light else (bg * .35, mix(bg, mu, .55), mix(ink, one, .25))
    ramp = np.where(k < .5, mix(a, b, np.clip(k * 2, 0, 1)), mix(b, c, np.clip(k * 2 - 1, 0, 1)))
    own = img * k / np.maximum(y, .03)                   # the material's own colour at the new brightness
    body = mix(mix(own, ramp, .60), np.clip(own * 1.25, 0, 1), keep)
    body = mix(body, rgb("#80ce39") * np.clip(y * 1.45, .25, 1.12), screen)
    m = (al < .02).astype(np.float32); r = y.shape[1] / 90    # smooth the sky alone, so its edges stay clean
    ys = (cv2.GaussianBlur(y[..., 0] * m, (0, 0), r) / np.maximum(cv2.GaussianBlur(m, (0, 0), r), 1e-4))[..., None]
    p5, p95 = np.percentile(ys[m > 0], (2, 98)); c01 = np.clip((ys - p5) / max(p95 - p5, 1e-3), 0, 1)
    deep, pale = (mix(ac, su, .42), mix(su, one, .25)) if light else (mix(ac, bg, .34), mix(ac, ink, .42))
    out = mix(body, mix(deep, pale, c01), sky)
    g = np.random.default_rng(7).normal(0, 1, y.shape).astype(np.float32); g = .6 * g + .8 * cv2.GaussianBlur(g, (0, 0), .9)[..., None]
    return np.clip(out + g * grain, 0, 1)

def save(path, img, q=82): cv2.imwrite(str(path), (img[:, :, ::-1] * 255).round().astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, q])

def cutout(name, q=84):
    a = load(name); img = denoise(tone(a[:, :, :3], 1.3), 3); al = np.clip(a[:, :, 3], 0, 1)
    floor = np.median(img[:40, :, :] @ LUM)              # the empty studio floor
    sub = step(al, .52, .74); sh = np.clip(1 - (img @ LUM) / floor, 0, 1) * (1 - sub) * 1.0; sh[sh < .03] = 0
    y = (img @ LUM)[..., None]; img = np.clip(img * np.clip((y - .07) / .86, 0, 1) ** 1.35 * 1.12 / np.maximum(y, .03), 0, 1)
    alpha = np.clip(sub + sh * .85, 0, 1); col = img * sub[..., None]
    col = np.where(alpha[..., None] > 1e-3, col / np.maximum(alpha[..., None], 1e-3), 0)
    bgra = np.dstack([np.clip(col, 0, 1)[:, :, ::-1], alpha])
    cv2.imwrite(str(OUT / f"{name}.webp"), (bgra * 255).round().astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, q])

if __name__ == "__main__":
    want = sys.argv[1:] or ["hero", "ledge", "sheet", "deploy"]; jobs = []
    for name, ev, h, w, grain in (("hero", 1.05, 4, 1920, .034), ("ledge", 1.25, 4, 1000, .022)):
        if name in want:
            img, al = scene(name, ev, h)
            if img.shape[1] != w:
                size = (w, round(img.shape[0] * w / img.shape[1])); img, al = (cv2.resize(v, size, interpolation=cv2.INTER_AREA) for v in (img, al))
            jobs += [(OUT / f"{name}-{p['n']}-{t}.jpg", img, al, p[t], t == "light", grain) for p in PAL for t in ("dark", "light")]
    with ThreadPoolExecutor(6) as ex:
        list(ex.map(lambda j: save(j[0], grade(*j[1:])), jobs))
        names = [f.stem for f in RAW.glob("*.f32") if (f.stem == "sheet" and "sheet" in want) or (f.stem.startswith("deploy") and "deploy" in want)]
        list(ex.map(cutout, names))
    files = list(OUT.iterdir()); print(f"{len(jobs)} graded pictures, {len(names)} cut-outs; {len(files)} files, {sum(f.stat().st_size for f in files) / 1e6:.1f} MB in {OUT.name}/")
