## De quoi s'agit-il
Obsidian est l'application de gestion des connaissances qui sert de mémoire à long terme lisible au Claude Ecosystem. Le coffre, un dossier de fichiers Markdown dans `~\Documents\Evolve\Claude-Ecosystem\`, contient toute la documentation, les comptes rendus de session, les descriptions de composants, les journaux d'erreurs et l'historique des tâches, en texte simple. On peut lire, modifier et relier ces fichiers dans Obsidian, et les agents peuvent y écrire de nouvelles notes après chaque tâche.

## Pourquoi c'est important
Le coffre Obsidian est la référence unique de ce que l'écosystème sait de lui-même. Si les bases de données étaient effacées, il garderait tout l'historique des décisions, des notes d'architecture, des résumés de session et de la documentation. Il complète ChromaDB : le coffre sert à lire et à comprendre, ChromaDB à retrouver vite pendant une tâche. Le format Markdown le rend indépendant de tout logiciel : les données restent lisibles avec n'importe quel éditeur de texte.

## Comment ça marche
Le coffre est un simple dossier de fichiers `.md` rangés par catégories : `Components/`, `Security/`, `Features/`, `Integrations/`, `sessions/`, `errors/`, `agents/`, `Roadmap/`, `Review/`, etc. Chaque fichier commence par un bloc YAML (entre deux lignes `---`) avec ses tags, sa date de création, sa mise à jour et son état. Obsidian s'en sert pour chercher, filtrer et dessiner le graphe.

La **couche mémoire** (`ObsidianWriter`) écrit de nouvelles notes après chaque tâche, en passant d'abord par les 4 contrôles du Memory Write Validator. Le script **session_to_vault.py** lit la transcription de chaque session de code, demande un résumé à Claude Haiku et l'enregistre dans les notes internes. Le script **vault_sync.py** lit l'état réel du code et met à jour le champ `status:` de chaque note : construit, partiel ou prévu.

La vue graphique d'Obsidian montre les `WikiLinks` entre les notes, donc l'architecture du système comme un réseau d'idées reliées. Le pipeline RAG surveille le dossier et ajoute automatiquement à ChromaDB tout fichier `.md` nouveau ou modifié, quelques secondes après son enregistrement.

## État actuel
 Construit : le coffre est la mémoire active, la surveillance des fichiers est en service, ObsidianWriter et session_to_vault.py fonctionnent.

## Fichiers clés
- `orchestrator/memory/obsidian_writer.py` — écrit les notes dans le coffre
- `session_to_vault.py` — transforme les transcriptions en notes
- `vault_sync.py` — accorde les métadonnées du coffre avec l'état du code
- `rag/watcher.py` — surveille le dossier et ajoute les nouveaux fichiers au RAG

## Questions ouvertes et limites connues
- Le chemin du coffre est encore écrit en dur dans plusieurs fichiers. La variable `OBSIDIAN_PATH` ou `CLAUDE_VAULT_PATH` devrait être utilisée partout.

## Notes liées
- [Memory Layer](/notes/memory-layer) — l'ObsidianWriter qui écrit dans le coffre
- [RAG Pipeline](/notes/rag-pipeline) — ajoute les notes à ChromaDB pour la recherche par le sens
- Security/Memory Write Validator — contrôle chaque écriture dans le coffre
