**Norme :** WCAG 2.1 AA
**Date :** 2026-05-24
**Périmètre :** `dashboard/index.html` (application monopage, environ 9 000 lignes, 29 vues)
**Méthode :** analyse statique du code — variables CSS, structure HTML, attributs ARIA, interactions JS

---

## Résumé

**Nombre total de problèmes :** 17
**[CRITIQUE] :** 2
**[MAJEUR] :** 7
**[MINEUR] :** 8

**Déjà correct (points forts) :** contours de focus rétablis avec `:focus-visible`, classe `.sr-only` présente, `aria-hidden="true"` sur tous les SVG décoratifs, la fenêtre modale a `role="dialog" aria-modal="true" aria-labelledby`, le focus y reste enfermé, Échap la ferme, le focus revient au déclencheur à la fermeture, repères `<nav>` et `<header>` utilisés, `type="button"` sur tous les éléments de navigation, points de rupture mobiles avec des cibles tactiles d'au moins 40 px.

---

## Constats

### Perceptible

| # | Problème | Critère WCAG | Gravité | Emplacement |
|---|-------|---------------|----------|----------|
| P1 | Les notifications éphémères (toasts) n'ont pas de zone `aria-live`. `#toast-area` est un simple `<div>`. Les lecteurs d'écran n'annoncent jamais les messages de succès, d'erreur ou d'avertissement. | 1.3.1 / 4.1.3 Messages d'état | [CRITIQUE] | ligne 3454, fonction `toast()` vers la ligne 9221 |
| P2 | Le flux d'activité en direct (`#activity-live-card`) ajoute des lignes en temps réel avec `_appendLiveEvent()`, mais son conteneur n'a pas d'attribut `aria-live`. Ces mises à jour sont invisibles pour les technologies d'assistance. | 1.3.1 / 4.1.3 | [CRITIQUE] | ligne 2383, fonction `_appendLiveEvent()` |
| P3 | Les pastilles d'état (`ws-dot`, `health-dot`, `event-dot`) ne transmettent l'état que par la couleur (vert / orange / rouge). Aucun texte de remplacement ni libellé masqué à côté de la pastille. | 1.4.1 Utilisation de la couleur | [MINEUR] | lignes 138–148, 180–183, 337–343 |
| P4 | Les mini-graphiques `<canvas>` (Chart.js) n'ont ni `role="img"`, ni `aria-label`, ni élément `<title>`. Les lecteurs d'écran les annoncent comme des zones interactives sans nom. | 1.1.1 Contenu non textuel | [MINEUR] | `#spark canvas`, graphiques canvas de la vue d'analyse |

### Utilisable

| # | Problème | Critère WCAG | Gravité | Emplacement |
|---|-------|---------------|----------|----------|
| O1 | Le panneau de détail d'une tâche ne réagit pas à la touche Échap. Les panneaux de pipeline (ligne 8933) et de fichier du coffre (ligne 9213) y réagissent, pas celui des tâches. Au clavier, on ne peut pas le fermer. | 2.1.1 Clavier | [MAJEUR] | `openTaskDrawer()` / `closeTaskDrawer()` vers la ligne 3549 |
| O2 | Aucun des trois panneaux (tâche, pipeline, fichier du coffre) ne garde le focus. Quand un panneau s'ouvre, Tab parcourt la page en dessous. Le mécanisme `_trapFocus` de la fenêtre modale n'est pas réutilisé. | 2.1.2 Pas de piège au clavier | [MAJEUR] | lignes 3458, 3465, 3474 |
| O3 | `openTaskDrawer()` ne place pas le focus dans le panneau à l'ouverture. Les personnes au clavier ou avec une technologie d'assistance doivent chercher son contenu elles-mêmes. La fenêtre modale appelle bien `first.focus()` dans `requestAnimationFrame` ; les panneaux ne le font pas. | 2.4.3 Parcours du focus | [MAJEUR] | `openTaskDrawer()` vers la ligne 3564 |
| O4 | La grille d'indicateurs se réorganise par glisser-déposer (`cursor:grab`, événements de glissement), sans équivalent au clavier. La réorganisation n'est possible qu'à la souris. | 2.5.1 Gestes pour le contrôle du pointeur | [MINEUR] | logique de glissement de `.kpi-card` vers la ligne 3680 |
| O5 | `#active-project-select` (choix du projet dans l'en-tête) utilise `title="Active project"` sans élément `<label>`. Nommer un champ avec `title` n'est pas fiable selon les technologies d'assistance. | 2.4.6 En-têtes et étiquettes | [MINEUR] | ligne 1386 |

### Compréhensible

| # | Problème | Critère WCAG | Gravité | Emplacement |
|---|-------|---------------|----------|----------|
| U1 | Plusieurs champs importants n'ont que `placeholder` comme libellé. Ce texte disparaît pendant la saisie et n'est pas toujours annoncé comme un libellé : zone NL Query (`#nl-input`), zone Vault Chat (`#vc-input`), zone Code Runner (`#code-input`), recherche de notes similaires (`#similar-note-input`), recherche en mémoire (sans libellé), zone des adresses TikTok (`#tt-urls`). | 3.3.2 Étiquettes ou instructions | [MAJEUR] | lignes 2140, 2227, 2295, 2026, 1994, 2595 |
| U2 | Plusieurs éléments `<select>` n'ont pas de `<label>` associé : filtre de niveau des journaux (ligne 1865), intervalle d'actualisation (ligne 1908), filtre de niveau d'activité (ligne 2350), filtre d'agent (ligne 2357), filtre des corrections (ligne 2409). Un texte visible existe à côté, mais il n'est pas relié dans le code. | 3.3.2 Étiquettes ou instructions | [MAJEUR] | lignes 1865, 1908, 2350, 2357, 2409 |
| U3 | Les libellés des formulaires modaux (« Title », « Project », « Agent »…) sont bien des `<label>`, mais sans attribut `for` relié à leur champ. La proximité ne suffit pas à créer un lien dans le code ; le libellé n'est pas annoncé quand le champ reçoit le focus. | 3.3.2 Étiquettes ou instructions | [MAJEUR] | lignes 6029–6170 (tous les modèles de formulaires modaux) |
| U4 | Les erreurs de validation n'apparaissent que dans une notification. Le champ fautif n'est pas marqué (`aria-invalid="true"`) et aucun message n'est placé près de lui. Rien n'indique aux utilisateurs de technologies d'assistance quel champ corriger. | 3.3.1 Identification des erreurs | [MAJEUR] | `submitNewTask()`, `submitNewCorrection()`, etc. |
| U5 | `#modal-title` est un `<div>`, pas un titre. `aria-labelledby` le désigne correctement, mais un `<h2>` permettrait de naviguer par titres dans la fenêtre (NVDA, VoiceOver). | 3.1.1 / bonne pratique | [MINEUR] | ligne 3442 |

### Robuste

| # | Problème | Critère WCAG | Gravité | Emplacement |
|---|-------|---------------|----------|----------|
| R1 | Le panneau des tâches utilise un libellé fixe, `aria-label="Task detail"`. Une fois les données affichées, il reste « Task detail » et ne prend jamais le nom réel de la tâche. Un `aria-labelledby` pointant vers le titre affiché dans `#task-drawer-head` annoncerait ce nom. | 4.1.2 Nom, rôle et valeur | [MINEUR] | ligne 3458 |
| R2 | Les éléments `<div class="nav-section">` (SYSTEM, TOOLS, etc.) regroupent visuellement la navigation, mais sans information ARIA. Il n'y a ni `role="group"` avec `aria-label` sur la zone, ni `aria-labelledby` sur le titre de section. | 4.1.2 Nom, rôle et valeur | [MINEUR] | lignes 1060, 1127, etc. |
| R3 | `#task-backdrop` et `#pipe-backdrop` sont de simples `<div>` sur lesquels on clique pour fermer les panneaux. Ils n'ont ni `role`, ni `aria-label`, ni `aria-hidden="true"`. Les lecteurs d'écran peuvent les annoncer comme des zones sans nom. | 4.1.2 Nom, rôle et valeur | [MINEUR] | lignes 3457, 3464 |

---

## Vérification des contrastes

Variables mesurées par rapport au fond réellement affiché (couches de verre superposées sur `#04000c`).

| Élément | Premier plan | Fond (réel) | Rapport approx. | Requis | Conforme ? |
|---------|-----------|----------------------|-------------|----------|-------|
| Texte courant (`--tx`) | #f5f0ff | ~#11042f (verre) | >15:1 | 4.5:1 | [OK] |
| Texte secondaire (`--tx2`) | #c4b5d4 | ~#11042f | ~11:1 | 4.5:1 | [OK] |
| Texte discret (`--tx3`, 10–11 px) | #8b7aa0 | ~#11042f | ~5.1:1 | 4.5:1 | [OK] — limite |
| Accent (`--acc`) | #bf7fff | ~#11042f | ~10.5:1 | 4.5:1 | [OK] |
| Texte des badges verts | #34d399 | rgba(52,211,153,.15) sur verre | ~9.8:1 | 4.5:1 | [OK] |
| Texte des badges orange | #fbbf24 | rgba(251,191,36,.15) sur verre | ~11.5:1 | 4.5:1 | [OK] |
| Texte des badges rouges | #f87171 | rgba(248,113,113,.15) sur verre | ~7.0:1 | 4.5:1 | [OK] |
| Texte des badges gris (`--tx3`) | #8b7aa0 | rgba(139,122,160,.15) sur verre | ~5.0:1 | 4.5:1 | [OK] — limite |
| Titre de section de navigation (10 px, non gras) | #8b7aa0 | barre latérale ~#11031f | ~5.2:1 | 4.5:1 | [OK] — limite |
| ni-badge (petite pastille) | #ffffff | #6d28d9 | ~10.6:1 | 4.5:1 | [OK] |

Remarque : ces contrastes sont des estimations tirées de l'analyse des variables CSS. Des valeurs exactes demandent un rendu dans un navigateur. Les cas limites sont à vérifier avec un outil de contraste (par exemple le panneau d'accessibilité des DevTools).

---

## Navigation au clavier

| Élément | Accessible avec Tab | Entrée / Espace | Échap | Focus visible |
|---------|--------------|--------------|--------|---------------|
| Éléments de la barre latérale (`<button>`) | [OK] | [OK] ouvre la vue | -- | [OK] contour `:focus-visible` |
| Fenêtre modale (fond + bouton de fermeture) | [OK] | [OK] | [OK] ferme | [OK] |
| Champs des formulaires modaux | [OK] | n/a | [OK] ferme la fenêtre | [OK] |
| Panneau de détail d'une tâche | [OK] | n/a | [!!] Échap NON géré | [OK] contour si atteint avec Tab |
| Panneau de pipeline | [OK] | n/a | [OK] | [OK] |
| Panneau de fichier du coffre | [OK] | n/a | [OK] | [OK] |
| Boutons des demandes d'approbation | [OK] | [OK] | -- | [OK] |
| Réorganisation des indicateurs par glissement | [x] au clavier, seulement `cursor:grab` | [x] | -- | n/a |
| Notifications éphémères | [x] pas de focus possible | -- | -- | [x] non annoncées |

---

## Annoncé par le lecteur d'écran comme

| Élément | Annoncé comme | Problème |
|---------|-------------|-------|
| Notifications de `#toast-area` | Rien | Pas d'`aria-live` ; toutes les notifications sont muettes |
| Lignes de `#activity-live-card` | Rien | Pas d'`aria-live` ; les événements en direct ne sont pas annoncés |
| `#nl-input` (zone NL Query) | « zone de texte » (sans libellé) | Le placeholder n'est pas annoncé comme libellé |
| `#vc-input` (zone Vault Chat) | « zone de texte » (sans libellé) | Idem |
| Zone `#code-input` | « zone de texte » (sans libellé) | Idem |
| `<select>` du niveau des journaux | « liste déroulante » (sans libellé) | Aucun libellé associé |
| Champ modal « Title » | « champ de saisie » (sans libellé) | `<label>` présent mais sans attribut `for` |
| Mini-graphiques `<canvas>` | Élément interactif sans nom | Ni `aria-label` ni `role="img"` |
| Panneau des tâches (fermé) | « Task detail dialog » (fixe) | Le nom de la tâche n'apparaît jamais dans le libellé |
| `#task-backdrop` | Sans nom ou annoncé comme vide | Devrait avoir `aria-hidden="true"` |
| Blocs de section de navigation | Rien | Non regroupés ; rien n'indique que les éléments appartiennent à un groupe |

---

## Corrections par priorité

### P0 — À corriger tout de suite (pannes silencieuses pour les technologies d'assistance)

1. **Ajouter `aria-live="polite"` à `#toast-area`** et `role="status"` — un seul attribut, et toutes les notifications sont annoncées
 ```html
 <div id="toast-area" role="status" aria-live="polite" aria-atomic="false"></div>
 ```

2. **Ajouter `aria-live="polite"` au corps de `#activity-live-card`** — un seul attribut, et le flux en direct est annoncé
 ```html
 <div id="activity-live-body" aria-live="polite" aria-atomic="false" ...>
 ```

### P1 — À corriger bientôt (utilisateurs au clavier bloqués)

3. **Gérer la touche Échap dans le panneau des tâches** — reprendre le code existant du panneau de pipeline :
 ```javascript
 document.addEventListener('keydown', e => {
 if (e.key === 'Escape' && document.getElementById('task-drawer').classList.contains('open'))
 closeTaskDrawer();
 });
 ```

4. **Placer le focus dans chaque panneau à l'ouverture** — à ajouter dans `openTaskDrawer()`, `openPipelineDrawer()`, `openVaultFileDrawer()` :
 ```javascript
 requestAnimationFrame(() => {
 const first = document.querySelector('#task-drawer ' + _FOCUSABLE);
 if (first) first.focus();
 });
 ```

5. **Garder le focus dans les trois panneaux** — transformer `_trapFocus` en fonction générique qui reçoit le sélecteur du conteneur, et l'appeler à l'ouverture de chaque panneau.

6. **Ajouter un attribut `for` à tous les libellés des formulaires modaux** — en reprenant les `id` existants :
 ```html
 <label class="form-label" for="m-title">Title</label>
 ```
 À appliquer aux 12 paires libellé/champ et plus des modèles de fenêtres modales.

### P2 — À corriger cette semaine (libellés manquants)

7. **Ajouter des éléments `<label>` aux principales zones de texte** — avec `.sr-only` si l'on ne veut pas de libellé visible :
 ```html
 <label class="sr-only" for="nl-input">Natural language query</label>
 <textarea id="nl-input" ...>
 ```
 À appliquer à : `#nl-input`, `#vc-input`, `#code-input`, `#similar-note-input`, `#tt-urls`.

8. **Nommer tous les `<select>` sans libellé** — ajouter des libellés `.sr-only` aux cinq filtres (niveau des journaux, intervalle d'actualisation, niveau d'activité, agent, corrections).

9. **Nommer correctement `#active-project-select`** — remplacer `title` par un `<label>` en `.sr-only` :
 ```html
 <label class="sr-only" for="active-project-select">Active project</label>
 <select id="active-project-select" ...>
 ```

### P3 — Améliorations souhaitables

10. **Ajouter `aria-invalid` et un message près du champ en cas d'erreur** dans `submitNewTask()` et les autres fonctions d'envoi.

11. **Passer `#modal-title` de `<div>` à `<h2>`** — aucun effet sur l'apparence (les styles utilisent l'identifiant `#modal-title`), meilleure structure.

12. **Ajouter `aria-hidden="true"` aux `<div>` de fond** (`#task-backdrop`, `#pipe-backdrop`, `#vault-file-backdrop`) — évite l'annonce de zones interactives vides.

13. **Ajouter `aria-label` ou `role="img"` + `aria-label` à tous les mini-graphiques `<canvas>`** — décrire ce que montre le graphique.

14. **Ajouter un texte d'état à côté des pastilles de couleur** (`.ws-dot`, `.event-dot`) — avec un span `.sr-only` contenant l'état :
 ```html
 <span class="ws-dot connected"></span>
 <span class="sr-only">WebSocket connected</span>
 ```

15. **Remplacer `aria-label="Task detail"` sur `#task-drawer` par `aria-labelledby`** pointant vers le titre affiché dans `#task-drawer-head`.

---

## Notes de mise en œuvre

- Le maintien du focus et la touche Échap fonctionnent déjà correctement dans la fenêtre modale. Les corrections des panneaux (points 3 à 5) doivent réutiliser exactement ce code, sans en inventer un autre.
- La classe `.sr-only` existe déjà dans le CSS. Ajouter des libellés masqués ne demande aucun changement de style.
- Les zones `aria-live` doivent exister dans la page avant l'ajout du contenu. `#toast-area` et `#activity-live-card` sont déjà dans le HTML statique : il suffit d'une ligne par élément.
- Les corrections P0 et P1 suffisent pour respecter WCAG 2.1 AA. P2 et P3 améliorent encore le tableau de bord, mais ne sont pas bloquantes.
