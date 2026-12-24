"C:\Windows\System32\llama.cpp\build\bin\Release\llama-server.exe" -m "D:\models\qwen3.6-27b-mtp\Qwen3.6-27B-Q3_K_S.gguf" -ngl 99 -c 8192 -fa on --parallel 1 --port 11435 --host 127.0.0.1 --cache-type-k q4_0 --cache-type-v q4_0 --spec-type draft-mtp --spec-draft-n-max 3

> Des scripts PowerShell pour lancer l'écosystème en développement et l'installer comme service Windows permanent.

---

## Modèle local — llama.cpp (Qwen3.6-27B)

> À lancer dans un terminal à part, AVANT le tableau de bord. Celui-ci le détecte automatiquement sur le port 11435.

### Lancer le serveur llama (vérifié le 2026-05-20)

```
"C:\Windows\System32\llama.cpp\build\bin\Release\llama-server.exe" -m "D:\models\qwen3.6-27b-mtp\Qwen3.6-27B-Q3_K_S.gguf" -ngl 99 -c 8192 -fa on --parallel 1 --port 11435 --host 127.0.0.1 --cache-type-k q4_0 --cache-type-v q4_0 --spec-type draft-mtp --spec-draft-n-max 3
```

Attendre : `server is listening on http://127.0.0.1:11435` et `speculative decoding context initialized`

### Vérifier

```
curl http://localhost:11435/health
# expected: {"status":"ok"}
```

### Options essentielles (ne pas les retirer)

| Réglage | Pourquoi c'est important |
|---|---|
| `-fa on` | Attention « flash » — évite un ralentissement en O(n2) sur les longs raisonnements de Qwen3 |
| `--parallel 1` | Une seule place — tout le contexte de 8192 par demande. Sans cela, n_parallel=4 limite la réponse à 2048 tokens (le raisonnement prend tout, la réponse est vide) |
| `--cache-type-k q4_0 --cache-type-v q4_0` | Cache KV en 4 bits — tient dans la VRAM (économise ~550 MB par rapport au réglage par défaut) |
| `--spec-type draft-mtp --spec-draft-n-max 3` | Décodage spéculatif MTP — 77 tokens/s réels (contre 46 sans), 75.8% des propositions acceptées |

### Performance

- Modèle : Qwen3.6-27B Q3_K_S (MTP-GGUF d'unsloth) — 12.6 GB
- Vitesse : ~77 tokens/s réels (MTP activé)
- VRAM : ~13.6 GB sur 16 GB
- Contexte : 8192 tokens (complet, par place)
- Port : 11435

### Recompiler après un git pull

```
cd C:\Windows\System32\llama.cpp
git pull
cmake -B build -DGGML_CUDA=ON -DCMAKE_CUDA_ARCHITECTURES=120
cmake --build build --config Release -j 8
```

---

## Mode développement

### `start_dev.ps1`

Lance l'orchestrateur et le tableau de bord dans un seul terminal. Les processus partagent la fenêtre et s'arrêtent avec Ctrl+C.

```powershell
.\setup\start_dev.ps1
```

### `start_mesh.ps1`

Lance les 23 serveurs d'agents (ports 8770-8792), l'orchestrateur et le tableau de bord. Nécessaire quand `USE_HTTP_MESH=true`.

```powershell
.\start_mesh.ps1 # all agents + orchestrator + dashboard
.\start_mesh.ps1 -Agent coder # launch only the coder agent
```

---

## Service Windows (production)

### `setup\install_service.ps1`

Enregistre le watchdog comme service Windows permanent, qui démarre avec l'ordinateur. Essaie d'abord NSSM ; utilise le Planificateur de tâches Windows si NSSM n'est pas installé.

```powershell
.\setup\install_service.ps1 # auto-detect NSSM vs Task Scheduler
.\setup\install_service.ps1 -Mode NSSM # force NSSM
.\setup\install_service.ps1 -Mode TaskScheduler # force Task Scheduler
.\setup\install_service.ps1 -DryRun # preview without installing
```

Ce qui est configuré :
- Nom du service : `ClaudeEcosystem` (NSSM) ou nom de la tâche `Claude Ecosystem Watchdog` (Planificateur de tâches)
- Déclencheurs : démarrage + ouverture de session, avec un délai de 15-30 secondes
- Relance : jusqu'à 10 fois automatiquement en cas d'échec
- stdout/stderr consignés dans `logs/service.log`
- Variables d'environnement transmises depuis `.env`

### `setup\restart_service.ps1`

Arrête et relance proprement le service.

```powershell
.\setup\restart_service.ps1
```

### `setup\uninstall_service.ps1`

Retire complètement le service. Ne supprime aucun fichier du projet.

```powershell
.\setup\uninstall_service.ps1
```

---

## Lancement manuel d'un seul processus

```bash
# Orchestrator only
python orchestrator/orchestrator.py

# Dashboard only
python dashboard/main.py

# Single agent server
python orchestrator/mesh/agent_server.py --agent coder --port 8771

# Watchdog only
python watchdog.py
```

---

## Ordre de démarrage

Pour un lancement manuel, suivre cet ordre afin d'éviter les erreurs de connexion :

1. Orchestrateur (`:8765`) — doit tourner avant que le tableau de bord ne s'y connecte
2. Tableau de bord (`:8766`) — dépend de l'orchestrateur pour relayer l'API
3. Serveurs d'agents (`:8770-8792`) — seulement si `USE_HTTP_MESH=true`
4. Watchdog — surveille tout ce qui précède ; peut démarrer à n'importe quel moment

Les scripts du service et `start_mesh.ps1` respectent cet ordre automatiquement.

---

## Notes liées

- Self-Healing System — le watchdog lancé par ces scripts
- [HTTP Agent Mesh](/notes/http-agent-mesh) — les serveurs d'agents gérés par start_mesh.ps1
- Environment Configuration — fichier .env nécessaire avant de lancer un script
- Always-On Service — détails complets de la tâche 15
