> **Model Context Protocol** — le standard commun qui relie Claude à chaque outil, service et système de l'écosystème.

---

## À quoi sert MCP

MCP permet à Claude d'appeler des outils externes comme s'il s'agissait de ses propres fonctions. Chaque serveur MCP propose des **outils** (fonctions que Claude peut appeler) et, en option, des **ressources** (données que Claude peut lire).

---

## Serveurs MCP de l'écosystème

| Serveur | Outils proposés | Technologie |
|---|---|---|
| **computer-use** | screenshot, click, type, scroll | Intégré |
| **workspace** | bash, web_fetch | Intégré |
| **obsidian-mcp** | read_note, write_note, search_notes, list_notes | Python |
| **chromadb-mcp** | rag_search, ingest_document | Python |
| **dashboard-mcp** | post_task_event, get_status | Python/FastAPI |
| **browser-mcp** | navigate, read_page, find, javascript | Chrome ext |

---

## Modèle de serveur MCP personnalisé

```python
# obsidian_mcp_server.py
from mcp import MCPServer, tool
import os, json

VAULT_PATH = r"~\Documents\Evolve\Claude-Ecosystem"

server = MCPServer("obsidian")

@tool("read_note")
def read_note(note_name: str) -> str:
 """Read a note from the Obsidian vault by name."""
 path = os.path.join(VAULT_PATH, f"{note_name}.md")
 with open(path, "r", encoding="utf-8") as f:
 return f.read()

@tool("write_note")
def write_note(note_name: str, content: str) -> str:
 """Write or update a note in the Obsidian vault."""
 path = os.path.join(VAULT_PATH, f"{note_name}.md")
 with open(path, "w", encoding="utf-8") as f:
 f.write(content)
 return f"Written: {note_name}"

@tool("search_notes")
def search_notes(query: str, top_k: int = 5) -> list:
 """Full-text search across all vault notes."""
 results = []
 for fname in os.listdir(VAULT_PATH):
 if fname.endswith(".md"):
 with open(os.path.join(VAULT_PATH, fname), "r", encoding="utf-8") as f:
 content = f.read()
 if query.lower() in content.lower():
 results.append({"file": fname, "snippet": content[:200]})
 return results[:top_k]

server.run()
```

---

## Configuration MCP (claude_desktop_config.json)

```json
{
 "mcpServers": {
 "obsidian": {
 "command": "python",
 "args": ["~\\Documents\\Claude\\Projects\\Ecosystem\\mcp\\obsidian_mcp_server.py"]
 },
 "chromadb": {
 "command": "python",
 "args": ["~\\Documents\\Claude\\Projects\\Ecosystem\\mcp\\chromadb_mcp_server.py"]
 },
 "dashboard": {
 "command": "python",
 "args": ["~\\Documents\\Claude\\Projects\\Ecosystem\\mcp\\dashboard_mcp_server.py"]
 }
 }
}
```

---

## Modèle de sécurité de MCP

- Chaque serveur tourne dans un processus séparé, avec ses propres permissions
- Les outils sont isolés — accès aux fichiers limité aux dossiers configurés
- Les secrets (clés d'API) passent par des variables d'environnement, jamais dans la configuration
- Journal d'audit : chaque appel d'outil est consigné avec la date et l'agent

---

## Notes liées

- [Orchestration](/notes/orchestration) — les agents appellent les outils par MCP
- [Memory Layer](/notes/memory-layer) — obsidian-mcp et chromadb-mcp
- Vision Layer — computer-use MCP
- [Dashboard](/notes/dashboard) — dashboard-mcp
- [RAG Pipeline](/notes/rag-pipeline) — chromadb-mcp
