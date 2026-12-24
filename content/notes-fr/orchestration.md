> Le **cerveau de l'écosystème** — découpe les tâches, choisit le bon agent, suit l'avancement, gère les échecs et rend compte des résultats.

---

## Architecture

```
 User / Claude
 │
 ▼
 ┌────────────────────────────────────┐
 │ ORCHESTRATOR AGENT │
 │ (Claude Sonnet — coordinator) │
 │ │
 │ 1. Parse intent │
 │ 2. Decompose into sub-tasks │
 │ 3. Select agent type per task │
 │ 4. Dispatch with context budget │
 │ 5. Collect results │
 │ 6. Synthesise final output │
 └────────────┬───────────────────────┘
 │
 ┌────────────┼────────────────────────┐
 ▼ ▼ ▼ ▼
Vision [[Research [[Code [[Write
 Agent Agent]] Agent]] Agent]]
 Screen obs Web fetch Code exec Docs/reports
```

---

## Types d'agents

| Agent | Modèle | Outils | Spécialité |
|---|---|---|---|
| **Orchestrateur** | claude-sonnet-4-6 | tous | Planification des tâches, synthèse |
| **Agent vision** | claude-sonnet-4-6 | computer-use | Interaction avec l'écran |
| **Agent recherche** | claude-haiku-4-5 | web_search, web_fetch | Recherche d'informations |
| **Agent code** | claude-sonnet-4-6 | bash, read, write, edit | Écriture et exécution de code |
| **Agent rédaction** | claude-haiku-4-5 | read, write | Création de documents |
| **Agent mémoire** | claude-haiku-4-5 | obsidian MCP | Entretien du graphe de connaissances |

---

## Méthode de découpage des tâches

```
ORCHESTRATOR SYSTEM PROMPT (excerpt):

You are the master orchestrator. When given a task:
1. Break it into atomic sub-tasks (each completable in <10 tool calls)
2. Identify dependencies between sub-tasks (DAG)
3. Assign each sub-task to the cheapest capable agent
4. Set a token_budget per sub-task (default: 8000 tokens)
5. Dispatch in parallel where dependencies allow
6. On failure: retry once, then escalate to user
```

---

## Méthode de communication entre agents

```json
{
 "task_id": "uuid-v4",
 "parent_id": "orchestrator-uuid",
 "agent_type": "research",
 "instruction": "Find all Apollo streaming encoder options supporting AV1",
 "context_budget": 4000,
 "tools_allowed": ["web_search", "web_fetch"],
 "memory_keys": ["apollo-encoder-decisions"],
 "output_format": "structured_json",
 "deadline_ms": 30000,
 "retry_policy": {"max_retries": 2, "backoff_ms": 1000}
}
```

---

## Gestion des erreurs et reprise

```
Task fails
 │
 ├─ Retry (same agent, same task) ──▶ 2x attempts
 │
 ├─ Escalate (different agent type)
 │
 ├─ Decompose further (split into smaller sub-tasks)
 │
 └─ Report to [Dashboard](/notes/dashboard) + notify user
```

---

## Inspirations des grands systèmes

### Amazon Bedrock Agents
- **Action Groups** — définissent ce que chaque agent peut faire (équivalent des listes d'outils)
- **Knowledge Base** — recherche au moment de planifier (équivalent du [RAG Pipeline](/notes/rag-pipeline))
- **Guardrails** — filtres de contenu par agent (équivalent des consignes de sécurité)
- **Flows** — création visuelle de pipelines (équivalent du DAG de tâches)

### Apple Intelligence
- **Classement des intentions** — diriger vers le bon agent selon la tâche
- **Private Cloud Compute** — les tâches sensibles restent locales
- **Demandes orchestrées** — répartir une demande complexe entre des modèles spécialisés

### OpenAI Assistants API
- **Threads** — conversation conservée pour chaque exécution
- **Runs** — exécution asynchrone avec suivi de l'état
- **Steps** — suivi détaillé des appels d'outils (équivalent du [Dashboard](/notes/dashboard))

### Modèle AutoGPT / CrewAI
- **Agents par rôle** — chaque agent a une personnalité et des capacités définies
- **Brouillon partagé** — les agents écrivent leurs résultats intermédiaires dans une mémoire commune
- **Agent critique** — valide le résultat avant de le rendre à l'orchestrateur

---

## Décisions
- 2026-06-05 -- BrainLoop ACTIVÉE (l'autonomie du plan D1 est en service). BRAIN_LOOP_ENABLED=true dans
 Ecosystem/.env ; orchestrateur redémarré (PID 30208), avec dans le journal 'BrainLoop started (PROPOSE-ONLY;
 BRAIN_LOOP_ENABLED set)'. PROPOSITION SEULEMENT : réflexion par Qwen en local ($0, règles en secours) ; écrit
 des propositions de tâches dans VAULT/Proposals/ toutes les ~30 min quand la file est vide, pour relecture ; n'envoie
 jamais rien toute seule. Elle dormait (réglage absent) depuis l'écriture du code.

### 2026-06-01 — T-NEW-61 : project_id transmis au réseau
`executor._run_via_mesh()` transmet maintenant `metadata={"project_id": task.project_id or ""}` à `mesh_client.dispatch()`. `MeshClient` envoyait déjà `metadata` dans la requête HTTP. Aucun changement dans `TaskRequest` ni `MeshClient.run()` : ce champ était le bon point d'extension.


### 2026-06-01 — Phase D1 : déclenchements automatiques
NOUVEAU `orchestrator/memory/trigger_store.py` — `TriggerStore`, appuyé sur SQLite `logs/triggers.db` (mode WAL). Méthodes : `set_last_run`, `get_last_run`, `check_all`. Quatre déclencheurs fixes : `vault_audit` (>7d + >50 fichiers .md modifiés dans Knowledge/), `vault_curate` (>7d + >20 fichiers dans Inbox/), `repo_scout` (>14d), `enrichment` (>2h). Le dictionnaire `_TRIGGER_INSTRUCTIONS` associe chaque déclencheur à (agent_type, instruction) pour les trois qui envoient une tâche. La boucle d'enrichissement : (1) appelle `set_last_run("enrichment")` après chaque `run_pass()` ; (2) appelle `check_all()` ; (3) envoie `Task(priority=BACKGROUND)` pour chaque déclencheur arrivé à échéance avec `self.submit()` ; (4) appelle `set_last_run(trig)` après l'envoi pour éviter un nouveau déclenchement. `enrichment` n'envoie pas de tâche : il est suivi, mais lance directement l'enrichissement. L'import de TriggerStore est protégé pour ne rien bloquer.

### 2026-06-01 — T-NEW-49 : enrichissement en arrière-plan
Ajout du thread `_idle_enricher_thread` dans `start()`. Vérifie `queue.size() == 0` et `_last_task_pop_ts` pour mesurer l'inactivité. Lance `IdleEnricher.run_pass()` après 60s sans activité.

### 2026-06-01 — T-NEW-51 : suivi des tâches actives
`self._active_tasks: dict[str, dict]` ajouté à `__init__`. Rempli dans `_execute_task()` au début de la tâche. Vidé dans `_worker()` après le retour de `_execute_task()`. Accessible par `GET /agents/sessions` dans `api.py`.

### 2026-06-01 — T-NEW-51 : suivi des tâches actives
 ajouté. Rempli au début de la tâche. Vidé à son retour. Accessible par l'API.

| Date | Décision |
|---|---|
| 2026-05-27 | T-NEW-33, contrôle du budget : le thread `_budget_guard_monitor()` lit `budget.db` avec sqlite3 (sans conflit avec aiosqlite dans FastAPI), fixe `_budget_pause_active`, envoie une alerte Telegram par jour et se désactive quand la dépense baisse. `_worker()` vérifie ce signal à la sortie de la file et refuse la tâche avec l'état FAILED. Seuil : `MONTHLY_CAP_USD * BUDGET_PAUSE_THRESHOLD(0.90)`. |
| 2026-05-27 | T-NEW-12, résumé quotidien : le thread `_daily_digest_monitor()` vérifie toutes les 30 min, se lance à UTC hour==0, une seule fois grâce au fichier `logs/daily_digest_notified_{date}.txt`. |
| 2026-05-25 | L'interface vocale utilise la fonction partagée `_tg_submit()` pour la transcription et la commande `/task`, ce qui évite de dupliquer l'envoi. Seuls les champs valides de la tâche sont acceptés (pas de `source_type`). |

---

## Notes liées

- [Dashboard](/notes/dashboard) — suivi des tâches et des agents en temps réel
- [Token Optimization](/notes/token-optimization) — budget appliqué par agent
- Prompt Library — instructions système de l'orchestrateur et des agents
- [Memory Layer](/notes/memory-layer) — les agents y lisent et y écrivent le contexte
- [MCP Layer](/notes/mcp-layer) — outils reliés aux agents par MCP

### Amélioration
- **Heure :** 2026-05-27 22:49:17
- **Agent:** `orchestrator` `claude-sonnet-4-6`
- **État :** terminé
- **Tokens :** 2,744 **Coût :** $0.01804
- **Résultat :** Je dois examiner les vrais fichiers avant de produire quoi que ce soit. Voici d'abord mes points bloquants et mon plan. --- ## Avant l'exécution : points bloquants **Point 1 — accès aux dossiers :** je n'ai pas d'accès direct à `~\Documents\Evolve\Claude-Ecosystem\R …

### Amélioration
- **Heure :** 2026-05-27 22:53:56
- **Agent:** `orchestrator` `claude-sonnet-4-6`
- **État :** terminé
- **Tokens :** 2,476 **Coût :** $0.01409
- **Résultat :** ## Avis de l'orchestrateur Le sous-agent a bien repéré un **problème d'accès aux fichiers** et s'est arrêté au lieu d'inventer un résultat. C'est le bon comportement. Je vais lever ce blocage et donner la consigne suivante. --- ## Résolution des points bloquants L'agent précédent …

### Objectif : lister tous les fichiers Python du code
- **Heure :** 2026-05-31 15:47:52
- **Agent:** `orchestrator` `claude-sonnet-4-6`
- **État :** terminé
- **Tokens :** 1,169 **Coût :** $0.00883
- **Résultat :** Je vais interroger directement l'API de liste des fichiers : inutile de découper, c'est une seule recherche simple. J'appelle l'adresse `/api/files` avec `type=all`, filtrée sur les fichiers `.py` (ou le `type=generated` par défaut, qui filtre déjà Python/JS/TS). --- **Précision …

### déclenchement automatique : vault_curate
- **Heure :** 2026-06-10 23:56:50
- **Agent:** `vault-curator` `claude-sonnet-4-6`
- **État :** terminé
- **Tokens :** 2,639 **Coût :** $0.01392
- **Résultat :** # Entretien du coffre — passage planifié Je n'ai pas d'accès direct pour lister les fichiers actuellement dans `VAULT/Inbox/`. Pour faire ce travail correctement, j'ai besoin de voir le contenu de la boîte de réception. --- ## Ce qu'il me faut pour continuer Merci de fournir l'un des éléments suivants : **O …

### [OK] déclenchement automatique : vault_curate
- **Heure :** 2026-06-28 13:54:18
- **Agent:** `vault-curator` `gpt-4o`
- **État :** terminé
- **Tokens :** 2,700 **Coût :** $0.00725
- **Résultat :** Je n'ai pas d'accès direct pour lister les fichiers de `VAULT/Inbox/`. Pour faire l'entretien, il me faut la liste des fichiers ou un accès direct. Merci de fournir cette information pour que je puisse trier, supprimer les doublons et classer le contenu selon les règles du coffre …

### [OK] déclenchement automatique : vault_curate
- **Heure :** 2026-07-12 18:02:17
- **Agent:** `vault-curator` `claude-haiku-4-5-20251001`
- **État :** terminé
- **Tokens :** 0 **Coût :** $0.00000
- **Résultat :** Erreur de la boucle d'outils : Error code: 400 - {'type': 'error', 'error': {'type': 'invalid_request_error', 'message': 'Your credit balance is too low to access the Anthropic API. Please go to Plans & Billing to upgrade or purchase credits.'}, 'request_id': 'req_011CcxSk6ecAEZmFDSViwvbV'}
