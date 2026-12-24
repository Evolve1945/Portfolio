> Chaque type d'agent tourne comme un processus FastAPI séparé, sur son propre port. L'orchestrateur répartit les tâches par HTTP au lieu de threads internes : chaque agent peut être dimensionné, déployé et surveillé séparément.

---

## Architecture

```
Orchestrator :8765
 │
 │ POST /run (parallel fan-out via MeshClient)
 │
 ├──▶ architect :8770
 ├──▶ coder :8771
 ├──▶ reviewer :8772
 ├──▶ tester :8773
 ├──▶ devops :8774
 ├──▶ security :8775
 ├──▶ researcher :8776
 ├──▶ documenter :8777
 ├──▶ analyst :8778
 ├──▶ vision :8779
 ├──▶ memory :8780
 ├──▶ writer :8781
 ├──▶ summarizer :8782
 ├──▶ designer :8783
 ├──▶ executor :8784
 ├──▶ monitor :8785
 ├──▶ planner :8786
 ├──▶ scheduler :8787
 ├──▶ vault-security :8788
 ├──▶ vault-curator :8789
 ├──▶ repo-scout :8790
 ├──▶ processor :8791
 └──▶ deep-researcher :8792
```

---

## Fichiers

| Fichier | Rôle |
|---|---|
| `orchestrator/mesh/agent_server.py` | Serveur FastAPI lancé par chaque processus d'agent |
| `orchestrator/mesh/mesh_client.py` | Client HTTP de répartition, côté orchestrateur |
| `orchestrator/mesh/agent_registry.py` | Gestion des processus — démarrage, arrêt, contrôle, relance automatique |
| `orchestrator/mesh/agents.yaml` | Ports, modèle, délai et budget de tokens par type d'agent |
| `orchestrator/mesh/__init__.py` | Éléments exportés par le paquet |
| `start_mesh.ps1` | Lance tous les agents, l'orchestrateur et le tableau de bord |

---

## Adresses d'un serveur d'agent

Chaque agent a la même interface REST :

| Méthode | Chemin | Description |
|---|---|---|
| `POST` | `/run` | Envoyer une tâche et attendre le résultat |
| `POST` | `/run/async` | Envoyer une tâche et recevoir tout de suite un `job_id` |
| `GET` | `/job/{job_id}` | Suivre une tâche asynchrone |
| `GET` | `/health` | Santé et état du disjoncteur |
| `GET` | `/info` | Configuration, instructions système et capacités de l'agent |
| `GET` | `/metrics` | Tokens, coût et erreurs cumulés |

### Format d'une demande de tâche

```json
{
 "task_id": "uuid",
 "name": "Write a JSON parser",
 "instruction": "Write a streaming JSON parser in Python...",
 "token_budget": 4096,
 "priority": 5,
 "trust_level": "INTERNAL",
 "metadata": {}
}
```

### Format d'un résultat de tâche

```json
{
 "task_id": "uuid",
 "agent_type": "coder",
 "status": "completed",
 "output": "...",
 "model_used": "claude-sonnet-4-6",
 "tokens_in": 512,
 "tokens_out": 1024,
 "cost_usd": 0.0032,
 "duration_s": 4.2,
 "trust_out": "INTERNAL"
}
```

---

## Liste des ports

| Agent | Port | Modèle |
|---|---|---|
| architect | 8770 | claude-sonnet-4-6 |
| coder | 8771 | claude-sonnet-4-6 |
| reviewer | 8772 | claude-sonnet-4-6 |
| tester | 8773 | claude-sonnet-4-6 |
| devops | 8774 | claude-sonnet-4-6 |
| security | 8775 | claude-sonnet-4-6 |
| researcher | 8776 | claude-haiku-4-5 |
| documenter | 8777 | claude-haiku-4-5 |
| analyst | 8778 | claude-haiku-4-5 |
| vision | 8779 | claude-sonnet-4-6 |
| memory | 8780 | claude-haiku-4-5 |
| writer | 8781 | claude-haiku-4-5 |
| summarizer | 8782 | claude-haiku-4-5 |
| designer | 8783 | claude-sonnet-4-6 |
| executor | 8784 | claude-sonnet-4-6 |
| monitor | 8785 | claude-haiku-4-5 |
| planner | 8786 | claude-sonnet-4-6 |
| scheduler | 8787 | claude-haiku-4-5 |
| vault-security | 8788 | claude-sonnet-4-6 |
| vault-curator | 8789 | claude-haiku-4-5 |
| repo-scout | 8790 | claude-sonnet-4-6 |
| processor | 8791 | qwen-long (llama.cpp local :11435) |
| deep-researcher | 8792 | sonar-pro (Perplexity) |

---

## Activation

### Activer le réseau HTTP

Ajouter à `.env` :

```
USE_HTTP_MESH=true
```

Avec `USE_HTTP_MESH=false` (par défaut), l'orchestrateur garde ses threads internes : rien ne change.

**État au 2026-06-09 :** `USE_HTTP_MESH=true` dans `.env` — les 23 serveurs d'agents (8770-8792) tournent comme des processus FastAPI séparés. Vérifié en direct : 23/23 `/health` répondent ok, et `/agents/mesh` de l'orchestrateur voit les 23 joignables.

### Lancement

```powershell
.\start_mesh.ps1 # all agents + orchestrator + dashboard
.\start_mesh.ps1 -Agent coder # single agent
```

### Un seul agent, à la main

```bash
python orchestrator/mesh/agent_server.py --agent coder --port 8771
```

---

## Exemple de répartition

```python
from mesh import MeshClient, MeshTask, fan_out

results = fan_out([
 MeshTask(task_id="1", name="Design API", instruction="...", agent_type="architect"),
 MeshTask(task_id="2", name="Write tests", instruction="...", agent_type="tester"),
 MeshTask(task_id="3", name="Research JWT", instruction="...", agent_type="researcher"),
])
# All three run in parallel; results list preserves input order
```

---

## Adresses REST de l'orchestrateur (nouvelles)

| Adresse | Description |
|---|---|
| `GET /agents/mesh` | Santé de l'ensemble des serveurs d'agents |
| `GET /agents/mesh/metrics` | Tokens, coût et erreurs par agent |
| `POST /agents/mesh/task` | Envoi direct d'une tâche à un agent (pour les tests) |

---

## Sécurité

- **Contrôle de confiance** — les demandes avec `trust_level=UNKNOWN` sont refusées avant exécution
- **Recherche de secrets** — la consigne est examinée avant traitement (tâche 88)
- **Encadrement du contenu externe** — `trust_level=EXTERNAL` ajoute des consignes contre les injections aux instructions système (tâche 85)
- **Contrôle de la sortie** — les réponses sont examinées pour repérer des secrets avant d'être renvoyées (tâche 88)
- **Transmission de la confiance** — si l'entrée est EXTERNAL, `trust_out` reste EXTERNAL, quel que soit le traitement

---

## Registre des agents

L'`AgentRegistry` gère les processus :

```python
from mesh.agent_registry import AgentRegistry

registry = AgentRegistry(auto_restart=True, health_interval_s=15)
registry.start_all()
registry.start_monitor() # background health + auto-restart loop
registry.status() # dict of all agent states
registry.stop_all()
```

La relance automatique se déclenche quand :
- Le processus s'arrête sans prévenir (`proc.poll() is not None`)
- `/health` renvoie `"offline"` alors que le processus tourne encore (par exemple bloqué)

Abandon après `max_restarts=10`, pour éviter une boucle de plantages.

---

## Disjoncteur

Chaque serveur d'agent a son propre disjoncteur :

| État | Condition | Comportement |
|---|---|---|
| `closed` | Normal | Les tâches s'exécutent normalement |
| `open` | ≥5 échecs de suite | Les demandes renvoient 503 immédiatement |
| `half_open` | 60s après l'ouverture | La demande suivante est tentée — si elle réussit, le circuit se referme |

L'état du circuit est visible sur `/health` et `/metrics`.

---

## Notes liées

- [Orchestration](/notes/orchestration) — l'orchestrateur utilise MeshClient quand USE_HTTP_MESH=true
- Self-Healing System — le watchdog et AgentRegistry relancent après un plantage
- Agent Contracts — chaque agent applique son propre contrat au niveau HTTP
- Trust Boundary Classifier — trust_level accompagne chaque requête HTTP
- Secret Isolation — la recherche de secrets tourne dans agent_server.py avant l'exécution
- [Dashboard Architecture](/notes/dashboard-architecture) — l'adresse de santé /agents/mesh alimente le panneau des agents

## Décisions

### 2026-06-01 — Sessions C+D+E : 5 nouveaux agents enregistrés (ports 8788-8792)
vault-security (8788, sonnet, extended) : contrôle de conformité du coffre — liens cassés, métadonnées manquantes, fichiers orphelins.
vault-curator (8789, haiku, none) : entretien du coffre — trie Inbox/, supprime les doublons de Knowledge/, corrige les tags.
repo-scout (8790, sonnet, enhanced) : découverte et évaluation de dépôts GitHub, écrit dans VAULT/Knowledge/Repos/.
processor (8791, qwen-long->llama.cpp local, enhanced) : traitement de documents et de fichiers avec le modèle Qwen local.
deep-researcher (8792, sonar-pro, enhanced) : recherche web avec citations, par l'API Perplexity.
Les 5 sont enregistrés dans : prompts.py, agents.yaml, AGENT_CONFIG d'orchestrator.py, _MESH_AGENTS de watchdog.py, obsidian_writer._ROUTE.
3 tâches cron ajoutées à schedules.yaml : vault-security chaque jour à 03:00, vault-curator le dimanche à 04:00, repo-scout le mercredi à 10:00.


### 2026-06-01 — T-NEW-61 : ajout des règles par projet
`agent_server._execute()` lit `req.metadata["project_id"]` après avoir chargé les règles globales de l'agent (T-NEW-48). S'il est défini, cherche `VAULT/agents/{project_id}/{agent_type}/rules.md`. Si le fichier existe, place un bloc `## Project {id} Rules` AU-DESSUS des règles globales. Ordre : règles du projet -> règles globales de l'agent -> instructions du rôle.


### 2026-06-01 — T-NEW-48 : ajout des règles apprises
`agent_server.py._execute()` lit `VAULT/agents/{agent_type}/rules.md` avant de construire les instructions système. S'il n'est pas vide, place `## Learned Rules for {type}\n{content}\n---\n` en tête. Ignore en silence les erreurs de lecture. Contrôlé par la variable `CLAUDE_VAULT_PATH`.


### 2026-06-01 — Session H : boucle de correction des erreurs (T-H)
Le bloc T-H d'agent_server._execute() est placé après T-NEW-48. Il lit VAULT/agents/{agent_type}/corrections.md s'il existe, retire les métadonnées et place une section « ## Past Corrections for {type} » AU-DESSUS des règles globales (T-NEW-48). Même protection try/except. Ordre des instructions : corrections passées -> règles apprises -> règles du projet -> instructions du rôle.
POST /api/agents/{agent_type}/correction (authentification requise) ajoutée au tableau de bord : appelle ObsidianWriter.log_correction(), renvoie {ok, path}.
