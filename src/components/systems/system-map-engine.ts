// The network of the home page. It moves like SystemCanvas did: free drift, links by
// distance, dots that answer the pointer. On top of it runs a short story, which is what
// Ecosystem's circuit breaker does: an agent fails, its errors reach its neighbours, the
// jammer cuts it off, the others keep working, it answers again.
//
// React renders the elements once; this engine only moves them and changes their text.

export interface MapCopy {
  roles: string[];
  names: string[];
  about: string;
  pause: string;
  play: string;
  nobody: string;
  /** `{agent}` is replaced by the agent's name. */
  failing: string;
  silenced: string;
  back: string;
  placed: string;
}

export interface MapElements {
  map: HTMLElement;
  canvas: HTMLCanvasElement;
  title: HTMLElement;
  caption: HTMLElement;
  status: HTMLElement;
  about: HTMLElement;
  hint: HTMLElement;
  jammer: HTMLButtonElement;
  pause: HTMLButtonElement;
  silence: HTMLButtonElement;
  close: HTMLButtonElement;
  nodes: HTMLButtonElement[];
}

type Step = "talk" | "fail" | "mute" | "back";
interface Agent { name: string; x: number; y: number; vx: number; vy: number; hitAt: number; focus: number }
interface Signal { from: number; to: number; t: number; bad?: boolean }

const FRAMES = 10; // the picture has 11 frames, antennas down to antennas up
const HOME = { x: 0.86, y: 0.9 }; // where the jammer waits
const FIRST_TO_FAIL = "researcher"; // the agent with the most errors on the real dashboard
const PLACED_FOR = 9000; // ms before the story goes on after the visitor's turn

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const pickOne = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];

export function startSystemMap(el: MapElements, copy: MapCopy): () => void {
  const g = el.canvas.getContext("2d");
  if (!g) return () => {};

  const css = getComputedStyle(document.documentElement);
  const color = (name: string) => css.getPropertyValue(name).trim();
  let INK = "", UNDER = "", SIGNAL = "", ERROR = "";
  const readColors = () => {
    INK = color("--map-ink"); UNDER = color("--map-under"); SIGNAL = color("--map-signal"); ERROR = color("--map-error");
  };
  readColors();
  const FONT = `${css.getPropertyValue("--font-plex-mono").trim() || "monospace"}, monospace`;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const events = new AbortController();
  const on = { signal: events.signal };

  const agents: Agent[] = copy.names.map((name) => ({
    name, x: 0.24 + Math.random() * 0.7, y: 0.17 + Math.random() * 0.76,
    vx: (Math.random() - 0.5) * 0.0007, vy: (Math.random() - 0.5) * 0.0007, hitAt: -Infinity, focus: 0,
  }));
  const jammer = { ...HOME, open: 0, target: 0, held: false };
  const story = { agent: Math.max(0, copy.names.indexOf(FIRST_TO_FAIL)), step: "talk" as Step, since: 0, placedAt: null as number | null, only: -1 };
  let signals: Signal[] = [];
  let width = 1, height = 1, floor = 1, range = 1, roof = 0.14;
  let pointer = { x: -9999, y: -9999 };
  let hovered = -1, selected = -1;
  let running = !still, visible = true, clock = 0, last = 0, spin = 0, lastBad = 0, lastGood = 0, frame = 0;
  let sentence = "";
  agents[story.agent].x = 0.6;
  agents[story.agent].y = 0.4;

  /* ---------- geometry ---------- */
  const at = (a: Agent) => [a.x * width, a.y * floor] as const;
  const toJammer = (a: Agent) => Math.hypot((a.x - jammer.x) * width, (a.y - jammer.y) * floor);
  const inZone = (a: Agent) => jammer.open > 0.05 && toJammer(a) < range * jammer.open;
  // The one agent that is cut off: the failing one in the story, or the one the visitor chose to silence.
  // -1 when the visitor placed the jammer by hand: then everyone in range is cut off.
  const target = () => (story.placedAt === null ? story.agent : story.only);
  const isCut = (a: Agent) => inZone(a) && (target() < 0 || a === agents[target()]);
  const reach = () => Math.min(width, floor) * 0.34;
  const neighbours = (i: number) =>
    agents
      .map((b, j) => ({ j, d: Math.hypot((b.x - agents[i].x) * width, (b.y - agents[i].y) * floor) }))
      .filter(({ j, d }) => j !== i && d < reach() && !isCut(agents[j]))
      .map(({ j }) => j);

  const keepJammerInside = () => {
    const w = el.jammer.offsetWidth / 2 / width, h = el.jammer.offsetHeight / 2 / floor;
    jammer.x = clamp(jammer.x, w + (width > 620 ? 0.13 : 0), 1 - w);
    jammer.y = clamp(jammer.y, h, 1 - h);
  };
  const under = (a: Agent) => Math.min(0.86, a.y + (range * 0.5) / floor); // leaves the name readable
  const position = () => {
    el.jammer.style.transform = `translate(${jammer.x * width - el.jammer.offsetWidth / 2}px, ${jammer.y * floor - el.jammer.offsetHeight / 2}px)`;
    el.jammer.style.backgroundPosition = `${Math.round(jammer.open * FRAMES) * (100 / FRAMES)}% 0`;
    const chosen = selected >= 0 ? selected : hovered;
    const hides = chosen >= 0 && jammer.open < 0.05 && !jammer.held &&
      Math.abs(agents[chosen].x - jammer.x) * width < el.jammer.offsetWidth * 1.35 &&
      Math.abs(agents[chosen].y - jammer.y) * floor < el.jammer.offsetHeight * 0.75;
    el.jammer.style.opacity = hides ? "0.25" : "1";
    el.nodes.forEach((b, i) => { b.style.transform = `translate(${agents[i].x * width}px, ${agents[i].y * floor}px)`; });
  };

  /* ---------- words ---------- */
  const say = (template: string, agent: string) => {
    sentence = template.replace("{agent}", agent);
    if (selected < 0 && el.status.textContent !== sentence) el.status.textContent = sentence;
  };
  const sayPlaced = () =>
    story.only >= 0
      ? say(copy.silenced, agents[story.only].name)
      : say(copy.placed, agents.filter((a) => toJammer(a) < range).map((a) => a.name).join(", ") || copy.nobody);
  const select = (i: number) => {
    if (selected >= 0) el.nodes[selected].setAttribute("aria-pressed", "false");
    selected = i;
    const chosen = i >= 0;
    if (chosen) el.nodes[i].setAttribute("aria-pressed", "true");
    el.status.textContent = chosen ? agents[i].name : sentence;
    el.about.textContent = chosen ? copy.roles[i] : copy.about;
    el.hint.hidden = chosen;
    el.silence.hidden = el.close.hidden = !chosen;
    if (!running) paint();
  };

  /* ---------- drawing ---------- */
  const drawZone = () => { // a circle made of straight rows
    const r = range * jammer.open, row = Math.max(10, Math.round(range / 6));
    const cx = Math.round(jammer.x * width), cy = Math.round(jammer.y * floor);
    g.fillStyle = INK;
    g.beginPath();
    for (let y = -Math.ceil(r / row); y < r / row; y++) {
      const mid = (y + 0.5) * row, x = Math.round(Math.sqrt(Math.max(0, r * r - mid * mid)));
      if (x) g.rect(cx - x, cy + y * row, 2 * x, row + 0.5);
    }
    g.fill();
  };
  const drawName = (a: Agent, strong: boolean) => {
    const [x, y] = at(a), size = clamp(width / 46, 12, 15) * (strong ? 1.12 : 1);
    g.font = `${strong ? 600 : 500} ${size}px ${FONT}`;
    const w = g.measureText(a.name).width;
    const left = x + 14 + w > width - 10 ? x - 14 - w : x + 13;
    if (isCut(a)) { // a light plate keeps the dark name readable where it leaves the light zone
      g.fillStyle = INK;
      g.beginPath(); g.roundRect(left - 4, y - size * 0.8, w + 8, size * 1.6, 4); g.fill();
      g.fillStyle = UNDER;
    }
    g.fillText(a.name, left, y);
  };
  const drawPlate = (a: Agent, background: string, progress: number) => {
    const [x, y] = at(a), size = clamp(width / 42, 14, 17);
    g.font = `600 ${size}px ${FONT}`;
    const w = g.measureText(a.name).width + 18, left = x + 26 + w > width - 8 ? x - 26 - w : x + 26;
    g.fillStyle = background;
    g.beginPath(); g.roundRect(left, y - size * 0.95, w * progress, size * 1.9, 6); g.fill();
    if (progress > 0.6) { g.fillStyle = UNDER; g.fillText(a.name, left + 9, y + 1); }
  };
  const drawLinks = (cut: boolean[]) => {
    const max = reach();
    for (let i = 0; i < agents.length; i++) for (let j = i + 1; j < agents.length; j++) {
      if (cut[i] || cut[j]) continue;
      const [ax, ay] = at(agents[i]), [bx, by] = at(agents[j]), d = Math.hypot(ax - bx, ay - by);
      if (d >= max) continue;
      const lit = [i, j].some((n) => n === hovered || n === selected), near = 1 - d / max;
      g.strokeStyle = lit ? SIGNAL : INK;
      g.lineWidth = lit ? 2 : 1.2;
      g.globalAlpha = lit ? 0.5 + 0.5 * near : near * 0.6;
      g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke();
    }
    g.globalAlpha = 1;
  };
  const drawAgent = (a: Agent, i: number, cut: boolean) => {
    const [x0, y] = at(a), failing = i === story.agent && story.step === "fail";
    const sinceHit = clock - a.hitAt, shaken = sinceHit < 700;
    const x = shaken ? x0 + Math.sin(clock * 0.09) * 3 * (1 - sinceHit / 700) : x0;
    const gap = Math.hypot(x - pointer.x, y - pointer.y), near = gap < 110 && hovered < 0;
    if (near && !cut) {
      g.globalAlpha = (1 - gap / 110) * 0.9;
      g.strokeStyle = INK; g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(x, y); g.lineTo(pointer.x, pointer.y); g.stroke();
      g.globalAlpha = 1;
    }
    g.beginPath();
    if (cut) {
      g.strokeStyle = UNDER; g.lineWidth = 1.5; g.globalAlpha = 0.6;
      g.arc(x, y, 4, 0, Math.PI * 2); g.stroke();
      g.globalAlpha = 1;
    } else {
      g.fillStyle = failing || shaken ? ERROR : INK;
      g.arc(x, y, (failing ? 9 + Math.sin(clock * 0.012) * 2 : shaken || near ? 5.5 : 4) + a.focus * 4, 0, Math.PI * 2);
      g.fill();
    }
    if (a.focus > 0.01) { // pointed at: the ring opens and turns; selected: it closes
      const r = 8 + a.focus * 11;
      g.strokeStyle = cut ? UNDER : SIGNAL; g.lineWidth = 3;
      if (i === selected) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke(); }
      else for (let part = 0; part < 3; part++) {
        const from = spin + (part * Math.PI * 2) / 3;
        g.beginPath(); g.arc(x, y, r, from, from + 1.25 * a.focus + 0.1); g.stroke();
      }
      return;
    }
    if (failing) return; // its name is drawn last, on a plate
    g.fillStyle = inZone(a) ? UNDER : INK;
    if (i === story.agent && story.step !== "talk") drawName(a, true);
    else if (near || (cut && story.placedAt !== null)) drawName(a, false);
  };
  const draw = () => {
    g.clearRect(0, 0, width, height);
    const cut = agents.map(isCut);
    if (jammer.open > 0.02) drawZone();
    drawLinks(cut);
    for (const s of signals) {
      const [ax, ay] = at(agents[s.from]), [bx, by] = at(agents[s.to]), half = s.bad ? 5.5 : 3.5;
      g.fillStyle = s.bad ? ERROR : SIGNAL;
      g.beginPath(); g.roundRect(ax + (bx - ax) * s.t - half, ay + (by - ay) * s.t - half, 2 * half, 2 * half, half * 0.45); g.fill();
    }
    g.textBaseline = "middle";
    agents.forEach((a, i) => drawAgent(a, i, cut[i]));
    if (story.step === "fail" && story.agent !== selected && story.agent !== hovered) drawPlate(agents[story.agent], ERROR, 1);
    if (selected >= 0) drawPlate(agents[selected], SIGNAL, 1);
    if (hovered >= 0 && hovered !== selected) drawPlate(agents[hovered], SIGNAL, Math.min(1, agents[hovered].focus));
  };

  /* ---------- movement ---------- */
  const ease = (dt: number) => {
    spin += dt * 0.0022;
    agents.forEach((a, i) => { a.focus += ((i === hovered || i === selected ? 1 : 0) - a.focus) * Math.min(1, dt / 70); });
  };
  const makeRoom = (a: Agent, strength: number) => { // healthy agents leave the zone
    const dx = (a.x - jammer.x) * width, dy = (a.y - jammer.y) * floor, d = Math.hypot(dx, dy) || 1, far = range * 1.16;
    if (d < far) { const push = (strength * (far - d)) / d; a.x += (dx * push) / width; a.y += (dy * push) / floor; }
  };
  const drift = (a: Agent, i: number, k: number) => {
    const frozen = i === hovered || i === selected; // a chosen agent holds still, the others go on
    const pace = frozen ? 0 : i === story.only || (i === story.agent && story.step !== "talk") ? 0.15 : 1;
    a.x += a.vx * k * pace;
    a.y += a.vy * k * pace;
    if (jammer.target && target() >= 0 && i !== target() && !frozen) makeRoom(a, Math.min(1, 0.09 * k));
    const left = width > 620 ? (a.y > 0.4 && a.y < 0.66 ? 0.24 : 0.2) : 0.05; // the panel's stepped side
    if (a.x < left) { a.x = left; a.vx = Math.abs(a.vx); }
    if (a.x > 0.97) { a.x = 0.97; a.vx = -Math.abs(a.vx); }
    if (a.y < roof) { a.y = roof; a.vy = Math.abs(a.vy); }
    if (a.y > 0.95) { a.y = 0.95; a.vy = -Math.abs(a.vy); }
  };
  const send = (dt: number) => {
    signals = signals.filter((s) => {
      s.t += dt / (s.bad ? 850 : 1100);
      if (isCut(agents[s.from]) || isCut(agents[s.to])) return false;
      if (s.t >= 1 && s.bad) agents[s.to].hitAt = clock;
      return s.t < 1;
    });
    const failing = story.step === "fail" ? story.agent : -1;
    if (clock - lastGood > 260) {
      lastGood = clock;
      const from = Math.floor(Math.random() * agents.length), to = neighbours(from);
      if (to.length && from !== failing && !isCut(agents[from])) signals.push({ from, to: pickOne(to), t: 0 });
    }
    if (failing >= 0 && clock - lastBad > 620 && !isCut(agents[failing])) {
      lastBad = clock;
      neighbours(failing).slice(0, 4).forEach((to) => signals.push({ from: failing, to, t: 0, bad: true }));
    }
  };

  /* ---------- story ---------- */
  const enter = (step: Step) => {
    story.step = step;
    story.since = clock;
    if (step === "fail" && clock > 100) {
      const ready = agents.map((_, i) => i).filter((i) => {
        const a = agents[i];
        return i !== story.agent && a.x > 0.34 && a.x < 0.88 && a.y > 0.2 && a.y < 0.72 && !isCut(a);
      });
      if (ready.length) story.agent = pickOne(ready);
    }
    const name = agents[story.agent].name;
    if (step === "fail") say(copy.failing, name);
    if (step === "mute") say(copy.silenced, name);
    if (step === "back") say(copy.back, name);
  };
  const glide = (x: number, y: number, k: number) => {
    jammer.x += (x - jammer.x) * Math.min(1, 0.055 * k);
    jammer.y += (y - jammer.y) * Math.min(1, 0.055 * k);
    keepJammerInside();
  };
  const tell = (k: number) => {
    if (jammer.held) return;
    if (story.placedAt !== null) {
      sayPlaced();
      if (clock - story.placedAt > PLACED_FOR) {
        story.placedAt = null; story.only = -1; jammer.target = 0;
        el.status.removeAttribute("aria-live"); // the story goes on by itself: stop announcing it
        enter("talk");
      }
      return;
    }
    const elapsed = clock - story.since, a = agents[story.agent];
    if (story.step === "talk" || story.step === "back") {
      jammer.target = 0;
      if (jammer.open < 0.05) glide(HOME.x, HOME.y, k);
      if (story.step === "talk" && elapsed > 1500) enter("fail");
      else if (story.step === "back" && elapsed > 2600) enter("talk");
    } else if (story.step === "fail") {
      const y = under(a);
      if (elapsed > 2300 && jammer.open < 0.05) {
        glide(a.x, y, k);
        if (Math.hypot((jammer.x - a.x) * width, (jammer.y - y) * floor) < 14 || elapsed > 5200) jammer.target = 1;
      }
      if (jammer.target && jammer.open >= 1) enter("mute");
    } else if (elapsed > 4200) { jammer.target = 0; enter("back"); }
  };
  const tick = (dt: number) => {
    const k = dt / 16.7;
    clock += dt;
    ease(dt);
    agents.forEach((a, i) => drift(a, i, k));
    send(dt);
    tell(k);
    jammer.open += clamp(jammer.target - jammer.open, -dt / 240, dt / 240);
  };
  const paint = () => { position(); draw(); };

  /* ---------- the visitor's turn ---------- */
  const place = (only = -1) => {
    story.step = "talk";
    story.placedAt = clock;
    story.only = only;
    jammer.target = 1;
    keepJammerInside();
    if (!running) {
      jammer.open = 1;
      if (only >= 0) agents.forEach((a, i) => { if (i !== only) makeRoom(a, 1); });
    }
    sayPlaced();
    if (!running) paint();
  };
  el.nodes.forEach((b, i) => {
    b.addEventListener("pointerenter", (e) => { if (e.pointerType !== "touch") hovered = i; }, on);
    b.addEventListener("pointerleave", () => { if (hovered === i) hovered = -1; }, on);
    b.addEventListener("focus", () => { if (b.matches(":focus-visible")) hovered = i; }, on);
    b.addEventListener("blur", () => { if (hovered === i) hovered = -1; }, on);
    b.addEventListener("click", () => select(selected === i ? -1 : i), on);
    b.addEventListener("keydown", (e) => {
      if (e.key === "Escape") select(-1);
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      const next = el.nodes[(i + step + el.nodes.length) % el.nodes.length];
      b.tabIndex = -1; next.tabIndex = 0; next.focus();
    }, on);
  });
  el.close.addEventListener("click", () => { const b = el.nodes[selected]; select(-1); b?.focus({ preventScroll: true }); }, on);
  el.silence.addEventListener("click", () => {
    const chosen = selected, a = agents[chosen], b = el.nodes[chosen];
    if (!a) return;
    el.status.setAttribute("aria-live", "polite");
    jammer.x = a.x; jammer.y = under(a); jammer.open = 0;
    select(-1); place(chosen); b.focus({ preventScroll: true });
  }, on);

  let grab: { x: number; y: number; jx: number; jy: number; moved: boolean } | null = null;
  let justDropped = false;
  el.jammer.addEventListener("pointerdown", (e) => {
    grab = { x: e.clientX, y: e.clientY, jx: jammer.x, jy: jammer.y, moved: false };
    el.jammer.setPointerCapture(e.pointerId);
  }, on);
  el.jammer.addEventListener("pointermove", (e) => {
    if (!grab) return;
    const dx = e.clientX - grab.x, dy = e.clientY - grab.y;
    if (!grab.moved && Math.hypot(dx, dy) < 5) return;
    if (!grab.moved) { grab.moved = jammer.held = true; jammer.target = 0; el.jammer.dataset.held = ""; }
    jammer.x = grab.jx + dx / width; jammer.y = grab.jy + dy / floor;
    keepJammerInside();
    if (!running) { jammer.open = 0; paint(); }
  }, on);
  const drop = () => {
    if (grab?.moved) {
      jammer.held = false; delete el.jammer.dataset.held;
      justDropped = true; window.setTimeout(() => { justDropped = false; }, 60);
      place();
    }
    grab = null;
  };
  el.jammer.addEventListener("pointerup", drop, on);
  el.jammer.addEventListener("pointercancel", drop, on);
  el.jammer.addEventListener("keydown", (e) => {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!step) return;
    e.preventDefault();
    el.status.setAttribute("aria-live", "polite"); // only announce what a keyboard user caused
    jammer.x += step[0] * 0.05; jammer.y += step[1] * 0.05;
    place();
  }, on);
  el.map.addEventListener("click", (e) => {
    if (justDropped || (e.target as Element).closest("button, a") || el.caption.contains(e.target as Node)) return;
    if (selected >= 0) { select(-1); return; }
    const box = el.map.getBoundingClientRect(), y = (e.clientY - box.top) / floor;
    if (y > 1) return;
    jammer.x = (e.clientX - box.left) / width; jammer.y = y; jammer.open = 0;
    place();
  }, on);
  el.map.addEventListener("pointermove", (e) => {
    const box = el.map.getBoundingClientRect();
    pointer = { x: e.clientX - box.left, y: e.clientY - box.top };
  }, on);
  el.map.addEventListener("pointerleave", () => { pointer = { x: -9999, y: -9999 }; }, on);
  el.pause.addEventListener("click", () => { running = !running; el.pause.textContent = running ? copy.pause : copy.play; last = 0; }, on);

  /* ---------- life cycle ---------- */
  const measure = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, el.map.clientWidth); height = Math.max(1, el.map.clientHeight);
    floor = Math.max(1, height - el.caption.offsetHeight);
    range = Math.min(width, floor) * 0.225;
    roof = Math.max(0.14, (el.title.offsetTop + el.title.offsetHeight + 24) / floor);
    agents.forEach((a) => { a.y = Math.max(a.y, roof); });
    el.canvas.width = width * ratio; el.canvas.height = height * ratio;
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    keepJammerInside(); paint();
  };
  const loop = (now: number) => {
    if (visible) {
      const dt = last ? Math.min(50, now - last) : 16;
      last = now;
      if (running) tick(dt); else ease(still ? 999 : dt);
      paint();
    }
    frame = requestAnimationFrame(loop);
  };

  select(-1);
  measure();
  if (still) { // one still picture of the idea
    const a = agents[story.agent];
    jammer.x = a.x; jammer.y = under(a); jammer.open = jammer.target = 1;
    keepJammerInside(); enter("mute");
  } else enter("fail");
  el.pause.textContent = running ? copy.pause : copy.play;
  el.map.dataset.ready = "";

  const theme = new MutationObserver(() => { readColors(); if (!running) paint(); });
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  const resize = new ResizeObserver(measure);
  resize.observe(el.map); resize.observe(el.caption);
  const sight = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; last = 0; });
  sight.observe(el.map);
  frame = requestAnimationFrame(loop);

  return () => { cancelAnimationFrame(frame); events.abort(); resize.disconnect(); sight.disconnect(); theme.disconnect(); };
}
