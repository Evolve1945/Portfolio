// Builds index.html (English) and fr.html (French) from the site's own data. Run: node design/mockups/08-mute-signal/build.mjs
// Every length is counted in rows: --r is the height of one line of the wall.
import { readFileSync, writeFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { projects } from "../../../src/data/projects.ts";
import { skillCategories } from "../../../src/data/skills.ts";
const root = new URL("../../../", import.meta.url), here = new URL("./", import.meta.url);
const read = (p) => readFileSync(new URL(p, root), "utf8");
const pal = JSON.parse(read("design/palettes/mute-10.json")).find((p) => p.n === 1);
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const SITE = "https://rudolf-krylov.vercel.app", MAIL = "rudolfkrylov.pro@gmail.com";
const commits = execSync("git log --no-merges --author=Rudolf --format=%s", { cwd: root, encoding: "utf8" }).split("\n").map((s) => s.trim()).filter((s) => s && s.length < 200).join("  ");
const index = JSON.parse(read("content/notes/_index.json"));

/* ---------- words ---------- */
const C = {
  en: {
    other: "FR", otherHref: "fr.html", light: "Light", dark: "Dark", nav: ["Projects", "Skills", "Notes", "CV"],
    title: "Rudolf Krylov, computer-engineering student", tag: "I build systems and learn by deploying them.",
    st: "Computer-engineering student at EFREI Paris. Open to a 2028 developer apprenticeship, internships sooner.",
    cta: "Write to me", hint: "Five projects are talking. Pick one to silence the others.", back: "Back to Rudolf", next: "Next:", more: "What I did in it",
    P: {
      ecosystem: ["Ecosystem", "Self-healing AI agent infrastructure that runs, recovers, and remembers on its own.", "23 agents that retry a failed task, change model when one is down, and restart by themselves. I designed the architecture and I operate it.", "Built with AI assistance: I didn't write every line. 149 of the 155 commits are mine, the others are Copilot's."],
      chatbot: ["Chatbot", "TF-IDF analysis of the inauguration speeches of France's last six presidents.", "My first team project and my first time with Git. We wrote the algorithm in plain Python, without any library.", "89 of the 180 commits are mine. My classmate made the other 91."],
      portfolio: ["Portfolio", "A bilingual site that updates itself, built as my way into modern web development.", "Every day a script brings in my GitHub activity. Another publishes chosen notes and removes anything private.", "The script's own commits are never counted as mine."],
      cyberpix: ["Cyberpix", "An unfinished 2D cyberpunk platformer-shooter in Python. I still want to finish it.", "The character moves, jumps and dashes. There are no enemies yet. I led the design, the story and the visual direction.", "William Miserolle wrote most of the code. The sprites come from itch.io."],
      "web-ti402": ["Web", "A responsive multi-page site built for EFREI's TI402 web module.", "Plain HTML, CSS and JavaScript, from mockup to design critique, made in a pair.", "9 of the 13 commits are mine."],
    },
    read: "Read the case",
    bk: "After five failures, I stop listening.", bk2: "In Ecosystem, an agent that fails five times in a row is cut off, so it can't drag the others down. After 60 seconds, one request is let through to see if it has recovered.",
    bk3: "Press an agent five times. Here the silence lasts 6 seconds.", fail: "failures", silent: "silent",
    def: "Ask me to explain", defs: ["the queue and the circuit breaker", "the failover from one model to the next", "the search through its memory"],
    lim: "Its limits: it runs locally, for one user. Several parts are first versions, and part of the checking is still done by hand.",
    cap: "Part of the agent mesh, July 2026. The researcher works the most and fails the most: 49 tasks, 7 errors.",
    sk: "What can each project prove?", all: "All skills", lv: ["Sure of", "Practised", "Still learning"], none: "What goes dark is not shown by that project.",
    nt: "I write down how each part works.", nt2: "notes from my engineering notebook. Start with these three:", nts: [["circuit-breaker", "Why a broken agent must be left alone."], ["budget-guard", "How a daily limit stops a runaway task."], ["multi-model-router", "What happens when a model stops answering."]],
    end: "That's all the noise.", end2: "Now I'd like to hear from you.", alt: "The Agent Mesh page of Ecosystem: a grid of agents, each with its port, model and counters",
  },
  fr: {
    other: "EN", otherHref: "index.html", light: "Clair", dark: "Sombre", nav: ["Projets", "Compétences", "Notes", "CV"],
    title: "Rudolf Krylov, étudiant ingénieur en informatique", tag: "Je construis des systèmes et j'apprends en les déployant.",
    st: "Étudiant ingénieur en informatique à l'EFREI Paris. Ouvert à une alternance de développeur en 2028, stage d'ici là.",
    cta: "M'écrire", hint: "Cinq projets parlent. Choisissez-en un pour faire taire les autres.", back: "Retour à Rudolf", next: "Suivant :", more: "Ce que j'y ai fait",
    P: {
      ecosystem: ["Ecosystem", "Infrastructure d'agents IA auto-réparante : elle tourne, se rétablit et se souvient toute seule.", "23 agents qui rejouent une tâche échouée, changent de modèle en cas de panne et se relancent seuls. J'ai conçu l'architecture et je l'exploite.", "Construit avec l'aide de l'IA : je n'ai pas écrit chaque ligne. 149 des 155 commits sont de moi, les autres de Copilot."],
      chatbot: ["Chatbot", "Analyse TF-IDF des discours d'investiture des six derniers présidents français.", "Mon premier projet d'équipe et ma première fois avec Git. Nous avons écrit l'algorithme en Python pur, sans librairie.", "89 des 180 commits sont de moi. Mon binôme a fait les 91 autres."],
      portfolio: ["Portfolio", "Un site bilingue qui se met à jour seul, construit comme ma porte d'entrée dans le web moderne.", "Chaque jour, un script y apporte mon activité GitHub. Un autre publie des notes choisies et retire tout ce qui est privé.", "Les commits du script ne sont jamais comptés comme les miens."],
      cyberpix: ["Cyberpix", "Un jeu de plateforme et de tir cyberpunk 2D en Python, inachevé. Je veux encore le terminer.", "Le personnage se déplace, saute et dashe. Il n'y a pas encore d'ennemis. J'ai mené le design, l'histoire et la direction visuelle.", "William Miserolle a écrit la majeure partie du code. Les sprites viennent d'itch.io."],
      "web-ti402": ["Web", "Site multi-pages responsive réalisé pour le module web TI402 de l'EFREI.", "HTML, CSS et JavaScript purs, de la maquette à la critique de design, en binôme.", "9 des 13 commits sont de moi."],
    },
    read: "Lire l'étude de cas",
    bk: "Après cinq échecs, je n'écoute plus.", bk2: "Dans Ecosystem, un agent qui échoue cinq fois de suite est coupé, pour qu'il n'entraîne pas les autres. Après 60 secondes, une seule requête passe pour voir s'il s'est rétabli.",
    bk3: "Appuyez cinq fois sur un agent. Ici, le silence dure 6 secondes.", fail: "échecs", silent: "muet",
    def: "Demandez-moi d'expliquer", defs: ["la file et le disjoncteur", "la bascule d'un modèle à l'autre", "la recherche dans sa mémoire"],
    lim: "Ses limites : il tourne en local, pour un seul utilisateur. Plusieurs parties sont des premières versions, et une partie des vérifications se fait encore à la main.",
    cap: "Une partie du mesh d'agents, juillet 2026. Researcher travaille le plus et échoue le plus : 49 tâches, 7 erreurs.",
    sk: "Que prouve chaque projet ?", all: "Toutes", lv: ["Sûr de moi", "Pratiqué", "En apprentissage"], none: "Ce qui s'éteint n'est pas montré par ce projet.",
    nt: "J'écris comment chaque partie fonctionne.", nt2: "notes de mon carnet d'ingénierie. Commencez par ces trois :", nts: [["circuit-breaker", "Pourquoi laisser tranquille un agent en panne."], ["budget-guard", "Comment une limite par jour arrête une tâche folle."], ["multi-model-router", "Ce qui se passe quand un modèle ne répond plus."]],
    end: "Fini le bruit.", end2: "Maintenant, j'aimerais vous entendre.", alt: "La page Agent Mesh d'Ecosystem : une grille d'agents, chacun avec son port, son modèle et ses compteurs",
  },
};
const SL = ["ecosystem", "chatbot", "portfolio", "cyberpix", "web-ti402"];
const AGENTS = "architect coder reviewer tester devops security researcher documenter analyst vision memory writer summarizer designer executor monitor planner scheduler vault-security vault-curator repo-scout processor deep-researcher".split(" ");

/* ---------- noise: the real case-study text, cut wherever the row starts ---------- */
const clean = (s) => s.replace(/ [—–] /g, ", ").replace(/\s+/g, " ");
const noise = (L) => Object.fromEntries(SL.map((s) => { const p = projects.find((q) => q.slug === s); return [s, clean([p.challenges, p.limits, p.learned, p.context, p.built].flatMap((b) => b[L]).join(" ")) + (s === "portfolio" ? " " + commits : "")]; }));
const slicer = (N) => { const at = {}; return (s, n = 60) => { const t = N[s], i = at[s] || 7; at[s] = (i + n + 11) % (t.length - n - 20); return esc(t.slice(i, i + n)); }; };
const row = (h) => `<div>${h}</div>`, quiet = (t) => `<span aria-hidden="true">${t}</span>`;

/* ---------- the zone: a box counted in rows, whose sides stop at a different place on every row ---------- */
const R = (n) => (n ? `calc(var(--r)*${+n.toFixed(2)})` : "0px");
const zone = ({ x = 0, y, w, h, l = [], r = [] }) => {
  const L = Array.from({ length: h }, (_, i) => l[i] ?? 0), Q = Array.from({ length: h }, (_, i) => r[i] ?? 0), pts = [];
  L.forEach((a, i) => pts.push(`${R(a)} ${R(i)}`, `${R(a)} ${R(i + 1)}`));
  [...Q.keys()].reverse().forEach((i) => { const e = Q[i] ? `calc(100% - var(--r)*${Q[i]})` : "100%"; pts.push(`${e} ${R(i + 1)}`, `${e} ${R(i)}`); });
  return `--x:${R(x)};--y:${R(y)};--w:${w ? R(w) : `calc(100% - var(--r)*${x})`};--h:${R(h)};--c:polygon(${pts.join(",")})`;
};

const page = (L) => {
  const t = C[L], N = noise(L), cut = slicer(N), u = `${SITE}/${L}`;
  const strip = (s, n = 2) => `<div class="strip" aria-hidden="true">${Array.from({ length: n }, () => row(cut(s, 30))).join("")}</div>`;
  // first screen: each row belongs to one project
  const lead = { ecosystem: "d. ", chatbot: "ly, ", portfolio: "e ", cyberpix: "t. ", "web-ti402": L === "fr" ? "ur le " : "o the " };
  const plan = [["ecosystem"], ["ecosystem", 1], ["ecosystem"], ["chatbot"], ["chatbot", 1], ["portfolio"], ["portfolio", 1], ["portfolio"], ["cyberpix", 1], ["cyberpix"], ["web-ti402", 1], ["web-ti402"], ["web-ti402"]];
  const wall = plan.map(([s, lit]) => `<div data-p="${s}"${lit ? ' class="k"' : ""}>${lit ? quiet(lead[s]) + `<a href="#${s}" data-go="${s}">${t.P[s][0]}</a>` + quiet(" " + cut(s, 50)) : quiet(cut(s))}</div>`).join("");
  const spot = { ecosystem: 1, chatbot: 2, portfolio: 3, cyberpix: 5, "web-ti402": 5 };
  const panels = SL.map((s, i) => `<div class="zone hop" id="z-${s}" data-y="${spot[s]}" hidden tabindex="-1" style="${zone({ y: spot[s], w: 15.5, h: 7, r: [[1.2, 0, .6, 3.1, .6, 1.8, 4], [.4, 1.3, 0, 2.2, 3.4, 1.5, 2.6], [1.3, .3, 1, 0, 2.4, .5, 3.3]][i % 3] })}"><h2>${t.P[s][0]}</h2><p class="d">${t.P[s][1]}</p><p class="go"><a href="#${s}">${t.more}</a><button data-go="${SL[(i + 1) % 5]}">${t.next} ${t.P[SL[(i + 1) % 5]][0]}</button><button data-go="">${t.back}</button></p></div>`).join("");
  // project wall
  const cuts = {
    ecosystem: { x: 6, y: 2, h: 8, l: [2.2, 0, 1.4, 3, .7, 1.9, 0, 3.6] }, chatbot: { y: 11, w: 13, h: 7, r: [3.2, 1, 0, 2, .6, 2.8, 4.4] },
    portfolio: { x: 7, y: 19, h: 7, w: 13.4, l: [1.2, 0, .5, 2.4, 0, 1.6, 3], r: [0, 1.7, .6, 0, 2.2, 1, 0] }, cyberpix: { y: 27, w: 12.4, h: 7, r: [1, 0, 2.4, .8, 1.7, 0, 3] }, "web-ti402": { x: 11.4, y: 32, h: 6, l: [3, 3, 1, 0, 2, .8] },
  };
  const bands = { ecosystem: 10, chatbot: 9, portfolio: 8, cyberpix: 7, "web-ti402": 5 };
  const pw = SL.flatMap((s) => Array.from({ length: bands[s] }, () => row(cut(s)))).join("");
  const pz = SL.map((s) => `${strip(s)}<article class="zone" id="${s}" style="${zone(cuts[s])}"><h3>${t.P[s][0]}</h3><p class="b">${t.P[s][2]}</p><p>${t.P[s][3]}</p><p class="go"><a href="${u}/projects/${s}">${t.read}</a></p></article>`).join("");
  // skills
  const lang = (n) => /^Multiling/.test(n.en) ? { en: "French and Russian", fr: "Français et russe" } : n;
  const S = skillCategories.flatMap((c) => c.subskills), short = (n) => n[L].replace(/ \(.*\)/, "").replace(/ — .*/, "");
  const lev = ["confident", "practiced", "learning"].map((k, i) => `<h3>${t.lv[i]}</h3><ul class="v${i}">${S.filter((s) => s.level === k).map((s) => ({ ...s, name: lang(s.name) })).map((s) => `<li data-e="${(s.evidence || []).join(" ")}">${esc(short(s.name))}</li>`).join(" ")}</ul>`).join("");
  const code = read("content/excerpts/circuit-breaker.py").split("\n"), a = code.findIndex((l) => l.includes("def record_failure")), src = code.slice(a, a + 6).map((l) => esc(l.replace(/^ {4}/, ""))).map((l, i) => l.includes("OPEN") ? `<b>${l}</b>` : `<i style="--k:${[1.6, 0, 1, 0.4, 2][i]}">${l}</i>`).join("");
  const notes = index.map ? index : index.notes, nt = Object.fromEntries(notes.map((n) => [n.slug, n.title]));
  const v = (k) => ["bg", "sur", "ink", "mut", "acc"].map((n, i) => `--${n}:${pal[k][i]}`).join(";");
  return readFileSync(new URL("template.html", here), "utf8").replace(/\{\{(\w+)\}\}/g, (_, k) => ({
    L, title: t.title, dark: v("dark"), light: v("light"), wall, panels, pw, pz, lev, src, desc: t.tag + " " + t.st,
    navz: zone({ x: 12.4, y: 0, h: 1 }), home: zone({ x: 4, y: 1, h: 12, l: [5.2, 1.6, 3.9, 3.5, .4, 3.4, 1.9, 3.7, 0, 3.2, 1.2, 4.6] }),
    nav: `<a href="#projects">${t.nav[0]}</a><a href="#skills">${t.nav[1]}</a><a href="#notes">${t.nav[2]}</a><a href="${u}/cv">${t.nav[3]}</a><a href="${t.otherHref}" lang="${t.other.toLowerCase()}">${t.other}</a><button id="th" data-l="${t.light}" data-d="${t.dark}">${t.light}</button>`,
    tag: t.tag, st: t.st, cta: `<a href="mailto:${MAIL}">${t.cta}</a>`, hint: t.hint, projects: t.nav[0],
    bk: t.bk, bk2: t.bk2, bk3: t.bk3, silent: t.silent, fail: t.fail, agents: AGENTS.map((n) => `<button data-n="${n}"><span>${n}</span></button>`).join(" "),
    bkz: zone({ y: 0, w: 13, h: 8, l: [1.6, 0, 2.7, .9, 2, 0, 1.3, 3.2] }), def: t.def, defs: t.defs.map((d) => `<li>${d}</li>`).join(""), lim: t.lim, alt: t.alt, cap: t.cap,
    sk: t.sk, none: t.none, skz: zone({ y: 0, w: 10.6, h: 12, l: [2, .6, 0, 1.5, .4, 2.6, 1, 0, 2.1, .7, 1.8, 2.8] }), s2: strip("web-ti402", 2),
    ask: `<button aria-pressed="true" data-s="">${t.all}</button>` + SL.map((s) => `<button aria-pressed="false" data-s="${s}">${t.P[s][0]}</button>`).join(""),
    s1: strip("ecosystem", 1), nt: t.nt, nt2: `${notes.length} ${t.nt2}`, nts: t.nts.map(([s, d]) => `<li><a href="${u}/notes/${s}">${esc(nt[s])}</a><br>${d}</li>`).join(""), ntz: zone({ y: 0, w: 13, h: 12, r: [2.2, .8, 0, 1.6, 3, .5, 0, 2.4, 1.2, 0, 1.8, 3.4] }),
    all: notes.filter((n) => !t.nts.some(([s]) => s === n.slug)).map((n) => `<a href="${u}/notes/${n.slug}">${esc(clean(n.title))}</a>`).join(" "),
    fade: [22, 15, 17, 8, 11, 3].map((w, i) => `<div style="width:${R(w)}">${cut(SL[i % 5])}</div>`).join(""), end: t.end, end2: t.end2, mail: MAIL, cv: `${u}/cv`, cvt: t.nav[3],
  })[k] ?? `[[${k}]]`);
};
for (const [L, f] of [["en", "index.html"], ["fr", "fr.html"]]) { const h = page(L); if (h.includes("[[")) throw Error("missing " + h.match(/\[\[\w+/)); writeFileSync(new URL(f, here), h); console.log(f, h.length); }

/* ---------- identity.html: the same parts, applied elsewhere ---------- */
{
  const cut = slicer(noise("en")), tpl = readFileSync(new URL("template.html", here), "utf8"), v = (k) => ["bg", "sur", "ink", "mut", "acc"].map((n, i) => `--${n}:${pal[k][i]}`).join(";");
  const css = tpl.slice(tpl.indexOf("<style>") + 7, tpl.indexOf("</style>")).replace("{{dark}}", v("dark")).replace("{{light}}", v("light"));
  const rows = (n, w = 60) => `<div class="wall" aria-hidden="true">${Array.from({ length: n }, (_, i) => row(cut(SL[i % 5], w))).join("")}</div>`;
  const vals = { css, w0: rows(11), w1: rows(6), w2: rows(5), zi: zone({ x: 6, y: 1, h: 9, l: [2.6, 0, 1.4, 3.4, .8, 2, 0, 3, 1.1] }), zb: zone({ x: 7, y: 0, h: 6, l: [2.2, 0, 1.3, 3, .6, 1.8] }), zc: zone({ y: 0, w: 14.6, h: 5, r: [0, 2.1, .8, 3, 1.5] }),
    cols: [["Ground", 0, 20], ["Mauve", 4, 13.5], ["Text", 2, 8], ["Quiet text", 3, 5.6], ["Surface", 1, 4.4]].map(([n, i, w]) => `<li style="width:${R(w)};background:${pal.dark[i]};color:${i > 1 ? pal.dark[0] : pal.dark[2]}"><span>${n}</span><span>${pal.dark[i]}</span></li>`).join(""), mail: MAIL };
  const h = readFileSync(new URL("identity.template.html", here), "utf8").replace(/\{\{(\w+)\}\}/g, (_, k) => vals[k]);
  writeFileSync(new URL("identity.html", here), h); console.log("identity.html", h.length);
}
