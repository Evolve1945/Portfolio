> **À lire avant de créer ou de modifier N'IMPORTE QUEL écran du tableau de bord.** Le tableau de bord (`dashboard/v2.html`)
> **et la page de connexion (`dashboard/login.html`)** suivent le « langage visuel Claude » : deux thèmes
> associés — **Factory** (sombre, par défaut) et **Cursor** (clair) — qui partagent un seul jeu de
> variables CSS. Les nouvelles fonctions doivent réutiliser les variables ci-dessous et convenir aux deux thèmes ; ne pas ajouter
> de couleurs, de polices ni de rayons. La page de connexion utilise les mêmes variables et lit le même
> `localStorage.eco_theme` : elle suit donc le thème choisi dans le tableau de bord.

Sources (Evo, depuis le canevas de design Claude, 2026-07-19) : les fichiers `DESIGN.md` / `theme.css` /
`tokens.json` / `variables.css` de chaque thème. L'essentiel est repris ci-dessous, pour rester disponible
même si les dossiers d'origine sont supprimés. Appliqué dans [Dashboard V2](/notes/dashboard-v2).

---

## 1. Les deux thèmes (un système, deux apparences)

| | **Factory** (sombre — par défaut) | **Cursor** (clair) |
|---|---|---|
| Ambiance | Salle de contrôle à minuit ; surface noire et sobre, une carte lumineuse = le travail | Atelier de parchemin chaud éclairé par des braises ; fond crème, texte à l'encre, calme d'une revue littéraire |
| Fond de page | `#101010` obsidienne | `#f7f7f4` parchemin (jamais blanc pur) |
| Texte | `#eeeeee` os | `#26251e` encre (jamais noir pur) |
| Accent | `#ee6018` orange signal (données et états seulement) | `#f54e00` braise (liens et accents de texte seulement) |
| Positif | `#a0ca92` vert mesure | `#1f8a65` verdoyant / `#34785c` forêt |
| Polices | Geist + Geist Mono | CursorGothic ( system-ui) + EB Garamond + Berkeley Mono |
| Rayon | 3px contrôles / 10px cartes | 4px partout / 8px fenêtres modales |
| Relief | **Aucune ombre** — la profondeur vient du contraste avec le fond | Ombres douces et **chaudes** seulement (jamais froides ni bleues) |
| Unité de base | 8px (confortable) | 4px (compact) |

On passe de l'un à l'autre en direct (`body[data-theme="dark"|"light"]`) ; le choix est gardé dans
`localStorage.eco_theme`. Les deux sont toujours livrés : ne jamais créer une fonction qui ne marche que dans un seul.

---

## 2. LE CONTRAT — les variables CSS que chaque fonction doit utiliser

`dashboard/v2.html` définit des variables aux noms courts sur `:root` (sombre) et `body[data-theme="light"]`.
**Toujours utiliser ces variables, jamais une valeur hexadécimale en dur.** Elles s'adaptent
automatiquement aux deux thèmes.

| Variable | Sombre (Factory) | Clair (Cursor) | Usage |
|---|---|---|---|
| `--s0` | `#101010` | `#f7f7f4` | Fond de page / base |
| `--s1` | `#1d1a18` | `#f2f1ed` | Surface en relief, élément de navigation actif, petites barres |
| `--s2` | `#171514` | `#eceae5` | Surface des cartes et panneaux |
| `--ln` | `#1d1a18` | `#e6e5e0` | Séparateurs fins, bords dans les cartes |
| `--ln2` | `#3d3a39` | `#cdcdc9` | Bords plus marqués, contour des boutons discrets, champs |
| `--tx` | `#eeeeee` | `#26251e` | Texte principal |
| `--tx2` | `#b8b3b0` | `#7a7974` | Texte secondaire |
| `--tx3` | `#8a8380` | `#a1a19f` | Texte discret, sur-titres, libellés |
| `--tx4` | `#4d4947` | `#a1a19f` | Texte le plus effacé, dates |
| `--ok` | `#a0ca92` | `#1f8a65` | Succès / en cours / positif |
| `--warn` | `#ee6018` | `#f54e00` | Avertissement / en attente d'approbation / accent |
| `--err` | `#ee6018` | `#cf2d56` | Erreur / échoué |
| `--acc` | `#ee6018` | `#f54e00` | L'accent (liens, soulignement de l'onglet actif, mini-graphiques) |
| `--btnbg` | `#eeeeee` | `#26251e` | Fond des boutons pleins |
| `--btntx` | `#101010` | `#f7f7f4` | Texte des boutons pleins |
| `--r` | `3px` | `4px` | Rayon des contrôles (boutons, champs, pastilles) |
| `--rc` | `10px` | `4px` | Rayon des cartes |
| `--font` | Geist | system-ui | Police de l'interface et du texte |
| `--mono` | Geist Mono | ui-monospace | Libellés, mesures, code, dates |
| `--serif` | EB Garamond | EB Garamond | La ligne de salutation seulement (italique, éditoriale) |

Plus des variables adaptables fixées en JS selon la fenêtre (voir §5) : `--content-max`, `--view-pad`.

---

## 3. Typographie et ton

- **Deux voix, une famille.** La police sans empattement (`--font`) porte tout le texte et les titres en **graisse 400** : l'autorité
 vient de la taille et d'un espacement serré, jamais du gras. Réserver 600 aux boutons pleins et à l'élément de navigation actif.
- **La police à chasse fixe (`--font``--mono`) est la voix des instruments** : libellés en majuscules d'environ 11px, valeurs, états,
 dates, en-têtes de colonnes, numéros `:port`. Quand on la voit, on sait qu'on regarde le système.
- **L'empattement (EB Garamond, italique)** apparaît à un seul endroit : la ligne de salutation de l'accueil. Ne pas l'étendre.
- Les titres se resserrent en grandissant (espacement négatif). Ne jamais dépasser un interligne d'environ 1.5.

---

## 4. Composants déjà dans le système (réutiliser, ne pas réinventer)

Toutes les classes réutilisables sont dans le `<style>` de `dashboard/v2.html`. Composer les nouveaux écrans avec elles :

| Classe | De quoi il s'agit |
|---|---|
| `.view` | Une page complète (centrée, largeur maximale `--content-max`). Une par destination de navigation. |
| `.hdr` (`.t`,`.m`) | En-tête de section — titre et sous-titre à chasse fixe. Ajouter un espace `flex:1` puis un `.btn.solid` pour une action de page. |
| `.gcard` | Le panneau standard (surface `--s2`, bord `--ln2`, rayon `--rc`). |
| `.stat-strip` / `.stat-big` / `.stat-lbl` / `.stat-sub` | Le bandeau de 4 mesures (accueil) et les tuiles isolées. |
| `.bottom-grid` | Rangée de cartes à 2 ou 3 colonnes (`grid-template-columns` dans la balise) ; se replie automatiquement. |
| `.btn.solid` / `.btn.ghost` | Les deux types de boutons. Ne jamais placer deux boutons pleins ensemble : un plein et un discret forment la paire. |
| `.tk-table` + `.tk-hd`/`.tk-row` | Tableaux de données (lignes en grille ; défilent horizontalement dans leur carte sur petit écran). Utiliser des colonnes fixes + `align-items:center` pour aligner les lignes. |
| `.kanban` / `.kan-col` / `.kan-card` | Ancien CSS du kanban (toujours défini). Fleet est passé à `.tabs` + `.tk-table` le 2026-07-20 : préférer ce modèle quand les colonnes sont déséquilibrées. |
| `.ag-grid` / `.ag-card` | Grille de cartes à remplissage automatique (agents, capacités, projets, réseau). |
| `.chip-row button` | Pastilles de filtre (tâches). |
| `.mini-row` (`.v`) | Ligne compacte libellé et valeur dans une carte. |
| `.tabs button` | Barre d'onglets dans une carte (Trust, Activity Log, **Fleet**, **Projects** tous ou un seul). Le sélecteur à préférer pour passer d'une vue équivalente à l'autre. |
| `.act-row` (`.t`,`.act-chip`,`.st`,`.msg`,`.amt`) | Ligne d'activité lisible — colonnes heure/pastille(112px)/état(60px)/coût(52px) de **largeur fixe**, pour que toutes les lignes s'alignent. Activité de l'accueil, chronologie, mémoire récente. |
| `.loglist` / `.logline` (`.lt`,`.ll`,`.lm`,`.lc`) | Grille de journal **dense** (lignes d'environ 22px, marge de 2.5px) pour les longues listes : Activity Log, journal d'écriture Trust. À utiliser à la place de `.act-row` quand il y a des centaines d'événements courts. |
| `.dd` / `.dd-input` / `.dd-caret` / `.dd-panel` / `.dd-opt` | **Liste déroulante personnalisée** (`initCombo(inputId, options, {free})`). À utiliser à la place de `<select>`/`<datalist>`, dont les menus sont dessinés par le système et ne peuvent pas être stylés. `free:true` = saisie avec suggestions (texte libre accepté), `free:false` = choix fixe. La valeur est dans l'`<input>`. |
| `.needs-row` | Une ligne avec un texte et des boutons approuver / rejeter (approbations, tâches échouées, boîte de réception). |
| `.text-input` / `.textarea` / `.form-row` / `.form-grid` | Champs de formulaire. |
| `.omni` | Le champ de recherche ou de question en forme de pilule. |
| `.modal-wrap` + `.modal` / `.drawer` + `.overlay` | Fenêtre centrée (création, confirmation d'arrêt) et panneau de détail à droite. |
| `.chart-wrap` + `<canvas>` | Une case de graphique (hauteur fixe de 200px). Les graphiques utilisent la copie locale de Chart.js (`/chart.umd.min.js`). |
| `.dot` (`.pulse`) | Pastille d'état ; couleur selon `--ok`/`--warn`/`--err`. |

**Correspondance état et couleur** (partout) : en cours`--ok`, en attente ou en pause`--warn`,
échoué ou erreur`--err`, en file ou terminé`--tx3`. À garder cohérent.

---

## 5. Règles d'adaptation à l'écran (ajoutées le 2026-07-19)

- **Centrage adaptatif.** `.view{ max-width:var(--content-max); margin:0 auto }`. La fonction JS
 `applyResponsiveWidth()` lit `window.innerWidth` au chargement et au redimensionnement, et fixe la largeur :
 <15001280 (fill) · 1500–19191400 · 1920–23991680 · 2400–3199 (2K)1960 · ≥3200 (4K)2400.
 Sur un écran de 2560px, le contenu fait 1960px, **centré**, et non collé à gauche.
- **Les graphiques** doivent utiliser `{responsive:true, maintainAspectRatio:false}` (la fonction `drawChart()` l'impose),
 pour remplir leur carte de 200px au lieu de déborder avec le rapport 2:1 par défaut de Chart.js.
- **Seuils de repli des grilles** (les media queries utilisent `!important` pour passer devant les `grid-template-columns` des balises) :
 ≤1180px `.bottom-grid`1 col et `.kanban`/`.ag-grid` repli automatique ; ≤920px `.stat-strip`2 cols et
 `.form-grid`1 col ; ≤680px la barre latérale devient une barre horizontale défilante, `.stat-strip`1 col,
 et la page défile verticalement.
- **Les tableaux larges** défilent horizontalement *dans leur propre carte* (`.tk-table{overflow-x:auto}`, lignes
 `min-width:640px`) : la page elle-même ne doit jamais défiler sur le côté.

---

## 6. À faire / À éviter

**À faire**
- Styler chaque élément avec les variables du §2, pour qu'il s'adapte aux deux thèmes.
- Réserver la couleur aux données et aux états : accent = liens, signal en direct, mini-graphiques ; ok/warn/err = état.
- Majuscules à chasse fixe pour les libellés, mesures, dates, ports et états.
- Composer avec les classes du §4 ; n'en ajouter une que si rien ne convient, avec ses couleurs pour les deux thèmes.
- Ne jamais bloquer : chaque panneau affiche une phrase simple et discrète quand son API ne répond pas (`.tx3`).
- N'ajouter un contrôle que si une vraie adresse existe derrière : pas de bouton mort.

**À éviter**
- Pas de couleur hexadécimale en dur dans une fonction. Pas de nouvelle couleur d'accent.
- Ne pas remplir un bouton avec la couleur d'accent ou d'état : les boutons utilisent `--btnbg` (neutre) seulement.
- Pas de gras (600+) pour les titres : graisse 400 et espacement serré sont la signature.
- Pas d'ombre portée dans le thème sombre (le contraste donne la profondeur) ; dans le clair, ombres chaudes seulement.
- Pas d'autre police. Sans empattement et chasse fixe, EB Garamond réservée à la salutation.
- Rien ne doit déborder de sa carte ni faire défiler la page sur le côté.

---

## 7. Ajouter une vue au tableau de bord — liste de contrôle

1. Ajouter `['id','Label']` au bon groupe de `NAV_GROUPS` (Overview / Agents / Tasks / Intelligence /
 Build / System) dans `dashboard/v2.html`.
2. Ajouter une `<section class="view" id="v-<id>">` avec `.hdr` + `.gcard`/`.bottom-grid` + les classes du §4.
3. Écrire une fonction `load<Id>()` qui appelle l'API avec `api('/…')`, affiche avec les variables et
 **ne bloque pas** en cas d'erreur.
4. L'enregistrer dans `LOADERS`, pour qu'elle se charge à la navigation.
5. Vérifier dans les deux thèmes et aux largeurs 2560 / 1440 / 600px (pas de défilement latéral de la page, pas de
 débordement de carte, graphiques contenus).

## 8. Valeurs exactes (référence)

Les palettes d'origine, conservées. v2.html les associe aux noms courts `--s0…--btntx` du §2.

**Factory (sombre) :** obsidienne `#101010`, carbone `#1d1a18`, cendre `#3d3a39`, graphite `#4d4947`,
granit chaud `#8a8380`, pierre pâle `#b8b3b0`, os `#eeeeee`, craie `#fafafa`, orange signal `#ee6018`,
vert mesure `#a0ca92`. Polices Geist / Geist Mono. Rayons 3 / 10 / 20. Espacement de base 8. Aucune ombre.

**Cursor (clair) :** parchemin `#f7f7f4`, os `#f2f1ed`, lin `#e6e5e0`, pierre `#cdcdc9`, brume `#a1a19f`,
bois flotté `#84847e`, cendre `#7a7974`, encre `#26251e`, braise `#f54e00`, ambre `#c08532`, forêt `#34785c`,
verdoyant `#1f8a65`, cramoisi `#cf2d56`. Polices CursorGothic / EB Garamond / Berkeley Mono. Rayons 4 / 8.
Espacement de base 4. Ombres chaudes : `rgba(0,0,0,.14) 0 28px 70px, rgba(0,0,0,.1) 0 14px 32px`.

---

## Notes liées
- [Dashboard V2](/notes/dashboard-v2) — la réalisation que ce design encadre
- [Dashboard Architecture](/notes/dashboard-architecture) · [Dashboard](/notes/dashboard) · [Dashboard Design Critique](/notes/design-critique-claude-ecosystem-dashboard) · Dashboard Accessibility
