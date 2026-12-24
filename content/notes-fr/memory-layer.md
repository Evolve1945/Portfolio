> Le **second cerveau durable** de Claude — un graphe de connaissances structuré qui survit entre les sessions, résume le contexte et retrouve les faits utiles à la demande. Réalisé avec `ObsidianWriter`, avec 4 contrôles à chaque écriture dans le coffre.

## De quoi s'agit-il
La couche mémoire écrit des notes structurées et lisibles dans le coffre Obsidian après chaque tâche. Le pipeline RAG stocke les souvenirs sous forme d'empreintes numériques pour la recherche ; la couche mémoire les garde en fichiers Markdown que l'on peut lire, parcourir et modifier. Ensemble, ils forment la mémoire complète de l'écosystème : consultable par la machine et lisible par une personne.

## Comment ça marche
La couche mémoire est réalisée par `ObsidianWriter`, un module qui gère les écritures dans le coffre. Après chaque tâche, l'orchestrateur l'appelle pour consigner ce qui s'est passé. Avant l'écriture, le contenu passe 4 contrôles : niveau de confiance, recherche d'injections, structure attendue pour ce type de note, et taille limitée à 50 Ko. L'outil `vault_sync.py` tourne après chaque session pour accorder le coffre avec l'état réel du code. `session_to_vault.py` lit la transcription de chaque session et écrit un résumé rédigé avec Claude Haiku.

## Fichiers clés

- `orchestrator/memory/obsidian_writer.py` — écriture principale, avec les contrôles
- `orchestrator/memory/entity_store.py` — EntityStore : base d'entités nommées (tâche 46), appuyée sur le dossier `entities/` et la collection RAG « entities »
- `orchestrator/security/memory_validator.py` — les 4 contrôles
- `session_to_vault.py` — transcription de session vers note Obsidian
- `vault_sync.py` — accorde les états du coffre avec le code réel

---

## Architecture

```
 Long-term Memory
 ┌──────────────────────────────────────────┐
 │ Obsidian Vault │
 │ ~\Documents\Evolve\ │
 │ Claude-Ecosystem\ │
 │ │
 │ ┌──────────┐ ┌──────────┐ │
 │ │ Concepts │──▶│ Projects │ │
 │ └──────────┘ └──────────┘ │
 │ │ │ │
 │ ┌────▼──────────▼────────┐ │
 │ │ Knowledge Graph │ │
 │ │ (wiki-link network) │ │
 │ └────────────────────────┘ │
 └──────────────────────────────────────────┘
 │ │
 Semantic Search Exact Lookup
 │ │
 ┌────────▼────────┐ ┌───────▼────────┐
 │ Vector DB │ │ MEMORY.md │
 │ (ChromaDB / │ │ Index file │
 │ Qdrant local) │ │ per session │
 └─────────────────┘ └────────────────┘
```

---

## Niveaux de mémoire

| Niveau | Stockage | TTL | Usage |
|---|---|---|---|
| [!!] Chaud | Fenêtre de contexte active | Session | Mémoire de travail immédiate |
| [--] Tiède | Index MEMORY.md | Durable | Faits et préférences entre sessions |
| [OK] Froid | Coffre Obsidian + base vectorielle | Permanent | Connaissances approfondies, documentation, décisions |

---

## Liaison avec Obsidian

### Pourquoi Obsidian
- Local d'abord (aucune dépendance au cloud)
- Vue graphique = carte visuelle des connaissances
- Les liens wiki créent des relations typées
- Extension Dataview = requêtes proches du SQL sur les notes
- Templater = notes structurées générées automatiquement
- Canvas = tableaux d'architecture visuels

### Extensions à installer
- **Dataview** — interroger les notes comme une base de données
- **Templater** — remplir automatiquement les modèles à la création
- **Canvas** — tableau visuel, carte mentale ou schéma
- **Smart Connections** — recherche de notes par le sens, avec l'IA
- **Obsidian Git** — enregistre automatiquement le coffre dans un dépôt git

### Structure de coffre conseillée
```
Claude-Ecosystem/
├── 00 - Claude Ecosystem.md hub
├── Memory Layer.md
├── Vision Layer.md
├── Orchestration.md
├── sessions/ per-session logs
│ └── 2026-04-26-session.md
├── decisions/ architecture decisions
│ └── ADR-001-streaming.md
├── prompts/ prompt library
│ └── orchestrator-system.md
└── agents/ agent configs
 └── vision-agent.md
```

---

## Base vectorielle

- **Option locale :** ChromaDB (Python, aucune configuration) ou Qdrant (Rust, rapide)
- **Découpage :** 512 tokens, chevauchement de 64 tokens, coupures selon le sens
- **Modèle d'embedding :** `text-embedding-3-small` (1536 dimensions, bon marché)
- **Index :** HNSW (recherche rapide et approchée des plus proches voisins)

### Liaison MCP
```python
# Claude queries memory via MCP tool
mcp_tool("memory_search", {
 "query": "what did we decide about Apollo encoder settings?",
 "top_k": 5,
 "filter": {"tag": "decisions"}
})
```

---

## Tokens économisés grâce à la mémoire

| Méthode | Réduction de tokens |
|---|---|
| RAG au lieu du contexte complet | ~75% |
| Résumés de session compressés | ~60% |
| Recherche structurée (pas de documents bruts) | ~40% |
| Instructions système en cache | ~30% |

---

## Notes liées

- [RAG Pipeline](/notes/rag-pipeline) — mémoire consultable par la machine (l'autre moitié)
- [Token Optimization](/notes/token-optimization) — économies permises par la mémoire
- [Orchestration](/notes/orchestration) — les agents écrivent leurs souvenirs après chaque tâche
- Security/Memory Write Validation — les 4 contrôles qui protègent chaque écriture
- Security/Trust Boundary Classifier — détermine le niveau de confiance avant d'autoriser l'écriture
- [Obsidian](/notes/obsidian-vault) — le coffre lui-même
- Prompt Library — instructions stockées et versionnées ici

### Chercher ce qui existe dans la mémoire de l'écosystème et le coffre Obsidian
- **Heure :** 2026-05-27 19:01:47
- **Agent:** `memory` `claude-sonnet-4-6`
- **État :** terminé
- **Tokens :** 1,243 **Coût :** $0.00893
- **Résultat :** Je remarque que la demande ne précise pas de **sujet** à chercher. D'après le contexte fourni, plusieurs tâches récentes s'appellent « Internal Context Lookup », mais aucune ne contient de sujet non plus. Voici ce que je peux dire à partir du contexte du coffre : --- ## Recherche dans le coffre …

### Chercher ce qui existe dans la mémoire de l'écosystème et le coffre Obsidian
- **Heure :** 2026-05-27 19:02:03
- **Agent:** `memory` `claude-sonnet-4-6`
- **État :** terminé
- **Tokens :** 1,318 **Coût :** $0.01005
- **Résultat :** Je vais chercher méthodiquement dans le coffre des notes et un contexte existants. Vérifions les chemins clés. **Fichiers principaux :** --- **`agents/status.md`** — introuvable dans le coffre (aucun contenu renvoyé) **`Project Progress.md`** — introuvable dans le coffre (aucun contenu renvoyé) **`sessi …

### Chercher ce qui existe dans la mémoire de l'écosystème et le coffre Obsidian
- **Heure :** 2026-05-27 19:02:07
- **Agent:** `memory` `claude-sonnet-4-6`
- **État :** terminé
- **Tokens :** 1,303 **Coût :** $0.00983
- **Résultat :** Je vais chercher méthodiquement dans le coffre des notes et un contexte existants. Vérifions les chemins clés. **Résultats de la recherche** D'après le contexte fourni et la structure du coffre, voici ce que j'ai trouvé : --- ## Résumé ### Fichiers vérifiés | Chemin | État | |------|---- …

### Chercher ce qui existe dans la mémoire de l'écosystème et le coffre Obsidian
- **Heure :** 2026-05-27 19:02:22
- **Agent:** `memory` `claude-sonnet-4-6`
- **État :** terminé
- **Tokens :** 1,287 **Coût :** $0.00908
- **Résultat :** Je vais vérifier méthodiquement les chemins clés du coffre. ## Résultats de la recherche ### Chemins clés **`agents/status.md`** — *introuvable dans le coffre* (aucun contenu renvoyé) **`Project Progress.md`** — *introuvable dans le coffre* (aucun contenu renvoyé) **`sess …

### Chercher ce qui existe dans la mémoire de l'écosystème et le coffre Obsidian
- **Heure :** 2026-05-27 19:11:50
- **Agent:** `memory` `claude-sonnet-4-6`
- **État :** terminé
- **Tokens :** 1,421 **Coût :** $0.01109
- **Résultat :** Je vais vérifier méthodiquement les chemins clés du coffre. ## Résultats de la recherche ### Fichiers principaux vérifiés **`agents/status.md`** — *introuvable dans le coffre* (aucun contenu renvoyé) **`Project Progress.md`** — *introuvable dans le coffre* (aucun contenu renvoyé) **`sess …

### Chercher ce qui existe dans la mémoire de l'écosystème et le coffre Obsidian
- **Heure :** 2026-05-27 21:35:29
- **Agent:** `memory` `claude-sonnet-4-6`
- **État :** terminé
- **Tokens :** 1,439 **Coût :** $0.01128
- **Résultat :** Je vais vérifier méthodiquement les chemins clés du coffre. ## Résultats de la recherche ### Fichiers principaux vérifiés **`agents/status.md`** — *introuvable dans le coffre* (aucun contenu renvoyé) **`Project Progress.md`** — *introuvable dans le coffre* (aucun contenu renvoyé) **`sess …

### Chercher ce qui existe dans la mémoire de l'écosystème et le coffre Obsidian
- **Heure :** 2026-05-27 21:35:40
- **Agent:** `memory` `claude-sonnet-4-6`
- **État :** terminé
- **Tokens :** 1,382 **Coût :** $0.01042
- **Résultat :** Je vais vérifier méthodiquement les chemins clés du coffre. ## Résultats de la recherche ### Chemins clés vérifiés **`agents/status.md`** — *introuvable dans le coffre* (aucun contenu renvoyé) **`Project Progress.md`** — *introuvable dans le coffre* **`sessions/`** — *introuvable dans le coffre* (a …

### Chercher ce qui existe dans la mémoire de l'écosystème et le coffre Obsidian
- **Heure :** 2026-05-27 21:35:49
- **Agent:** `memory` `claude-sonnet-4-6`
- **État :** terminé
- **Tokens :** 1,586 **Coût :** $0.01257
- **Résultat :** Je vais chercher méthodiquement dans tous les chemins clés du coffre. ## Résultats de la recherche ### Fichiers d'infrastructure principaux **`agents/status.md`** — *introuvable dans le coffre* (aucun contenu renvoyé) **`Project Progress.md`** — *introuvable dans le coffre* (aucun contenu renvoyé d …

### Chercher ce qui existe dans la mémoire de l'écosystème et le coffre Obsidian
- **Heure :** 2026-05-27 21:35:57
- **Agent:** `memory` `claude-sonnet-4-6`
- **État :** terminé
- **Tokens :** 1,655 **Coût :** $0.01259
- **Résultat :** Je vais chercher méthodiquement dans le coffre, en vérifiant tous les chemins clés et en renvoyant le contenu exact. ## Résultats de la recherche ### Chemins clés vérifiés **`agents/status.md`** — *introuvable dans le coffre* (aucun contenu renvoyé) **`Project Progress.md`** — *introuvable dans le coffre* (aucun contenu renvoyé d …

### Chercher ce qui existe dans la mémoire de l'écosystème et le coffre Obsidian
- **Heure :** 2026-05-27 21:45:28
- **Agent:** `memory` `claude-sonnet-4-6`
- **État :** terminé
- **Tokens :** 1,586 **Coût :** $0.01063
- **Résultat :** Je vais chercher méthodiquement dans tous les chemins clés du coffre. ## Résultats de la recherche ### Fichiers d'infrastructure principaux **`agents/status.md`** — *introuvable dans le coffre* (aucun contenu renvoyé) **`Project Progress.md`** — *introuvable dans le coffre* (aucun contenu renvoyé d …

## Décisions

### 2026-06-01 — Session G : SkillWriter — création automatique de compétences après des tâches complexes
NOUVEAU : orchestrator/memory/skill_writer.py. SkillWriter.write_skill(agent_type, task_slug, output_text, thinking_level).
Garde-fou : ne fait rien si thinking_level n'est pas dans {enhanced, extended}, si output_text est vide ou si CLAUDE_VAULT_PATH n'est pas défini.
Haiku (claude-haiku-4-5-20251001, 512 tokens) extrait : task_type, key_steps, decision_rationale, gotchas.
Revient à un contenu minimal si l'import d'anthropic ou l'appel d'API échoue. Ne plante jamais.
Écrit dans VAULT/Knowledge/Skills/{agent_type}-{task_slug}.md avec ObsidianWriter.write_note().
orchestrator.py : dictionnaire _AGENT_THINKING chargé depuis agents.yaml. self.skill_writer créé après obsidian_writer.
Dans _execute_task() : un threading.Thread indépendant appelle write_skill() quand le niveau de réflexion est enhanced/extended.
Dossier VAULT/Knowledge/Skills/ créé, _index.md ajouté.


### 2026-06-01 — T-NEW-61 : règles d'agent par projet
`log_project_agent_rule(project_id, agent_type, rule_text)` ajoutée à `ObsidianWriter`. Écrit dans `VAULT/agents/{project_id}/{agent_type}/rules.md`. Crée le fichier avec les métadonnées du projet à la première écriture. `_project_agent_path()` renvoie le chemin. Les dossiers de projet ne sont PAS créés à l'avance, mais à la demande.


### 2026-06-01 — T-NEW-48 : règles apprises par les agents
`ObsidianWriter.log_agent_rule(agent_type, rule_text)` étendue — ajoute des règles datées dans `VAULT/agents/{type}/rules.md`. `agent_server.py` place maintenant ce fichier en tête des instructions système à chaque envoi. Les règles survivent aux redémarrages et aux sessions, sans toucher à `_AGENT_RULES.md`.

### 2026-06-01 — T-NEW-49 : enrichissement des connaissances aux heures creuses
`orchestrator/memory/enricher.py` — classe `IdleEnricher`. Un thread de l'orchestrateur se réveille toutes les 30s et se lance après 60s de file vide. Extrait avec Haiku jusqu'à 5 relations typées par note de `Knowledge/`. S'arrête si le budget restant du jour est < $0.005. Écrit avec `EntityStore.relate()`.

### 2026-06-01 — T-NEW-49 : enrichissement des connaissances aux heures creuses
 — classe. Un thread de l'orchestrateur se réveille toutes les 30s et se lance après 60s de file vide. Extrait avec Haiku jusqu'à 5 relations typées par note. S'arrête si le budget restant du jour est < $0.005.

### 2026-06-01 — Session H : méthode log_correction()
ObsidianWriter.log_correction(agent_type, correction_text) -> bool ajoutée.
Chemin : VAULT/agents/{agent_type}/corrections.md. Créé avec ses métadonnées (tags: [agents, corrections, {type}]) s'il n'existe pas. Ajoute une entrée datée. Même écriture atomique et même verrou par fichier que log_agent_rule(). Appelée par POST /api/agents/{type}/correction ; ajoutée aux instructions système de l'agent par le bloc T-H d'agent_server.

### 2026-07-13 — P21/P22 niveaux + consolidation (complètent la couche mémoire)
Deux modules désactivés (`memory/tiers.py` `MEMORY_TIERS_ENABLED`, `memory/fact_consolidation.py`
`FACT_CONSOLIDATION_ENABLED`). P21 organise la recherche en niveaux core/recall/archival au lieu
d'une seule réserve RAG ; P22 classe un nouveau fait en ADD/UPDATE/DELETE/NOOP par rapport à ses voisins avant
de l'écrire, et retire les faits périmés ou en double avec `FactStore.resolve()`. En cas d'erreur, les deux reviennent
au comportement existant. Voir [Cost + Memory Block](/notes/cost-memory-block).
