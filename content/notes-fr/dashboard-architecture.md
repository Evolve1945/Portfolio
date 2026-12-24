> Le **centre de contrôle** du Claude Ecosystem — une application complète, en temps réel, qui montre chaque agent, tâche, pipeline, projet, erreur, correction et capacité dans une seule interface. Toujours en direct, toujours synchronisée.

---

## État : CONSTRUIT 

Tous les composants principaux sont réalisés et tournent. Voir les notes internes pour le journal de construction complet.

---

## Principes de conception

| Principe | Réalisation |
|---|---|
| **Toujours en direct** | Envoi WebSocket — aucune interrogation répétée, mises à jour immédiates |
| **Sans installation** | Un seul fichier HTML, s'ouvre dans n'importe quel navigateur |
| **Contexte par projet** | Chaque vue se limite au projet choisi |
| **Historique digne d'un audit** | Chaque erreur, correction et vérification est consignée durablement |
| **Extensible** | Le catalogue de compétences et le coffre d'identifiants font grandir le système depuis l'application |
| **Synchronisation Obsidian** | Les événements importants sont écrits automatiquement dans le coffre |
| **Détection automatique des clés** | .env, os.environ et Gestionnaire d'identifiants Windows examinés au démarrage |

---

## Outils techniques

| Couche | Technologie |
|---|---|
| **Serveur** | FastAPI + Python (asynchrone) |
| **Temps réel** | WebSocket (natif dans FastAPI) |
| **Base de données** | SQLite (aiosqlite) |
| **Interface** | Un seul fichier HTML — sans étape de compilation |
| **Graphiques** | Chart.js (CDN) |
| **Style** | Variables CSS — thème violet « verre liquide » |
| **Synchronisation Obsidian** | Écriture directe du fichier toutes les 60s |
| **Détection des clés** | `env_scanner.py` — bibliothèque standard uniquement |

---

## Système de design

### Variables de couleur

| Variable | Valeur | Rôle |
|---|---|---|
| `--acc` | `#c084fc` | Accent principal (violet) |
| `--acc2` | `#a855f7` | Accent plus foncé |
| `--green` | `#4ade80` | Succès / actif |
| `--amber` | `#fbbf24` | Avertissement |
| `--red` | `#f87171` | Erreur / file d'échecs |
| `--tx` | `#f0e8ff` | Texte principal |
| `--tx2` | `#c4b5d4` | Texte secondaire |
| `--tx3` | `rgba(196,181,212,.55)` | Texte discret |
| `--bd` | `rgba(200,120,255,.18)` | Bord des cartes |
| `--bd-hi` | `rgba(230,170,255,.38)` | Reflet du bord supérieur (effet verre) |
| `--glass` | `rgba(60,0,90,.45)` | Fond de la barre latérale |
| `--card` | `rgba(80,10,110,.22)` | Fond de base des cartes |
| `--hover` | `rgba(160,80,255,.12)` | Voile au survol |
| `--active-nav` | `rgba(192,132,252,.15)` | Fond de l'élément de navigation actif |
| `--input-bg` | `rgba(30,0,50,.5)` | Fond des champs de saisie |

### Fond

Trois dégradés radiaux, de `#3a0040` à `#05000a` :
- Halo en haut à gauche : `ellipse 140% 90% at 15% -5%`
- Halo en bas à droite : `ellipse 70% 60% at 85% 110%`
- Lueur centrale : `ellipse 50% 50% at 50% 50%`

### Carte « verre liquide »

```css
background: linear-gradient(135deg, rgba(130,45,170,.18), rgba(80,10,110,.12));
backdrop-filter: blur(20px) saturate(1.6);
border: 1px solid rgba(200,120,255,.22);
border-top-color: rgba(230,170,255,.38);
box-shadow: inset 0 1px 0 rgba(255,200,255,.07), 0 4px 24px rgba(80,0,120,.3);
```

### Typographie

```css
font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', system-ui, sans-serif;
/* Headings use letter-spacing: -0.02em for Apple-like tight spacing */
```

### Icônes

Toutes les icônes sont des **SVG intégrés** — ni emoji, ni symbole unicode, ni police d'icônes. Chacune est un `<svg viewBox="0 0 24 24">` avec `stroke="currentColor"` et `stroke-width="1.5"`. Le rendu est net à toutes les résolutions et la couleur suit le CSS.

### Nouvelles classes CSS (refonte et sessions suivantes)

| Classe | Objectif |
|---|---|
| `.code-editor-wrap` | Conteneur du panneau d'exécution de code |
| `.code-area` | Éditeur `<textarea>` à chasse fixe |
| `.code-output` | Affichage défilant de stdout/stderr |
| `.correction-item` | Carte d'une correction |
| `.correction-sev` | Badge de gravité (critical/high/medium/low) |
| `.correction-diff` | Affichage avant/après |
| `.project-grid` | Grille des projets sur 3 colonnes |
| `.project-card` | Carte de projet avec accent de couleur |
| `.cred-item` | Ligne d'identifiant (nom, masque, badge, affichage) |
| `.cred-reveal` | Bouton pour afficher une valeur masquée |
| `.skills-grid` | Grille des compétences sur 3 colonnes |
| `.skill-card` | Carte de compétence avec interrupteur |
| `.pipeline-item` | Ligne de résumé d'un pipeline ; `cursor:pointer` + mise en évidence au survol |
| `.pipeline-steps` | Conteneur horizontal des étapes du DAG |
| `.pipeline-node` | Une étape du DAG (couleur selon l'état) |
| `.pipeline-arrow` | Liaison `` entre les étapes du DAG |
| `#pipeline-drawer` | Panneau de détail de 500px à droite (glisse au clic sur un pipeline) |
| `#pipe-backdrop` | Fond plein écran derrière le panneau ; clic pour fermer |
| `.pipe-stage-head` | Titre de groupe d'étapes qui reste visible dans le panneau |
| `.pipe-task-row` | Ligne de tâche dépliable dans le panneau |
| `.drag-over` | Mise en évidence des cartes d'indicateurs pendant le glissement |
| `.kpi-card[draggable]` | Conteneur d'un indicateur déplaçable |
| `.ni` | Élément de navigation : `margin:0 -8px; padding:7px 16px; border-radius:0` (toute la largeur) |
| `.ni.active::before` | Barre de l'élément actif : `left:0` (était `-8px`) |

---

## Structure de navigation (29 vues)

```
Home
 ● Command Center drag-and-drop widget grid, briefing, gates

Monitor
 ○ Agents per-agent card, token bar, circuit state
 ○ Tasks Kanban board, DLQ card, Checkpoints card
 ○ Time per-task duration + ETA, global time view

Intelligence
 ○ Analytics Chart.js (real DB data): cost, SLA, ROI
 ○ Memory entities, similar notes, vault refactor, save
 ○ NL Query plain-English SQL results
 ○ Vault Chat conversational RAG over vault
 ○ TikToks TikTok knowledge processor
 ○ Code inline runner, git status, file browser
 ○ Activity full event log with level/agent filter
 ○ Corrections errordiagnosisdiffverify workflow
 ○ Eval Quality per-agent eval pass rates
 ○ Benchmarks agent leaderboard + recent runs
 ○ Errors error tracker + fix buttons
 ○ Prompts prompt version store (promote/rollback)
 ○ Capabilities live capability map

System
 ○ Projects DB-backed projects; New Project creates vault folder
 ○ Credentials API key vault, masked reveal, Rescan, expiry badges
 ○ Skills DB-backed toggle marketplace
 ○ Pipelines DAG visualiser + detail drawer
 ○ Schedule cron job list + Run/Pause/Delete
 ○ Trust Monitor quarantine, write log, vault activity, privacy policy
 ○ Config settings (WS URL, theme)
 ○ Agent Mesh mesh health per agent server
 ○ Logs raw log file viewer
 ○ API API explorer
```

Adaptable : la barre latérale devient une **barre en bas** à ≤640px.

---

## Vues de l'application (29)

| # | Vue | Ancre | Fonction principale |
|---|---|---|---|
| 1 | Command Center | `#cmd` | Indicateurs déplaçables, résumé sur 7 jours, approbations, agents, flux d'événements |
| 2 | Agents | `#agents` | Barre de tokens, état du disjoncteur, carte d'état par agent |
| 3 | Tasks | `#tasks` | Kanban à 4 colonnes, tâches échouées, points de sauvegarde, détail d'une tâche |
| 4 | Time | `#time` | Temps restant par tâche (`~Xm` / `~Xh Ym`), statistiques globales de calcul |
| 5 | Analytics | `#analytics` | Histogramme quotidien, courbe des coûts, par agent, anneau du SLA (Chart.js), données réelles |
| 6 | Memory | `#memory` | Entités, notes similaires, réorganisation et enregistrement dans le coffre |
| 7 | NL Query | `#nlquery` | Question en anglais courant, SQL contrôlé, tableau de résultats |
| 8 | Vault Chat | `#vaultchat` | Discussion RAG avec le coffre (Haiku + 8 meilleurs extraits de ChromaDB) |
| 9 | TikToks | `#tiktoks` | Traitement TikTok (Ollama/API/règles), essai à blanc, journal en direct |
| 10 | Code | `#code` | État Git, éditeur intégré, exécution en bac à sable, navigateur de fichiers |
| 11 | Activity Log | `#activity` | Journal complet, filtre par niveau et par agent, recherche par mot-clé |
| 12 | Corrections | `#corrections` | Erreur, diagnostic, comparaison, vérification, export vers le coffre Obsidian |
| 13 | Eval Quality | `#evalquality` | Taux de réussite par agent, nombre d'échecs, alertes de santé |
| 14 | Benchmarks | `#benchmarks` | Classement des agents, bandeau d'indicateurs, exécutions récentes |
| 15 | Errors | `#errors` | Suivi des erreurs, bouton de correction, statistiques |
| 16 | Prompts | `#prompts` | Versions des instructions : promouvoir ou revenir en arrière par agent |
| 17 | Capabilities | `#capabilities` | Carte des capacités en direct (grilles des fonctions et des agents) |
| 18 | Converter | `#converter` | Réécriture d'instructions : Haiku / Ollama (qwen3:8b) / Template |
| 19 | Plugins | `#plugins` | Découverte d'extensions : installer ou écarter |
| 20 | Projects | `#projects` | Stocké en base ; un nouveau projet crée un dossier dans le coffre |
| 21 | Credentials | `#credentials` | Coffre de clés, affichage masqué, nouvelle recherche, badges d'expiration |
| 22 | Skills | `#skills` | Catalogue stocké en base, interrupteurs, filtre par catégorie |
| 23 | Pipelines | `#pipelines` | Visualisation du DAG et panneau de détail de 500px avec tâches dépliables |
| 24 | Schedule | `#schedule` | Liste des tâches cron : Run / Pause / Resume / Delete |
| 25 | Trust Monitor | `#trust` | Quarantaine, journal d'écriture, activité du coffre, confidentialité |
| 26 | Config | `#config` | Réglages (reconnexion WebSocket, thème) |
| 27 | Agent Mesh | `#mesh` | Santé du réseau par port de serveur d'agent |
| 28 | Logs | `#logs` | Lecture des journaux bruts |
| 29 | API | `#api` | Explorateur d'API |
| 30 | Power | `#power` | Suivi du coût de l'électricité — watts du GPU, EUR/kWh, cumuls mensuels, historique |
| 31 | Research | `#research` | Travaux de recherche en boucle — démarrer, arrêter, reprendre, avancement, synthèse |
| 32 | Webhooks | `#webhooks` | Journal des webhooks reçus — appels récents, état HMAC, identifiants des tâches transmises |

### Registre des vues JS

```javascript
const VIEW_TITLES = {
 cmd: 'Command Center',
 agents: 'Agents',
 tasks: 'Tasks',
 time: 'Time Tracker',
 analytics: 'Analytics',
 memory: 'Memory',
 nlquery: 'NL Query',
 vaultchat: 'Vault Chat',
 tiktoks: 'TikToks',
 code: 'Code',
 activity: 'Activity Log',
 corrections: 'Corrections',
 evalquality: 'Eval Quality',
 benchmarks: 'Benchmarks',
 errors: 'Errors',
 prompts: 'Prompts',
 capabilities: 'Capabilities',
 converter: 'Converter',
 plugins: 'Plugins',
 projects: 'Projects',
 credentials: 'Credentials',
 skills: 'Skills',
 pipelines: 'Pipelines',
 schedule: 'Schedule',
 trust: 'Trust Monitor',
 config: 'Settings',
 mesh: 'Agent Mesh',
 logs: 'Logs',
 api: 'API Explorer',
};
```

---

## Navigation et mémorisation

### Navigation par ancre d'URL

```javascript
function switchView(id, el) {
 // Destroy all Chart.js instances to prevent canvas conflict
 Object.values(state.charts).forEach(c => { try { c.destroy() } catch(_) {} });
 state.charts = {};
 state.view = id;
 document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
 document.getElementById('view-' + id)?.classList.add('active');
 document.querySelectorAll('.ni').forEach(n => n.classList.remove('active'));
 (el || document.querySelector(`[data-view="${id}"]`))?.classList.add('active');
 document.getElementById('page-title').textContent = VIEW_TITLES[id] || id;
 history.replaceState(null, '', '#' + id);
 // Tab persistence — write last view so next boot restores it
 try { localStorage.setItem('evo_last_view', id); } catch(_) {}
 loadAndRender();
}

// Boot — priority: URL hash > localStorage > default 'cmd'
(async () => {
 const hashView = location.hash.slice(1);
 const storedView = (() => { try { return localStorage.getItem('evo_last_view'); } catch(_) { return null; } })();
 if (hashView && VIEW_TITLES[hashView]) {
 state.view = hashView; // URL hash wins
 } else if (storedView && VIEW_TITLES[storedView]) {
 state.view = storedView; // localStorage second
 }
 // else: default 'cmd' remains
 connectWS(); await loadAndRender(); checkHealth(); setInterval(checkHealth, 30000);
 window.addEventListener('popstate', () => {
 const v = location.hash.slice(1); if (v && VIEW_TITLES[v]) switchView(v);
 });
})();
```

### Clés localStorage

| Clé | Contenu |
|---|---|
| `evo_last_view` | Dernière vue active (onglet mémorisé, 2026-05-19) |
| `ecosystemWidgetOrder` | Ordre des cartes d'indicateurs déplacées |

```javascript
const DEFAULT_WIDGET_ORDER = ['kpi-tasks', 'kpi-running', 'kpi-cost', 'kpi-sla', 'kpi-health'];

function loadWidgetOrder() {
 try { const s = localStorage.getItem('ecosystemWidgetOrder'); if (s) return JSON.parse(s); }
 catch(_) {} return [...DEFAULT_WIDGET_ORDER];
}

function saveWidgetOrder() {
 const order = Array.from(document.querySelectorAll('#widget-grid [draggable="true"]'))
 .map(c => c.id).filter(Boolean);
 state.widgetOrder = order;
 try { localStorage.setItem('ecosystemWidgetOrder', JSON.stringify(order)); } catch(_) {}
}
```

---

## Architecture de la synchronisation en temps réel

```
Backend Event Bus
 │
 ▼
WebSocket Broadcaster (/ws)
 │
 ├──▶ Dashboard Browser (instant UI update)
 │ reconnect: 3s auto-retry
 │ keepalive: ping/pong every 25s
 │
 └──▶ Obsidian Sync Worker
 └──▶ sessions/live-session.md (every 60s)
 corrections/*.md (on new correction)
 agents/status.md (on agent change)

WebSocket Events:
 task_update · agent_heartbeat · stats_update
 env_scan_complete · skill_update · pipeline_event
```

---

## Examen automatique de .env (`env_scanner.py`)

Au démarrage et à la demande avec `POST /api/env/scan`.

```
Priority order:
 1. C:\...\Ecosystem\.env
 2. C:\...\Ecosystem\orchestrator\.env
 3. ../dashboard/../.env
 4. dashboard/.env
 + os.environ (current process)
 + Windows Credential Manager (cmdkey /list — read-only)

On key found:
 credentials.status = 'active'
 skills with matching requires_credentials status = 'active'
 broadcast("env_scan_complete", summary)
```

---

## Schéma de la base de données

```sql
tasks (id, name, agent_type, pipeline, stage, priority, status,
 instruction, result, error, tokens_used, cost_usd,
 created_at, started_at, completed_at,
 notes TEXT) -- T-NEW-31 migration

corrections (id, task_id, project, error_type, error_message,
 diagnosis, fix_applied, fix_description, verified,
 verification_notes, created_at, verified_at)

projects (id, name, path, rules JSON, created_at)

project_instructions (id, project_id, agent_type, content, version,
 created_at, updated_at)

credentials (key_name, description, status, unlocks_skills JSON,
 added_at, rotation_reminder_days)

skills (id, name, version, description, status,
 requires_credentials JSON, capabilities JSON,
 install_command, installed_at)

events (id, timestamp, level, event, data JSON)

agent_heartbeats (agent_id, agent_type, status, task_id, task_name,
 tokens_used, token_budget, error_count, circuit_state,
 cost_usd, last_seen)
```

---

## Organisation des fichiers

```
dashboard/
├── main.py FastAPI backend + WebSocket server + env scan endpoints
├── database.py SQLite models + async queries (8 tables)
├── ws_manager.py WebSocket connection manager + broadcaster
├── obsidian_sync.py Vault sync worker (60s interval)
├── env_scanner.py API key auto-detection (stdlib only) NEW
├── config.py Ports, paths, settings
├── index.html Complete frontend SPA — liquid glass purple theme REDESIGNED
└── dashboard.db SQLite database (auto-created on first run)

project root/
└── .env.example Key template (10 keys documented) NEW
```

---

## Ports

| Service | Port |
|---|---|
| API de l'orchestrateur | 8765 |
| Application du tableau de bord + WebSocket | 8766 |

---

## Format des durées et du temps restant

```javascript
fmtETA(minutes) // <60 "~Xm" | ≥60 "~Xh Ym"
fmtDuration(seconds)// s / m s / h m
```

---

## Décisions

### 2026-06-01 — Session I : améliorations inspirées d'Open Claw/Hermes
Tuile de rythme : ss-rate-tile dans le bandeau du haut calcule (total_cost_usd/uptime_hours)*24*30, soit une projection du coût mensuel.
 Affiche « -- » si la durée de fonctionnement est < 60s. loadOrchStatus() enregistre dans state.orchStatus et déclenche renderSummaryStrip().
Section des compétences générées : GET /api/skills/auto lit VAULT/Knowledge/Skills/*.md (sauf _index.md),
 analyse les métadonnées et renvoie [{agent_type, task_slug, created}]. loadAutoSkills() affiche un tableau Name/Source/Created
 dans auto-skills-section, sous la grille. loadSkills() appelle loadAutoSkills() à la fin.
Choix des tuiles du bandeau : les 9 tuiles existantes ont reçu un identifiant (ss-tasks-tile ... ss-ping-tile).
 Vue des réglages : section « Status Strip » avec des interrupteurs, via renderStripPrefRows().
 applyStripPrefs()/saveStripPref()/_loadStripPrefs() gèrent la clé localStorage strip_prefs.
 Préférences appliquées à chaque changement et à chaque chargement de page.


### 2026-06-01 — Session A : icônes des agents
Les avatars à une lettre sont remplacés par des icônes SVG Lucide propres à chaque type d'agent.
Ajout de la constante `AGENT_ICONS` (23 entrées : 18 existantes + 5 nouveaux agents prévus) avant `renderAgents()`.
Chaque icône est un SVG 16x16 avec `stroke="currentColor"`, pour reprendre l'accent violet.
Appliquées aux cartes de agents-grid (vers la ligne 6157) et à la petite liste des meilleurs agents.
Solution de repli : `AGENT_ICONS[role] || escHtml(displayName[0].toUpperCase())`, pour que les types inconnus s'affichent quand même.
Aussi corrigé : exemples de clés masquées écrits en dur retirés ; port de la carte de santé rendu générique.


### 2026-06-01 — T-NEW-61 : adresses des règles d'agent par projet
`GET /api/projects/{project_id}/agent-rules/{agent_type}` — renvoie le contenu du fichier, ou une chaîne vide s'il manque.
`POST /api/projects/{project_id}/agent-rules/{agent_type}` (authentification requise) — appelle `log_project_agent_rule()`, renvoie `{ok, path}`.


### 2026-06-01 — T-NEW-51 : grille des sessions d'agents
Relais `GET /api/agents/sessions` ajouté. Champ `state.agentSessions`. Fonctions `loadAgentSessions()` + `renderAgentSessions()`. Grille des sessions en direct au-dessus du réseau dans la vue Agents. Actualisée aux événements WS `agent_heartbeat`.

### 2026-06-01 — Nouvelles adresses (T-NEW-48/50/56/58/59/60/62)
`POST /api/agents/{type}/rule` | `GET /api/agents/sessions` | `POST /api/paperless/sync` | `POST /api/tools/wrap` + `/wrap/confirm` | `POST /api/images/generate` | `POST /api/security/scan-url` | `POST /api/skills/scan` | `POST /api/animations/generate` + `GET /api/animations/{job_id}`

### 2026-06-01 — 8 nouvelles adresses (T-NEW-48/50/56/58/59/60/62)
, , , , , , , , , .

| Date | Décision |
|---|---|
| 2026-05-27 | T-NEW-35 : indicateur de santé ajouté à DEFAULT_WIDGET_ORDER ; score composé de 5 dimensions (taux de réussite 40pt, SLA 20pt, RTT 15pt, marge de budget 15pt, taux d'erreur 10pt) |
| 2026-05-27 | T-NEW-33 : contrôle du budget dans l'orchestrateur et non dans le tableau de bord, pour éviter une double écriture ; le tableau de bord lit `_budget_pause_active` |
| 2026-05-27 | T-NEW-26 : l'annulation groupée ne touche que la base du tableau de bord, pas les tâches déjà dans la file en mémoire de l'orchestrateur (compromis acceptable pour une première version) |
| 2026-05-27 | T-NEW-31 : notes stockées dans la table des tâches (migration ALTER TABLE) plutôt que dans une table à part, pour chercher une tâche sans jointure |
| 2026-05-27 | T-NEW-13, recherche de tâches : `/api/tasks/search` est déclarée AVANT la route `/{task_id}` — FastAPI compare dans l'ordre de déclaration |
| 2026-05-25 | Versions des instructions : enregistrer, promouvoir et revenir en arrière passent par le relais vers l'orchestrateur — le tableau de bord ne gère jamais cet état lui-même |
| 2026-05-25 | Fonction `_orch_hdrs()` — centralise l'envoi de `X-API-Key` ; les 13 appels relayés vers l'orchestrateur sont à jour (audit de la session 46) |

---

## Notes liées

- [Orchestration](/notes/orchestration) — source principale des tâches et des agents
- [Skills Registry](/notes/skills-registry) — données du catalogue de compétences
- Credential Manager — données du coffre d'identifiants
- [Observability](/notes/observability) — flux d'événements et de mesures
- Business Intelligence — données du panneau d'analyse
- [Pipeline Manager](/notes/pipeline-manager) — données de la visualisation des pipelines
- notes internes — journal de construction des tâches 12 et 13
