> Classe automatiquement les erreurs des journaux et écrit des rapports de diagnostic structurés dans le coffre Obsidian. Appelé par le Watchdog à chaque panne d'un service.

---

## Ce qu'il fait

Quand un service tombe, le Watchdog appelle le moteur de diagnostic avant de tenter une relance. Le moteur :

1. Lit le journal du service tombé (`logs/{service}.log`)
2. Compare chaque ligne à une bibliothèque de règles (expressions régulières avec catégorie, gravité et pistes de correction)
3. Produit un `DiagnosticReport` : un résumé structuré de la panne, de sa gravité et de ce qu'il faut essayer ensuite
4. Écrit ce rapport dans le coffre Obsidian comme note d'erreur dans les notes internes
5. Renvoie le rapport au Watchdog, qui l'ajoute à l'alerte Discord/Telegram

---

## Classement des erreurs

Chaque règle associe un motif du journal à :

| Champ | Description |
|---|---|
| `pattern` | Expression régulière comparée aux lignes du journal |
| `category` | Type d'erreur lisible (par exemple `"ImportError"`, `"ConnectionRefused"`, `"BudgetExceeded"`) |
| `severity` | `CRITICAL`, `ERROR` ou `WARNING` |
| `fix_hint` | Correction conseillée en une phrase, affichée dans l'alerte et la note |

Exemples de règles (liste non complète) :

| Motif | Catégorie | Gravité | Piste |
|---|---|---|---|
| `ModuleNotFoundError` | `ImportError` | CRITICAL | Lancer `pip install -r requirements.txt` |
| `ConnectionRefusedError.*8765` | `OrchestratorDown` | CRITICAL | Orchestrateur injoignable — vérifier le port 8765 |
| `BudgetExceededError` | `BudgetCap` | WARNING | Plafond du jour atteint — les tâches reprendront demain |
| `PermissionError` | `FilePermission` | ERROR | Vérifier les droits d'écriture sur le dossier logs/ |
| `JSONDecodeError` | `ConfigCorrupt` | ERROR | Vérifier la syntaxe de schedules.yaml ou de .env |

---

## Structure de DiagnosticReport

```python
@dataclass
class DiagnosticReport:
 service: str # "orchestrator", "dashboard", "discord_bot"
 timestamp: str # ISO-8601
 log_file: str # path scanned
 findings: list[Finding] # matched rules
 severity: str # highest severity found
 summary: str # one-paragraph plain-English description
 fix_hints: list[str] # deduplicated list of suggested fixes
```

---

## Usage

### Appelé par le Watchdog (automatique)
```python
from orchestrator.diagnostics.self_diagnose import diagnose_service
report = diagnose_service("orchestrator")
# report.summary included in Telegram/Discord crash alert
# report written to vault automatically
```

### Ligne de commande (examen manuel)
```bash
python -m orchestrator.diagnostics.self_diagnose
# Scans all three services, writes vault notes for any findings
```

---

## Fichier clé

`orchestrator/diagnostics/self_diagnose.py`

---

## Format écrit dans le coffre

Les rapports sont ajoutés aux notes internes. Chaque diagnostic contient :
- Date et heure
- Badge de gravité
- Catégories d'erreurs reconnues
- Toutes les pistes de correction
- Extrait brut du journal (20 premières lignes concernées)

---

## Limites

- La bibliothèque couvre les erreurs Python courantes et les situations propres à l'écosystème. Une erreur inédite donne un constat générique « unknown error », sans piste.
- Le journal doit être lisible au moment de la panne : s'il manque ou s'il est vide, le rapport indique « no log data ».
- Aucune réparation automatique : le moteur ne fait que diagnostiquer. Le Watchdog décide de relancer, et une personne décide comment corriger la cause.

---

## Notes liées

- Self-Healing System — le Watchdog qui appelle le moteur en cas de panne
- [Observability](/notes/observability) — les journaux que le moteur lit
- errors/ — endroit du coffre où les rapports sont écrits
- [Telegram](/notes/telegram-integration) — les alertes contiennent le résumé du rapport
