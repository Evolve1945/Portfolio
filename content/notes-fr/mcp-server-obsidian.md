> Donne à Claude un accès direct en lecture et en écriture au coffre Obsidian depuis une session Claude Code.

---

## Ce qu'il fait

Le serveur MCP (Model Context Protocol) est un petit processus Python qui tourne à côté de Claude Code. Il propose des outils nommés, `read_note`, `write_note`, `search_notes` et d'autres, que Claude peut appeler pendant une session pour lire et écrire dans le coffre Obsidian, sans aucun copier-coller.

Sans ce serveur, Claude ne travaille qu'avec les fichiers copiés à la main dans la conversation. Avec lui, il retrouve une note par son nom, cherche dans le texte de milliers de notes, met à jour les états et ajoute des comptes rendus de session, le tout en temps réel.

---

## Outils proposés

| Outil | Ce qu'il fait |
|---|---|
| `read_note(note_name)` | Renvoie le contenu complet d'un fichier `.md` du coffre à partir de son nom (sans extension) |
| `write_note(note_name, content)` | Crée ou remplace entièrement une note |
| `append_to_note(note_name, content)` | Ajoute du contenu à la fin d'une note sans toucher au texte existant |
| `list_notes(subfolder)` | Liste tous les fichiers `.md` à la racine du coffre ou dans un sous-dossier |
| `search_notes(query)` | Recherche dans tout le coffre ; renvoie le nom de la note, la ligne et un extrait de 120 caractères pour chaque résultat |
| `get_links(note_name)` | Extrait tous les `wiki-links` d'une note et montre ses liens avec les autres |
| `create_session_note(summary, decisions, next_steps)` | Crée une entrée de session datée dans `sessions/`, au format du coffre |

---

## Fichier clé

`~\Documents\Claude\Projects\Ecosystem\mcp\obsidian_mcp_server.py`

Construit avec `mcp.server.fastmcp` (le SDK Python MCP d'Anthropic).

---

## Comment le lancer

Le serveur ne démarre pas tout seul. Il faut l'enregistrer dans la configuration MCP de Claude Code pour qu'il se lance à l'ouverture d'une session.

Enregistrement habituel dans `~/.claude/mcp.json` ou dans les réglages de Claude :

```json
{
 "obsidian": {
 "command": "python",
 "args": ["~\\Documents\\Claude\\Projects\\Ecosystem\\mcp\\obsidian_mcp_server.py"]
 }
}
```

Une fois enregistré, les sept outils apparaissent automatiquement dans la liste de Claude à chaque session.

---

## Problème connu : chemin du coffre écrit en dur

Le chemin du coffre est écrit en dur à la ligne 12 de `obsidian_mcp_server.py` :

```python
VAULT = Path(r"~\Documents\Evolve\Claude-Ecosystem")
```

Ce chemin n'est lu ni dans le fichier `.env` ni dans une variable d'environnement. Si le coffre est déplacé ou si le système tourne sur une autre machine, il faut modifier cette ligne à la main avant que le serveur fonctionne.

Suivi dans la **tâche 130**, le chantier plus large de suppression des valeurs en dur.

---

## Points de sécurité

- Le serveur donne à Claude un accès sans restriction, en lecture et en écriture, à tous les fichiers du coffre.
- Il n'y a pas d'authentification entre Claude et le serveur MCP : tout processus local qui parle ce protocole peut appeler ces outils.
- Le serveur reste sur la machine locale (aucune exposition au réseau), car il tourne comme sous-processus et n'écoute pas le réseau.
- Les données sensibles (clés d'API, mots de passe) ne doivent jamais être écrites dans les notes : le serveur ne l'empêche pas ; cela repose sur les règles de `_AGENT_RULES.md` et sur le comportement des agents.

---

## Limites

- `search_notes` parcourt tous les fichiers à chaque appel. C'est assez rapide jusqu'à quelques centaines de fichiers, mais nettement plus lent si le coffre atteint des milliers de notes.
- `write_note` remplace tout le fichier : ni comparaison ni fusion. Si deux agents écrivent en même temps, l'une des écritures est perdue en silence.
- `create_session_note` utilise un nom de fichier non standard (notes internes), différent de celui prévu par `_AGENT_RULES.md` (notes internes). Cette incohérence est à corriger lors de la prochaine refonte.

---

## Notes liées

- _AGENT_RULES — règles d'usage de ces outils d'écriture par les agents
- [Vault Sync Utility](/notes/vault-sync-utility) — outil complémentaire qui garde les états à jour
- [Session to Vault](/notes/session-to-vault) — outil de notes de session de plus haut niveau, basé sur la transcription
- Environment Configuration — fichier .env ; le chemin du coffre devrait un jour y être lu
