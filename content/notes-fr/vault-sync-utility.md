> Garde automatiquement les champs `status:` du coffre Obsidian en accord avec le code réel, sans toucher à la documentation écrite à la main.

---

## Ce qu'il fait

Le coffre contient des fichiers `.md` avec un champ `status:` (planned / partial / built). Sans automatisation, ces champs se décalent : un composant est construit, mais sa note dit encore « planned ». `vault_sync.py` parcourt le code, vérifie quels composants existent vraiment et met le coffre à jour.

Ce n'est pas un générateur de documentation. Il ne touche qu'aux champs `status:` et ajoute un court tableau d'état. Ce qui est écrit à la main n'est jamais remplacé.

---

## Comment ça marche

1. Lit `NODE_REGISTRY`, une liste de fichiers `.md` du coffre associés à leurs « preuves » (fichiers du code qui montrent que le composant existe)
2. Pour chaque note : vérifie que ces fichiers existent sur le disque
 - **Toutes les preuves existent** : `status: built`
 - **Certaines existent** : `status: partial`
 - **Aucune n'existe** : `status: planned`
3. Compare l'état obtenu à celui de la note ; s'il diffère, ne réécrit que les champs `status:` et `updated:`, jamais le texte
4. Ajoute ou met à jour un tableau « Last vault_sync » dans `00 - Claude Ecosystem.md`

Le parcours prend moins d'une seconde. On peut le relancer sans risque : le résultat est toujours le même.

### Recherche du chemin

Le chemin du coffre est cherché dans cet ordre :
1. Variable d'environnement `CLAUDE_VAULT_PATH`
2. `{script_location}/../../Evolve/Claude-Ecosystem` (relatif à la racine du projet)
3. `~/Documents/Evolve/Claude-Ecosystem`
4. Chemin de repli écrit en dur pour la machine d'origine

---

## Usage

```
python vault_sync.py # live sync
python vault_sync.py --dry-run # preview changes without writing
python vault_sync.py --status-only # read-only status table, no writes
```

**Quand le lancer** : après toute session où un composant prévu a été construit, ou après l'ajout d'un composant.

---

## Fichier clé

`{ECOSYSTEM_ROOT}/vault_sync.py`

---

## Limite connue

`NODE_REGISTRY` est une liste fixe dans le script. Quand un composant est ajouté au code, il faut y ajouter à la main son fichier et ses preuves. Sinon, sa note garde son ancien état même une fois le composant construit.

---

## Notes liées

- [Session to Vault](/notes/session-to-vault) — l'outil complémentaire qui écrit les notes de session ; appelle vault_sync automatiquement
- 00 - Claude Ecosystem — page centrale dont le tableau d'état est mis à jour
- _AGENT_RULES — règles qui encadrent les écritures dans le coffre
- Components/Core/Environment Configuration — variable CLAUDE_VAULT_PATH
