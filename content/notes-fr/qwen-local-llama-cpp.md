## De quoi s'agit-il
Un modèle Qwen qui tourne en local avec llama.cpp sur le port 11435 et offre une adresse gratuite,
privée et compatible OpenAI, utilisée par l'agent `processor` et
le gardien du coffre pour résumer du texte.

Modèle actuel : `qwen3.6-27b-q3_k_s-mtp` (27B de paramètres, quantification Q3_K_S,
variante MTP). Tourne sur le matériel de l'utilisateur, sans clé d'API cloud.

## Pourquoi c'est important
L'inférence locale est gratuite, rapide quand le GPU est chaud, et garde toutes les données sur la machine.
L'agent `processor` s'en sert pour traiter beaucoup de documents (connaissances
TikTok, documents Paperless, enrichissement du coffre), là où la facture cloud s'accumulerait.
Le gardien du coffre l'appelle aussi pour rédiger des résumés de conformité
(retour à Claude Haiku si le serveur est arrêté).

## Comment ça marche
`orchestrator/integrations/qwen_client.py` entoure cette adresse :

1. Vérifie `GET http://localhost:11435/health` (délai de 2 s) — renvoie `None`
 (retour à Sonnet) si le serveur ne tourne pas.
2. Construit une demande compatible OpenAI avec le SDK Python `openai`, avec
 `base_url = LLAMA_BASE + "/v1"` et `api_key="local"`.
3. Retire les blocs de raisonnement `<think>...</think>` de Qwen3 avec `_strip_think()`
 avant de renvoyer le texte : les modèles Qwen3 les produisent par défaut.
4. Renvoie `(text, model_label, Usage(cost_usd=0.0))` en cas de succès.
5. Renvoie `None` en cas d'erreur de connexion ou d'API — l'exécuteur passe
 au routeur Anthropic habituel (Sonnet).

Le dictionnaire `_NON_ANTHROPIC_ROUTERS` de l'exécuteur associe `"processor"` à
`_qwen_complete`, vérifié avant la chaîne Anthropic dans `_run_via_router()`.

Les mêmes variables (`LLAMA_BASE`, `LLAMA_MODEL`) sont partagées avec
`orchestrator/tools/tiktok_process.py` : une seule entrée dans `.env` configure
les deux.

## Fichiers clés
- `orchestrator/integrations/qwen_client.py` — contrôle de santé, appel, retrait du raisonnement, coût = 0
- `orchestrator/executor/executor.py` — routage `_NON_ANTHROPIC_ROUTERS`
- `orchestrator/tools/tiktok_process.py` — partage LLAMA_BASE/LLAMA_MODEL, appels directs avec urllib
- `orchestrator/tools/vault_guard.py` — appelle Qwen en local pour les résumés de conformité

## Configuration
| Variable | Par défaut | Objectif |
|---|---|---|
| `LLAMA_BASE` | `http://localhost:11435` | Adresse de base du serveur llama.cpp |
| `LLAMA_MODEL` | `qwen3.6-27b-q3_k_s-mtp` | Nom de modèle envoyé dans l'appel (le serveur l'ignore et utilise le modèle chargé) |

Aucune clé d'API nécessaire. Lancer le serveur avec :
```
llama-server --model path/to/model.gguf --port 11435 --ctx-size 32768
```

## Décisions
### 2026-06-01 — Passage du cloud DashScope à llama.cpp en local
La première version (session B) visait Alibaba DashScope sur
`https://dashscope.aliyuncs.com/compatible-mode/v1` et demandait `QWEN_API_KEY`.
Réécrite (session qwen-fix) pour utiliser le serveur local déjà employé par
`tiktok_process.py`. Raisons : llama.cpp tourne déjà en local ; inférence
gratuite ; aucune dépendance au réseau ; les données restent sur la machine.
Les variables restent les mêmes que dans `tiktok_process.py` (`LLAMA_BASE`, `LLAMA_MODEL`),
donc aucune nouvelle entrée dans `.env`.

### 2026-06-01 — ajout de _strip_think()
Les modèles Qwen3 produisent des blocs de raisonnement `<think>...</think>` avant
la réponse. Ils sont retirés avant de rendre le texte, pour éviter
que ce contenu parasite n'entre dans l'orchestrateur.

## Notes liées
- [Perplexity](/notes/perplexity-ai-sonar-pro) — liaison semblable, pour l'agent `deep-researcher`
- [Multi-Model Router](/notes/multi-model-router) — le routage de l'exécuteur s'y trouve
- [Memory Layer](/notes/memory-layer) — le gardien du coffre utilise Qwen en local pour les résumés
