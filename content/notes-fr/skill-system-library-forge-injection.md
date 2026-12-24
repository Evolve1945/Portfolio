> Construit les 2026-07-11/12 (dernières sessions avec Fable 5). Bibliothèque de 500 compétences + moteur d'évolution
> autonome + ajout pendant l'exécution, le tout désactivé derrière des réglages. Suite : **1151 tests au vert**.

## De quoi il s'agit

- **Bibliothèque** : `Ecosystem/skills/<category>/<name>/SKILL.md` — 500 compétences, 29 catégories
 (voir `skills/_TAXONOMY.md`). Format : `skills/_SPEC.md` — fichier SKILL.md (standard ouvert
 Agent Skills, compatible avec Claude Code/Codex/Cursor et plus de 40 outils) avec un corps
 XML strict (`<purpose> <when> <steps> <checks> <output> <failure_modes>`), ≤150 lignes,
 adapté à Qwen-32B. Faits de référence pour les auteurs : `skills/_CONTEXT_PACK.md`.
- **Registre** (`orchestrator/skills/registry.py`) : index des fichiers dans SQLite (skills_registry.db) —
 cycle de vie (draft/quarantined/active/deprecated), versions avec promotion soumise à évaluation
 et retour en arrière (comme le registre d'instructions #35), note selon les résultats (utilisations/réussites/échecs),
 repérage des compétences inutilisées depuis 30 jours.
- **Forge** (`forge.py`) : des preuves (groupes d'incidents, traces lentes ou coûteuses, mauvaises
 évaluations, transcriptions de session, en données agrégées seulement, sans donnée personnelle) deviennent des propositions (llm_fn
 fournie, ou modèles simples et honnêtes à $0), puis un contrôle de similarité ≥0.85, 
 une proposition de fusion, un lint léger, `skills/_drafts/`, et une activation selon le niveau d'autonomie.
- **Chercheur** (`hunter.py`) : recherche hebdomadaire de compétences sur GitHub. Quarantaine, analyse statique
 et RÉÉCRITURE dans notre format (jamais de copie telle quelle, pour se protéger des injections).
 Texte d'origine conservé pour audit dans `skills/_quarantine/`.
- **Injecteur** (`injector.py`) : un bloc `<skills>` par tâche dans les instructions des agents —
 filtre `skill_categories` du contrat, classement par pertinence, budget par niveau (local 1 compétence/600
 tokens ; sonnet 2/1200 ; opus 3/2500). Une compétence risk:high n'est jamais ajoutée automatiquement.
- **Miroir** (`scripts/sync_skills.py`) : les 50 principales compétences actives vers `~/.claude/skills` +
 la compétence `eco-skills-index` (qui cherche dans toute la bibliothèque avec `skills/_MANIFEST.md`),
 pour que les sessions Claude Code accèdent aux 500 sans alourdir le contexte.
- **Lint** (`scripts/skill_lint.py`) : contrôle des métadonnées, du XML, de la longueur, des secrets et des
 chemins ; de 447 à 500 fichiers valides. Mode `--dedup` pour les descriptions presque identiques.

## Gouvernance (décisions prises avec Evo le 2026-07-10, 24 réponses)

Réglages : `SKILL_FORGE_ENABLED`, `SKILL_HUNT_ENABLED`, `SKILLS_INJECT_ENABLED` (tous à 0
par défaut ; liste complète dans `.env.example`). Niveau d'autonomie : 0 = forge en lecture seule · ≥1 =
propose des brouillons · ≥2 = active seule les compétences à faible risque ; les autres passent par approvals_v2. La forge
ne modifie jamais le code de l'application, seulement `skills/`, sa base et `logs/skill_forge/`. Commits git automatiques de
skills/ avec le détecteur de secrets actif. Déclencheurs : routine de nuit, recherche hebdomadaire,
compteur de 25 tâches, analyse d'incident, ou à la main (bouton du tableau de bord / omnibox).

## Interfaces

- Tableau de bord : panneau Skill Library (vue Skills) + `/api/skills/registry*`,
 `/api/skills/forge/run`.
- Tests : `tests/test_skills_registry.py`, `test_sync_skills.py`, `test_skill_forge.py`,
 `test_skill_injector.py`, `test_skill_wiring.py` (+47 tests).

## Pour activer (décision laissée à Evo)

1. `SKILLS_INJECT_ENABLED=1` (bénéfice en lecture seule, risque le plus faible), puis surveiller la qualité.
2. `SKILL_FORGE_ENABLED=1` au niveau 1 (brouillons seulement), puis relire les brouillons quelques jours.
3. Niveau 2 pour activer seul le faible risque ; `SKILL_HUNT_ENABLED=1` en dernier.
4. ~~Relier une vraie `llm_fn`~~ FAIT le 2026-07-13 : `skills/llm.py` (chaîne local puis Sonnet,
 jamais Opus), ajoutée automatiquement par `wiring.build_forge()/build_hunter()`.
 Demande ANTHROPIC_API_KEY ou LOCAL_TIER_ENABLED à l'exécution ; sinon, revient à des
 brouillons par règles. Essai à blanc vérifié en conditions réelles (réglage, arrêt au niveau 0,
 vraies données, brouillon). Suite 1157 au vert.
 NOTE : constants.MODEL_SONNET vise encore claude-sonnet-4-6 — envisager de passer
 à claude-sonnet-5 (une seule constante, mais tous les agents sont touchés ; changement au niveau de la charte).

Notes liées : [Agentic OS Modules](/notes/agentic-os-modules) · Feuille de route : 100 propositions
