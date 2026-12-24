**Date :** 2026-05-24
**Périmètre :** `dashboard/index.html` (~9 000 lignes, 29 vues)
**Méthode :** analyse statique du CSS et du HTML — variables de design, composants, mise en page, points de rupture

**Note globale : 6,2 / 10**

L'exécution visuelle est soignée pour un outil interne fait par une seule personne. Le thème violet sombre en verre est cohérent et les icônes sont homogènes. Les principaux défauts sont structurels : plus de 27 éléments de navigation sans distinction, deux modèles d'en-tête de carte en concurrence, une variable CSS fantôme (`--border`) citée environ 35 fois mais jamais définie, et beaucoup de styles écrits dans les balises, ce qui complique l'entretien et crée des écarts entre vues récentes et anciennes.

---

## 1. Hiérarchie visuelle — 5/10

[-] Le Command Center empile 7 à 8 blocs de même poids visuel : indicateurs, état de l'orchestrateur, résumé, approbations, plafonds de tokens, meilleurs agents et événements en direct, santé du système, chronologie. Rien ne dit « regardez d'abord ici ». Il n'y a pas de point d'attention principal.

[-] Les valeurs des indicateurs (`.kpi-val` : 28px gras) et les titres de carte (`.card-title` : 13px 600) se distinguent par la taille, mais pas assez par la graisse pour créer un ordre de lecture clair. Les titres de section (`#page-title` : 15px 600) se placent entre les deux et aplatissent encore l'échelle.

[-] La carte des approbations (`#gates-card`) est le contenu le plus important pour agir. Elle est masquée par `display:none` et n'apparaît que s'il y a des demandes. Quand elle apparaît, rien ne la met en avant par rapport à la carte de l'orchestrateur au-dessus. Les zones d'action essentielles devraient avoir une place fixe, pas apparaître là où il reste de l'espace.

[+] L'indicateur `.ni.active::before` (ligne 116), une barre lumineuse de 3px à gauche, montre la position clairement et sans ambiguïté.

[+] Les couleurs des badges et des pastilles ont le même sens partout : vert = ok, orange = en attente ou avertissement, rouge = erreur.

---

## 2. Densité d'information — 5/10

[-] Le Command Center est surchargé. À 1440px, on voit une grille de 4 indicateurs, une chronologie, une rangée agents/événements sur 2 colonnes, une carte de santé et des plafonds de tokens avant même de défiler. Cela fait plus de 50 données sans hiérarchie ni dévoilement progressif.

[-] Aucune idée de « résumé en haut, détail en dessous ». Toutes les données sont affichées au même niveau dès le départ.

[-] Les vues Memory, Corrections et Code empilent plusieurs cartes sous l'élément principal sans séparation, juste un `margin-top:14px` répété. Pas de séparateur, pas de respiration, aucun repos pour l'œil.

[+] Les limites `max-height` des zones défilantes (flux d'événements : 220px, réponse d'API : 300px) évitent bien les débordements.

[+] Le modèle `.empty` (ligne 711) est le même dans les 29 vues et évite les zones vides déroutantes.

---

## 3. Navigation et organisation de l'information — 4/10

[!!] 27 vues différentes dans la barre latérale. Avec `7px de marge verticale + texte de 12.5px` chacune, 27 éléments occupent environ 580px : il faut défiler sur tout écran de moins de 1200px de haut.

[-] La répartition des groupes est mauvaise. Sections : Home (1 élément), Monitor (4), Intelligence (16), System (8). « Intelligence » contient 16 éléments, dont Analytics, NL Query, Vault Chat, Code Runner, Activity Log, Corrections, Trust Monitor, Eval Quality, Benchmarks, Errors, Prompts, Capabilities, Converter, Plugins, Memory et TikToks. Ce nom ne correspond pas à ce qu'on attend en cherchant « Errors » ou « Plugins ».

[-] TikToks se trouve dans Intelligence, entre Memory et la section System. C'est un outil d'import très particulier, sans rapport avec les éléments voisins.

[-] Le bouton « All logs » du flux d'événements (`onclick="switchView('logs')"`) laisse attendre une page « Logs », mais ouvre `view-activity`. Dans le menu, cette vue s'appelle « Activity Log ». Ce décalage brouille les repères.

[-] Settings (`data-view="config"`) n'a pas d'entrée de menu. Elle est inaccessible depuis la barre latérale : on n'y arrive que par le code ou par un bouton direct absent de la navigation.

[+] Les 27 icônes sont des SVG 16×16 dessinés pour leur usage, avec des traits réguliers de 1.3 à 1.5px et des images justes. Ni image matricielle, ni police d'icônes, ni incohérence de copier-coller.

---

## 4. Cohérence — 4/10

[!!] Deux modèles d'en-tête de carte coexistent :

- **Modèle A :** `.card-hdr` (défini en CSS, ligne 207), dans environ 60% des cartes. Fournit `card-icon` (carré arrondi de 28px), `card-title` et une place `card-action`. Marge correcte : 14px en haut.
- **Modèle B :** `.card-header` (non défini dans le CSS de `:root`), dans environ 40% des cartes : evalquality, benchmarks, errors, prompts, trust, memory, capabilities et credentials. Avec un style dans la balise, `style="padding:10px 14px;border-bottom:1px solid var(--border);..."`. Pas de place pour une icône. Aspect plat.

Les en-têtes sont donc légèrement différents. Le modèle B utilise `--border` (variable non définie) et n'a pas de place pour l'icône.

[!!] `--border` est citée environ 35 fois dans les classes CSS et environ 40 fois dans le HTML produit en JS, mais **jamais définie dans `:root`**. La variable de bord définie est `--bd`. Résultat : `.gate-item`, `.gate-footer`, `.gate-snooze-btn`, la barre mobile et toutes les lignes générées ont un bord transparent. À l'écran, les demandes d'approbation perdent leur bord gauche, la barre mobile n'a pas de fond et les séparateurs générés sont invisibles.

[-] `#4ade80` (vert citron) apparaît en dur à plus de 15 endroits à côté de `--green: #34d399` (vert canard). En grand (valeurs de 22px), les deux verts sont visiblement différents. Ils viennent des vues récentes (Trust Monitor, Eval Quality, Benchmarks, Errors, Credentials), construites sans vérifier les variables.

[-] Boutons dispersés : trois classes officielles (`.btn-primary`, `.btn-ghost`, `.btn-danger`) et une quatrième variante non officielle dans les balises, des boutons en dégradé `rgba(109,40,217,.7)` dans NL Query, Vault Chat, Vault Refactor, l'import TikTok et tous les boutons « Save to Vault ». Elle ressemble à `.btn-primary`, mais avec des arrondis parfois différents.

[-] Le bouton `.card-action` (ligne 223) est un bouton texte de 11px. `.btn-ghost btn-sm` a le même rôle, mais un style différent. Le choix entre les deux semble arbitraire.

---

## 5. Retours et états — 6/10

[+] Chargement géré de la même façon dans les 29 vues, avec `.empty` et le texte « Loading… ».

[+] État du WebSocket indiqué par `#ws-dot`, avec les classes `.connected` / `.connecting` et une animation.

[+] Élément de navigation actif : fond différent et barre lumineuse à gauche.

[+] États de survol sur tous les éléments interactifs : `.ni:hover`, `.kpi-card:hover`, `.agent-card:hover`, `.task-item:hover`.

[-] `.gate-approve-btn` et `.gate-reject-btn` ont un état `:disabled` (opacité .45), mais aucun état d'attente. Une approbation envoyée ne montre pas qu'elle est en cours.

[-] Le bouton d'actualisation (`#hdr-refresh`, ligne 1401) n'a pas d'état de chargement. Après le clic, rien ne se passe jusqu'à l'arrivée des données.

[-] Les notifications disparaissent après 3 secondes sans indicateur de temps. On ne sait pas si un message est durable ou passager.

[-] Le composant `.toggle` des réglages n'a pas d'`aria-checked` ni de texte décrivant l'état actuel, seulement une position visuelle.

---

## 6. Typographie — 6/10

[+] Échelle à six niveaux : 28px (indicateurs), 15px (titres de section), 13px (texte), 12px (tableaux), 11px (métadonnées), 10px (libellés en majuscules). Adaptée à un tableau de bord dense pour utilisateur avancé.

[-] Plusieurs métadonnées utilisent `font-size:9px` : `.time-cell` (ligne 500), `.tl-axis-tick span` (ligne 562), `.mesh-metric-key` (ligne 600). À 9px, le texte s'affiche sur les écrans haute densité, mais il est sous tout seuil d'accessibilité et ajoute du bruit visuel.

[-] `.kpi-label` (11px 500 majuscules, espacement 0.5px) et `.nav-section` (10px 600 majuscules, espacement 0.8px) servent à des niveaux différents, mais se distinguent à peine. Ils se fondent en un seul niveau visuel.

[-] `font-variant-numeric:tabular-nums` est appliqué à `.kpi-val`, `.agent-stat-val`, `.mesh-metric-val` : c'est correct et évite les tremblements des nombres mis à jour en direct.

---

## 7. Espacement et mise en page — 6/10

[+] `gap:12px` régulier entre les grandes cartes, `padding:14px 16px` à l'intérieur.

[-] Quatre espacements verticaux coexistent sans variable : 8px, 10px, 12px, 14px. `margin-bottom:12px` et `margin-top:14px` dans les balises, `gap:10px` dans les grilles, `gap:8px` dans les petites. Une seule série `--gap-sm: 8px; --gap: 12px; --gap-lg: 16px` suffirait.

[-] Le journal de `view-activity` utilise `height:calc(100vh - 220px)` (ligne 2379). Ce décalage de 220px est écrit en dur : il ne tient plus si la hauteur de l'en-tête ou le contenu au-dessus change.

[-] Les classes `span-2`, `span-3`, `span-4` existent pour la grille d'indicateurs, mais leur usage n'est pas systématique. Au seuil de 900px sur 2 colonnes, elles peuvent donner des hauteurs de ligne inattendues.

---

## 8. Couleur — 7/10

[+] La palette est mesurée : un accent (`--acc: #bf7fff`), quatre couleurs de sens (vert, orange, rouge, bleu), trois niveaux de texte, deux surfaces de verre, deux bords. Un bon nombre de variables.

[-] Un second vert caché : `--green: #34d399` (canard) face à `#4ade80` (citron), écrit en dur à plus de 15 endroits. La différence est discrète en petit, visible en grand.

[-] `--glass: rgba(28,8,48,.55)` et `--glass2: rgba(40,12,65,.45)` sont très proches en opacité et en clarté. Quand l'écran est peu lumineux, la carte se distingue à peine du fond. Aucune surface opaque de repli si `backdrop-filter` est désactivé.

[+] Le sens des couleurs est constant : vert, orange, rouge et bleu gardent la même signification dans les badges, pastilles, icônes et graphiques Chart.js.

---

## 9. Composants — 4/10

[!!] Trois variantes d'en-tête de carte en service : `.card-hdr` (classe CSS), `.card-header` (style dans la balise, CSS non défini) et des en-têtes produits en JS avec `border-bottom:1px solid var(--border)`. Elles se ressemblent, mais leur structure diffère.

[-] Champs de formulaire en double : `.form-input` (défini en CSS, fenêtres modales et réglages) et un système parallèle d'`<input>/<textarea>` avec `background:rgba(58,0,64,.4);border:1px solid rgba(168,85,247,.2)` dans Memory, NL Query, Vault Chat, TikToks et Vault Refactor. L'aspect est le même, mais l'un profite de la lueur `.form-input:focus` et du texte de 16px sur mobile, l'autre non.

[-] Badges incohérents : `.badge` (classe CSS) face à des `<span>` avec un style `background:rgba(...)` pour `#orch-status-badge`, `#gates-pending-badge`, `#token-caps-capped-badge`. Presque identiques à l'œil, séparés dans le code.

[+] Le système `.btn` (`.btn-primary`, `.btn-ghost`, `.btn-danger`, `.btn-sm`, `.btn-full`) est bien conçu et cohérent quand il est utilisé.

[+] Le kanban des tâches à trois colonnes (`.task-cols`, ligne 462), avec un code couleur, est la bonne représentation et proprement réalisé.

---

## 10. Mobile et adaptation à l'écran — 5/10

[+] Remplacer la barre latérale de 27 éléments par 5 onglets en bas sur mobile est la bonne décision.

[+] `font-size:16px` sur les champs mobiles (ligne 1018) évite le zoom automatique d'iOS.

[+] `min-height:40px` sur `.btn` et `.ni` sur mobile (lignes 1014–1015) respecte une cible tactile de 40px.

[-] La navigation mobile (`#mobile-nav`, ligne 9297) utilise `var(--bg2)` et `var(--border)`, deux variables non définies. En réalité, la barre mobile n'a ni couleur de fond ni bord.

[-] La navigation mobile ne donne accès qu'à 5 vues sur 27 (Home, Agents, Tasks, Analytics, Code). 22 vues (Credentials, Memory, Corrections, Trust, Errors, Prompts, TikToks, Plugins, etc.) sont inaccessibles sur mobile sans taper une adresse.

[-] `@media(max-width:768px)` masque `#nav` avec `display:none !important`, sans transition. La barre latérale disparaît d'un coup : c'est brutal.

[-] Au seuil de 900px, `#widget-grid` passe à 2 colonnes, mais les largeurs `span-2`/`span-3`/`span-4` ne sont pas ajustées, ce qui peut casser la grille.

---

## Les 5 améliorations les plus utiles

### 1. Définir les variables `--border` et `--bg2`/`--bg3` (ou supprimer toutes leurs utilisations) — [CRITIQUE]
Ces variables non définies sont citées environ 75 fois (35 en CSS + 40 en JS). Effet : les demandes d'approbation perdent leurs bords, la barre mobile perd son fond, les séparateurs générés sont invisibles. À ajouter à `:root` :
```css
:root {
 --border: rgba(180,100,255,.18); /* same as --bd */
 --bg2: rgba(40,12,65,.45); /* same as --glass2 */
 --bg3: rgba(28,8,48,.55); /* same as --glass */
}
```
Ou remplacer partout par les bonnes variables. Aucun risque de design, correction visible immédiatement.

### 2. Garder un seul modèle d'en-tête de carte — [ÉLEVÉ]
`.card-header` (40% des cartes) devrait devenir `.card-hdr`, et le `padding:10px` des balises être remplacé par les `14px` de la classe. Les 15 vues concernées gagnent une place d'icône cohérente, les bons bords et des marges uniformes. Une variante `.card-hdr-sm` pour les cas compacts supprime aussi les en-têtes produits en JS.

### 3. Diviser le groupe de navigation « Intelligence » en trois groupes ciblés — [ÉLEVÉ]
Organisation proposée :
- **Overview** (1) : Command Center
- **Monitor** (4–5) : Agents, Tasks, Mesh, Errors, Activity Log
- **Query** (4) : Analytics, NL Query, Vault Chat, Benchmarks
- **Manage** (5–6) : Prompts, Corrections, Trust, Eval Quality, Capabilities, Plugins
- **Build** (5) : Code, Converter, Memory, TikToks, Projects
- **System** (4–5) : Credentials, Credentials, Schedule, API Explorer, Settings

Le plus grand groupe passe de 16 à 5–6 éléments, et TikToks trouve une place logique.

### 4. Remplacer les champs stylés dans les balises par `.form-input` — [MOYEN]
Six vues utilisent des valeurs RGBA identiques écrites en dur, qui copient `.form-input`. Les remplacer retire environ 400 lignes de style et applique partout la lueur `.form-input:focus` et la taille de texte mobile. À rechercher : `background:rgba(58,0,64` et `border:1px solid rgba(168,85,247,.2`.

### 5. Ajouter une barre de résumé au Command Center et une place fixe aux approbations — [MOYEN]
Remplacer la première grille d'indicateurs par une barre d'1 ligne (4 nombres : agents en cours, tâches en attente, coût du jour, ancienneté de la dernière erreur). En dessous, toujours afficher la carte des approbations, même vide, pour que la zone d'action ait une place que l'on apprend. Déplacer la grille dans une section « Détails » repliable plus bas. La première lecture devient plus légère, et toutes les données restent accessibles.

---

## Ce qui fonctionne bien

[+] **Les icônes sont d'une qualité rare.** Les 27 icônes de navigation sont des SVG 16×16 dessinés pour leur usage, avec des traits réguliers de 1.3 à 1.5px. Ni police d'icônes, ni copie de Heroicons, ni image matricielle.

[+] **Le sens des couleurs est respecté partout.** Vert, orange, rouge et bleu correspondent toujours à ok, avertissement, erreur et information dans les badges, pastilles, icônes et graphiques.

[+] **L'effet verre est maîtrisé.** Trois niveaux d'opacité (barre latérale 72%, cartes 55%, secondaire 45%) créent une profondeur sans surcharge. Les valeurs de `backdrop-filter` sont assez différentes pour renforcer les couches.

[+] **Les bases de l'accessibilité sont là.** `.sr-only` est défini et utilisé sur les champs de recherche, `aria-hidden="true"` est sur tous les SVG décoratifs, les contours `:focus-visible` existent partout. C'est plus que la plupart des outils internes.

[+] **Les états de chargement, vides et d'erreur sont systématiques.** Chaque zone dynamique a un `.empty` par défaut. L'état du WebSocket est toujours visible. Une notification apparaît à chaque fin d'opération.

[+] **Le kanban des tâches à trois colonnes** (`.task-cols`, ligne 462), avec ses couleurs (en attente = gris, en cours = bleu, terminé = vert), est la bonne représentation pour suivre le travail des agents, et proprement réalisé.
