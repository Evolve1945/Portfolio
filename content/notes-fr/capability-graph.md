> La carte en direct de ce que l'orchestrateur sait faire à cet instant — mise à jour chaque fois qu'une compétence est ajoutée, qu'un identifiant est fourni ou qu'un outil change d'état.

## Construit

Construit le 2026-05-15 (tâche 39). Fichier : `orchestrator/capabilities/graph.py` (CapabilityGraph.snapshot). Adresse : `GET /capabilities`. Renvoie la carte des capacités en direct, avec les catégories d'agents et l'état du réseau.

---

---

## Objectif

Avant de planifier une tâche, l'orchestrateur interroge le graphe de capacités :
> « De quels outils est-ce que je dispose vraiment en ce moment ? »

Cela l'empêche de planifier des tâches qui demandent des compétences indisponibles, et lui permet de proposer d'en acquérir de nouvelles quand il atteint une limite.

---

## Structure du graphe

```
capabilities/
└── current_state.json live capability snapshot (regenerated on change)
```

```json
{
 "generated_at": "2026-04-26T14:30:00Z",
 "capabilities": {
 "vision": {
 "available": true,
 "tools": ["screenshot", "left_click", "type", "scroll"],
 "provided_by": "computer-use-mcp",
 "quality": "full"
 },
 "web_search": {
 "available": true,
 "tools": ["web_search"],
 "provided_by": "built-in",
 "quality": "basic",
 "upgrade_available": "brave-search (needs BRAVE_API_KEY)"
 },
 "memory_read": {
 "available": true,
 "tools": ["read_note", "search_notes"],
 "provided_by": "obsidian-mcp"
 },
 "memory_write": {
 "available": true,
 "tools": ["write_note"],
 "provided_by": "obsidian-mcp"
 },
 "vector_search": {
 "available": false,
 "tools": [],
 "provided_by": null,
 "blocker": "chromadb-mcp not yet installed",
 "install_command": "python mcp/chromadb_mcp_server.py"
 },
 "github_access": {
 "available": false,
 "tools": [],
 "provided_by": null,
 "blocker": "GITHUB_TOKEN not in credential store"
 }
 },
 "total_available": 12,
 "total_possible": 34,
 "missing_credentials": ["BRAVE_API_KEY", "GITHUB_TOKEN", "NOTION_API_KEY"],
 "installable_now": ["chromadb-mcp", "dashboard-mcp"]
}
```

---

## Comment l'orchestrateur s'en sert

### Au moment de planifier :
```python
def plan_task(task_description: str):
 caps = capability_graph.load()
 
 # Check if task requires unavailable capabilities
 required = infer_required_capabilities(task_description)
 missing = [c for c in required if not caps[c]["available"]]
 
 if missing:
 response = {
 "status": "blocked",
 "missing_capabilities": missing,
 "suggestions": [caps[c].get("upgrade_available") or 
 caps[c].get("blocker") for c in missing]
 }
 # Report to user via Dashboard and ask how to proceed
 return response
 
 # Proceed with planning using only available tools
 return generate_dag(task_description, available_tools=caps)
```

---

## Niveaux de capacité

| Niveau | Description | Exemple |
|---|---|---|
| **Natif** | Toujours disponible, sans installation | bash, lecture et écriture de fichiers |
| **Local** | Demande un serveur local actif | obsidian-mcp, chromadb-mcp |
| **Avec identifiant** | Demande une clé d'API | brave-search, github-mcp |
| **Payant** | Coût à chaque appel | Anthropic API, OpenAI API |
| **Indisponible** | Pas encore installé | elevenlabs, stability-ai |

---

## Boucle d'amélioration

```
Daily (or on user prompt):
 1. Load current capability graph
 2. Compare to full skills registry
 3. Identify gaps that are easily filled:
 - "You have BRAVE_API_KEY in .env but brave-search-mcp is not installed"
 - "chromadb-mcp is not running — start it with: python mcp/chromadb_mcp_server.py"
 4. Generate a prioritised action list
 5. Present to user (or auto-resolve if low-risk)
```

---

## Événements qui étendent les capacités

| Déclencheur | Ce qui change |
|---|---|
| Nouvelle clé `.env` ajoutée | Analyse des identifiants, puis activation automatique de la compétence |
| Nouveau serveur MCP démarré | Enregistrement des outils, puis mise à jour des capacités |
| Paquet de compétence téléchargé | Plus d'outils disponibles |
| Compétence désactivée | Le graphe se réduit, les tâches sont redirigées |
| Clé d'API renouvelée | Aucune capacité ne change, seul l'identifiant est mis à jour |

---

## Notes liées

- [Orchestration](/notes/orchestration) — lit le graphe de capacités avant chaque tâche
- [Skills Registry](/notes/skills-registry) — référence des compétences installables
- Credential Manager — les identifiants conditionnent l'activation des capacités
- [Dashboard](/notes/dashboard) — graphe de capacités affiché dans un panneau d'état
