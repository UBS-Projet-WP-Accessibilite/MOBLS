# Roadmap IA — approfondissement accessibilité MOBLS

État de référence : 28 juillet 2026, source MOBLS 1.9.1.

Cette roadmap transforme en lots exécutables les décisions de :

- [RESEARCH_ADJACENT_ACCESSIBILITY_DOMAINS_2026.md](RESEARCH_ADJACENT_ACCESSIBILITY_DOMAINS_2026.md) ;
- [RESEARCH_CVD_STATE_OF_ART_2026.md](RESEARCH_CVD_STATE_OF_ART_2026.md).

Elle ne donne pas de calendrier. Chaque lot est borné par son résultat, ses fichiers probables, son budget IA, ses dépendances et sa preuve de sortie.

## Résultat produit visé

MOBLS doit rester :

1. une couche locale de préférences et de confort, réversible ;
2. un assistant éditorial WordPress qui montre des problèmes bornés et leur emplacement ;
3. un produit non médical, distinct d’un audit RGAA/WCAG et d’une technologie d’assistance.

Les améliorations prioritaires sont les préférences système dès le premier rendu, la mise en page de lecture, la lecture vocale, puis les diagnostics côté auteur. Les promesses médicales, la simplification silencieuse, la certification automatique des flashs et la fausse traduction Braille restent hors périmètre.

## Modèle d’effort IA

Les budgets sont des plafonds de travail contextuel, pas une estimation financière ni une durée :

| Effort | Budget plafond indicatif | Usage |
| --- | ---: | --- |
| XS | 8 000 tokens | Une correction locale, un contrat et sa preuve ciblée |
| S | 20 000 tokens | Un petit lot multi-fichier, traductions et tests compris |
| M | 45 000 tokens | Un comportement complet avec tests Node et navigateur ciblés |
| L | 80 000 tokens | Une évolution architecturale ou navigateur à plusieurs sous-systèmes |
| XL | Interdit comme lot unique | Redécouper en lots de 80 000 tokens maximum |

Profils d’exécution :

- **terra** : copie, catalogues, UI bornée, tests déterministes, intégration WordPress conventionnelle ;
- **sol** : architecture runtime, premier rendu, moteurs navigateur, sécurité, analyse des limitations et protocoles de validation ;
- **humain** : décision produit, juridique ou médicale, tests avec personnes concernées, technologies d’assistance réelles et autorisation de publication.

Un lot doit s’arrêter lorsqu’il atteint son plafond sans satisfaire sa preuve. L’IA produit alors un état précis, les essais réalisés et un sous-découpage ; elle ne masque pas l’incomplétude par une affirmation de réussite.

## Gates communs

| Gate | Preuve | Ce que la preuve ne démontre pas |
| --- | --- | --- |
| G0 — Périmètre | inspection du worktree, fichiers source identifiés, aucune modification étrangère écrasée | qualité ou correction |
| G1 — Contrats | tests unitaires et statiques ciblés, test rouge démontré pour toute régression corrigée | comportement WordPress réel |
| G2 — Intégration | `npm run preflight`, `npm run test:unit`, `npm run test:php`, lint et i18n pertinents | perception humaine, AT ou sécurité médicale |
| G3 — Navigateur | fixture WordPress ciblée, largeurs 320/390/768/1440, zoom, médias système ou interaction concernée | couverture multi-navigateurs et matériel |
| G4 — Candidat | build, budget, package vérifié et gates de release existants | autorisation de publier |
| H — Humain | protocole explicite, environnement et participants documentés | certification générale ou bénéfice pour tous |

Commandes de clôture disponibles dans le dépôt :

```text
npm run preflight
npm run test:unit
npm run test:php
npm run lint
npm run i18n
npm run build
npm run test:display-modes
npm run test:native-forced-colors
npm run test:native-zoom
npm run test:authoring
npm run test:visual
npm run performance
npm run package:verify
```

Chaque lot n’exécute que les commandes proportionnées à ses changements. Le gate de branche ou de candidat réunit ensuite la suite complète. Un build vert reste une preuve technique.

## Vue d’ensemble ordonnée

| Ordre | Lot | Priorité | Propriétaire | Effort | Budget | Dépendances | Sortie |
| ---: | --- | --- | --- | --- | ---: | --- | --- |
| 0 | M0 — Contrat de claims | Bloquant | terra | S | 20k | aucune | libellés prudents et testés |
| 1 | M1 — Réduction de mouvement correcte | Bloquant | sol | M | 45k | M0 | le contrôle agit indépendamment du média système |
| 2 | M2 — Préférences système au premier rendu | Haute | sol | L | 70k | M1 | aucune animation MOBLS avant application de la préférence |
| 3 | M3 — Espace de mise en page de lecture | Haute | terra | M | 45k | M0 | réglages lisibles, directs, réversibles et compatibles reflow |
| 4 | M4 — Lecture vocale robuste | Haute | sol | L | 75k | M3 | reprise, suivi et fallback fiables |
| 5 | M5 — Laboratoire auteur mouvement/flash | Haute | sol | L | 80k | M0, M1 | inventaire source avec limites et preuves, sans certification |
| 6 | M6 — Diagnostics auteur structure/reflow | Moyenne | terra | 2 × S | 50k | M3 | constats bornés et localisables |
| 7 | M7 — Diagnostics auteur médias/graphiques | Moyenne | sol | 2 × M | 70k | M5, M6 | constats média/dataviz avec états “à vérifier” |
| 8 | M8 — Espace Lecteur cohérent | Moyenne | sol | L | 80k | M3, M4 | présentation simplifiée sans perte sémantique |
| 9 | M9 — Glossaire et simplification encadrée | Laboratoire | terra + humain | M | 45k | M8 | aide auteur et prototype côte à côte uniquement |
| 10 | M10 — Faisabilité Braille/AAC | Laboratoire | sol + humain | M | 40k | M0 | décision documentée, aucune fausse traduction |
| 11 | M11 — Étude d’usage et décision produit | Gate humain | sol + humain | M IA + humain | 45k IA | M2–M10 selon cohorte | résultats par sous-groupe et décisions de promotion |

M0 à M4 forment le prochain incrément produit cohérent. M5 à M8 constituent l’incrément auteur/lecteur suivant. M9 et M10 restent des expérimentations indépendantes. M11 ne peut pas être fermé par une IA seule.

### Budget portefeuille

| Tranche | Lots | Plafond IA cumulé | Décision à la fin de la tranche |
| --- | --- | ---: | --- |
| Incrément produit | M0–M4 | 255k | conserver, corriger ou retirer chaque changement avant d’étendre l’assistant auteur |
| Incrément auteur/lecteur | M5–M8 | 280k | décider quelles fonctions disposent d’assez de preuves pour une étude humaine |
| Laboratoires | M9–M10 | 85k | adopter, externaliser, différer ou rejeter ; aucune promotion implicite |
| Préparation étude | M11 | 45k IA + effort humain non chiffré | décision humaine de promotion par fonction et par cohorte |
| Programme complet | M0–M11 | 665k IA maximum | n’est jamais exécuté comme une session ou un lot unique |

Ces plafonds ne sont pas un objectif de consommation. Un lot qui ferme ses gates avec moins de contexte s’arrête immédiatement.

## État d’exécution — 29 juillet 2026

| Lot | État source | Preuves acquises | Gates ouverts |
| --- | --- | --- | --- |
| M0 — Contrat de claims | **Intégré techniquement** | anciens claims absents du source et du build ; POT, PO, MO et JSON régénérés ; contrats statiques et i18n verts | revue produit/juridique du vocabulaire santé ; observation humaine des cartes traduites |
| M1 — Réduction de mouvement correcte | **Intégré techniquement** | test permanent `no-preference`, Chromium réel, restauration exacte, panneau exempté, suite Node et PHPUnit vertes | WordPress réel multi-thèmes ; vérification AT et navigateurs non Chromium |
| M2 — Préférences système au premier rendu | **Intégré techniquement** | plan pur ; couche de session non persistante ; priorité aux choix MOBLS ; listeners et restauration testés ; première frame Chromium froide ; préchargement Vision exclu sous Forced Colors | WordPress réel multi-thèmes ; Forced Colors natif Windows ; vérification AT et navigateurs non Chromium |
| M3 — Espace de mise en page de lecture | **Intégré techniquement** | valeurs numériques éditables ; preset d’espacement exact ; protections code/formulaire/contenteditable ; restauration DOM ; WordPress 6.6/7.0, deux thèmes, trois moteurs et zoom Chromium natif 200/400 % | AT réelles, Safari natif, autres sites/thèmes représentatifs et étude humaine M11 |
| M4a — Lecture vocale : état et reprise | **Intégré techniquement** | machine d’état explicite ; une seule utterance à la fois ; reprise sur frontière fiable ou relecture du seul segment borné ; événements obsolètes neutralisés ; erreurs, voix tardives, langue et contenu disparu testés ; Chromium contrôlé et captures 320/390/768/1440 | lecture réellement audible avec moteurs système ; WordPress réel multi-thèmes ; NVDA/Firefox, VoiceOver/Safari et revue humaine de l’information de confidentialité |
| M4b — Lecture vocale : suivi | **Intégré techniquement** | segments de phrase bornés ; mot suivi uniquement sur événement fiable ; CSS Custom Highlight sans wrapper DOM ; mutation, contenu retiré, sélection/page, Forced Colors et nettoyage testés dans Chromium | moteurs vocaux et `boundary` réels multi-navigateurs ; WordPress réel multi-thèmes ; NVDA/Firefox, VoiceOver/Safari et étude humaine |
| M5 — Laboratoire auteur mouvement/flash | **Intégré techniquement** | inventaire source borné ; corpus rouge-capable avec faux positif/faux négatif conservés ; trois types distincts ; preuves, limites et correction localisée ; Gutenberg réel WordPress 7.0/PHP 8.3 à 320/390/768/1440 | WordPress 6.6, thèmes/navigateurs multiples, médias rendus et revue d’un spécialiste de photosensibilité |
| M6 — Diagnostics auteur structure/reflow | **Intégré techniquement** | langue explicite mal formée, titre vide, repères répétés, libellés HTML, statuts heuristiques, dimensions/reflow, cibles déclarées et drag inventoriés ; corpus positif/négatif ; limites source visibles | DOM/CSS final, arbre d’accessibilité, zoom natif, thèmes/navigateurs multiples et audit humain |
| M7 — Diagnostics auteur médias/graphiques | **Intégré techniquement** | inventaire déclaratif des pistes et transcriptions, contrôles média, audio automatique, SVG/canvas, alternatives de graphiques, couleur seule et survol ; corpus natif/tiers avec faux positif et faux négatif conservés ; tous les résultats restent « à vérifier » | qualité et équivalence des alternatives, pixels et scripts rendus, arbre d’accessibilité, clavier/toucher/contraste réels, thèmes/navigateurs multiples et audit humain |
| M8 — Espace Lecteur cohérent | **Intégré techniquement** | modèle de vue borné ; visuels non interactifs révélables localement ; liens graphiques, canvas interactifs, formulaires, statuts, tableaux et exemptions préservés ; mutation, sélection, ancre de lecture, reflow et restauration testés | ordre de lecture et de focus avec AT réelles, applications/iframes complexes, thèmes/navigateurs multiples, zoom natif et étude humaine |
| M9 — Glossaire et simplification encadrée | **Laboratoire auteur intégré techniquement** | inventaire explicite des abréviations et définitions déclarées ; première occurrence ; corpus avec faux positif de marque et faux négatif de jargon en minuscules ; aucune mutation ni requête réseau | qualité des définitions, jargon non marqué, compréhension humaine ; toute simplification IA reste non implémentée et bloquée |
| M10 — Faisabilité Braille/AAC | **Décision technique documentée** | moteur manuscrit rejeté comme traduction autoritative ; Liblouis orienté outil externe ; AAC différé aux métadonnées auteur ; contrat machine lisible et test permanent sans mutation runtime | wrapper moderne, licence combinée, budget, transcripteur/lecteur Braille, afficheur réel, utilisateurs/praticiens AAC |
| M11 — Étude d’usage | **Kit d’exécution IA intégré** | protocole par cohorte, manifeste borné, formulaires, règles d’arrêt, schéma pseudonyme, registre d’incident, rapport reproductible sans agrégat inter-cohortes et décision automatique impossible | validation éthique/juridique, recrutement, consentement, sessions réelles, analyse qualitative humaine et décisions de promotion |

Preuves du candidat technique M0–M4 :

- moteur de mouvement ciblé : 12/12 tests ;
- préférences système, mouvement et i18n ciblés : 29/29 tests ;
- suite Node complète : PASS après reconstruction ;
- PHPUnit PHP 8.4.4 : 27/27, 86 assertions ;
- Chromium headless avec `prefers-reduced-motion: no-preference` : réduction directe, défilement racine non animé, panneau MOBLS inchangé et restauration PASS ;
- Chromium headless configuré avant navigation : préférences mouvement, Forced Colors, contraste et schéma détectées avant la première frame inspectée ; mouvement réduit actif, aucun filtre de contraste sous Forced Colors et aucune écriture de stockage ;
- changement de média à chaud, choix MOBLS explicite, reset et nettoyage des listeners : PASS ;
- le préchargement spéculatif exclut le groupe `vision` sous Forced Colors sans empêcher son chargement explicite ultérieur ;
- groupe lecture : 20/20 tests, preset d’espacement exact, saisie clavier et restauration DOM ;
- Chromium lecture/reflow : PASS à 320/390/768/1440, avec RTL, formulaires, sélection, tableau, code, `contenteditable` et contenu dynamique ;
- groupe audio : 17/17 tests, machine d’état et transitions invalides, reprise déterministe, segmentation de phrase, résolution mot/phrase, fallback sans `boundary`, erreurs navigateur, voix tardives, langue, sélection/page et contenu supprimé ;
- Chromium audio contrôlé : PASS à 320/390/768/1440, avec file mono-utterance, pause/reprise/stop, changement de débit, événements obsolètes, erreur réseau, voix locales/distantes, sélection/page, changement de langue et suivi CSS sans mutation DOM ;
- suivi audio visuel : captures phrase, mot et Forced Colors ; registre tiers préservé ; mutation auteur et retrait du contenu désactivent le suivi sans restaurer ou réécrire le texte ;
- laboratoire auteur mouvement/flash : corpus source statique/rapide/GIF/autoplay/parallax/embed/canvas/WebGL-WebGPU, avec faux positif GIF et faux négatif CSS externe explicitement conservés ;
- Gutenberg réel WordPress 7.0/PHP 8.3, scénario cumulé M5–M9 : 6 problèmes source, 22 éléments à vérifier et 3 surfaces non analysables ; 31 actions localisent le bloc ; quatre limites de laboratoire traduites et panneau sans débordement à 320/390/768/1440 ;
- diagnostics structure/reflow : langue déclarée mal formée, titres vides, repères principaux/navigation, contrôles HTML, classes de statut, dimensions supérieures à 320 px, cibles inférieures à 24 px et drag déclarés ; faux positif et faux négatif statiques conservés ;
- diagnostics médias/graphiques : pistes et transcriptions déclarées, contrôles média, audio automatique, SVG/canvas, alternatives textuelles ou tabulaires, séries couleur seule et interactions au survol inventoriés sans déduction depuis les pixels ; faux positif décoratif et faux négatif de script externe conservés ;
- espace Lecteur : modèle de trois états cohérents, commandes locales de révélation des visuels, préservation des contrôles et structures critiques, mutation dynamique, sélection, ancre de lecture et restauration concurrente vérifiées dans Chromium ;
- build et préflight : PASS, version 1.9.1 ;
- budget initial : 236 770 / 256 000 octets ;
- matrice WordPress réelle : Chromium, Firefox et WebKit Playwright à 320/390/768/1440 sur WordPress 7.0/PHP 8.3 + Twenty Twenty-Four et WordPress 6.6/PHP 8.1 + Twenty Twenty-One ;
- zoom Chromium natif : PASS à 200 % et 400 %, avec DPR, viewport visuel, largeur de fenêtre fixe et reflow du panneau contrôlés ;
- package reproductible : 2 184 625 octets, SHA-256 `6b5723759f16384f0e57e672be34dbcd87da7ce9cc3270511936395bc29e2ef5` ;
- régressions visuelles isolées : PASS.

L’audit [`ROADMAP_COMPLETION_AUDIT_2026.md`](ROADMAP_COMPLETION_AUDIT_2026.md) sépare les preuves techniques désormais fermées des gates qui exigent un état système, une AT, du matériel, une autorité ou des personnes concernées.

Le lint JS et CSS ne contient aucune nouvelle erreur ; ESLint conserve 137 avertissements historiques dans les sources classiques. Le PHPCS ciblé passe sur les trois fichiers PHP fonctionnels modifiés et le template modifié passe `php -l`. Le PHPCS global reste rouge sur deux dettes hors M0–M1 : fin de lignes CRLF du bootstrap `a11y-widget.php` et formatage historique autour de `templates/widget.php:1287`. Ces diagnostics ne sont pas reformulés en validation globale.

## M0 — Contrat de claims et copie de sécurité

**Objectif :** retirer les promesses que le runtime ne peut pas prouver, sans changer encore les effets.

**Périmètre :**

- `Dyslexia` → `Reading layout and highlighting` ;
- `Blue light` → `Warm tint` ;
- “reduce blue light” → “apply a warmer color tint” ;
- `Visual comfort – migraines` → `Visual comfort and light sensitivity`, ou sous-titre équivalent ;
- `Detect and block flashes` → `Dim sudden visual changes (experimental)` ;
- “Force prefers-reduced-motion” → “Reduce page motion” et “Honor the system reduced-motion preference” ;
- renforcer la mention “visual demonstration” pour les fonctions Braille ;
- garder le guide intégré qui sépare MOBLS d’un lecteur d’écran, d’un dispositif Braille et d’une protection médicale.

**Fichiers probables :**

- `includes/feature-registry/sections.php` ;
- `templates/widget.php` ;
- `src/js/runtime/feature-catalog.mjs` ;
- catalogues `languages/` ;
- fallbacks historiques dans `assets/widget.js` jusqu’à leur suppression ou régénération maîtrisée.

**Preuves :**

- contrat exact des chaînes publiques dans `tests/static-regressions.test.js` ;
- tests de catalogues et régressions i18n ;
- recherche sans ancien libellé dans source, build et fichiers de langue actifs ;
- capture des cartes concernées en anglais et en français.

**Sortie :** G0, G1 et i18n verts. La validation juridique du vocabulaire santé reste humaine.

## M1 — Réduction de mouvement correcte

**Objectif :** séparer l’action directe MOBLS de la préférence du système.

Le moteur actuel place une partie de la réduction CSS sous `@media (prefers-reduced-motion: reduce)`. Un utilisateur qui active manuellement MOBLS sans préférence système peut donc ne pas obtenir la réduction annoncée.

**Périmètre :**

- faire agir **Reduce page motion** dès que l’option MOBLS est active ;
- conserver un chemin distinct qui honore automatiquement la préférence système ;
- préserver animations indispensables, focus, progression et retours d’état lorsque les supprimer rendrait l’interface incompréhensible ;
- restaurer exactement les états antérieurs au reset ;
- ne pas élargir les sélecteurs aux branches exemptées ni au panneau MOBLS.

**Fichiers probables :**

- `src/js/groups/movement-engine.mjs` ;
- `src/js/runtime/system-preferences.mjs` ;
- `tests/movement-engine-group.test.mjs` ;
- `tests/system-preferences.test.mjs` ;
- `tests/transformation-safety-regressions.test.js`.

**Preuves :**

- test rouge initial : option MOBLS active avec média système `no-preference` ;
- test inverse : préférence système active sans choix explicite ;
- restauration, branches exemptées, scroll et média ;
- fixture navigateur avec et sans émulation `reducedMotion`.

**Sortie :** G0 à G3. Ce lot ne prétend pas prévenir les crises photosensibles.

## M2 — Préférences système au premier rendu

**Objectif :** éviter qu’un effet MOBLS ou une animation contrôlable démarre avant la prise en compte des préférences.

**Périmètre :**

- établir un bootstrap minimal avant l’initialisation visuelle du panneau et des groupes différés ;
- détecter `prefers-reduced-motion`, `forced-colors`, `prefers-contrast` et `prefers-color-scheme` ;
- donner la priorité à un choix MOBLS explicite lorsqu’il existe ;
- éviter de persister silencieusement une préférence système comme un choix utilisateur permanent ;
- écouter les changements de média pendant la session et nettoyer tous les listeners ;
- ne pas charger les groupes visuels inutiles sous forced colors.

**Fichiers probables :**

- `src/js/entry.mjs` ;
- `src/js/runtime/system-preferences.mjs` ;
- `src/js/runtime/preload-policy.mjs` ;
- `src/js/runtime/style-loader.mjs` ;
- `src/js/runtime/user-state.mjs` ;
- styles critiques de `assets/widget.css`.

**Preuves :**

- plan de préférence pur et déterministe ;
- préférence temporaire distincte de l’état persistant ;
- changement à chaud, reset et nettoyage ;
- navigateur froid avec émulation avant navigation ;
- inspection de la première frame pour reduced motion et forced colors ;
- budget de chargement inchangé ou régression justifiée.

**Sortie :** G0 à G3 et performance. Forced Colors natif Windows reste un gate humain distinct de l’émulation Chromium.

### État d’exécution M2 — 29 juillet 2026

Le bootstrap public marque d’abord le périmètre de contenu, détecte les sept media queries et démarre la couche système avant l’initialisation du contrôleur de fonctions et du shell. Les actions automatiques sont rendues par un style de session dédié : elles ne modifient ni `a11y-widget-prefs:v1`, ni les réglages v1 des groupes. L’application volontaire depuis la carte de profil système conserve son comportement persistant et reste donc un choix MOBLS explicite.

Le plan omet une action automatique lorsque l’état de fonction ou le stockage spécialisé prouve un choix MOBLS antérieur. Un choix effectué pendant la session retire également l’action automatique ; un reset explicite rend ensuite la main à la préférence système. Les changements de média sont regroupés dans une réconciliation asynchrone unique, et `cleanup()` restaure les attributs/styles préexistants puis détache les listeners modernes ou historiques.

Sous Forced Colors, le plan ne crée aucun filtre de contraste et le préchargement spéculatif ignore le groupe `vision`. Une interaction explicite peut toujours charger ce groupe : la politique ne désactive pas la fonction et ne supprime pas son état.

Preuves permanentes ajoutées :

- `tests/system-preferences.test.mjs` : détection et plan purs, distinction temporaire/persistante, priorité explicite, Forced Colors, changement à chaud, reset, restauration et nettoyage ;
- `tests/system-preferences-browser.test.mjs` : émulation avant navigation, première frame, absence d’écriture, changement à chaud, nettoyage et préférence MOBLS enregistrée ;
- `tests/core-platform.test.mjs` : sélection de préchargement sous Forced Colors ;
- `npm run test:system-preferences-browser` est inclus dans `ci:g1`.

Limites : le test navigateur est une fixture Chromium contrôlée, pas une preuve de rendu WordPress multi-thèmes. L’émulation Forced Colors ne remplace pas Windows High Contrast natif, et aucune compatibilité NVDA, VoiceOver, Firefox ou Safari n’est revendiquée par ce lot.

## M3 — Espace de mise en page de lecture

**Objectif :** remplacer la promesse condition-spécifique par une boîte à outils de lecture directement manipulable.

**Périmètre :**

- regrouper taille, hauteur de ligne, espacement des lettres/mots/paragraphes, longueur de ligne et alignement ;
- conserver les valeurs numériques visibles et la saisie clavier ;
- présenter les presets comme points de départ éditables ;
- garder OpenDyslexic, Luciole et autres polices comme préférences égales, sans défaut “scientifique” ;
- expliquer que désactiver italique ou gras ne supprime pas la sémantique source ;
- garantir restauration DOM, formulaires, sélection et contenus dynamiques.

**Fichiers probables :**

- `src/js/groups/reading.mjs` ;
- `includes/feature-registry/sections.php` ;
- styles de lecture dans `assets/widget.css` et modules associés ;
- `tests/reading-group.test.mjs` ;
- `tests/wordpress-native-zoom.test.mjs`.

**Preuves :**

- valeurs minimales, maximales et presets ;
- WCAG text spacing : 1,5 ligne, 2 paragraphes, 0,12 lettre, 0,16 mot ;
- 200 % et 400 % zoom, 320 CSS px, RTL, formulaires, tables, code et contenus éditables ;
- aucun wrapper orphelin après désactivation ou reset ;
- capture 320/390/768/1440.

**Sortie :** G0 à G3. Le bénéfice pour les personnes dyslexiques reste à étudier en M11.

### État d’exécution M3 — 29 juillet 2026

La carte publique conserve sa clé v1 et ses propriétaires internes pour la compatibilité, mais présente désormais une boîte à outils de lecture neutre : préréglages explicitement éditables, groupe de mise en page, groupe de surlignage et explication séparant l’affichage de la sémantique source. OpenDyslexic, Luciole, Atkinson Hyperlegible et les autres polices restent des choix de même rang.

Chaque réglage numérique possède un curseur et un champ `number` visible, saisissable au clavier, avec bornes, pas et unité. Le preset « Text spacing reference » applique exactement 150 % de hauteur de ligne, 2 em après les paragraphes, 0,12 em entre les lettres et 0,16 em entre les mots. Toute modification directe retire l’état actif du preset : il reste un point de départ et non une recommandation.

Le surlignage exclut les contrôles de formulaire, le code, les éléments `contenteditable` et les exemptions MOBLS. La désactivation, le reset et le nettoyage restaurent les wrappers inchangés ; une mutation concurrente n’est jamais écrasée. Le test Chromium ajoute aussi un contenu dynamique, conserve la valeur et la sélection d’un champ, préserve la structure d’un tableau et vérifie l’absence de débordement horizontal.

Preuves permanentes ajoutées :

- `tests/reading-group.test.mjs` : bornes, preset exact, champs numériques, saisie clavier, état des presets, CSS généré, exclusions et restauration sans wrapper orphelin ;
- `tests/reading-layout-browser.test.mjs` : Chromium réel contrôlé, RTL, formulaire, sélection, tableau, code, contenu éditable, mutation dynamique et largeurs 320/390/768/1440 ;
- quatre captures sont produites sous `_artifacts/a11y-widget-reading-layout-tests` ;
- `npm run test:reading-layout-browser` est inclus dans `ci:g1`.

Limites : la fixture isolée est complétée par WordPress réel 6.6/7.0, Twenty Twenty-One/Twenty Twenty-Four et les moteurs Playwright Chromium/Firefox/WebKit. Le zoom Chromium natif 200/400 % est fermé. WebKit Playwright ne remplace pas Safari/VoiceOver, Firefox Playwright ne remplace pas NVDA, deux thèmes ne représentent pas tout l’écosystème, et aucun bénéfice clinique ou spécifique à une condition n’est revendiqué.

## M4 — Lecture vocale robuste et suivi visuel

**Objectif :** fiabiliser l’aide à la lecture sans la présenter comme un lecteur d’écran.

**Sous-lots obligatoires :**

1. **M4a — état et reprise**, sol, 35k : pause, reprise, stop, changement de débit, disparition du contenu et erreurs navigateur ;
2. **M4b — suivi**, sol, 40k : surlignage phrase ou mot lorsque `boundary` est fiable, fallback phrase, nettoyage DOM.

**Périmètre :**

- conserver le découpage borné et les limites de texte ;
- suivre langue et changements de langue ;
- reprendre à une frontière déterministe après modification du débit ;
- ne jamais inventer une synchronisation lorsque le navigateur ne donne pas d’événement fiable ;
- indiquer que les voix varient selon navigateur/système et peuvent être locales ou distantes ;
- éviter les annonces concurrentes avec les lecteurs d’écran.

**Fichiers probables :**

- `src/js/groups/audio.mjs` ;
- `tests/audio-group.test.mjs` ;
- `tests/tts-chunking.test.js` ;
- nouveau fixture navigateur TTS contrôlé ;
- copie et styles de suivi dans le registre et `assets/widget.css`.

**Preuves :**

- machine d’état complète et transitions invalides refusées ;
- événements start/pause/resume/boundary/end/error/cancel ;
- fallback sans `boundary`, voix vide ou arrivée tardive des voix ;
- sélection, page entière, mutation DOM et changement de langue ;
- coexistence manuelle NVDA/Firefox et VoiceOver/Safari.

**Sortie :** chaque sous-lot clôt séparément G0 à G3. La coexistence AT et l’information de confidentialité sont humaines.

### Exécution M4a — 29 juillet 2026

M4a est intégré comme candidat technique. Le moteur possède les états `idle`, `queued`, `playing`, `paused`, `stopped`, `finished`, `error` et `unsupported`, avec une table de transitions testée. Il ne place qu’une utterance dans la synthèse à la fois. Chaque lecture reçoit un identifiant de run : les événements `end` ou `error` d’une lecture annulée ne peuvent donc pas terminer ou corrompre la suivante.

Une modification du débit, de la voix ou de la langue redémarre depuis le `charIndex` reçu lorsque la frontière est fiable. Sans événement `boundary`, le moteur ne prétend pas connaître la position : il rejoue uniquement le segment borné courant. Le texte et sa langue sont capturés au démarrage pour la sélection ou la page ; une suppression ultérieure du contenu n’entraîne pas d’exception. Les erreurs navigateur sont classées et affichées dans l’unique région de statut de la carte, sans ajouter d’annonce parallèle.

La liste des voix se met à jour après `voiceschanged`, distingue les voix déclarées locales ou distantes et explique qu’une voix distante peut transmettre le texte à un service externe. Cette information décrit une possibilité de la plateforme ; elle ne constitue pas une vérification du fournisseur réellement utilisé.

Preuves permanentes :

- `tests/audio-group.test.mjs` : 15/15, incluant transitions invalides, événements obsolètes, pause/reprise, fallback sans frontière, erreurs, voix tardives, langue et contenu disparu ;
- `tests/audio-playback-browser.test.mjs` et sa fixture : PASS dans un DOM Chromium réel avec synthèse contrôlée ;
- captures à 320, 390, 768 et 1440 px dans `_artifacts/a11y-widget-audio-tests` ;
- source audio et fixture ciblées sans erreur ESLint ; registre audio sans diagnostic PHPCS ;
- suite Node complète, PHPUnit 27/27 (86 assertions), i18n, build, préflight, visuel, performance et package reproductible verts.

Limites ouvertes : la fixture contrôle l’API Web Speech mais ne prouve ni la sortie audio, ni les différences des moteurs/voix système, ni l’usage dans des thèmes WordPress réels. NVDA/Firefox, VoiceOver/Safari, les navigateurs non Chromium et la compréhension humaine de l’information sur les voix distantes restent des gates distincts.

### Exécution M4b — 29 juillet 2026

M4b est intégré comme candidat technique. Le texte source est normalisé en segments de phrase, chacun limité à 1 024 caractères. Au démarrage d’un segment, MOBLS surligne la phrase entière. Quand le moteur vocal fournit un événement `boundary` typé `word`, le suivi passe au mot indiqué ; `charLength` est utilisé lorsqu’il est disponible, sinon une segmentation linguistique bornée résout le mot. Un événement `sentence` conserve un suivi de phrase. L’API Web Speech précise que `charIndex` est une approximation et ne garantit pas son placement exact sur une frontière de mot : MOBLS ne déduit donc pas un mot à partir d’un simple timer ou d’une progression inventée ([Web Speech API](https://webaudio.github.io/web-speech-api/)).

Le rendu utilise la CSS Custom Highlight API : des `Range` sont enregistrés sous un nom possédé par MOBLS, sans wrapper, `splitText`, remplacement de nœud ou modification de la sélection. Cette API permet précisément de surligner des plages sans toucher à la structure DOM ([CSS Custom Highlight API](https://developer.mozilla.org/en-US/docs/Web/API/CSS_Custom_Highlight_API)). MOBLS supprime uniquement son entrée du registre ; une entrée tierce est conservée. Si l’API n’existe pas, la lecture audio continue, une limite explicite est affichée et aucun fallback DOM destructif n’est injecté.

Le mapping texte→DOM mémorise les nœuds et leur contenu au début de la lecture. Il exclut le widget, les sous-arbres exemptés, cachés ou `aria-hidden` et les éléments non lisibles. Si un nœud est modifié ou retiré pendant la lecture, le suivi est abandonné pour ce snapshot ; le texte modifié par le site reste intact. Stop, fin, erreur, redémarrage, désactivation et cleanup retirent le surlignage possédé.

Preuves permanentes :

- `tests/audio-group.test.mjs` : 17/17, dont segmentation, offsets, mot fiable, phrase fallback, frontière en fin de mot et navigateurs sans suivi ;
- `tests/audio-playback-browser.test.mjs` : phrase sans `boundary`, mot avec `charLength`, sélection réelle, page complète, exemption, changement de langue, mutation, retrait du contenu, événement obsolète et registre tiers ;
- `tests/css-accessibility.test.mjs` : couleurs nominales et équivalent Forced Colors ;
- captures `audio-tracking-phrase.png`, `audio-tracking-word.png`, `audio-tracking-word-forced-colors.png` et reflow 320/390/768/1440 dans `_artifacts/a11y-widget-audio-tests` ;
- source et tests ciblés sans erreur ESLint/Stylelint ; registre audio sans diagnostic PHPCS ;
- suite Node complète, PHPUnit 27/27 (86 assertions), i18n, build, préflight, visuel, performance et package reproductible verts.

Limites ouvertes : Chromium utilise ici une synthèse contrôlée ; la précision, la fréquence et l’absence éventuelle de `boundary` dépendent toujours du navigateur, du système et de la voix. La CSS Custom Highlight API peut manquer sur des versions anciennes, qui conservent la lecture mais pas le suivi. La sortie réellement audible, les moteurs vocaux réels, WordPress multi-thèmes, NVDA/Firefox, VoiceOver/Safari et l’utilité humaine du suivi restent des gates séparés. M4 est donc techniquement intégré, pas validé comme technologie d’assistance ni autorisé à une revendication de bénéfice universel.

## M5 — Laboratoire auteur mouvement et flash

**Objectif :** déplacer la valeur principale de la réaction visiteur vers la prévention côté auteur.

**Périmètre autorisé :**

- inventorier animations CSS, GIF, autoplay vidéo, parallax et blocs média ;
- identifier fréquence/durée déclarées lorsque la source permet une conclusion ;
- produire `problem`, `needs-review` ou `unsupported`, jamais “safe” par défaut ;
- localiser le bloc et expliquer comment supprimer ou fournir un contrôle ;
- bâtir un corpus connu sûr/dangereux/indéterminé.

**Hors périmètre :**

- certification de conformité aux seuils de flash ;
- analyse fiable d’iframe cross-origin, canvas, WebGL/WebGPU ou signal final du moniteur ;
- activation automatique du masquage visiteur ;
- claim de prévention des crises.

**Fichiers probables :**

- `src/js/editor/authoring-checks.mjs` ;
- `src/js/editor/authoring-sidebar.mjs` ;
- `tests/authoring-checks.test.mjs` ;
- `tests/authoring-sidebar.test.mjs` ;
- `tests/wordpress-authoring.test.mjs` ;
- fixtures média dédiées.

**Preuves :**

- corpus rouge-capable avec faux positifs et faux négatifs conservés ;
- résultats bornés, stables, non persistants et sans mutation du bloc ;
- types `problem`/`needs-review`/`unsupported` clairement distincts ;
- sélection du bloc réel dans Gutenberg ;
- limites visibles dans l’interface et la documentation.

**Sortie :** G0 à G3. Promotion publique bloquée sans revue d’un spécialiste de photosensibilité.

### État technique du 29 juillet 2026

Le moteur lit uniquement les objets de blocs, leurs attributs et le balisage en ligne. Il inventorie les déclarations CSS d’animation ou de transition, les extensions GIF/APNG, l’autoplay, la boucle, la parallaxe et certaines classes indicatives. Une durée CSS rapide reste un indice de cycle, jamais une fréquence de flash mesurée : les transitions de luminance ou de rouge saturé, la surface visible et la composition finale ne sont pas accessibles depuis cette source.

Les vidéos, contenus intégrés, canevas et sorties WebGL/WebGPU produisent un état `unsupported`. L’absence de signalement ne devient jamais une conclusion « sans risque ». Le corpus permanent conserve volontairement un faux positif d’extension GIF et un faux négatif de classe arbitraire dont l’animation réside dans une feuille externe.

Preuves fermées : tests unitaires stables et sans mutation, catalogue français complet, bundle/ZIP reproductible, sélection du bloc dans Gutenberg réel et reflow du panneau à 320/390/768/1440. Restent ouverts : WordPress 6.6, autres thèmes et navigateurs, analyse des pixels/médias rendus, observation humaine et revue spécialisée en photosensibilité. M5 est donc intégré comme aide de prévention côté auteur, pas comme analyseur certifiant les seuils WCAG.

## M6 — Diagnostics auteur structure et reflow

**Objectif :** étendre l’assistant Gutenberg existant avec des constats déterministes.

**Sous-lots :**

- **M6a — structure**, terra, 25k : langue, libellés, liens ambigus, titres/landmarks et statuts ;
- **M6b — reflow/input**, terra, 25k : dimensions fixes, débordement probable, cibles trop petites ou serrées, actions drag-only déclarées.

**Règle produit :** un diagnostic explique la preuve et l’emplacement ; il ne produit ni score, ni badge de conformité, ni réparation automatique opaque.

Le contrat s’appuie sur les sources officielles suivantes :

- [WCAG 2.2 — Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow) : test rendu à une largeur équivalente à 320 pixels CSS, avec exception pour les contenus réellement bidimensionnels ;
- [WCAG 2.2 — Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) : cible de 24 × 24 pixels CSS ou examen des exceptions d’espacement, d’équivalence, de lien en ligne, d’agent utilisateur et de caractère essentiel ;
- [WCAG 2.2 — Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) : alternative à pointeur unique sans glisser, hors exceptions ;
- [WCAG 2.2 — Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html), [Headings and Labels](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html) et [Language of Page](https://www.w3.org/WAI/WCAG22/Understanding/language-of-page.html) ;
- [WordPress Core Blocks Reference](https://developer.wordpress.org/block-editor/reference-guides/core-blocks/) : attributs déclarés des colonnes, tableaux, groupes et boutons ; ces attributs ne décrivent pas à eux seuls le rendu du thème.

**Preuves :**

- une fixture positive et une fixture négative par règle ;
- limites des règles statiques explicites ;
- ordre documentaire, focus et sélection du bloc ;
- test WordPress Gutenberg réel ;
- aucune mutation du contenu.

**Sortie :** chaque sous-lot ferme G0 à G3 indépendamment.

### État technique du 29 juillet 2026

M6a signale uniquement des preuves locales : balise de langue explicite vide ou mal formée, titre vide, second repère `main`, navigations répétées sans libellé distinct, contrôle HTML sans indice local de nom et classe/identifiant ressemblant à un statut sans rôle ni `aria-live`. La langue réelle du texte, les repères du thème, les associations entre blocs, les mises à jour dynamiques et l’arbre d’accessibilité final ne sont pas inférés.

M6b inventorie les largeurs/min-width déclarées au-delà de 320 px, `nowrap`, positions fixes/adhérentes, conteneurs à défilement horizontal, colonnes empêchées de s’empiler, tableaux à layout fixe, dimensions interactives sous 24 px et interactions `draggable`/classes indicatives. Tous restent `needs-review` : les règles statiques ne résolvent ni les breakpoints, ni les boîtes/espacements rendus, ni les exceptions WCAG, ni l’existence d’une commande équivalente.

Le corpus permanent conserve une classe statique contenant « status » comme faux positif et une largeur provenant d’un CSS externe arbitraire comme faux négatif. Les résultats sont stables, non persistants et sans mutation. Le gate Gutenberg réel, le reflow du panneau à 320/390/768/1440 et l’identité finale du ZIP sont vérifiés avec M5 ; le zoom natif, le DOM final multi-thèmes, l’ordre de focus et l’audit humain restent ouverts.

## M7 — Diagnostics auteur médias et graphiques

**Objectif :** couvrir les contenus où un widget visiteur ne peut pas reconstituer l’information.

**Sous-lots :**

- **M7a — médias**, sol, 30k : légendes/transcriptions déclarées, autoplay, contrôles personnalisés, audio de fond ;
- **M7b — graphiques**, sol, 40k : information par couleur seule, alternative tabulaire, canvas sans alternative, interaction uniquement au survol.

**Périmètre :**

- commencer par les blocs WordPress connus ;
- signaler `needs-review` lorsque l’équivalence ne peut pas être prouvée ;
- réutiliser le moteur Machado uniquement comme aperçu auteur séparé, conformément à la roadmap CVD ;
- ne jamais déduire la signification d’un graphique à partir des pixels seuls.

Le contrat s’appuie sur [WCAG 2.2 — Captions (Prerecorded)](https://www.w3.org/WAI/WCAG22/Understanding/captions-prerecorded), [Audio-only and Video-only (Prerecorded)](https://www.w3.org/WAI/WCAG22/Understanding/audio-only-and-video-only-prerecorded.html), [Audio Description or Media Alternative](https://www.w3.org/WAI/WCAG22/Understanding/audio-description-or-media-alternative-prerecorded.html), [Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html), [Content on Hover or Focus](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html) et la technique [G111](https://www.w3.org/WAI/WCAG22/Techniques/general/G111.html). Ces références définissent les alternatives attendues ; elles n’autorisent pas une règle statique à en certifier la qualité ou l’équivalence.

**Preuves :**

- blocs WordPress natifs et un échantillon de blocs tiers ;
- SVG, canvas, image, vidéo et embed ;
- absence de couleur seule démontrée par labels/patterns/contours ;
- alternatives accessibles conservées au build et dans WordPress réel.

**Sortie :** G0 à G3. Les graphiques complexes conservent un contrôle humain.

### État technique du 29 juillet 2026

M7a inventorie les éléments audio et vidéo, les types de pistes déclarés, les indices locaux de transcription ou de description, la désactivation des contrôles natifs et l’audio configuré pour démarrer automatiquement. La présence d’une piste, d’un lien ou d’un contrôle n’est jamais traduite en réussite : le moteur ne décode pas le média, ne distingue pas de façon fiable le direct du préenregistré et ne juge ni synchronisation, ni exactitude, ni équivalence.

M7b couvre les SVG en ligne sans nom local, les canvas sans contenu de remplacement, les sources ressemblant à des graphiques sans tableau ou description détaillée, les séries dont seule une couleur est déclarée et les indices d’interaction au survol sans chemin local de focus ou de clic. Tous les résultats M7 sont `needs-review`. Les pixels, commandes de dessin, scripts externes, motifs, contours, contrastes, sens des séries et interactions finales ne sont pas inférés.

Le corpus permanent réunit blocs WordPress natifs, HTML, image, SVG, canvas et un bloc tiers synthétique. Il conserve un SVG décoratif imparfaitement déclaré comme faux positif connu et un graphique enrichi uniquement par script externe comme faux négatif connu. Les résultats restent non persistants, localisables et sans mutation du contenu. Le catalogue français et la limite « source déclarée uniquement » sont rendus dans le panneau.

Restent ouverts : la qualité réelle des sous-titres, transcriptions, descriptions et tables ; le DOM/arbre d’accessibilité final ; les contrôles média et interactions clavier/toucher ; couleur, contraste et survol rendus ; thèmes et navigateurs multiples ; vérification humaine de l’équivalence informationnelle. M7 est donc une aide d’inventaire éditorial, pas un audit des médias ou des visualisations.

## M8 — Espace Lecteur cohérent

**Objectif :** réunir guide de lecture, structure, texte seul, images et distractions dans un flux unique et réversible.

**Sous-lots obligatoires :**

1. **M8a — modèle de vue**, sol, 35k : états, contenu inclus/exclu et priorité des modes ;
2. **M8b — rendu réversible**, sol, 45k : conservation des formulaires, statuts, tableaux, médias alternatifs et position.

**Contraintes :**

- le DOM source et l’arbre d’accessibilité restent la référence ;
- les images masquées peuvent être révélées localement ;
- les contrôles et erreurs de formulaire ne disparaissent pas ;
- aucun contenu n’est classé décoratif par intuition ;
- un arrêt ou reset restaure contenu, focus, sélection et scroll.

Le contrat s’appuie sur [WCAG 2.2 — Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html), [Meaningful Sequence](https://www.w3.org/WAI/WCAG22/Understanding/meaningful-sequence.html), [Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html), [Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) et [Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow), ainsi que sur la [référence officielle des blocs WordPress](https://developer.wordpress.org/block-editor/reference-guides/core-blocks/). Le modèle conserve le DOM source comme ordre et s’interdit de reclasser un visuel comme décoratif.

**Preuves :**

- corpus article, e-commerce, formulaire, tableau, média et application ;
- mutations DOM après activation ;
- ordre de lecture et landmarks ;
- clavier, NVDA/Firefox, VoiceOver/Safari ;
- comparaison avant/après à 320 et 400 %.

**Sortie :** G0 à G3 techniques ; validation AT réelle en H.

### État technique du 29 juillet 2026

M8a réunit les trois commandes existantes dans un modèle de vue possédé par le groupe ESM de lecture : texte centré, masquage temporaire des visuels non interactifs et mise en valeur de la surface principale. Les anciens sélecteurs CSS qui masquaient directement tous les SVG, canvas, iframes et objets ou rendaient navigation et pied de page à 42 % d’opacité sont retirés.

M8b masque seulement les images, pictures, vidéos et SVG non interactifs situés dans le périmètre autorisé. Chaque visuel masqué reçoit une commande locale pour l’afficher puis le masquer de nouveau. Les graphiques liés, icônes de contrôles, canvas interactifs, formulaires, statuts, tableaux, iframes, objets, contenus éditables et branches `data-a11y-exempt` restent visibles. Aucun visuel n’est déclaré décoratif par heuristique.

Le moteur ne remplace ni ne réordonne le contenu. Il ajoute des contrôles possédés, observe les médias insérés dynamiquement et retire uniquement ses classes et nœuds. La fixture Chromium permanente vérifie l’ancre visible, la sélection d’un champ, les formulaires, statuts, tableaux, navigation et pied de page, un média exempté, un SVG lié, un canvas, une image dynamique, une révélation locale et une classe auteur ajoutée pendant le mode. La désactivation restaure le rendu sans effacer cette mutation concurrente et le reflow reste vert à 320/390/768/1440.

Restent ouverts : l’ordre de lecture et de focus avec NVDA/Firefox et VoiceOver/Safari, les applications embarquées et lecteurs tiers complexes, le zoom natif 200/400 %, les thèmes/navigateurs multiples et l’utilité humaine. M8 est un aménagement visuel réversible, pas une reconstruction sémantique de page.

## M9 — Glossaire et simplification encadrée

**Objectif :** aider à comprendre sans réécrire silencieusement l’auteur.

**Production autorisée :**

- définitions et résumés fournis par l’auteur ;
- signalement de jargon non défini ;
- affichage local du terme, de sa définition et de sa provenance.

**Laboratoire uniquement :**

- alternative simplifiée générée par IA ;
- affichage côte à côte avec l’original ;
- provenance, date, modèle et possibilité de signaler une erreur ;
- blocage des contenus juridiques, médicaux, financiers et transactionnels ;
- aucun remplacement dans le contenu publié ou l’arbre accessible.

**Preuves :**

- original toujours accessible ;
- diff sémantique et termes perdus ;
- tests de compréhension séparés de la préférence ;
- exemples d’ambiguïté retenus comme corpus ;
- absence d’appel réseau ou consentement explicite, politique de données et traitement fournisseur.

**Sortie :** le glossaire auteur peut fermer G0 à G3. La simplification IA reste bloquée en laboratoire jusqu’au gate humain.

### État technique du 29 juillet 2026

M9a ajoute au panneau Gutenberg un inventaire strictement local des formes abrégées explicites et des termes courts en majuscules. Une forme développée au premier usage, un élément `abbr` renseigné ou un lien local vers un glossaire est reconnu comme indice déclaré. Une balise `abbr` sans forme développée et la première occurrence d’un terme en majuscules restent des éléments « à vérifier », jamais des erreurs de conformité. Le modèle suit [WCAG 2.2 3.1.3 — mots inhabituels](https://www.w3.org/WAI/WCAG22/Understanding/unusual-words.html), [3.1.4 — abréviations](https://www.w3.org/WAI/WCAG22/Understanding/abbreviations) et les techniques G62/H28, tout en rappelant que les techniques sont des exemples et non l’unique voie de conformité.

L’analyse ne possède aucun dictionnaire caché et ne décide pas du public visé. Le corpus conserve volontairement `MOBLS` comme faux positif possible et un jargon arbitraire en minuscules comme faux négatif : une heuristique typographique ne peut pas identifier le jargon ni valider le sens d’une définition. Elle ne modifie jamais le contenu, ne stocke pas de texte et n’effectue aucune requête réseau. Le panneau localise le bloc et expose cette limite séparément.

M9b, la simplification générée par IA, n’est pas implémentée. Le texte original n’est ni remplacé ni envoyé à un fournisseur. Une future expérience devrait rester côte à côte, exclure les domaines sensibles, enregistrer provenance et modèle, mesurer les termes perdus et attendre un protocole de compréhension humaine. Les recommandations W3C demandent des mots clairs et des explications accessibles, mais précisent aussi qu’une version facile à lire ne peut pas convenir universellement ([Use Clear Words](https://www.w3.org/WAI/WCAG2/supplemental/patterns/o3p01-clear-words/), [Reading Level](https://www.w3.org/WAI/WCAG22/Understanding/reading-level.html)).

## M10 — Faisabilité Braille et AAC

**Objectif :** décider si MOBLS doit intégrer, déléguer ou abandonner ces transformations.

**Braille :**

- comparer le mapping visuel actuel à des tables linguistiques autoritatives ;
- étudier Liblouis, langue, grade, table, taille du bundle, licence et stratégie WebAssembly éventuelle ;
- vérifier l’interopérabilité avec lecteurs d’écran et afficheurs Braille ;
- ne pas intégrer de traduction tant qu’un lecteur/transcripteur Braille n’a pas validé la table et le parcours.

**AAC :**

- suivre W3C Adapt/Personalization Semantics ;
- privilégier les métadonnées auteur ;
- ne pas affecter automatiquement des symboles à du texte arbitraire.

**Livrable :**

- note de décision `adopt / external-tool / defer / reject` ;
- prototype isolé seulement si la table, la licence et le budget sont acceptables ;
- aucune modification du parcours public dans le lot de faisabilité.

**Sortie :** documentation et prototype technique éventuel. La valeur utilisateur n’est fermée que par des personnes Braille/AAC.

### Décision technique du 29 juillet 2026

La note [`M10_BRAILLE_AAC_DECISION_2026.md`](M10_BRAILLE_AAC_DECISION_2026.md) et son contrat JSON ferment l’étude sans modifier le runtime public. Le moteur manuscrit actuel reste borné à une démonstration visuelle et est explicitement rejeté comme traduction française autoritative : ses cellules pour `é`, `à` et `ç` diffèrent déjà de la table BFU six points, et ses contractions par sous-chaînes n’implémentent pas la grammaire de la table grade 2.

La traduction Braille est orientée **external-tool**. Liblouis 3.38.0 et les tables `fr-bfu-comp6.utb` / `fr-bfu-g2.ctb` constituent la référence candidate, mais aucun wrapper n’est ajouté : le paquet JavaScript public est ancien, suit une licence distincte, documente une chaîne Emscripten historique et dépasserait vraisemblablement le budget initial restant avant les tables. Une intégration future doit être optionnelle, versionnée, rétrotraduisible, sans fallback silencieux et validée par un transcripteur ainsi qu’un lecteur sur afficheur réel.

AAC est **defer**. MOBLS suit le WAI-Adapt Symbols Module et le registre AAC, mais n’infère aucun concept depuis du texte et ne rend aucun pictogramme. Un futur laboratoire ne pourrait qu’inventorier des métadonnées saisies par l’auteur ; la sélection du jeu familier resterait au contrôle de l’utilisateur. Le test `m10-braille-aac-decision.test.mjs` empêche l’ajout implicite de Liblouis ou d’un chemin `adapt-symbol` sans réouverture de la décision.

## M11 — Étude d’usage et décision de promotion

**Objectif :** distinguer préférence, bénéfice de tâche et sécurité.

**Travail IA :**

- produire protocole, tâches, données synthétiques de répétition, formulaires et plan d’analyse ;
- vérifier que les mesures sont calculables ;
- préparer un format anonymisé et un registre d’incidents ;
- analyser les résultats sans fusionner les cohortes.

**Travail humain obligatoire :**

- recrutement et consentement ;
- dyslexie/lecture, basse vision, sensibilité au mouvement, migraine, motricité, Braille/AAC selon le lot ;
- environnement caractérisé : navigateur, OS, AT, zoom, écran et lumière ambiante ;
- supervision appropriée pour les risques photosensibles ;
- décision produit et vocabulaire final.

**Mesures :**

- réussite, erreurs, compréhension et temps ;
- préférence, fatigue, inconfort et abandon ;
- incidents et effets indésirables ;
- résultat original contre adapté ;
- analyses séparées par cohorte.

**Sortie :** promouvoir, réviser, maintenir expérimental ou retirer chaque fonction. Un résultat moyen positif ne justifie pas un claim universel.

### Préparation IA du 29 juillet 2026

Le protocole [`M11_HUMAN_STUDY_PROTOCOL_2026.md`](M11_HUMAN_STUDY_PROTOCOL_2026.md) définit des tâches séparées pour lecture/dyslexie, basse vision, sensibilité au mouvement et motricité. Braille et AAC restent bloqués jusqu’aux prototypes autorisés par M10. La procédure conserve les AT et réglages habituels, contrebalance l’ordre original/adapté, distingue réussite, compréhension, préférence, fatigue, inconfort, abandon et incident, et interdit tout agrégat entre cohortes.

Le schéma pseudonyme refuse les champs d’identité et les verbatim libres. Seuls un identifiant de recherche, la cohorte nécessaire, l’environnement, les résultats bornés et les identifiants d’incidents entrent dans le jeu analytique. Les coordonnées de recrutement, compensation, consentement détaillé et notes qualitatives restent dans des espaces séparés sous responsabilité humaine.

Seize enregistrements et un incident entièrement synthétiques exercent la chaîne `npm run m11:validate`. Le calcul produit huit groupes condition/cohorte, quatre comparaisons internes, conserve un abandon et une durée manquante, et signale Braille/AAC comme bloqués. Le test permanent rejette l’absence de consentement confirmé, les clés de données personnelles, une paire croisée incomplète et la réutilisation d’un participant entre cohortes. Ces données prouvent seulement la calculabilité ; elles ne soutiennent aucune décision produit.

Le kit d’exécution ajoute un manifeste de campagne fermé sur les cohortes, fonctions, tâches, prototypes, gates, rôles humains et date de suppression. `npm run m11:report` accepte ensuite des chemins explicites vers le manifeste, les enregistrements et les incidents. Il refuse les tâches hors périmètre, les prototypes non autorisés, les incidents orphelins ou incohérents, les campagnes approuvées incomplètes et les données postérieures à la date de suppression.

Le rapport n’expose aucun agrégat global et ne produit jamais de recommandation. Une campagne synthétique ou encore ouverte reste `not-eligible-for-human-decision`. Même une campagne réelle fermée, sans incident sérieux ou non résolu et avec tous ses gates, atteint seulement `human-review-required` avec `automatic_verdict: null`. Le schéma de décision exige ensuite une confirmation humaine, un verdict borné, les preuves exactes et la cohorte concernée.

## Parallélisation autorisée

Après M0 :

```text
M1 → M2
M3 → M4 → M8 → M9
M1 → M5 → M7
M3 → M6 → M7
M0 → M10
M2/M4/M5/M6/M7/M8/M9/M10 → M11 selon la cohorte
```

Deux lots peuvent avancer en parallèle seulement s’ils ne modifient pas les mêmes modules et si chacun conserve son propre gate. M1/M2 et M3/M4 sont séquentiels. M5 et M6 peuvent être parallèles. M10 ne doit pas toucher le runtime public.

## Ordre de lancement recommandé

1. **M0**, car les claims actuels constituent le risque le plus immédiat.
2. **M1**, car le comportement manuel de réduction de mouvement doit correspondre à son libellé.
3. **M2 et M3**, en deux branches de travail isolées.
4. **M4**, une fois la taxonomie de lecture stabilisée.
5. **M5 et M6**, en parallèle sur l’assistant auteur.
6. **M7**, après consolidation des modèles de résultats auteur.
7. **M8**, puis **M9** uniquement comme expérience encadrée.
8. **M10** comme étude indépendante sans promesse d’intégration.
9. **M11** à chaque seuil de promotion, pas seulement à la fin du programme.

## Définition de fini de la roadmap

La roadmap n’est pas terminée lorsque tous les fichiers compilent. Elle est terminée lorsque :

- chaque claim public correspond à une fonction et à son niveau de preuve ;
- les choix sont réversibles et n’endommagent pas le contenu source ;
- les préférences système sont honorées sans flash initial évitable ;
- les régressions corrigées possèdent un test permanent capable de devenir rouge ;
- les diagnostics auteur exposent leurs limites et ne produisent pas de faux statut de conformité ;
- les lots à risque restent expérimentaux tant que leurs gates humains ne sont pas fermés ;
- le package exact a passé les gates techniques et la décision de publication est enregistrée séparément.
