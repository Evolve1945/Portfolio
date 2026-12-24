// Builds src/data/github.json for the self-updating layer.
//
// PUBLIC repos: pulled from the GitHub API (works in CI daily).
// PRIVATE repos (e.g. Ecosystem): three sources, in this order.
//   1. The API, if PORTFOLIO_GH_TOKEN can read the repo (this is what makes CI update it).
//   2. The local git clone, when the script runs on Rudolf's computer.
//   3. The last snapshot in github.json, marked `source: "snapshot"`.
//   Only numbers are ever written: no messages, file names or code.
//
// `commits` counts everyone, robots included. `myCommits` counts only what Rudolf wrote:
// the daily refresh adds a robot commit every day, so the plain total grows by itself.
//
// Exits with an error (after writing the file) if a repo could not be refreshed for any
// reason other than a private repo without access, so that CI reports it.
//
// "Primary language" prefers actual programming languages over markup/data, so a
// Python project that also ships HTML/JSON still reads as Python.

import { readFileSync, writeFileSync, mkdirSync, statSync, existsSync } from "node:fs";
import { execSync } from "node:child_process";
import { dirname, join, extname } from "node:path";
import { fileURLToPath } from "node:url";

const OWNER = "Evolve1945";
const PUBLIC_REPOS = ["Portfolio", "Chatbot", "Cyberpix", "web-done"];
const MY_NAMES = ["Rudolf", OWNER]; // git author names used in local clones
const PRIVATE_REPOS = [
  {
    name: "Ecosystem",
    path: "C:\\Users\\rudol\\Documents\\Claude\\Projects\\Ecosystem",
    private: true,
    url: "https://github.com/Evolve1945/Ecosystem",
  },
];

const token = process.env.GITHUB_TOKEN || process.env.PORTFOLIO_GH_TOKEN || "";
const headers = {
  Accept: "application/vnd.github+json",
  "X-GitHub-Api-Version": "2022-11-28",
  "User-Agent": "portfolio-fetch",
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
};

const EXT_LANG = {
  ".py": "Python", ".js": "JavaScript", ".jsx": "JavaScript",
  ".ts": "TypeScript", ".tsx": "TypeScript", ".c": "C", ".h": "C",
  ".cpp": "C++", ".cs": "C#", ".java": "Java", ".go": "Go", ".rs": "Rust",
  ".rb": "Ruby", ".php": "PHP", ".html": "HTML", ".css": "CSS", ".scss": "CSS",
  ".ps1": "PowerShell", ".sh": "Shell", ".sql": "SQL",
};
// Excluded from the "primary language" pick (kept in the languages map though).
const MARKUP_DATA = new Set(["HTML", "CSS", "TeX", "Markdown", "JSON", "YAML", "Shell"]);
const DATA_DIRS = new Set([
  "logs", "data", "rag_store", "graphify-out", "__pycache__", "node_modules",
  ".git", "dist", "build", ".next", ".claude", "ethi-clo-audit",
  ".pytest_cache", "venv", ".venv",
]);
const DATA_EXT = new Set([
  ".json", ".md", ".lock", ".csv", ".txt", ".ipynb", ".yaml", ".yml",
  ".toml", ".ini", ".cfg", ".log", ".tex", ".map",
]);

function topLang(map) {
  const e = Object.entries(map).sort((a, b) => b[1] - a[1]);
  const prog = e.find(([l]) => !MARKUP_DATA.has(l));
  return (prog || e[0] || [null])[0];
}

async function gh(path) {
  const res = await fetch(`https://api.github.com${path}`, { headers });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${path}`);
  return res;
}

// Number of commits and date of the latest one, for everyone or for one author.
async function commitInfo(repo, branch, author) {
  const q = new URLSearchParams({ per_page: "1", sha: branch, ...(author ? { author } : {}) });
  const res = await gh(`/repos/${OWNER}/${repo}/commits?${q}`);
  const data = await res.json();
  const last = (res.headers.get("link") ?? "").match(/[?&]page=(\d+)>;\s*rel="last"/);
  return { count: last ? Number(last[1]) : data.length, date: data[0]?.commit?.author?.date ?? null };
}

async function fetchApi(repo) {
  const meta = await (await gh(`/repos/${OWNER}/${repo}`)).json();
  const languages = await (await gh(`/repos/${OWNER}/${repo}/languages`)).json();
  const all = await commitInfo(repo, meta.default_branch);
  const mine = await commitInfo(repo, meta.default_branch, OWNER);
  return {
    name: meta.name, description: meta.description ?? null, url: meta.html_url,
    private: Boolean(meta.private), stars: meta.stargazers_count ?? 0, forks: meta.forks_count ?? 0,
    pushedAt: meta.pushed_at ?? null, topics: meta.topics ?? [],
    languages, topLanguage: topLang(languages), commits: all.count,
    myCommits: mine.count, myLastCommit: mine.date, source: "api",
  };
}

function git(path, args) {
  return execSync(`git -C "${path}" ${args}`, { encoding: "utf8", maxBuffer: 1 << 26 }).trim();
}

function localLanguages(path) {
  const files = git(path, "ls-files").split(/\r?\n/).filter(Boolean);
  const bytes = {};
  for (const f of files) {
    if (f.split("/").some((s) => DATA_DIRS.has(s))) continue;
    const ext = extname(f).toLowerCase();
    if (DATA_EXT.has(ext)) continue;
    const lang = EXT_LANG[ext];
    if (!lang) continue;
    try { bytes[lang] = (bytes[lang] || 0) + statSync(join(path, ...f.split("/"))).size; } catch {}
  }
  return bytes;
}

function fetchLocal(r) {
  const commits = Number(git(r.path, "rev-list --count HEAD")) || 0;
  const pushedAt = git(r.path, "log -1 --format=%cI") || null;
  const me = MY_NAMES.map((n) => `--author="^${n} <"`).join(" ");
  const languages = localLanguages(r.path);
  return {
    name: r.name, description: null, url: r.url, private: true,
    stars: 0, forks: 0, pushedAt, topics: [],
    languages, topLanguage: topLang(languages), commits,
    myCommits: Number(git(r.path, `rev-list --count ${me} HEAD`)) || 0,
    myLastCommit: git(r.path, `log -1 --format=%aI ${me}`) || null, source: "local",
  };
}

async function main() {
  const here = dirname(fileURLToPath(import.meta.url));
  const dest = join(here, "..", "src", "data", "github.json");
  const prev = existsSync(dest) ? JSON.parse(readFileSync(dest, "utf8")).repos ?? {} : {};

  const repos = {};
  const errors = [];

  for (const repo of PUBLIC_REPOS) {
    try {
      repos[repo] = await fetchApi(repo);
      console.log(`ok (api): ${repo} (${repos[repo].myCommits} of ${repos[repo].commits} commits by ${OWNER})`);
    } catch (e) {
      if (prev[repo]) repos[repo] = { ...prev[repo], source: "snapshot" };
      errors.push(`${repo}: ${e.message}`);
    }
  }

  for (const r of PRIVATE_REPOS) {
    let viaApi = null;
    if (token) {
      try { viaApi = await fetchApi(r.name); }
      catch (e) { if (!/^(403|404) /.test(e.message)) errors.push(`${r.name}: ${e.message}`); }
    }
    if (viaApi) {
      repos[r.name] = viaApi;
      console.log(`ok (api, private): ${r.name} (${viaApi.myCommits} of ${viaApi.commits} commits by ${OWNER})`);
    } else if (existsSync(r.path)) {
      try {
        repos[r.name] = fetchLocal(r);
        console.log(`ok (local): ${r.name} (${repos[r.name].myCommits} of ${repos[r.name].commits} commits by ${OWNER})`);
      } catch (e) {
        if (prev[r.name]) repos[r.name] = { ...prev[r.name], source: "snapshot" };
        errors.push(`${r.name}: ${e.message}`);
      }
    } else if (prev[r.name]) {
      repos[r.name] = { ...prev[r.name], source: "snapshot" };
      console.log(`::warning::${r.name} is private and PORTFOLIO_GH_TOKEN cannot read it: kept the last snapshot`);
    } else {
      errors.push(`${r.name}: local clone not found at ${r.path}`);
    }
  }

  const list = Object.values(repos);
  const langTotals = {};
  for (const r of list) for (const [l, b] of Object.entries(r.languages || {})) langTotals[l] = (langTotals[l] || 0) + b;

  const totals = {
    repos: list.length,
    commits: list.reduce((s, r) => s + (r.commits || 0), 0),
    topLanguage: topLang(langTotals),
    myCommits: list.reduce((s, r) => s + (r.myCommits || 0), 0),
    // Rudolf's own latest commit: pushedAt would always be the robot's.
    lastActive: list.map((r) => r.myLastCommit).filter(Boolean).map((d) => new Date(d).toISOString()).sort().at(-1) ?? null,
  };

  const out = { generatedAt: new Date().toISOString(), user: OWNER, authenticated: Boolean(token), totals, repos, errors };
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, JSON.stringify(out, null, 2) + "\n");
  console.log(`\nwrote ${dest}\n  ${totals.repos} repos · ${totals.myCommits} of ${totals.commits} commits by ${OWNER} · primary ${totals.topLanguage}`);
  for (const e of errors) console.log(`::error::${e}`);
  if (errors.length) process.exitCode = 1;
}

main().catch((e) => { console.error(e); process.exit(1); });
