## Vérifié — tâche 118 (2026-05-03)

`rag/store.py:44` utilise `chromadb.PersistentClient(path=chroma_dir)` : les données sont toujours enregistrées sur le disque. `chroma_dir` est créé avec `mkdir(parents=True, exist_ok=True)` avant le démarrage du client. `STORE_PATH` vaut `<root>/rag_store` par défaut, modifiable avec la variable `RAG_STORE_PATH`. Le risque de perte en mémoire évoqué au §4.3 de la revue des faiblesses n'existe pas.

> Une mémoire vectorielle pour le Claude Ecosystem — chaque tâche, correction, erreur, note Obsidian et fichier de code y est ajouté et consultable. Les agents interrogent leur passé avant d'agir.

**État : CONSTRUIT.** Fichiers dans `rag/`. Demande `OPENAI_API_KEY` pour s'activer.

---

## Ce qu'il fait

| Sens | Ce qui se passe |
|---|---|
| RAG de l'écosystème | Tâches terminées, échecs, file d'échecs, corrections, états des agents et approbations ajoutés automatiquement |
| RAG des fichiers | Les fichiers `.md` du coffre Obsidian et `.py` d'Ecosystem sont surveillés et ajoutés à chaque enregistrement |
| RAG de la boîte de réception | Déposer un fichier dans `rag_store/inbox/` suffit : il est ajouté automatiquement |
| Agent RAG | Avant chaque tâche, l'orchestrateur cherche le contexte passé utile et l'ajoute aux instructions de l'agent |
| RAG dans le tableau de bord | Adresses `/api/rag/stats`, `/api/rag/query`, `/api/rag/scan` pour chercher à la main et réindexer |

---

## Modèle d'embedding

**Principal : `text-embedding-3-small` d'OpenAI**
- Coût : $0.00002 / 1K tokens (~$0.002 pour 100 documents moyens)
- Alertes de budget : limites par jour et par mois réglables
- Alerte à 80% du budget, envoyée au tableau de bord et à Discord

**Secours : `sentence-transformers` en local (tâche 119)**
- Si `OPENAI_API_KEY` manque ou si l'appel à OpenAI échoue, le relais est pris par `rag/local_embedder.py`
- Utilise le modèle `all-MiniLM-L6-v2` (22MB, tourne sur le processeur, aucun coût d'API)
- Chargé à la demande : le modèle n'est téléchargé et préparé qu'à la première utilisation
- Les dimensions diffèrent (384 contre 1536) : le pipeline le détecte automatiquement
- Le champ `provider` de `/api/rag/stats` indique `"openai"` ou `"local"` selon le modèle actif

---

## Collections (ChromaDB)

| Collection | Ce qui est stocké |
|---|---|
| `tasks` | Nom, consigne, résultat, erreur et coût de chaque tâche terminée ou échouée |
| `corrections` | Corrections des agents et retours |
| `system_events` | Déclenchements du disjoncteur, file d'échecs, erreurs, démarrages et arrêts de l'orchestrateur |
| `obsidian_notes` | Tous les fichiers `.md` du coffre Obsidian |
| `code_files` | Tous les fichiers `.py` du projet Ecosystem |
| `agent_snapshots` | États de santé des agents |
| `digests` | Résumés automatiques par semaine et par jour |
| `approvals` | Décisions d'approbation (approuvé/rejeté + qui + raison) |
| `file_drops` | Fichiers déposés dans la boîte de réception |
| `entities` | Entités nommées (personne/entreprise/outil/concept/projet/lieu) d'EntityStore (tâche 46) |

---

## Événements qui déclenchent un ajout

| Événement | Collection |
|---|---|
| Tâche terminée | `tasks` |
| Tâche échouée / file d'échecs | `tasks` + `system_events` |
| Tâche approuvée / rejetée | `approvals` + `system_events` |
| Correction créée | `corrections` |
| Ouverture du disjoncteur | `system_events` |
| Agent enregistré | `system_events` |
| Compétence activée | `system_events` |
| Clé d'API ajoutée | `system_events` |
| Orchestrateur démarré | `system_events` |
| Alerte de coût RAG | `system_events` |
| Note Obsidian enregistrée | `obsidian_notes` |
| Fichier de code enregistré | `code_files` |
| Fichier déposé dans la boîte de réception | `file_drops` |

---

## Fichiers

```
rag/
 __init__.py Exports RAGPipeline, RAGClient
 config.py Settings from .env
 cost_tracker.py Token counting, SQLite daily/monthly records, alert thresholds
 embedder.py Async OpenAI client, single + batch embed, alert callbacks
 store.py ChromaDB persistent client, 9 collections, upsert/query/query_multi
 pipeline.py Main async interface — all ingest_* and query methods
 watcher.py Watchdog file observers for Obsidian, code, and inbox
 client.py Sync fire-and-forget wrapper used by the orchestrator
 requirements.txt chromadb, openai, tiktoken, watchdog, python-dotenv

rag_store/ (auto-created at runtime)
 chroma/ ChromaDB persistent storage
 costs.db SQLite cost tracking database
 inbox/ Drop files here auto-embedded
```

---

## Installation

```bash
cd rag
pip install -r requirements.txt --break-system-packages
```

Ajouter à `.env` (déjà présent si le routage multi-modèles est utilisé) :
```
OPENAI_API_KEY=sk-...
```

Le pipeline démarre automatiquement avec le tableau de bord si `OPENAI_API_KEY` est présente.

---

## Adresses du tableau de bord

| Adresse | Méthode | Ce qu'il fait |
|---|---|---|
| `/api/rag/stats` | GET | Coût et nombre d'éléments par collection |
| `/api/rag/query` | POST | Recherche par le sens `{text, collections?, top_k?}` |
| `/api/rag/ingest` | POST | Ajouter un document à la main |
| `/api/rag/scan` | POST | Nouvel examen complet `?target=obsidian\|code\|inbox\|all` |

---

## Estimation des coûts

Pour un usage courant (50 tâches/jour, 10 fichiers enregistrés/jour) :
- ~500 appels/jour × 200 tokens en moyenne = 100K tokens/jour
- Coût : $0.002/jour = **~$0.06/mois**
- Budget par défaut : $0.50/jour, $5.00/mois (alertes à 80%)

---

## Filtre de confidentialité (T-NEW-10 — construit le 2026-05-17)

`query_for_task()` accepte maintenant un paramètre `backend` et applique le filtre de `orchestrator/privacy/policy.py` avant de renvoyer les extraits au modèle.

- `filter_chunks(chunks, backend)` retire tout extrait dont la collection est LOCAL_ONLY quand `backend == "cloud"`
- DEFAULT_POLICY : system_events / approvals / agent_snapshots / file_drops / inbox en LOCAL_ONLY ; tasks / corrections / obsidian_notes / code_files / entities en CLOUD_ALLOWED
- Une collection inconnue est LOCAL_ONLY par défaut (le choix sûr)
- Les règles sont enregistrées dans `logs/privacy_policy.json` et modifiables depuis le tableau de bord : `GET /api/privacy/policy`, `POST /api/privacy/policy`, `POST /api/privacy/policy/reset`
- `rag/client.py` transmet le type de moteur à `query_for_task()`

---

## Questions ouvertes et limites connues

- Les extraits de ChromaDB ne sont pas encore entourés de marqueurs contre les injections avant d'être ajoutés aux instructions (ils passent le contrôle de confiance, mais pas le nettoyage complet).
- Le champ `provider` de `/api/rag/stats` indique `"openai"` ou `"local"` selon le modèle d'embedding actif.

---

## Notes liées

- [Memory Layer](/notes/memory-layer) — architecture générale de la mémoire (Obsidian + RAG)
- [Orchestration](/notes/orchestration) — appelle `query_for_task()` avant chaque exécution d'agent
- [Dashboard Architecture](/notes/dashboard-architecture) — héberge les adresses REST du RAG
- Cost Controls — le RAG a son propre suivi de coût par ajout
- [Notification System](/notes/notification-system) — alertes de coût envoyées à Discord
