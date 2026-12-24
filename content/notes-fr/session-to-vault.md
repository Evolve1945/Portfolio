> Transforme la transcription brute d'une session Claude Code (`.jsonl`) en note Obsidian structurée, puis lance `vault_sync.py` pour mettre à jour l'état de tous les composants.

---

## Ce qu'il fait

Après chaque session de travail, `session_to_vault.py` lit la transcription, repère les fichiers modifiés, les tâches terminées et ce qui a été demandé, puis écrit une entrée mise en forme dans les notes internes du coffre. Si une clé d'API Anthropic est disponible, il demande à Claude Haiku un court résumé des décisions et de l'avancement.

Le code et la documentation restent ainsi liés automatiquement, sans prise de notes à la main.

---

## Comment ça marche

1. Trouve la transcription de la session (format `.jsonl` de Claude Code)
2. Cherche les appels d'outils qui ont créé ou modifié des fichiers, et en fait la liste
3. Repère les tâches terminées dans la conversation
4. Extrait les messages de l'utilisateur pour garder l'intention
5. Si `ANTHROPIC_API_KEY` est définie : demande à Claude Haiku un paragraphe de résumé
6. Écrit les notes internes selon le format de `_AGENT_RULES.md`
7. Appelle `vault_sync.py` automatiquement pour mettre à jour l'état des composants

---

## Usage

```
python session_to_vault.py # auto-detect latest session transcript
python session_to_vault.py --session SESSION_ID # target a specific session
python session_to_vault.py --transcript PATH # provide transcript path directly
python session_to_vault.py --no-llm # skip Haiku summary, mechanical output only
python session_to_vault.py --dry-run # print note without writing to vault
```

---

## Fichier clé

`~\Documents\Claude\Projects\Ecosystem\session_to_vault.py`

---

## Recherche du chemin

Le script cherche le chemin du coffre dans cet ordre :
1. la variable d'environnement `CLAUDE_VAULT_PATH` (si définie)
2. `{project_root}/../../Evolve/Claude-Ecosystem` (relatif à la racine du projet)
3. `~/Documents/Evolve/Claude-Ecosystem`
4. chemin de repli écrit en dur : `~\Documents\Evolve\Claude-Ecosystem`

Les transcriptions sont cherchées dans le dossier local des sessions de Claude (`AppData/Roaming/Claude/local-agent-mode-sessions/`).

Les notes produites s'appellent notes internes. Si le fichier existe déjà (deuxième session du jour), le script ajoute `-2`, `-3`, etc.

---

## Limite connue

Ne lit par défaut que la transcription la plus récente. Pour une session étalée sur plusieurs fenêtres de contexte (session compactée), seule la fenêtre actuelle est disponible : les parties précédentes sont résumées par Claude Code.

---

## Notes liées

- [Vault Sync Utility](/notes/vault-sync-utility) — lancé automatiquement à la fin de session_to_vault
- _AGENT_RULES — format des fichiers de session, défini à la section 6
- 00 - Claude Ecosystem — page centrale mise à jour pendant la synchronisation
- Components/Core/Environment Configuration — variable CLAUDE_VAULT_PATH
