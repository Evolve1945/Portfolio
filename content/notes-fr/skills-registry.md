> Le **gestionnaire de paquets des capacités de Claude** — découvre, installe, configure et active de nouvelles compétences et de nouveaux serveurs MCP en cours d'exécution, sans redémarrer l'écosystème.

---

## Principe

L'orchestrateur commence avec un ensemble de base. Avec le temps, il **grandit** en :
- Téléchargeant de nouveaux serveurs MCP (registre ou GitHub)
- Activant de nouvelles liaisons d'API quand des identifiants sont ajoutés
- Apprenant de nouveaux modèles d'instructions
- Combinant des compétences existantes en enchaînements plus complets

C'est l'équivalent de **npm** pour Node, **pip** pour Python, **Cowork plugins** pour cette application.

---

## Définition d'une compétence

Chaque compétence est un paquet qui se décrit lui-même :

```json
{
 "skill_id": "web-search-brave",
 "name": "Brave Search",
 "version": "1.2.0",
 "description": "Web search via Brave Search API",
 "type": "mcp_server",
 "entry": "python brave_search_mcp.py",
 "requires_credentials": ["BRAVE_API_KEY"],
 "capabilities": ["web_search", "news_search", "image_search"],
 "dependencies": [],
 "token_cost_estimate": "low",
 "install_script": "pip install brave-search-mcp"
}
```

---

## Structure du registre

```
skills/
├── registry.json master catalog of all known skills
├── installed.json currently active skills
├── available/ downloaded but not yet activated
│ └── brave-search-v1.2.0/
├── active/ currently running MCP servers
│ ├── obsidian-mcp/
│ ├── chromadb-mcp/
│ └── brave-search-mcp/
└── templates/ prompt templates per skill
 ├── web-search.md
 └── code-executor.md
```

---

## Cycle de vie d'une compétence

```
Discover
 │ (registry scan, GitHub search, user-provided URL)
 ▼
Evaluate
 │ (read skill manifest, check dependencies, check credential requirements)
 ▼
Install
 │ (download, pip/npm install, add to registry)
 ▼
Configure
 │ (inject credentials from Credential Manager)
 ▼
Activate
 │ (start MCP server, register tools with orchestrator)
 ▼
Hot-reload
 (orchestrator polls capability graph, new tools available immediately)
```

---

## Déclencheur : nouvelle clé d'API ajoutée

Quand un identifiant est ajouté au Credential Manager :

```python
def on_credential_added(key_name: str, key_value: str):
 # Find all skills that require this credential
 waiting_skills = registry.find_by_credential(key_name)
 for skill in waiting_skills:
 if all_dependencies_met(skill):
 activate_skill(skill)
 orchestrator.reload_capabilities()
 log(f"Auto-activated: {skill.name} (triggered by {key_name})")
```

**Exemple :**
- Ajout de `PERPLEXITY_API_KEY` : la compétence de recherche Perplexity s'active
- Ajout de `GITHUB_TOKEN` : le serveur MCP GitHub s'active
- Ajout de `NOTION_API_KEY` : le serveur MCP Notion s'active

---

## Vue Skills du tableau de bord

La vue Skills (`#skills`) du [Dashboard](/notes/dashboard) montre directement le registre. Elle utilise une liste `BUILTIN_SKILLS` placée dans `index.html` (aucun appel au serveur pour la base) :

```javascript
const BUILTIN_SKILLS = [
 { name:'Web Research', plugin:'research', cat:'research', desc:'Search and retrieve web content', active:true },
 { name:'Code Generation', plugin:'coding', cat:'coding', desc:'Write and refactor code', active:true },
 { name:'Data Analysis', plugin:'data', cat:'data', desc:'Analyse datasets and produce insights', active:true },
 { name:'File Management', plugin:'automation', cat:'automation', desc:'Create, move, and organise files', active:true },
 { name:'Web Scraping', plugin:'research', cat:'research', desc:'Extract structured data from pages', active:false },
 { name:'API Integration', plugin:'automation', cat:'automation', desc:'Call external REST/GraphQL APIs', active:false },
 { name:'Database Query', plugin:'data', cat:'data', desc:'Run SQL queries against databases', active:false },
 { name:'Email Automation', plugin:'communication', cat:'communication', desc:'Read, draft, and send emails', active:false },
 { name:'Document Processing',plugin:'data', cat:'data', desc:'Parse PDF, DOCX, and XLSX files', active:false },
 { name:'Image Analysis', plugin:'data', cat:'data', desc:'Analyse and describe images', active:false },
 { name:'Brave Search', plugin:'research', cat:'research', desc:'High-quality web search via Brave API', active:false, requires:'BRAVE_API_KEY' },
 { name:'GitHub Integration', plugin:'automation', cat:'automation', desc:'Read repos, create PRs, manage issues', active:false, requires:'GITHUB_TOKEN' },
];
```

**Fonctions de l'interface :**
- Grille de cartes sur 3 colonnes sur ordinateur, 1 colonne sur mobile
- Onglets de filtre : All / Research / Coding / Data / Communication / Automation
- L'interrupteur de chaque carte appelle `POST /api/skills/{id}/toggle`
- Compétences actives : bord violet, badge « ACTIVE »
- Compétences qui demandent un identifiant : badge gris avec un cadenas et le nom de la clé
- Chaque carte montre : nom, identifiant d'extension, catégorie, description

---

## Compétences intégrées (phase 1)

| Compétence | Identifiant nécessaire | Capacité |
|---|---|---|
| `computer-use` | Aucun | Vision de l'écran + saisie |
| `bash-executor` | Aucun | Commandes shell |
| `obsidian-mcp` | Aucun (local) | Lecture et écriture du coffre |
| `chromadb-mcp` | Aucun (local) | Recherche vectorielle |
| `web-fetch` | Aucun | Lecture d'une adresse web |
| `web-search-bing` | Intégré | Recherche web |

---

## Compétences téléchargeables (phase 2+)

| Compétence | Identifiant | Ce que cela débloque |
|---|---|---|
| `brave-search` | `BRAVE_API_KEY` | Meilleure recherche web |
| `github-mcp` | `GITHUB_TOKEN` | Lecture et écriture de dépôts, pull requests |
| `notion-mcp` | `NOTION_API_KEY` | Espace Notion |
| `slack-mcp` | `SLACK_BOT_TOKEN` | Messages Slack |
| `gmail-mcp` | Google OAuth | Lecture et envoi d'e-mails |
| `linear-mcp` | `LINEAR_API_KEY` | Suivi des tickets |
| `perplexity-mcp` | `PERPLEXITY_API_KEY` | Recherche assistée par IA |
| `openai-mcp` | `OPENAI_API_KEY` | Agent de secours GPT-4 |
| `elevenlabs-mcp` | `ELEVENLABS_KEY` | Sortie vocale |
| `stability-mcp` | `STABILITY_KEY` | Création d'images |

---

## Boucle de découverte

L'orchestrateur vérifie ses capacités au démarrage et après chaque changement :

```python
def audit_capabilities():
 installed = registry.list_installed()
 credentialed = credential_manager.list_available_keys()
 
 # Find skills that could be activated with available credentials
 activatable = [s for s in registry.list_all() 
 if all(c in credentialed for c in s.requires_credentials)
 and s not in installed]
 
 if activatable:
 log(f"New skills available to activate: {[s.name for s in activatable]}")
 # Optionally auto-activate or prompt user
```

---

## Mise à jour d'une compétence

```
Scheduled daily check:
 For each active skill:
 1. Check registry for newer version
 2. If update available: download to available/
 3. At next idle moment: swap active/ run tests promote
 4. If tests fail: rollback to previous version
```

---

## Notes liées

- [Orchestration](/notes/orchestration) — l'orchestrateur consulte le graphe de capacités avant de planifier
- Credential Manager — les identifiants déclenchent l'activation
- [Capability Graph](/notes/capability-graph) — carte en direct de ce que le système sait faire
- [MCP Layer](/notes/mcp-layer) — les compétences sont réalisées comme des serveurs MCP
- Prompt Library — chaque compétence vient avec ses modèles d'instructions
