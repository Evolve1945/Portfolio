> Voir en temps réel **chaque agent, chaque tâche, chaque erreur** — la tour de contrôle de l'écosystème.

**État : CONSTRUIT.** Tourne sur `http://localhost:8766`. Voir [Dashboard Architecture](/notes/dashboard-architecture) pour la description technique complète, et les notes internes pour le journal de construction.

---

## De quoi s'agit-il

Une application monopage en un seul fichier (`dashboard/index.html`), servie par FastAPI (`dashboard/main.py`) sur le port 8766. Toutes les mises à jour arrivent par WebSocket, sans interrogation répétée.

**29 vues** réparties en groupes de navigation (12 à l'origine, étendues par les tâches 139/140 et les audits des 2026-05-15 et 2026-05-19) :
- **Home** — Command Center (grille de widgets déplaçables), Briefing (résumé sur 7 jours)
- **Monitor** — Agents, Tasks (Kanban, points de sauvegarde, tâches échouées), Time (durées estimées)
- **Intelligence** — Analytics (Chart.js), Memory (entités, notes similaires, enregistrement dans le coffre), NL Query, Vault Chat, TikToks, Code (et état Git), journal d'activité, Corrections, Eval Quality, Benchmarks, Errors, Prompts, Capabilities
- **System** — Projects, Credentials, Skills, Pipelines, Schedule, Trust (et politique de confidentialité), Config, Agent Mesh, Logs, API

---

## Design

Style verre sombre avec un fond en dégradé violet autour de `#3a0040`. Les cartes utilisent `backdrop-filter: blur(20px)` avec des fonds violets semi-transparents : l'effet « verre liquide », avec un reflet clair sur le bord supérieur.

Entièrement adaptable : barre latérale sur ordinateur, onglets en bas sur mobile (≤640px).

Icônes SVG partout : ni emoji ni symbole unicode dans l'interface.

---

## Navigation par ancre d'URL

Chaque vue a une ancre stable, donc `Ctrl+R` garde la section en cours. Aucun rechargement nécessaire.

```javascript
// Navigate to any view
history.replaceState(null, '', '#' + viewId);

// On boot — restore the view from URL
const hashView = location.hash.slice(1);
if (hashView && VIEW_TITLES[hashView]) {
 state.view = hashView;
 // restore nav highlight + page title
}

// Browser back/forward button support
window.addEventListener('popstate', () => {
 const v = location.hash.slice(1);
 if (v && VIEW_TITLES[v]) switchView(v);
});
```

Ancres disponibles : `#cmd`, `#agents`, `#tasks`, `#time`, `#analytics`, `#code`, `#activity`, `#corrections`, `#projects`, `#credentials`, `#skills`, `#pipelines`, `#mesh`, `#logs`, `#config`, `#api`, `#memory`, `#schedule`, `#trust`, `#nlquery`, `#vaultchat`, `#tiktoks`, `#memory`, `#evalquality`, `#benchmarks`, `#errors`, `#prompts`, `#capabilities`, `#converter`, `#plugins`, `#briefing`.

---

## Onglet mémorisé (localStorage)

`switchView()` enregistre la vue active dans localStorage à chaque navigation :

```javascript
localStorage.setItem('evo_last_view', id);
```

Ordre de priorité au démarrage :
1. Ancre d'URL (si présente et valide)
2. `localStorage.getItem('evo_last_view')` (sans ancre d'URL)
3. Par défaut : `'cmd'`

L'ordre des widgets (cartes d'indicateurs) est enregistré à part, sous la clé `localStorage` `ecosystemWidgetOrder`.

---

## Ordre des widgets mémorisé (localStorage)

La grille d'indicateurs du Command Center se réorganise par glisser-déposer. La disposition survit au rechargement et à `Ctrl+R` grâce à `localStorage`.

```javascript
const STORAGE_KEY = 'ecosystemWidgetOrder';
const DEFAULT_WIDGET_ORDER = ['kpi-tasks', 'kpi-running', 'kpi-cost', 'kpi-sla'];

// Load on boot
function loadWidgetOrder() {
 try {
 const s = localStorage.getItem(STORAGE_KEY);
 if (s) return JSON.parse(s);
 } catch (_) {}
 return [...DEFAULT_WIDGET_ORDER];
}

// Save on drop
function saveWidgetOrder() {
 const order = Array.from(
 document.querySelectorAll('#widget-grid [draggable="true"]')
 ).map(c => c.id).filter(Boolean);
 state.widgetOrder = order;
 localStorage.setItem(STORAGE_KEY, JSON.stringify(order));
}
```

Événements : `dragstart`, `dragover`, `dragleave`, `drop`. Les cartes survolées sont mises en évidence avec `.drag-over`.

---

## Vues — référence détaillée (29 au total)

### 1. Command Center (`#cmd`)

**Vue d'accueil.** Tout l'écosystème en un coup d'œil.

- **Cartes d'indicateurs** — 4 cartes déplaçables : total des tâches, agents en cours, coût du jour (USD), respect du SLA (%). Réorganisation par glisser-déposer ; disposition enregistrée dans localStorage.
- **Carte de résumé sur 7 jours** — tâches réussies et échouées, coût, taux de réussite des évaluations, meilleur agent.
- **Panneau des agents actifs** — barres de tokens en direct, état du disjoncteur (closed / open / half-open), heure du dernier signal.
- **Panneau des approbations** — demandes en attente avec boutons approuver et rejeter ; fonctionne sans Discord.
- **Flux d'événements** — journal défilant des événements WebSocket récents, avec niveau (INFO / WARN / ERROR) et heure.
- **État du serveur** — indicateur `Connected` (vert) ou `Disconnected` (rouge) selon l'état du WebSocket.
- **Widget d'état de l'orchestrateur** — `#orch-status-card` montre en ligne ou hors ligne, longueur de la file, tâches en cours, durée de fonctionnement ; interroge `/api/orchestrator/status` à l'ouverture puis toutes les 30s. Le relais contrôle `/health` sur le port 8765. (session 31)
- **Panneau de détail d'une tâche** — un clic sur une carte ouvre un panneau latéral (`#task-drawer`) avec la consigne complète, le résultat, l'erreur, les étapes (créée, démarrée, terminée, durée), les tokens, le coût, model_used et le pipeline. (session 31)

Source des données : `GET /api/tasks`, `GET /api/agents`, `GET /api/briefing`, `GET /api/gates`, `GET /api/orchestrator/status`, plus les événements WebSocket `task_update` / `agent_heartbeat`.

---

### 2. Agents (`#agents`)

Cartes de suivi par agent. Une carte par agent enregistré dans le réseau.

- Nom de l'agent et badge de type
- Barre de tokens : `tokens_used / token_budget`, avec un code couleur (vert, orange, rouge)
- Badge d'état du disjoncteur : `CLOSED` (normal), `OPEN` (déclenché), `HALF-OPEN` (en test)
- Nom et état de la tâche en cours
- Nombre d'erreurs et temps écoulé depuis le dernier signal
- Coût cumulé (USD)

Source des données : `GET /api/agents` + événements WebSocket `agent_heartbeat`.

---

### 3. Tâches — tableau Kanban (`#tasks`)

Kanban à quatre colonnes ; un clic ouvre le détail d'une tâche.

**Colonnes :** `Queued` `Running` `Done` `Failed`

Chaque carte de tâche montre :
- Nom de la tâche (raccourci)
- Badge du type d'agent
- Étape du pipeline
- Coût en tokens et durée

**Détail d'une tâche** (clic sur une carte) :
- Texte complet de la consigne
- Résultat ou message d'erreur
- Nombre de tokens, coût, dates
- Lien vers le journal des corrections en cas d'erreur

**Carte des tâches échouées** — masquée quand elle est vide ; liste les tâches de la file d'échecs avec un bouton Retry.

**Carte des points de sauvegarde** — liste les points actifs ; bouton Replay par tâche (`POST /api/checkpoints/{task_id}/replay`). Masquée quand elle est vide.

Source des données : `GET /api/tasks`, `GET /api/dlq`, `GET /api/checkpoints` + événements WebSocket `task_update`.

---

### 4. Suivi du temps (`#time`)

Durée et temps restant estimé par tâche.

- Liste des tâches en cours et terminées avec leur durée
- Format du temps restant : `< 60 min "~Xm"`, `≥ 60 min "~Xh Ym"`
- Statistiques globales : durée moyenne, tâche la plus longue, temps de calcul total
- Code couleur : vert (dans les temps), orange (lent), rouge (estimation dépassée)

---

### 5. Analyse (`#analytics`)

Graphiques Chart.js pour suivre les tendances — tous utilisent les vraies données (tâche 139, 2026-05-15).

- **Volume quotidien de tâches** — histogramme, 14 derniers jours, depuis `/api/analytics` `.daily[]`
- **Coût quotidien** — courbe, coût par jour, même source
- **Coût par agent** — histogramme depuis `/api/analytics` `.by_agent[]`
- **Respect du SLA** — graphique en anneau, tâches conformes et non conformes
- **Résumé du retour sur investissement** — `roi_multiplier`, `value_created_usd`, `net_value_usd`, `time_saved_hours` insérés dans la page
- Les graphiques sont détruits et recréés à chaque changement de vue pour éviter les conflits de canvas

Source des données : `GET /api/analytics` — interroge la table `tasks` en direct à chaque requête.

---

### 6. Mémoire (`#memory`)

Interface avec le coffre Obsidian.

- **Vue d'ensemble de la mémoire** — notes de session récentes, paires clé-valeur des agents, événements, résumé des tâches
- **Section des entités** — recherche par type, liste avec badges de couleur ; `loadEntities()` / `searchEntities()` reliés à `GET /api/entities`
- **Notes similaires** — donner le chemin d'une note, obtenir les 8 notes de sens le plus proche (score >= 0.30), affichées en pastilles
- **Enregistrer dans le coffre** — fenêtre `_vaultSave()` : titre + contenu, `POST /api/memory/save`
- **Réorganisation du coffre** — champs dossier / nombre maximal de notes / essai à blanc ; `POST /api/vault/refactor` ; journal en direct et compteurs ; interroge `GET /api/vault/refactor/{job_id}` toutes les 2s

Source des données : `GET /api/memory`, `GET /api/entities`, `GET /api/entities/search`, `GET /api/memory/similar`, `POST /api/memory/save`.

---

### 7. NL Query (`#nlquery`)

Interface SQL en langage naturel sur la base des tâches.

- Zone de texte pour une question en anglais courant ; `POST /api/nl-query` la traduit avec Haiku en SQL contrôlé, exécuté par aiosqlite
- Résultats affichés dans un tableau
- Le bouton « Save to Vault » préremplit le titre et le contenu avec la question et les résultats, `POST /api/memory/save`

---

### 8. Vault Chat (`#vaultchat`)

Discussion RAG avec le coffre Obsidian.

- `#vc-history`, zone de discussion défilante ; `#vc-input`, zone de texte (Entrée = envoyer, Maj+Entrée = nouvelle ligne)
- `POST /api/rag/chat` récupère les 8 meilleurs extraits de ChromaDB (score >= 0.30), appelle Haiku et renvoie `{answer, sources, context_chunks}`
- Les sources apparaissent sous chaque réponse
- `_mdToHtml()` affiche un markdown simple dans les réponses

---

### 9. TikToks (`#tiktoks`)

Interface du traitement des connaissances TikTok.

- Badge du moteur : vert = Ollama (qwen3:8b), jaune = API, gris = règles
- Case pour utiliser l'API en secours, essai à blanc, nombre maximal de notes
- `POST /api/tiktok/process` lance un travail en arrière-plan ; interroge `GET /api/tiktok/process/{job_id}` toutes les 2s
- Barre de statistiques : traités / écartés / catégories ; journal en direct

---

### 10. Analyse (`#analytics`)

Voir la section 5 ci-dessus.

---

### 11. Code (`#code`)

Exécution de code dans la page et navigateur des fichiers produits par les agents.

- **Carte d'état Git** — première carte de la vue ; montre la branche, les fichiers indexés, modifiés et non suivis, et les commits récents. Données : `GET /api/git/status`.
- **Éditeur de code** — `<textarea>` à police à chasse fixe
- **Choix du langage** — liste (Python, JavaScript, Bash, SQL)
- **Bouton Run** — `POST /api/code/run {code, lang, timeout}`, relayé vers le bac à sable de l'orchestrateur sur `:8765/sandbox/run`
- **Panneau de sortie** — sortie défilante, erreurs mises en évidence
- **Navigateur de fichiers** — `GET /api/files?type=generated` liste les fichiers ; `GET /api/files/read?path=` en charge un dans l'éditeur ; impossible de sortir du dossier

---

### 12. Journal d'activité (`#activity`)

Journal chronologique complet, avec filtres.

- Liste défilante avec heure, niveau (INFO / WARN / ERROR / DEBUG) et message
- Barre de filtres : par niveau, par agent, par mot-clé
- Chaque événement montre ses données structurées une fois déplié
- Défile jusqu'au dernier événement à chaque nouvel envoi WebSocket

Source des données : `GET /api/logs` (alias de `GET /api/events`) + tous les événements WebSocket `*_update`.

---

### 13. Corrections (`#corrections`)

Parcours complet : erreur, diagnostic, correction, vérification. Envoie aussi vers le coffre Obsidian.

Chaque correction montre :
- **Badge de gravité** : `critical` / `high` / `medium` / `low`
- **Message d'erreur** (texte d'origine)
- **Diagnostic** (analyse de la cause)
- **Avant/après** — comparaison du code dans la page
- **État de vérification** : `verified` ou `pending`
- **Bouton d'export** — écrit la correction dans `corrections/<id>.md` du coffre Obsidian

Source des données : `GET /api/corrections` + événement WebSocket `correction_event`.

---

### 14. Qualité des évaluations (`#evalquality`)

Scores d'évaluation et santé par agent.

- Lignes par agent : type, taux de réussite %, nombre d'échecs, dernière exécution
- État de chargement dans `#eval-agent-tbody` pendant l'arrivée des données
- `GET /api/evals` — lit `logs/prompt_stats.json` ; `GET /api/evals/summary` pour le taux de réussite global

---

### 15. Benchmarks (`#benchmarks`)

Classement des benchmarks et exécutions récentes.

- Bandeau d'indicateurs : meilleur agent, latence moyenne, nombre d'exécutions
- `#bm-leaderboard-tbody` — classement par score et par agent
- `#bm-recent-tbody` — exécutions les plus récentes avec leur date

Source des données : `GET /api/benchmarks`, `GET /api/benchmarks/leaderboard`.

---

### 16. Erreurs (`#errors`)

Suivi regroupé des erreurs.

- `#err-recent-tbody` — erreurs récentes avec type, agent et date
- Bouton de correction par erreur : `POST /api/errors/{id}/fix`
- Statistiques depuis `GET /api/errors/summary`

---

### 17. Prompts (`#prompts`)

Interface des versions d'instructions (prompts).

- `#prompts-tbody` — instructions actives par type d'agent, numéro de version, dernière mise à jour
- Boutons promouvoir et revenir en arrière sur chaque ligne

Source des données : `GET /api/prompts/{agent_type}`, `POST /api/prompts/{agent_type}/promote/{version}`, `POST /api/prompts/{agent_type}/rollback`.

---

### 18. Capacités (`#capabilities`)

Carte en direct des capacités du système.

- `#cap-features-grid` — tuiles des fonctions (indication de chargement pendant la récupération)
- `#cap-agents-grid` — tuiles de capacités par agent avec l'état du réseau
- Données : `GET /api/capabilities`

---

### 19. Convertisseur (`#converter`)

Moteur de réécriture d'instructions. Voir Features/Implemented/Prompt Converter pour la documentation complète.

- Trois boutons au choix : **Haiku** (par défaut), **Ollama**, **Template**
- Un badge montre le moteur actif (Claude Haiku / qwen3:8b / Template)
- Raccourci Ctrl+Entrée ; indicateur d'attente pendant la génération
- Bouton de copie après la génération ; « Send to Task Queue » préremplit la fenêtre de nouvelle tâche
- 10 règles de rédaction intégrées (précision du rôle, découpage de la tâche, format attendu, ajout de contexte, contraintes strictes ou souples, critères de réussite, gestion de l'incertitude, règles selon l'agent, raisonnement par étapes, limites du périmètre)

Source des données : `POST /api/convert-prompt`.

---

### 20. Extensions (`#plugins`)

Catalogue avec découverte automatique des extensions.

- `POST /api/plugins/scan` lance la découverte ; `POST /api/plugins/{id}/dismiss` (erreur 404 avant la correction du 2026-05-19)
- Une carte par extension découverte, avec boutons Install / Dismiss

Source des données : `GET /api/plugins`.

---

### 21. Projets (`#projects`)

Gestion de plusieurs projets — **stockée en base, sans données de démonstration en dur**.

- **Grille des projets** — une carte par projet, chargée depuis `GET /api/projects`
- Chaque carte montre : nom, description, état, nombre de tâches, tâches terminées, barre d'avancement
- **Calcul du nombre de tâches** : pour le projet Ecosystem (chemin égal à la racine d'Ecosystem), `_count_vault_tasks()` lit `Project Progress.md` dans le coffre pour vault_built/vault_planned ; pour les autres projets, compte dans SQLite
- **Ajout d'un projet** — la fenêtre « New Project » appelle `POST /api/projects` ; le serveur crée le dossier `VAULT/Projects/<safe_name>/` (le dossier parent `Projects/` est créé avec `parents=True, exist_ok=True` s'il manque) ; le nom est nettoyé de `< > : " / \ | ? *` et des caractères de contrôle ; le chemin est stocké dans la colonne SQLite `projects.path`
- Les nombres de tâches du coffre ne s'appliquent qu'au projet dont le chemin est la racine d'Ecosystem ; les autres ont `vault_built=0, vault_planned=0, vault_total=0`
- Un clic sur un projet montre les consignes par agent et l'historique des corrections

---

### 22. Identifiants (`#credentials`)

Coffre des clés d'API avec état en direct.

- **Lignes d'identifiants** — chacune montre : nom de la clé, valeur masquée (`sk-***...***`), état, compétence débloquée, indication d'expiration
- **Bouton Reveal** — appelle `GET /credentials/reveal?key=KEY_NAME` pour afficher la valeur un court instant
- **Bouton Rescan** — lance `POST /api/env/scan` pour rechercher les clés dans `.env`, le système et le Gestionnaire d'identifiants Windows
- **Cartes d'expiration** — avertissements orange pour les clés à renouveler bientôt
- Badges d'état : `active` (vert), `missing` (gris), `expires-soon` (orange), `expired` (rouge)

---

### 23. Compétences (`#skills`)

Catalogue de compétences à activer — données réelles de la base.

- **Grille des compétences** — une carte chacune, 3 colonnes sur ordinateur
- Chaque carte : nom, identifiant d'extension, catégorie, description, interrupteur actif/inactif
- **Onglets de filtre par catégorie** — All / Research / Coding / Data / Communication / Automation
- L'interrupteur appelle `PATCH /api/skills/{id}` avec `{status}` et met la carte à jour immédiatement
- Les compétences actives ont un bord violet et un badge « ACTIVE »
- Compétences lues avec `GET /api/skills` dans la base ; liste locale utilisée si l'API échoue

---

### 24. Pipelines (`#pipelines`)

Visualisation des pipelines, historique et **panneau de détail**.

- **Liste des pipelines** — chaque entrée montre : nom, état, dernière exécution, nombre d'étapes, agent ; curseur en main et mise en évidence au survol
- **Visualisation des étapes** — suite horizontale `[Step] [Step] [Step]` avec un code couleur (vert = terminé, orange = en cours, gris = en attente, rouge = échoué)
- **Panneau de détail** — un clic sur une carte fait glisser un panneau de 500px à droite, par-dessus un fond :
 - En-tête : nom du pipeline, état, bouton de fermeture
 - Barre d'avancement en segments de couleur (vert/bleu/rouge/gris)
 - Statistiques : terminées / en cours / échouées / en attente / coût / tokens
 - Tâches regroupées par champ `stage` ; le titre d'étape reste visible (`.pipe-stage-head`)
 - Chaque ligne de tâche (`.pipe-task-row`) : pastille d'état, nom, type d'agent, durée, coût, tokens, date
 - Un clic sur la ligne la déplie : erreur (bord gauche rouge) et résultat (bord gauche violet), défilants, limités à 800/1200 caractères
 - La flèche tourne de 90/270° pour indiquer l'état ouvert ou fermé
 - Fermeture : clic sur le fond (`#pipe-backdrop`) ou touche Échap
- Fonctions JS : `openPipelineDrawer(name)`, `closePipelineDrawer()`, `_renderPipelineDrawer(name, tasks)`, `togglePipeTask(row)`, `fmtDuration(ms)`
- Source des données : `GET /api/tasks?pipeline=<name>&limit=500`

---

### 25. Planification (`#schedule`)

Gestion des tâches cron.

- Liste des tâches avec nom, expression cron, dernière et prochaine exécution, état
- Boutons Run / Pause / Resume / Delete par tâche (tous branchés : `runScheduleJob()`, `toggleScheduleJob()`, `deleteScheduleJob()`)
- La liste des tâches est bien lue dans la réponse de `GET /api/schedule/jobs`

---

### 26. Trust Monitor (`#trust`)

Vue de la sécurité et de l'intégrité du coffre. Voir Features/Implemented/Trust Monitor pour la documentation complète.

- **Panneau de quarantaine** — notes sous le seuil de confiance ; bouton Promote par entrée (`POST /api/trust/promote`)
- **Journal d'écriture du coffre** — couleur de l'action, auteur, badge de confiance, taille ; données de `GET /api/trust/writelog`
- **Panneau de confidentialité** — listes de niveau par collection (CLOUD_ALLOWED / LOCAL_ONLY / REDACT_REQUIRED) + retour aux valeurs par défaut (`POST /api/privacy/policy/reset`)
- **Carte d'activité récente du coffre** — filtre : 24h / 3 jours / 7 jours / 30 jours ; nombre total ; tableau des fichiers `.md` modifiés récemment (chemin, date, size_bytes) ; actualisation toutes les 30s quand la vue est active
- `loadVaultActivity()` est appelée automatiquement par `loadTrustData()`
- Données : `GET /api/trust/quarantine`, `GET /api/trust/writelog`, `GET /api/trust/vault-activity?days=7&limit=60`

---

### 27. Config (`#config`)

Panneau de réglages.

- Adresse WebSocket — `let WS_URL` (était `const` avant la correction du 2026-05-19) ; `saveSettings()` lit `#setting-ws`, ferme la connexion et se reconnecte avec `connectWS()`
- Thème et autres préférences

---

### 28. Agent Mesh (`#mesh`)

Santé du réseau d'agents.

- État de chaque serveur d'agent (ports 8770–8792)
- Latence et taux d'erreur par adresse

Source des données : `GET /api/mesh/health`.

---

### 29. Journaux (`#logs`)

Lecture des fichiers de journaux bruts.

- Liste des fichiers depuis `GET /api/logs/files` ; contenu chargé dans une zone défilante
- Actualisé à chaque changement de vue

---

### Briefing (`#briefing`)

Résumé du système sur 7 jours. Aussi affiché dans le Command Center.

- Tâches réussies et échouées, coût, taux de réussite des évaluations, meilleur agent
- `GET /api/briefing`

---

## Détection automatique des clés d'API

À chaque démarrage, le serveur examine :
1. le fichier `.env` (4 emplacements possibles)
2. `os.environ` (processus en cours)
3. le Gestionnaire d'identifiants Windows (`cmdkey /list`)

Chaque clé trouvée rend l'identifiant actif et active automatiquement les compétences qui en ont besoin. La vue Credentials a un bouton **Rescan** (`POST /api/env/scan`).

---

## Navigation — éléments de la barre latérale

Les éléments sont mis en évidence sur toute la largeur (CSS ajouté le 2026-05-19) :

```css
.ni { margin: 0 -8px; padding: 7px 16px; border-radius: 0; }
.ni.active::before { left: 0; } /* active bar flush with sidebar edge */
```

Tous les éléments de navigation sont des `<button>` (y compris Memory, converti le 2026-05-19). Sur mobile, la marge revient à 0.

---

## Adresses de l'API — référence complète

| Adresse | Méthode | Fonction |
|---|---|---|
| `/api/tasks` | GET | Liste des tâches (accepte le filtre `?pipeline=`) |
| `/api/agents` | GET | État du dernier signal des agents |
| `/api/analytics` | GET | Coût, volume, SLA et retour sur investissement par jour |
| `/api/logs` | GET | Alias de `/api/events` |
| `/api/events` | GET | Journal brut des événements |
| `/api/corrections` | GET, POST | Corrections d'erreurs |
| `/api/projects` | GET, POST | Liste et création de projets (POST crée le dossier du coffre) |
| `/api/projects/{id}` | GET, PATCH | Détail et mise à jour d'un projet |
| `/api/projects/{id}/budget` | GET | Dépense par projet |
| `/api/credentials` | GET, POST | Coffre des identifiants |
| `/api/skills` | GET, POST | Liste et ajout de compétences |
| `/api/skills/{id}` | PATCH | Activer ou désactiver une compétence |
| `/api/plugins` | GET | Liste des extensions découvertes |
| `/api/plugins/scan` | POST | Relancer la recherche d'extensions |
| `/api/plugins/{id}/dismiss` | POST | Écarter une extension |
| `/api/plugins/{id}/install` | POST | Installer une extension |
| `/api/gates` | GET | Demandes d'approbation en attente |
| `/api/gate/decide` | POST | Approuver ou rejeter une demande |
| `/api/env/scan` | POST | Relancer l'examen de .env, du système et du Gestionnaire d'identifiants Windows |
| `/api/nl-query` | POST | Résultats SQL en langage naturel |
| `/api/rag/chat` | POST | Discussion RAG avec le coffre |
| `/api/memory` | GET | Vue d'ensemble de la mémoire du coffre |
| `/api/memory/similar` | GET | Recherche de notes similaires |
| `/api/memory/save` | POST | Enregistrer un résultat de l'IA dans le coffre |
| `/api/vault/refactor` | GET, POST | Travaux de réorganisation du coffre |
| `/api/vault/refactor/{job_id}` | GET | Suivre un travail de réorganisation |
| `/api/evals` | GET | Scores d'évaluation par agent |
| `/api/evals/summary` | GET | Taux de réussite global des évaluations |
| `/api/benchmarks` | GET | Exécutions de benchmarks |
| `/api/benchmarks/leaderboard` | GET | Classement des agents |
| `/api/benchmarks/{agent}` | GET | Benchmarks par agent |
| `/api/errors` | GET | Liste des erreurs |
| `/api/errors/summary` | GET | Statistiques des erreurs |
| `/api/errors/{id}/fix` | POST | Marquer une erreur comme corrigée |
| `/api/prompts/{agent_type}` | GET, POST | Versions des instructions |
| `/api/prompts/{agent_type}/promote/{version}` | POST | Promouvoir une version |
| `/api/prompts/{agent_type}/rollback` | POST | Revenir à une version précédente |
| `/api/capabilities` | GET | Carte des capacités du système |
| `/api/convert-prompt` | POST | Convertir ou réécrire des instructions (Haiku/Ollama/Template) |
| `/api/trust` | GET | Vue d'ensemble de la confiance |
| `/api/trust/quarantine` | GET | Notes en quarantaine |
| `/api/trust/writelog` | GET | Journal d'écriture du coffre |
| `/api/trust/promote` | POST | Promouvoir une note en quarantaine |
| `/api/trust/pending` | GET | Notes en attente de promotion |
| `/api/trust/vault-activity` | GET | Fichiers du coffre modifiés récemment (`?days=&limit=`) |
| `/api/privacy/policy` | GET, POST | Règles de confidentialité (cloud ou local par collection) |
| `/api/privacy/policy/reset` | POST | Rétablir les règles de confidentialité par défaut |
| `/api/checkpoints` | GET | Lister les points de sauvegarde actifs |
| `/api/checkpoints/{task_id}` | GET | Points de sauvegarde d'une tâche |
| `/api/checkpoints/{task_id}/replay` | POST | Rejouer une tâche depuis le dernier point |
| `/api/entities` | GET | Lister toutes les entités |
| `/api/entities/search` | GET | Chercher des entités |
| `/api/entities/{type}/{name}` | GET | Obtenir une entité précise |
| `/api/entities` | POST | Créer ou mettre à jour une entité |
| `/api/git/status` | GET | Branche Git, fichiers indexés, modifiés et non suivis, commits récents |
| `/api/files` | GET | Lister les fichiers de travail (`?type=generated`) |
| `/api/files/read` | GET | Lire un fichier de travail (`?path=`) |
| `/api/code/run` | POST | Exécuter du code (relayé vers le bac à sable) |
| `/api/schedule/jobs` | GET | Liste des tâches planifiées |
| `/api/mesh/health` | GET | Santé du réseau d'agents par port |
| `/api/dlq` | GET | Tâches de la file d'échecs |
| `/api/tiktok/process` | POST | Lancer un traitement TikTok |
| `/api/tiktok/process/{job_id}` | GET | Suivre un traitement TikTok |
| `/api/tiktok/process/backend` | GET | Moteur TikTok actif |
| `/api/briefing` | GET | Résumé sur 7 jours |

---

## Événements WebSocket

| Type d'événement | Déclencheur | Vues mises à jour |
|---|---|---|
| `task_update` | Changement d'état d'une tâche | Command Center, Tasks, Time |
| `agent_heartbeat` | Signal d'un agent | Command Center, Agents |
| `stats_update` | Envoi périodique de statistiques | Command Center, Analytics |
| `env_scan_complete` | Recherche de clés terminée | Credentials |
| `skill_update` | Compétence activée ou désactivée | Skills |
| `pipeline_event` | Changement d'étape d'un pipeline | Pipelines |
| `correction_event` | Nouvelle correction consignée | Corrections, Activity |

---

## Canaux de notification

| Canal | Déclencheur |
|---|---|
| Envoi WebSocket | Chaque changement d'état d'une tâche ou d'un agent (immédiat) |
| Obsidian `live-session.md` | Mis à jour toutes les 60s par le processus de synchronisation |
| Obsidian `corrections/*.md` | À chaque nouvelle correction |
| Obsidian `agents/status.md` | À chaque changement d'état d'un agent |

---

## Notes liées

- [Dashboard Architecture](/notes/dashboard-architecture) — description technique complète (vues, schéma, système de design)
- [Orchestration](/notes/orchestration) — source de tous les événements de tâches et d'agents
- [MCP Layer](/notes/mcp-layer) — serveur du tableau de bord exposé comme outil MCP
- Credential Manager — stockage du coffre d'identifiants
- [Skills Registry](/notes/skills-registry) — données du catalogue de compétences
- [Pipeline Manager](/notes/pipeline-manager) — données de la visualisation des pipelines
