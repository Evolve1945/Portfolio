> Une réserve de compétences éprouvées, de dépôts GitHub et de modèles d'enchaînements, qui grandit et s'améliore. Chaque fois qu'un agent résout bien un nouveau problème, la solution y est ajoutée pour être réutilisée. La qualité est mesurée : seules les meilleures restent.

## Construit

Construit le 2026-05-15 (tâche 40). Fichier : `orchestrator/skills/library.py` (SkillLibrary). Adresses : `GET/POST /skills`, `GET /skills/search`, `GET/PATCH/DELETE /skills/{id}`, `POST /skills/{id}/use`. Stockage dans SQLite.

---

---

## Trois réserves

### 1. Bibliothèque de compétences
Une sélection d'instructions, de chaînes d'outils et de configurations d'agents éprouvées.

```
skills/
├── code-review-checklist.md
├── security-scan-prompt.md
├── research-synthesis-template.md
├── deploy-validation-steps.md
└── error-diagnosis-framework.md
```

Chaque fichier de compétence contient :
- **Objectif** — ce que fait la compétence
- **Agent** — le type d'agent qui l'utilise
- **Modèle d'instructions** — les instructions réutilisables
- **Note de qualité** — donnée par le système de benchmark
- **Nombre d'utilisations** — combien de fois elle a servi
- **Taux de réussite** — % de tâches avec un bon résultat

---

### 2. Index de dépôts GitHub
Catalogue de dépôts utiles que les agents peuvent consulter, cloner ou installer.

| Dépôt | Capacité | Tags | Étoiles | Dernière utilisation |
|---|---|---|---|---|
| (rempli à mesure que les agents découvrent des dépôts utiles) | | | | |

Classés par : `mcp-server`, `python-tool`, `template`, `reference`, `library`

---

### 3. Modèles d'enchaînements
Des pipelines YAML réutilisables que les agents peuvent lancer pour les cas courants.

```yaml
# workflows/code-review.yaml
name: Full Code Review
stages:
 - name: Security Scan
 agent: security
 gate: block_on_fail
 - name: Code Analysis
 agent: reviewer
 gate: warn_on_fail
 - name: Test Run
 agent: tester
 gate: block_on_fail
 - name: Documentation Check
 agent: documenter
 gate: warn_on_fail
```

Modèles disponibles :
- `code-review.yaml` — sécurité + analyse + tests + documentation
- `research-report.yaml` — recherche + synthèse + mise en forme + enregistrement
- `deploy-pipeline.yaml` — compilation + tests + sécurité + déploiement + vérification
- `error-diagnosis.yaml` — classement + diagnostic + correction + vérification

---

## Note de qualité

Chaque compétence et chaque enchaînement est noté par le système de benchmark :

```
Score = (success_rate × 0.5) + (speed_score × 0.25) + (cost_efficiency × 0.25)
```

Les notes changent après chaque utilisation. Sous 60%, une compétence est à revoir. Au-dessus de 90%, elle passe au niveau « Gold » et l'orchestrateur la préfère.

---

## Ajout automatique

Quand un agent résout un problème qu'il n'avait jamais vu :
1. Une action de fin de tâche appelle l'agent mémoire
2. L'agent mémoire évalue si la solution peut servir ailleurs
3. Si oui, il propose une nouvelle compétence avec son modèle
4. Evo approuve sur Telegram (ou approbation automatique si la confiance dépasse 90%)
5. La compétence est ajoutée à la bibliothèque et indexée dans Obsidian

---

## Base de données

```sql
skill_library (
 id TEXT PRIMARY KEY,
 name TEXT,
 type TEXT, -- prompt / workflow / repo / tool
 agent_type TEXT,
 content TEXT, -- prompt template or YAML or repo URL
 quality_score REAL DEFAULT 0.0,
 usage_count INTEGER DEFAULT 0,
 success_rate REAL DEFAULT 0.0,
 tags TEXT, -- JSON array
 created_at TEXT,
 last_used TEXT,
 status TEXT -- draft / active / gold / deprecated
)
```

---

## Notes liées

- [Skills Registry](/notes/skills-registry) — installer et activer des compétences
- Agent Profiles — quels agents utilisent quelles compétences
- Benchmark System — le moteur de notation
- [Pipeline Manager](/notes/pipeline-manager) — exécution des modèles d'enchaînements
- Auto-Evolution — ajout automatique des nouvelles solutions
- Prompt Library — réserve consacrée aux instructions

### Claude-self-test
- **Heure :** 2026-05-23 20:37:03
- **Agent:** `writer` `claude-sonnet-4-6`
- **État :** terminé
- **Tokens :** 901 **Coût :** $0.00300
- **Résultat :** Un agent IA autonome exécute des tâches de façon indépendante, en prenant des décisions et en agissant sans intervention humaine à chaque étape.

### Rédiger un rapport clair et bien structuré à partir de l'analyse.
- **Heure :** 2026-05-27 19:02:39
- **Agent:** `documenter` `claude-sonnet-4-6`
- **État :** terminé
- **Tokens :** 1,879 **Coût :** $0.01731
- **Résultat :** # Pipeline multi-agents du Claude Ecosystem : rapport d'état --- ## Résumé Le pipeline du Claude Ecosystem connaît un **déclenchement du disjoncteur** sur l'agent `documenter`, ce qui provoque des échecs répétés envoyés dans la file d'échecs. Une tâche réussie …

### Rédiger un rapport clair et bien structuré à partir de l'analyse.
- **Heure :** 2026-05-27 19:02:49
- **Agent:** `documenter` `claude-sonnet-4-6`
- **État :** terminé
- **Tokens :** 1,892 **Coût :** $0.01751
- **Résultat :** # Rapport de fiabilité du pipeline multi-agents **Destinataire :** responsable technique **Objet :** déclenchements du disjoncteur de l'agent Documenter **Classification :** interne / ingénierie --- ## Résumé L'agent `documenter` échoue systématiquement à cause d'un disjoncteur ouvert, et envoie …

### Rédiger un rapport clair et bien structuré à partir de l'analyse.
- **Heure :** 2026-05-27 19:03:09
- **Agent:** `documenter` `claude-sonnet-4-6`
- **État :** terminé
- **Tokens :** 1,913 **Coût :** $0.01782
- **Résultat :** # Rapport de fiabilité du pipeline multi-agents **Destinataire :** responsable technique **Objet :** déclenchements du disjoncteur de l'agent Documenter — analyse de la file d'échecs --- ## Résumé Le disjoncteur de l'agent `documenter` se déclenche à répétition et renvoie la tâche « Write Final Report » …

### Rédiger un rapport clair et bien structuré à partir de l'analyse.
- **Heure :** 2026-05-27 19:03:32
- **Agent:** `documenter` `claude-sonnet-4-6`
- **État :** terminé
- **Tokens :** 1,843 **Coût :** $0.01677
- **Résultat :** # Rapport de fiabilité du pipeline multi-agents **Destinataire :** responsable technique **Source :** analyse de la file de tâches du Claude Ecosystem **État :** rapport d'incident — déclenchement du disjoncteur observé --- ## Résumé L'agent `documenter` échoue à répétition à cause d'un circuit ouvert …

### Rédiger un rapport clair et bien structuré à partir de l'analyse.
- **Heure :** 2026-05-27 19:03:34
- **Agent:** `documenter` `claude-sonnet-4-6`
- **État :** terminé
- **Tokens :** 1,835 **Coût :** $0.01665
- **Résultat :** # Pipeline multi-agents : analyse des déclenchements du disjoncteur --- **À :** responsable technique **Objet :** échecs de l'agent `documenter` — accumulation dans la file d'échecs **État :** incident confirmé --- ## Résumé L'agent `documenter` ne peut pas s'exécuter à cause d'un **disjoncteur OUVERT …

### Rédiger un rapport clair et bien structuré à partir de l'analyse.
- **Heure :** 2026-05-27 21:36:16
- **Agent:** `documenter` `claude-sonnet-4-6`
- **État :** terminé
- **Tokens :** 1,847 **Coût :** $0.01683
- **Résultat :** # Rapport de fiabilité du pipeline multi-agents **Public :** responsable technique **Date :** 2025-01-31 **État :** analyse d'incident --- ## Résumé Le pipeline a connu des échecs répétés sur le circuit de l'agent `documenter`, et trois tâches ont fini dans la file d'échecs …

### Rédiger un rapport clair et bien structuré à partir de l'analyse.
- **Heure :** 2026-05-27 21:36:30
- **Agent:** `documenter` `claude-sonnet-4-6`
- **État :** terminé
- **Tokens :** 1,896 **Coût :** $0.01757
- **Résultat :** # Rapport de fiabilité du pipeline multi-agents **Public :** responsable technique **Date :** 2025-01-31 **État :** analyse d'incident --- ## Résumé Le pipeline a connu des échecs répétés de la tâche `Write Final Report`, avec le disjoncteur de l'agent `documenter` ouvert …

### Rédiger un rapport clair et bien structuré à partir de l'analyse.
- **Heure :** 2026-05-27 21:36:49
- **Agent:** `documenter` `claude-sonnet-4-6`
- **État :** terminé
- **Tokens :** 1,954 **Coût :** $0.01844
- **Résultat :** # Système d'orchestration multi-agents : analyse de fiabilité --- ## Résumé Le système d'orchestration connaît un **déclenchement critique du disjoncteur** sur l'agent `documenter`, avec des échecs répétés envoyés dans la file d'échecs. Trois tâches « Write Final Re …

### Rédiger un rapport clair et bien structuré à partir de l'analyse.
- **Heure :** 2026-05-27 21:37:12
- **Agent:** `documenter` `claude-sonnet-4-6`
- **État :** terminé
- **Tokens :** 1,856 **Coût :** $0.01697
- **Résultat :** # Rapport de fiabilité du pipeline multi-agents **Destinataire :** responsable technique **Objet :** déclenchements du disjoncteur de l'agent Documenter **État :** analyse d'incident --- ## Résumé L'agent `documenter` échoue à répétition avec des erreurs `Circuit OPEN`, et envoie ses tâches dans la file d'échecs …

### Rédiger un rapport clair et bien structuré à partir de l'analyse.
- **Heure :** 2026-05-27 21:37:14
- **Agent:** `documenter` `claude-sonnet-4-6`
- **État :** terminé
- **Tokens :** 1,875 **Coût :** $0.01725
- **Résultat :** # Rapport de fiabilité du pipeline multi-agents **Destinataire :** responsable technique **État :** analyse d'incident **Date :** 2025-01-31 --- ## Résumé Le disjoncteur de l'agent `documenter` s'est déclenché à répétition pendant l'étape « Write Final Report », et trois tâches …

## Décisions

### 2026-06-01 — T-NEW-56 : enveloppe automatique des outils en ligne de commande
`orchestrator/tools/cli_wrapper.py` — `wrap_cli(tool, router)` lance `--help`, Haiku en extrait les informations et renvoie une fiche provisoire. `POST /api/tools/wrap` + `/wrap/confirm` mettent à jour `bash_allowlist` dans le contrat, en une seule opération.

### 2026-06-01 — T-NEW-60 : découverte automatique de compétences
`orchestrator/discovery/skills_scanner.py` — `SkillsScanner.scan()` interroge l'API GitHub, écarte les doublons avec `SkillLibrary.all_skills()`, écrit les nouvelles compétences dans `Knowledge/Skills/` et envoie une notification Telegram. Tâche hebdomadaire (dimanche 09:00) dans `schedules.yaml`.

### 2026-06-01 — T-NEW-60 : découverte automatique de compétences
 — interroge l'API GitHub pour trouver des compétences Claude Code, écarte les doublons, écrit les nouvelles fiches et envoie une notification Telegram. Tâche hebdomadaire ajoutée (dimanche 09:00).
