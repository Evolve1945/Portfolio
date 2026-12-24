> Construit le 2026-07-13 (troisième bloc, après [Safety Floor](/notes/safety-cost-floor) et [Durable Execution](/notes/durable-execution-eval-ratchet)).
> 100 propositions, étapes n° 4 (mémoire) et n° 6 (coût). Les trois modules P##
> sont désactivés derrière des réglages, **sans blocage**, vérifiés sans effet à l'arrêt. Livré dans le
> même bloc : le **correctif des règles de code de Karpathy, APPLIQUÉ et actif** dans la constitution
> des agents (approuvé par Evo). Suite : **1270 tests au vert**.

## Pourquoi les réunir

Le plancher de sécurité a rendu l'autonomie *sûre*, l'exécution durable l'a rendue *résistante*. Ce
bloc la rend *moins chère et mieux mémorisée* : la séparation architecte/éditeur divise à peu près
par deux le coût des tâches de code, et les deux modules de mémoire empêchent la base de faits de se
dégrader en silence (doublons, contradictions périmées) tout en précisant ce qui est vraiment chargé
dans le contexte. Les règles de Karpathy sont incluses parce qu'elles sont le levier de qualité le moins
cher de tous : trois phrases qui atteignent chaque agent qui produit du code.

## Règles de code de Karpathy — APPLIQUÉES (actives)
`orchestrator/agents/rules.py` · **aucun réglage, c'est un changement de la constitution**

Trois principes ajoutés au bloc CODE RULES de `UNIVERSAL_RULES`, pour atteindre
chaque agent qui produit du code via `get_prompt()` :

- **SIMPLICITÉ** — écrire le minimum de code qui résout le problème posé ; pas de fonctions
 spéculatives ni d'abstractions à usage unique. Si 200 lignes peuvent en faire 50, réécrire.
- **CHANGEMENTS CIBLÉS** — ne toucher qu'à ce que la tâche demande ; ne pas « améliorer » le code
 voisin ni le reformater ; ne supprimer que les restes créés par sa propre modification (signaler le code
 mort existant, sans le supprimer sans demande).
- **ORIENTÉ OBJECTIF** — transformer la tâche en objectif vérifiable avant de coder (« corriger le bug » 
 devient « écrire un test qui le reproduit, puis le faire passer ») ; recommencer jusqu'à ce que le contrôle passe.

Contrairement aux travaux P##, ceci **n'est pas désactivé** : c'est actif depuis le commit `1f2d297`. La
référence pour revenir en arrière (l'avant/après exact) est dans
`docs/proposals/karpathy-rules-patch.md` (état : appliqué). Voir Karpathy Rules Patch.

## Séparation des modèles architecte/éditeur (P11)
`orchestrator/router/architect_editor.py` · réglage `ARCHITECT_EDITOR_ENABLED`

Le principe des deux modèles, repris d'aider. Pour une tâche de CODE non triviale, un modèle **fort** décrit
la modification en texte (l'*architecte*), puis un modèle **bon marché** transforme ce plan en
modifications réelles (l'*éditeur*) : le modèle cher ne produit qu'un plan court, et le long travail
d'édition tourne au niveau local, à 0 $.

- `should_split(agent_type, instruction)` réserve cela aux agents de code
 (`coder/tester/devops/architect`) sur des tâches que `classify_complexity`
 ne juge **pas** « simples » : une petite modification ne vaut pas deux allers-retours.
- `maybe_split(...)` est le point d'entrée : renvoie un `SplitResult` (résultat, plan et
 noms des deux modèles) quand il sépare, sinon `None`, et l'appelant garde son chemin normal
 à un seul modèle. Sans blocage : un plan vide, une modification vide ou une erreur donnent `None`.
- `architect_model()` vaut Sonnet par défaut, `editor_model()` vaut Qwen ; les deux sont modifiables
 (`ARCHITECT_MODEL` / `EDITOR_MODEL`). `default_run_model_fn()` le relie au routeur de
 compétences ; renvoie `None` si aucun modèle n'est configuré. Complète le routeur qui commence par
 le petit modèle ([Multi-Model Router](/notes/multi-model-router)) : le routeur choisit un modèle par tâche, ici une
 tâche est répartie entre deux.

## Mémoire à trois niveaux (P21)
`orchestrator/memory/tiers.py` · réglage `MEMORY_TIERS_ENABLED`

Niveaux inspirés de Letta/MemGPT : ne plus traiter toute la mémoire comme une seule réserve RAG.
`TieredMemory.context_block(query)` assemble jusqu'à trois blocs `<memory tier="...">`
dans un budget donné :

- **core** — un petit bloc toujours chargé, avec les faits les plus sûrs (relié à
 `FactStore.facts_block`) ; peu coûteux, toujours présent.
- **recall** — les échanges récents et consultables d'une session, chargés dans une limite de caractères ;
 le niveau intermédiaire.
- **archival** — le coffre et le RAG. **Pas inclus directement** : présenté comme un renvoi qui dit
 à l'agent d'appeler `rag_query` quand core et recall ne suffisent pas, ce qui garde le coût de
 base du contexte proche de zéro.

Renvoie `""` quand le réglage est désactivé (l'appelant garde sa recherche habituelle). Sans blocage : un niveau
en erreur est ignoré. Les sources sont fournies de l'extérieur, donc testables hors ligne ;
`build_default()` branche les vraies bases.

## Consolidation des faits — ADD/UPDATE/DELETE/NOOP (P22)
`orchestrator/memory/fact_consolidation.py` · réglage `FACT_CONSOLIDATION_ENABLED`

Le principe de mem0. Avant d'écrire un nouveau fait, chercher les faits existants les plus proches et
**classer l'opération** au lieu d'insérer à l'aveugle :

- **ADD** vraiment nouveau · **UPDATE** remplace un fait existant (retirer l'ancien, ajouter le nouveau) ·
 **DELETE** un fait existant est devenu faux (le retirer) · **NOOP** déjà connu (le renforcer,
 sans doublon).
- `heuristic_classify()` fonctionne sans modèle (NOOP si identique, UPDATE si même
 sujet et prédicat mais objet différent avec une confiance ≥, sinon ADD). Une `llm_fn` fournie
 traite les cas difficiles et revient à cette règle simple en cas d'erreur.
- `consolidated_assert(store, ...)` est le chemin d'écriture : réglage désactivé, il transmet
 directement à `FactStore.assert_fact` (comportement inchangé) ; activé, il classe puis
 fait la bonne opération avec `store.resolve(target_id, keep=False)` pour retirer les faits remplacés ou
 faux. Sans blocage : en cas d'erreur, simple ajout (ne jamais perdre un fait). Cela supprime les deux
 défauts silencieux des bases de faits naïves : les faits presque identiques en double, et les faits
 périmés à côté de leur correction. Voir [Memory Layer](/notes/memory-layer).

## Fichiers clés
- `orchestrator/agents/rules.py` — principes de Karpathy dans `UNIVERSAL_RULES` (actifs)
- `orchestrator/router/architect_editor.py` — should_split, maybe_split, SplitResult
- `orchestrator/memory/tiers.py` — TieredMemory, build_default
- `orchestrator/memory/fact_consolidation.py` — classify_operation, consolidated_assert
- Tests : `tests/test_architect_editor.py` (10), `tests/test_memory_tiers.py` (14 — P21+P22),
 tests des règles (+24 net ; suite 1270)
- `docs/proposals/karpathy-rules-patch.md` — référence pour annuler le correctif appliqué

## Réglages (tous DÉSACTIVÉS — voir `.env.example`)
`ARCHITECT_EDITOR_ENABLED` · `MEMORY_TIERS_ENABLED` · `FACT_CONSOLIDATION_ENABLED`
(`ARCHITECT_MODEL` / `EDITOR_MODEL` ajustent P11.) Karpathy n'a **pas de réglage** : c'est actif.

## Notes liées
- 100 propositions (étapes n° 4/n° 6 FAITES) · [Safety Floor](/notes/safety-cost-floor) · [Durable Execution](/notes/durable-execution-eval-ratchet)
- [Multi-Model Router](/notes/multi-model-router) · [Memory Layer](/notes/memory-layer) · Karpathy Rules Patch · [Agentic OS Modules](/notes/agentic-os-modules)
