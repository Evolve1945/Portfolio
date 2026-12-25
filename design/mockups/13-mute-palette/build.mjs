// Builds index.html (English) and fr.html (French). Run: node design/mockups/13-mute-palette/build.mjs
// Colours and typefaces are at the top of template.html.
import { readFileSync, writeFileSync } from "node:fs";
import { projects } from "../../../src/data/projects.ts";
const here = new URL("./", import.meta.url);
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;"), SITE = "https://rudolf-krylov.vercel.app", MAIL = "rudolfkrylov.pro@gmail.com";
const SL = ["ecosystem", "chatbot", "portfolio", "cyberpix", "web-ti402"], WIDE = [9.5, 7.3, 8.5, 7.7, 6.4];
const C = {
  en: {
    nav: ["Projects", "Skills", "Contact"], other: ["FR", "fr.html"], light: "Light", dark: "Dark", title: "Rudolf Krylov, computer-engineering student",
    tag: "I build systems and learn by deploying them.", st: "Computer-engineering student at EFREI Paris.", want: "Open to a 2028 developer apprenticeship, internships sooner.", cta: "Write to me", cv: "Read my CV",
    part: "My part", tech: "Built with", read: "Read the case",
    P: [["Ecosystem", "2026", "AI agents that recover by themselves", "23 AI agents that retry a failed task, change model when one is down, and restart by themselves.", "I designed the architecture and I operate it. It is built with AI assistance: I didn't write every line."],
      ["Chatbot", "2023", "Search in presidents' speeches", "It answers questions from the inauguration speeches of France's last six presidents.", "Half of a two-person team. We wrote the TF-IDF algorithm ourselves, without any library."],
      ["Portfolio", "2026", "This site, which updates itself", "A bilingual site that brings in my GitHub activity every day and publishes chosen notes.", "Everything, with AI as a guide while I learn React and Next.js."],
      ["Cyberpix", "2022", "An unfinished 2D game", "The character moves, jumps and dashes. There are no enemies yet, and I still want to finish it.", "The design, the story and the visual direction. William Miserolle wrote most of the code."],
      ["Web", "2025", "A website without a framework", "A responsive site of several pages, taken from mockup to design critique for an EFREI module.", "Made in a pair. 9 of the 13 commits are mine."]],
    in: "Inside Ecosystem", rule: "An agent that fails too often is silenced, so it can't drag the others down.", try: "Try it: press the agent five times.", f: "failures", s: "Silent. One request will be let through in a moment.", ok: "It answered, so it can speak again. In Ecosystem the wait is 60 seconds.",
    ex: "Ask me about", exs: ["the queue and the circuit breaker", "the failover from one model to the next", "the search through its memory"], see: "What it does", log: [["vault-curator", "sorts the new notes"], ["vault-security", "looks for broken links between notes"], ["analyst", "draws improvement ideas from what it has read"], ["repo-scout", "looks through the code for new patterns"]], cap: "Four tasks from its activity log, July 2026.", lim: "Limits of Ecosystem", lims: "It runs locally, for one user. Several parts are first versions, and part of the checking is still done by hand.",
    jt: "Mute's jammer. Drag it, or press it.", ja: "A signal jammer with four antennas, opening as you scroll", jon: "Jammer on: silence around it.", joff: "Jammer off: the noise is back.",
    s1: "Every portfolio makes noise.", s2: "Mute cuts it.", s3: "What is left is the work.", made: "Projects", go: "See the projects", spec: "Tech specs", ver: "Versions", next: "Available 2028.", nextp: "One developer apprenticeship to fill, and internships before that.",
    fact: [["23", "agents, each with one job"], ["3", "AI models, one replaces another"], ["5", "failures before an agent is cut off"]], shot: "The agents page of Ecosystem: 23 agents with their tasks, tokens, cost and errors", wshot: "Mockup of the Computer Science Department home page", hold: "Five failures. Then silence.",
    credit: "The jammer is my own 3D model of the device carried by Mute in Rainbow Six Siege. This site is not affiliated with Ubisoft.",
    jon: "Mute", joff: "Unmute", jl: "Mute the details and the text at the back", ft: "Review only. Typeface:",
    mt: "Short on time?", md: "Mute the details", mu: "Show the details", ph: "The path so far",
    path: [["2022", "Cyberpix", "A first game, at high school"], ["2023", "Chatbot", "A first team project, a first Git history"], ["2025", "Web", "A site to design, build and present"], ["2026", "Ecosystem and Portfolio", "Systems that look after themselves"], ["2028", "Your team?", "The apprenticeship I am looking for"]],
    sk: "Skills", key: "In heavy type, what I am sure of.", learn: "Still learning:",
    S: [["Languages", ["*Python", "C", "Java", "JavaScript", "SQL"]], ["Web", ["HTML and CSS", "responsive design", "Tailwind CSS"], ["React and Next.js", "FastAPI", "WebSocket"]], ["AI", ["agent orchestration", "RAG and vector search", "model failover", "TF-IDF"]], ["Systems", ["*Git", "Linux", "SQLite", "CI/CD", "resilience patterns", "concurrency"]], ["Spoken", ["*French", "*Russian", "English B2", "German B1"]]],
    end: "Your turn to speak.", notes: "Read my engineering notes",
  },
  fr: {
    nav: ["Projets", "Compétences", "Contact"], other: ["EN", "index.html"], light: "Clair", dark: "Sombre", title: "Rudolf Krylov, étudiant ingénieur en informatique",
    tag: "Je construis des systèmes et j'apprends en les déployant.", st: "Étudiant ingénieur en informatique à l'EFREI Paris.", want: "Ouvert à une alternance de développeur en 2028, stage d'ici là.", cta: "M'écrire", cv: "Lire mon CV",
    part: "Mon rôle", tech: "Construit avec", read: "Lire l'étude de cas",
    P: [["Ecosystem", "2026", "Des agents IA qui se rétablissent seuls", "23 agents IA qui rejouent une tâche échouée, changent de modèle en cas de panne et se relancent seuls.", "J'ai conçu l'architecture et je l'exploite. Le projet est construit avec l'aide de l'IA : je n'ai pas écrit chaque ligne."],
      ["Chatbot", "2023", "Recherche dans des discours", "Il répond à des questions à partir des discours d'investiture des six derniers présidents français.", "La moitié d'une équipe de deux. Nous avons écrit l'algorithme TF-IDF nous-mêmes, sans librairie."],
      ["Portfolio", "2026", "Ce site, qui se met à jour seul", "Un site bilingue qui récupère chaque jour mon activité GitHub et publie des notes choisies.", "Tout, avec l'IA comme guide pendant que j'apprends React et Next.js."],
      ["Cyberpix", "2022", "Un jeu 2D inachevé", "Le personnage se déplace, saute et dashe. Il n'y a pas encore d'ennemis, et je veux encore le terminer.", "Le design, l'histoire et la direction visuelle. William Miserolle a écrit la majeure partie du code."],
      ["Web", "2025", "Un site sans framework", "Un site responsive de plusieurs pages, de la maquette à la critique de design, pour un module de l'EFREI.", "Réalisé en binôme. 9 des 13 commits sont de moi."]],
    in: "Dans Ecosystem", rule: "Un agent qui échoue trop souvent est réduit au silence, pour qu'il n'entraîne pas les autres.", try: "Essayez : appuyez cinq fois sur l'agent.", f: "échecs", s: "Muet. Une requête passera dans un instant.", ok: "Il a répondu, il peut donc reparler. Dans Ecosystem, l'attente est de 60 secondes.",
    ex: "Interrogez-moi sur", exs: ["la file et le disjoncteur", "la bascule d'un modèle à l'autre", "la recherche dans sa mémoire"], see: "Ce qu'il fait", log: [["vault-curator", "trie les nouvelles notes"], ["vault-security", "cherche les liens cassés entre les notes"], ["analyst", "tire des idées d'amélioration de ses lectures"], ["repo-scout", "parcourt le code à la recherche de nouveaux motifs"]], cap: "Quatre tâches de son journal d'activité, juillet 2026.", lim: "Limites d'Ecosystem", lims: "Il tourne en local, pour un seul utilisateur. Plusieurs parties sont des premières versions, et une partie des vérifications se fait encore à la main.",
    jt: "Le brouilleur de Mute. Déplacez-le, ou appuyez dessus.", ja: "Un brouilleur de signal à quatre antennes, qui s'ouvre au défilement", jon: "Brouilleur allumé : silence autour de lui.", joff: "Brouilleur éteint : le bruit revient.",
    s1: "Tous les portfolios font du bruit.", s2: "Mute le coupe.", s3: "Il reste le travail.", made: "Projets", go: "Voir les projets", spec: "Caractéristiques", ver: "Versions", next: "Disponible en 2028.", nextp: "Une alternance de développeur à pourvoir, et des stages d'ici là.",
    fact: [["23", "agents, une tâche chacun"], ["3", "modèles d'IA, l'un remplace l'autre"], ["5", "échecs avant de couper un agent"]], shot: "La page des agents d'Ecosystem : 23 agents avec leurs tâches, tokens, coûts et erreurs", wshot: "Maquette de la page d'accueil du département informatique", hold: "Cinq échecs. Puis le silence.",
    credit: "Le brouilleur est mon propre modèle 3D de l'appareil de Mute dans Rainbow Six Siege. Ce site n'est pas affilié à Ubisoft.",
    jon: "Couper", joff: "Rétablir", jl: "Couper les détails et le texte du fond", ft: "Pour la revue. Police :",
    mt: "Peu de temps ?", md: "Couper les détails", mu: "Afficher les détails", ph: "Le chemin parcouru",
    path: [["2022", "Cyberpix", "Un premier jeu, au lycée"], ["2023", "Chatbot", "Un premier projet d'équipe, un premier Git"], ["2025", "Web", "Un site à concevoir, construire et présenter"], ["2026", "Ecosystem et Portfolio", "Des systèmes qui s'occupent d'eux-mêmes"], ["2028", "Votre équipe ?", "L'alternance que je cherche"]],
    sk: "Compétences", key: "En gras, ce dont je suis sûr.", learn: "En apprentissage :",
    S: [["Langages", ["*Python", "C", "Java", "JavaScript", "SQL"]], ["Web", ["HTML et CSS", "design responsive", "Tailwind CSS"], ["React et Next.js", "FastAPI", "WebSocket"]], ["IA", ["orchestration d'agents", "RAG et recherche vectorielle", "bascule de modèles", "TF-IDF"]], ["Systèmes", ["*Git", "Linux", "SQLite", "CI/CD", "patterns de résilience", "concurrence"]], ["Langues", ["*Français", "*Russe", "Anglais B2", "Allemand B1"]]],
    end: "À vous de parler.", notes: "Lire mes notes d'ingénierie",
  },
};
const tpl = readFileSync(new URL("template.html", here), "utf8");
for (const [L, file] of [["en", "index.html"], ["fr", "fr.html"]]) {
  const t = C[L], u = `${SITE}/${L}`, src = SL.map((s) => projects.find((p) => p.slug === s)), qa = (q, a) => `<div class="qa"><h3>${q}</h3><div>${a}</div></div>`;
  const say = (w) => w.map((x) => (x[0] === "*" ? `<b>${x.slice(1)}</b>` : x)).join(", ");
  const text = src.map((p) => [p.challenges, p.learned, p.built].flatMap((b) => b[L]).join(" ").replace(/ [—–] /g, ", ")), back = (i, n) => `<div class="bk" aria-hidden="true">${Array.from({ length: n }, (_, k) => `<i>${esc(text[i % 5].slice(17 + k * 61 + i * 7, 57 + k * 61 + i * 7))}</i>`).join("")}</div>`;
  const line = (i) => text[i].slice(17 + i * 7, 57 + i * 7);
  const D = {
    L, title: t.title, desc: `${t.tag} ${t.st} ${t.want}`, mail: MAIL,
    jt: t.jt, ja: t.ja, jon: t.jon, joff: t.joff,
    fld: src.map((_, i) => `<i>${esc(line(i))}</i>`).join(""),
    nav: `<a href="#projects">${t.nav[0]}</a><a href="#skills">${t.nav[1]}</a><a href="#contact">${t.nav[2]}</a><a href="${t.other[1]}" lang="${t.other[0].toLowerCase()}">${t.other[0]}</a><button id="th" class="jo" data-l="${t.light}" data-d="${t.dark}">${t.light}</button>`,
    tag: t.tag, st: t.st, want: t.want, cta: t.cta, cv: t.cv, cvu: `${u}/cv`, pt: t.nav[0],
    s1: t.s1, s2: t.s2, s3: t.s3, made: t.made, go: t.go, spec: t.spec, ver: t.ver, next: t.next, nextp: t.nextp, hold: t.hold, credit: t.credit, shot: t.shot,
    fact: t.fact.map(([n, d]) => `<li><b>${n}</b>${d}</li>`).join(""), eco: t.P[0][3], ecome: t.P[0][4], part: t.part, tech: t.tech, ecot: src[0].tags.join(", "), read: t.read, ecou: `${u}/projects/ecosystem`,
    jon: t.jon, joff: t.joff, jl: t.jl, ft: t.ft, ctaP: t.nav[0],
    steps: t.P.map(([n, , d], i) => `<li class="c${i}"><a href="#${SL[i]}"><strong>${n}</strong><span>${d}</span></a></li>`).join(""),
    back: text.map((x, i) => `<i>${esc(x.slice(13 + i * 9, 73 + i * 9))}</i>`).join(""),
    panels: t.P.map(([n, y, , what, me], i) => {
      const words = [["architect coder", "reviewer tester", "researcher", "planner writer"], ["Giscard", "Mitterrand", "Chirac Sarkozy", "Hollande Macron"], ["FR EN", "FR EN", "FR EN"], L === "fr" ? ["bouge saute", "dashe frappe", "bouge saute"] : ["move jump", "dash kick hit", "move jump"], ["html css js", "html css js", "html css js"]][i];
      const pic = i === 0 ? `<img src="ecosystem.webp" width="1512" height="612" alt="${t.shot}" loading="lazy">` : i === 4 ? `<img src="web.webp" width="690" height="660" alt="${t.wshot}" loading="lazy">` : "";
      return `<article class="panel c${i}${pic ? " haspic" : ""}" id="${SL[i]}"><div class="bt" aria-hidden="true">${words.map((w) => `<i>${w} ${w} ${w}</i>`).join("")}</div><div class="in"><h3>${n}</h3><div class="tx"><p class="what">${what}</p><dl><div><dt>${t.part}</dt><dd>${me}</dd></div><div><dt>${t.tech}</dt><dd>${src[i].tags.filter((x) => !/^(2D game|Packaging|Responsive)$/.test(x)).join(", ")}</dd></div></dl><a href="${u}/projects/${SL[i]}">${t.read}</a></div>${pic ? `<div class="pic">${pic}</div>` : ""}</div></article>`; }).join("\n"),
    in: t.in, rule: t.rule, try: t.try, f: t.f, s: t.s, ok: t.ok, ex: qa(t.ex, `<ul class="big">${t.exs.map((x) => `<li>${x}</li>`).join("")}</ul>`), see: qa(t.see, `<ul class="log">${t.log.map(([a, b]) => `<li><b>${a}</b> ${b}</li>`).join("")}</ul><p>${t.cap}</p>`), lim: qa(t.lim, `<p>${t.lims}</p>`),
    end5: `<div class="shape" aria-hidden="true">${[0, 1, 2, 3, 4].map((i) => back(i + 1, 1)).join("")}</div>`, mt: t.mt, md: t.md, mu: t.mu, ph: t.ph,
    path: t.path.map(([y, n, d], i) => `<li class="${["c3", "c1", "c4", "c0", "open"][i]}"><b>${y}</b><div><strong>${n}</strong><span>${d}</span></div></li>`).join(""),
    sk: t.sk, key: t.key, skills: t.S.map(([k, w, l]) => qa(k, `<p class="sk">${say(w)}</p>${l ? `<p class="learn">${t.learn} ${l.join(", ")}</p>` : ""}`)).join(""), end: t.end, notes: `<a href="${u}/notes">${t.notes}</a>`,
  };
  writeFileSync(new URL(file, here), tpl.replace(/\{\{(\w+)\}\}/g, (_, k) => { if (!(k in D)) throw Error(k); return D[k]; })); console.log(file);
}
