# Protocole de recette — Recette du widget MOBLS A11y

Version de référence : 1.9.0.

Ce document sert à tester le widget avant diffusion sur un site réel. Il ne remplace pas un audit RGAA/WCAG du site complet. Il vérifie principalement que le widget lui-même ne crée pas de régression d’usage, de conflit clavier, de conflit lecteur d’écran ou de blocage visuel.

## 1. Préparation

### Environnement minimal

- WordPress de test séparé de la production.
- Plugin MOBLS A11y installé et activé.
- Thème de test sobre, idéalement un thème natif WordPress récent.
- Navigateur desktop : Firefox et Chrome ou Chromium.
- Navigateur mobile ou émulation mobile.
- Au moins un lecteur d’écran : NVDA sous Windows ou VoiceOver sous macOS/iOS.
- Outils navigateur ouverts pour surveiller la console JavaScript.

### Réglages de départ

1. Vider le `localStorage` du navigateur pour le domaine de test.
2. Tester d’abord avec l’injection automatique du widget via `wp_footer`.
3. Tester ensuite le shortcode `[a11y_widget]` sur une page dédiée, sans obtenir deux widgets.
4. Conserver au moins une page longue, une page formulaire, une page avec images, une page avec tableaux et une page avec animations CSS.

## 2. Tests d’installation WordPress

| Test | Procédure | Résultat attendu |
|---|---|---|
| Activation | Activer le plugin dans l’admin WordPress. | Pas d’erreur fatale, pas de message PHP visible. |
| Désactivation | Désactiver puis réactiver. | Le site reste fonctionnel. |
| Chargement assets | Inspecter la page front avant ouverture, après ouverture simple, après Structure, puis après Aide, Raccourcis, placement et Retours. | `widget.css` et `widget-core.js` sont initiaux ; l’ouverture simple ne charge aucun groupe ; Structure charge uniquement son chunk et son CSS ; `widget.js` ne doit jamais être chargé par ces interactions nominales. |
| Bouton flottant | Charger une page publique. | Le bouton est visible et atteignable au clavier. |
| Admin | Ouvrir la page de réglages du widget. | Les sections, fonctionnalités, logos et modes sont configurables. |
| Import/export de configuration | Exporter la configuration JSON, réimporter le JSON exporté, puis vérifier l’admin et le front. | L’import met à jour les options reconnues sans supprimer les retours utilisateurs ni les notes internes d’audit. |
| Console | Ouvrir plusieurs pages. | Aucune erreur JS bloquante. |

### Recette 1.7 : périmètre, langues et aide éditoriale

| Test | Procédure | Résultat attendu |
|---|---|---|
| Assistant de périmètre | Prévisualiser une page publiée, sélectionner une zone au clavier puis à la souris, enregistrer une racine et plusieurs exclusions. | Aucun contenu ou template n'est réécrit ; la règle reste en attente jusqu'à Enregistrer ; le nombre de correspondances et la stabilité sont annoncés. |
| Échec fermé | Enregistrer un sélecteur custom absent puis ambigu. | Aucune transformation ne retombe sur `body` ; le widget reste utilisable. |
| Contenu dynamique | Injecter un descendant correspondant à une exclusion après le chargement. | Le marqueur géré est appliqué par lot et retiré exactement lorsque la règle disparaît, sans retirer un attribut posé par l'auteur. |
| Profil système | Ouvrir l'aperçu avec mouvement réduit ou contraste préféré, puis fermer sans confirmer et recommencer en confirmant. | L'aperçu ne mute rien ; l'application est explicite, ne remplace pas un choix vision manuel et restaure tout état antérieur en cas d'échec. |
| Langue publique | Tester `auto`, français forcé et anglais forcé sur un site français puis anglais. | Le widget est intégralement dans une seule langue, porte `lang` et `dir`, et la locale WordPress est restaurée après rendu. |
| Aides françaises | Recharger une préférence de syllabification ou braille contracté sur un document `lang="en"`. | L'aide française n'est pas réactivée automatiquement et le contenu du site n'est jamais traduit. |
| Panneau Gutenberg | Créer des blocs image, lien, titre, bouton, média, animation CSS, parallaxe et contenu intégré, puis sélectionner chaque résultat. | Les constats sont classés « Problèmes », « À vérifier » ou « Surfaces non analysables », sans score, persistance, endpoint REST ni blocage de publication. |

## 3. Tests d’ouverture, fermeture et modalité

### Mode modal

1. Ouvrir le widget au clic souris.
2. Fermer avec le bouton de fermeture.
3. Rouvrir puis fermer avec `Échap`.
4. Rouvrir puis fermer avec un clic sur l’overlay.
5. Vérifier que le focus revient au bouton lanceur.
6. Tabuler dans le panneau.
7. Vérifier que le focus ne sort pas du panneau tant qu’il est ouvert.
8. Vérifier que le contenu derrière le panneau n’est pas atteignable au clavier.
9. Fermer puis vérifier que le contenu de page redevient atteignable.

Résultat attendu : le panneau se comporte comme un vrai dialogue modal, sans piège clavier permanent et sans fuite de focus.

### Mode interactif

1. Passer le mode d’arrière-plan à `interactif` dans l’admin.
2. Ouvrir le widget.
3. Essayer de cliquer ou tabuler dans la page derrière le panneau.
4. Fermer le widget.

Résultat attendu : le comportement correspond au réglage administrateur. Le mode interactif ne doit pas appliquer l’isolation modale stricte.

## 4. Tests clavier

| Test | Procédure | Résultat attendu |
|---|---|---|
| Accès lanceur | Tabuler depuis le début de page. | Le lanceur reçoit un focus visible. |
| Ouverture clavier | Appuyer sur `Entrée` ou `Espace` sur le lanceur. | Le panneau s’ouvre. |
| Parcours interne | Utiliser `Tab` et `Shift+Tab`. | L’ordre est logique et ne saute pas d’élément. |
| Fermeture | Appuyer sur `Échap`. | Le panneau se ferme et le focus revient au lanceur. |
| Raccourcis | Ouvrir le bouton `Raccourcis clavier`, vérifier qu’il reste ouvert, tabuler dans la fenêtre, fermer par la croix puis par `Échap`, déplacer le panneau à gauche puis rouvrir les raccourcis. Tester ensuite les raccourcis uniquement panneau ouvert. | La fenêtre superposée s’adosse au bord opposé du panneau, ne se ferme pas automatiquement, piège le focus, se ferme sans quitter le panneau et aucun raccourci du widget n’agit panneau fermé. |
| Boutons internes | Activer toggles, reset, recherche, aide. | Les états changent sans perte de focus imprévisible. |
| Résumé des réglages actifs | Activer un réglage, vérifier le compteur, appliquer un profil, puis utiliser le bouton de réinitialisation contextuel. | Le compteur, les badges de catégorie, les cartes actives et le profil mémorisé se synchronisent, puis reviennent à zéro après reset. |
| Historique des réglages actifs | Activer et désactiver plusieurs réglages, ouvrir l’accordéon `Historique`, recharger la page, puis utiliser le reset global. | Les derniers changements locaux sont listés dans l’ordre récent, restent stockés uniquement dans le navigateur et sont vidés par la réinitialisation. |
| Annulation | Activer puis désactiver un réglage, utiliser `Annuler`, puis vérifier le même scénario avec une carte favorite. | Le dernier état est restauré, les cartes dupliquées restent synchronisées et le bouton redevient inactif après l’annulation. |
| Favoris | Épingler cinq réglages avec l’étoile, déplacer un favori avec les boutons Monter/Descendre, tenter d’en ajouter un sixième, retirer un favori puis le réajouter. | Le bloc Favoris apparaît en haut du panneau, reste limité à 5 réglages, conserve l’ordre personnalisé après rechargement et garde des interrupteurs synchronisés avec les cartes d’origine. |
| Recherche synonymes | Chercher `mal aux yeux`, `texte trop petit`, `je veux écouter`, `curseur invisible`, `flash`, `visionneuse braille`. | Les modules pertinents remontent même si les mots exacts du libellé ne sont pas saisis. |
| Réglages simples | Activer `Réduire les distractions`, `Mode texte seul` et `Masquer les images`. | Chaque réglage utilise un bouton standard, expose un état et applique l’effet attendu. |
| Profils rapides | Appliquer un profil, désactiver manuellement un réglage inclus, appliquer un autre profil, puis utiliser `Désactiver ce profil`. | Le profil complet est annoncé par `aria-pressed`, l’état partiel est visible sans `aria-pressed`, les compteurs ne s’additionnent pas indéfiniment et la désactivation ne se confond pas avec le reset global. |
| Déclaration et crédits | Ouvrir `Retours et informations` avec une déclaration publique configurée. | La carte `Déclaration d’accessibilité` affiche le résumé et le lien officiel. Les créatrices de l’application apparaissent dans un encadré dédié gris, séparé de la déclaration. |
| Structure de page | Activer le bouton icône `Structure de page`, utiliser `Fermer la structure de page`, puis rouvrir une catégorie. | La vue Structure s’ouvre depuis le haut du panneau, liste les repères et titres, revient explicitement au panneau principal et n’apparaît plus comme carte dans la catégorie Lecture. |
| Catégories Phase 2 | Ouvrir `Mouvement`, `Audio / vidéo`, `Profils rapides` et `Retour utilisateur`. | Les catégories ne sont pas vides : Mouvement contient la réduction des déclencheurs visuels, Audio / vidéo contient la lecture à voix haute, Profils rapides ne contient pas le formulaire de retour. |
| Accordéon des catégories | Inspecter les titres de catégories dans le DOM, puis ouvrir et refermer une catégorie active. | Les titres sont des boutons avec `aria-expanded` et `aria-controls`; aucun `role="tablist"`, `role="tab"`, `role="tabpanel"` ni `aria-selected` n’est utilisé. |


## 4 bis. Tests de l’aide et des tutoriels intégrés

| Test | Procédure | Résultat attendu |
|---|---|---|
| Ouverture | Activer le bouton d’aide du lanceur. | La fenêtre **Aide et tutoriels** s’ouvre, avec un titre annoncé et une fermeture explicite. |
| Point d’entrée | Ouvrir la fenêtre pour la première fois. | La rubrique **Prise en main** et son premier panneau sont ouverts par défaut. |
| Recherche | Saisir `lecture`, `localStorage`, puis une chaîne sans résultat dans le champ **Rechercher dans l’aide**. | Les rubriques correspondantes restent visibles, la première rubrique trouvée s’ouvre, les sous-panneaux non pertinents sont masqués et un état vide apparaît quand aucun tutoriel ne correspond. |
| Rubriques | Parcourir prise en main, choix selon le besoin, catégories du module, glossaire, clavier et raccourcis, données et limites, démo et administration. | Chaque rubrique s’ouvre et se ferme sans masquer définitivement les autres contenus ; le glossaire est disponible dans l’aide, pas dans l’en-tête. |
| Sous-panneaux | Ouvrir les panneaux internes. | Les états `aria-expanded`, `aria-hidden` et `hidden` restent cohérents. |
| Sous-dialogue modal | Ouvrir l’aide puis cliquer dans la zone du panneau visible derrière la fenêtre. | Le clic ne déclenche pas les contrôles du panneau ; le focus reste dans l’aide ou revient au bouton Aide à la fermeture. |
| Clavier | Utiliser `Tab`, `Shift+Tab`, `Entrée`, `Espace` et `Échap`. | Les contrôles sont atteignables et activables sans souris. |
| Wording | Lire les rubriques de limites. | Aucune promesse de conformité automatique, de lecteur d’écran intégré, de support braille matériel ou de protection médicale. |
| Zoom | Tester à 200 % de zoom et sur écran étroit. | Les cartes et listes restent lisibles sans perte de contenu essentielle. |
| ARIA | Inspecter les attributs `aria-controls` et `aria-labelledby`. | Chaque attribut pointe vers un identifiant existant et unique. |

## 5. Tests lecteur d’écran

À faire au minimum avec NVDA + Firefox ou VoiceOver + Safari.

| Zone | Points à vérifier |
|---|---|
| Lanceur | Nom accessible clair, rôle bouton, état compréhensible. |
| Panneau | Annonce comme dialogue ou zone équivalente, titre annoncé. |
| Fermeture | Le bouton de fermeture est nommé. |
| Sections | Les titres de sections sont navigables et cohérents. |
| Interrupteurs | Chaque action possède un nom compréhensible. |
| Recherche | Le champ est nommé, les résultats sont annoncés ou compréhensibles. |
| Reset | Le bouton ne promet pas plus que ce qu’il fait. |
| Lecture vocale | Présentée comme lecture de confort, pas comme lecteur d’écran. |
| Braille | Présenté comme démonstration visuelle Unicode, pas comme plage braille. |

Résultat attendu : le widget est utilisable avec un lecteur d’écran sans se substituer à lui.

## 6. Tests responsive et zoom

Contrat Terra T4 (source courant) :

1. À **390 px et moins**, le panneau public occupe quasi tout le viewport (`100dvh` quand supporté), avec header/footer stables.
2. Une seule fermeture principale reste évidente (header) ; la croix de pied est dépriorisée sur mobile.
3. Le scroll reste interne au contenu du panneau ; pas de scroll horizontal global.
4. À **1440 px**, le panneau redevient un panneau latéral flottant.


| Test | Procédure | Résultat attendu |
|---|---|---|
| Zoom 200 % | Zoom navigateur à 200 %. | Le panneau reste lisible, sans perte de contenu essentielle. |
| Zoom 400 % | Zoom navigateur à 400 % sur une largeur desktop. | Le contenu se réorganise comme sur une largeur CSS étroite, sans perte d’action, chevauchement ni focus masqué. |
| Mobile 320 px | Émuler un écran très étroit. | Le bouton et le panneau restent utilisables, sans scroll horizontal global ; la première catégorie reste visible dans le panneau. |
| Mobile 360 px | Émuler un écran étroit. | Le bouton et le panneau restent utilisables, les raccourcis guidés restent atteignables au clavier et la première catégorie reste visible sans scroll excessif. |
| Mobile 390 px | Émuler un écran courant de téléphone. | Le résumé actif et les profils rapides restent lisibles, et la première catégorie reste visible sans scroll excessif. |
| Petite hauteur 390 x 520 | Émuler un téléphone en paysage ou une fenêtre courte. | Le panneau garde son scroll interne et ne pousse pas les catégories hors de portée. |
| Header icône seul | À 320, 390 et 1440 px, ouvrir le panneau puis vérifier Options, Raccourcis, Aide, Structure de page et déplacement gauche/droite. | Les boutons restent nommés, atteignables au clavier et sans chevauchement ; le haut du panneau ne déborde pas. |
| Réglages avancés | Sur mobile 360 px, ouvrir Vision puis les réglages avancés de luminosité. | Les sliders et boutons −/+ restent dans la carte, sans débordement horizontal. |
| Orientation | Tester portrait et paysage. | Pas de contenu bloqué hors écran. |
| Scroll interne | Ouvrir le panneau sur une page longue. | Le scroll du panneau et celui du document ne se concurrencent pas. |
| Couleurs forcées | Activer Windows High Contrast / `forced-colors: active`. | Les contrôles, états actifs, bordures et focus restent distinguables ; les filtres visuels du widget ne neutralisent pas les couleurs système. |
| Focus non masqué | Parcourir tous les contrôles au clavier avec le pied du panneau et les vues superposées ouverts. | Le contrôle focalisé reste au moins partiellement visible et n’est pas recouvert par une barre fixe. |
| Taille des cibles | Vérifier les boutons icône et actions compactes à 320 px. | Chaque cible essentielle garde une zone activable d’au moins 24 × 24 CSS px, avec 44 × 44 px visés pour les actions principales. |

### Contrat nominal des commandes ESM

Exécuter cette passe à **320 / 390 / 1440 px** sur le candidat WordPress réel. Pour rendre **Retours et informations** visible, activer la collecte de retours ou configurer une déclaration publique avant la passe. Vider le stockage local et le journal réseau au début de chaque largeur.

| Commande | Procédure clavier | Résultat attendu |
|---|---|---|
| Assets nominaux | Charger la page, ouvrir le panneau, puis activer successivement Aide, Raccourcis, placement et Retours. | `widget-core.js` est chargé. `widget.js` ne doit jamais être chargé, avant ou après ces interactions. |
| Aide | Focaliser **Aide**, ouvrir avec `Entrée`, tabuler dans la fenêtre puis appuyer sur `Échap`. | `aria-expanded` et `aria-hidden` reflètent l’ouverture ; le focus entre dans la fenêtre ; `Échap` ferme seulement l’aide, garde le panneau ouvert et rend le focus au bouton Aide. |
| Raccourcis | Focaliser **Raccourcis**, ouvrir avec `Entrée`, parcourir les commandes puis appuyer sur `Échap`. | La fenêtre reste dans le viewport, expose son état ouvert, contient le focus et se ferme sans fermer le panneau ; le focus revient au bouton Raccourcis. |
| Placement | Focaliser le bouton de placement, l’activer, vérifier l’annonce puis recharger la page. | Le panneau change réellement de côté, l’état visuel et le message live concordent, le focus reste sur la commande et le côté choisi est restauré après rechargement. |
| Retours et informations | Ouvrir la commande rendue visible, parcourir son contenu puis appuyer sur `Échap`. | La section configurée est déplacée dans la fenêtre, le focus y entre ; `Échap` ferme seulement cette fenêtre, rend le focus au bouton Retours et restaure la section à son emplacement initial. |

Une réussite automatisée ne remplace pas l’observation humaine du focus visible, des annonces lecteur d’écran et du reflow aux trois largeurs.

## 7. Tests de persistance et réinitialisation

Contrat Terra T2 (source courant) :

1. **Désactiver les réglages actifs** (`#a11y-active-reset`) coupe les fonctionnalités actives et le preset de profil, mais conserve favoris et historique.
2. **Effacer toutes mes préférences** (`#a11y-reset`) demande confirmation, coupe les fonctionnalités actives, puis efface favoris, historique et preset de profil. Le placement gauche/droite du panneau est conservé.
3. Les deux actions restent annulables une fois via la transaction d’undo tant que le panneau reste ouvert.


1. Activer plusieurs réglages : contraste, guide de lecture, curseur, boutons, dyslexie, migraine, daltonisme, synthèse vocale si disponible.
2. Recharger la page.
3. Vérifier que les réglages attendus persistent.
4. Cliquer sur `Réinitialiser`.
5. Recharger la page.
6. Inspecter `localStorage`.

Résultat attendu : les préférences du widget sont supprimées ou revenues à leur valeur par défaut. Aucun état résiduel ne doit rester actif visuellement.

## 8. Tests par module

### Vision et contrastes

- Activer et désactiver les contrastes.
- Tester les filtres daltonisme.
- Rechercher “daltonisme” dans la recherche du widget.
- Vérifier que l’interface spécialisée du daltonisme reste disponible dans les résultats.
- Vérifier que les réglages ne masquent pas le focus clavier.

### Confort visuel / migraine

- Activer les réglages d’atténuation.
- Vérifier que les libellés ne promettent pas un soulagement médical.
- Tester la réinitialisation du module.
- Vérifier que les effets ne rendent pas le texte illisible.

### Mouvement / épilepsie

- Tester une page avec animations CSS, GIF ou vidéos si disponibles.
- Activer la réduction de déclencheurs visuels potentiels.
- Vérifier que les animations sont arrêtées ou fortement réduites.
- Vérifier que le vocabulaire reste prudent : réduction, atténuation, déclencheurs potentiels.

### Lecture

- Tester guide de lecture, sommaire, syllabification et espacement.
- Tester les styles de règle : barre, lightbox, ombre et soulignement.
- Tester les presets Dyslexie : aéré doux, aéré fort et sans motifs.
- Tester les patterns Dyslexie : graphèmes, confusions, morphèmes puis retour à aucun pattern.
- Vérifier que les espacements lettres / mots / paragraphes et la longueur de ligne restent lisibles au zoom 200 % et sur mobile.
- Vérifier que les titres détectés correspondent au réglage admin.
- Tester une page longue avec `h2`, `h3`, `h4`.
- Vérifier que la syllabification n’altère pas les champs, boutons, liens critiques ou attributs accessibles.

### État compact mobile

- Sur un écran étroit, ouvrir les cartes Daltonisme, Braille visuel et Lecture audio de confort.
- Vérifier que les réglages détaillés sont repliés dans un accordéon compact au premier affichage et que chaque résumé expose une valeur utile : intensité Daltonisme, mode Braille, mode/voix/vitesse TTS.
- Activer un réglage directement depuis son switch et vérifier que son accordéon compact s’ouvre automatiquement.
- Ouvrir puis refermer chaque accordéon au clavier et au tactile.
- Vérifier que les contrôles restent disponibles, lisibles et sans débordement une fois l’accordéon ouvert.

### Lecture vocale de confort

- Tester lecture d’une sélection courte.
- Tester lecture d’un paragraphe long.
- Tester pause / reprise / arrêt.
- Vérifier que le module ne se présente jamais comme lecteur d’écran.
- Vérifier l’absence d’erreur si le navigateur ne fournit pas de voix compatible.

### Braille visuel Unicode

- Activer le module.
- Vérifier que la description précise le caractère pédagogique / visuel.
- Vérifier que la visionneuse Braille d’exemple affiche une ligne braille, la ligne texte correspondante et se met à jour après sélection d’un texte.
- Tester `Copier`, `Agrandir` et `Détacher`, puis déplacer et fermer la fenêtre détachée au clavier/souris sans perdre le panneau.
- Vérifier que le module ne prétend pas piloter une plage braille.

### Tests visuels automatisés

- Installer Playwright si l’environnement de recette l’autorise.
- Exécuter `node tests/visual-regressions.test.js`.
- Contrôler les captures générées dans `_artifacts/a11y-widget-visual-tests` : desktop, mobile 320 px et petite hauteur 390 x 520.
- Résultat attendu : pas de débordement horizontal, le panneau reste dans le viewport, les favoris et la visionneuse braille restent visibles.

### Tests sur un vrai WordPress

Condition d’exécution : `A11Y_WORDPRESS_URL` doit pointer vers le WordPress de recette préparé. Si cette variable est absente, `npm run test:wordpress` échoue volontairement ; ce test ne doit jamais être déclaré réussi par saut silencieux.

1. Exécuter `npm run package:verify`, puis `npm run playground:prepare`.
2. Démarrer Playground avec WordPress 6.6/PHP 8.1, puis avec WordPress 7.0/PHP 8.3.
3. Préparer successivement un thème bloc (`A11Y_THEME=twentytwentyfive`) et classique (`A11Y_THEME=twentytwentyone`), définir `A11Y_WORDPRESS_URL`, puis exécuter `npm run test:wordpress` avec `A11Y_BROWSER=chromium`, `firefox`, puis `webkit`.
4. Vérifier le ZIP exact, le shortcode sans doublon, le chargement différé, les largeurs 320/390/768/1440 px, les commandes Aide/Raccourcis/placement/Retours, la réversibilité, `data-a11y-exempt` et les résultats axe-core.

### Laboratoire auteur mouvement et flash

1. Dans Gutenberg, créer une animation CSS en ligne à `200ms infinite`, un ancien élément `marquee`, une image dont l’URL finit par `.gif`, une vidéo autoplay en boucle, une bannière avec parallaxe, un embed et un bloc HTML avec `canvas`.
2. Vérifier que le panneau distingue les problèmes source, les éléments à vérifier et les surfaces non analysables. Chaque résultat doit expliquer l’indice trouvé, la correction attendue, la limite de l’analyse et permettre de sélectionner le bloc.
3. Vérifier que `200 ms` est décrit comme environ `5 cycles/s`, jamais comme une fréquence de flash mesurée. Une extension GIF doit rester un indice, pas la preuve d’une animation.
4. Vérifier que vidéo, iframe, canvas et WebGL/WebGPU n’obtiennent aucun résultat de réussite ou d’échec sur leurs pixels rendus.
5. Redimensionner l’éditeur à 320, 390, 768 et 1440 px : le panneau ne doit pas déborder horizontalement.
6. Exécuter `npm run test:authoring` avec `A11Y_WORDPRESS_URL` défini. Le test échoue volontairement sans WordPress réel.

La validation technique ne certifie pas les seuils WCAG 2.3.1, ne garantit pas l’absence de flash dangereux et ne remplace pas l’analyse du rendu final ni la revue d’un spécialiste de photosensibilité.

### Diagnostics auteur structure et reflow

1. Ajouter un titre vide, deux repères `main`, deux navigations sans libellé distinct, un contrôle HTML sans `<label>`, une classe de statut sans rôle ni `aria-live` et une balise `lang` volontairement mal formée.
2. Ajouter une largeur fixe supérieure à 320 px, `white-space: nowrap`, une cible avec une dimension sous 24 px et un élément `draggable`.
3. Vérifier que les erreurs de source déterministes restent dans « Problèmes » et que les indices dépendant du rendu restent dans « À vérifier ». Chaque résultat doit afficher preuve, correction, limite et périmètre WCAG.
4. Ajouter les cas négatifs : `lang="fr-FR"`, titre renseigné, navigations nommées, label associé, `role="status"`, largeur `100%`, cible 24 × 24 px. Ils ne doivent pas déclencher leur règle correspondante.
5. Vérifier qu’une table à layout fixe ou `overflow-x:auto` n’est jamais déclarée non conforme : les exceptions de contenu bidimensionnel exigent un contrôle du rendu.
6. Exécuter le corpus avec `node --test tests/authoring-structure-reflow.test.mjs`, puis le test Gutenberg réel avec `npm run test:authoring`.

La source des blocs ne permet pas de conclure sur le CSS du thème, le DOM et l’arbre d’accessibilité finaux, les breakpoints, les boîtes et espacements rendus, l’ordre de focus, les annonces dynamiques ou les exceptions WCAG. Ces points restent dans la recette navigateur et l’audit humain.

### Diagnostics auteur médias et graphiques

1. Ajouter une vidéo WordPress avec une piste de sous-titres déclarée, un audio, un média dont les contrôles natifs sont désactivés et un audio HTML en lecture automatique sans contrôles.
2. Ajouter un SVG informatif sans nom, un SVG décoratif explicitement masqué, un canvas sans texte de remplacement, un canvas avec fallback, une image de graphique et un bloc de graphique tiers accompagné d’un tableau.
3. Déclarer plusieurs séries uniquement par couleur, puis ajouter des libellés ou des repères non chromatiques. Vérifier que le premier cas est signalé et que le second ne l’est pas.
4. Ajouter une classe ou un attribut indiquant un tooltip au survol, puis une variante qui expose aussi un chemin de focus ou de clic.
5. Vérifier que tous les constats M7 restent dans « À vérifier » : une piste, une transcription, une table ou un nom déclaré ne prouvent jamais leur qualité ou leur équivalence.
6. Exécuter `node --test tests/authoring-media-graphics.test.mjs`, puis `npm run test:authoring` sur le WordPress réel.

Le laboratoire médias et graphiques ne décode pas les médias, ne déduit jamais le sens d’un graphique depuis ses pixels ou son code de dessin et n’observe ni scripts externes, ni arbre d’accessibilité final, ni clavier, toucher, contraste ou survol réels. Les alternatives et interactions doivent être vérifiées dans le rendu et par un audit humain.

### Espace Lecteur cohérent

1. Sur une page longue, activer successivement **Masquer les images**, **Mode texte seul** et **Réduire les distractions**.
2. Vérifier que chaque image ou vidéo non interactive masquée conserve une commande locale **Afficher le visuel masqué**, puis que cette commande révèle uniquement le média choisi.
3. Vérifier que les images-liens, icônes de boutons, canvas interactifs, formulaires et erreurs, régions de statut, tableaux, iframes, contenus éditables et branches `data-a11y-exempt` restent visibles et utilisables.
4. Placer le focus et une sélection dans un champ, activer un mode, puis contrôler que valeur, sélection, focus et ancre visible sont conservés.
5. Ajouter une image après activation, modifier une classe du site sur un média géré, puis désactiver les modes. L’image dynamique doit recevoir sa commande et la restauration ne doit pas effacer la mutation du site.
6. Exécuter `node --test tests/reader-view-browser.test.mjs`, puis `npm run test:wordpress` avec le WordPress réel.

L’Espace Lecteur ne réordonne pas le DOM, ne détermine pas qu’un visuel est décoratif et ne remplace pas l’ordre de lecture ou de focus fourni par le site. NVDA/Firefox, VoiceOver/Safari, zoom natif, thèmes multiples et observation humaine restent des gates séparés.

### Laboratoire langue et glossaire

1. Dans Gutenberg, créer un paragraphe qui développe un sigle à sa première occurrence, par exemple `Web Content Accessibility Guidelines (WCAG)`.
2. Ajouter un second paragraphe contenant une abréviation non développée, puis vérifier qu’un seul constat « À vérifier » localise sa première occurrence.
3. Vérifier qu’un élément `abbr` avec une forme développée et un lien local vers un glossaire ne produisent pas ce constat, tandis qu’un `abbr` sans forme développée reste à vérifier.
4. Vérifier que la limite du laboratoire indique qu’il ne reconnaît ni le public, ni le sens, ni la qualité d’une définition.
5. Exécuter `node --test tests/authoring-language-glossary.test.mjs`, puis `npm run test:authoring` sur le WordPress réel.

Le corpus conserve une marque en majuscules comme faux positif possible et un jargon en minuscules comme faux négatif. Le lot n’appelle aucun service, ne réécrit aucun bloc et ne fournit aucune simplification générée. La compréhension et la justesse des définitions restent des validations humaines distinctes.

En complément, `npm run test:native-zoom` contrôle un zoom Chromium réellement appliqué à 200 % et 400 % via l'API native du navigateur. Ce test exige un Chromium **headed**, un WordPress réel défini par `A11Y_WORDPRESS_URL` et un environnement autorisant le chargement d'une extension temporaire. Il vérifie que la fenêtre reste constante, que la largeur CSS et le DPR suivent le facteur de zoom et que `visualViewport.scale` reste à 1. Il ne remplace pas l'observation humaine de G4.

Sous Windows, `npm run test:native-forced-colors` exige `A11Y_WORDPRESS_URL`, `A11Y_BROWSER=firefox|chromium`, un navigateur **headed** et un thème de contraste Windows déjà actif. Le test échoue si `forced-colors: active` n'est pas exposé et n'utilise aucune émulation. `npm run test:nvda-firefox` est un harnais diagnostique qui exige NVDA réellement lancé avec un journal `A11Y_NVDA_LOG`, Firefox au premier plan et le même WordPress réel. Les changements de fenêtre ou notifications du poste peuvent rendre cette passe `INFRA`; seul un journal de session isolé et une observation humaine permettent de renseigner la fiche G4.

Le smoke HTML synthétique reste secondaire. Axe-core est un filet de détection et ne constitue jamais une preuve de conformité.

### Recette manuelle bloquante avant publication

La procédure exécutable, la matrice d'environnements et le formulaire de preuve sont décrits dans [`docs/QA_G4_MANUAL.md`](docs/QA_G4_MANUAL.md). Cette fiche doit être copiée ou renseignée pour la version candidate. Sa présence ne vaut pas exécution : tant que les observations et preuves ne sont pas complétées, le statut G4 reste **non exécuté** et ne permet pas un GO.

Le résultat final doit reprendre [`docs/QA_G4_RESULT.example.json`](docs/QA_G4_RESULT.example.json), remplacer toutes les valeurs d'exemple et référencer le ZIP exact. Les preuves sont des fichiers locaux placés relativement au JSON, avec des chemins portables utilisant `/` ; URL, chemin absolu, remontée `..`, lien symbolique, doublon et fichier absent sont refusés. Avant toute publication, exécuter `npm run release:gate -- <resultat-g4.json>`. Le gate recalcule le SHA-256 et refuse un cas absent, non PASS, sans environnement/testeur/date/preuve, ainsi qu'une décision non signée ou différente de GO. Il n'est pas inclus dans G0/G1 : produire un candidat automatisé ne vaut pas autorisation de le publier.

Après dépôt du JSON et de ses preuves dans le workspace, le workflow manuel **G4 release readiness** applique le même gate au ZIP déjà présent dans `dist/`, sans build ni reconstruction. Son artefact `release-ready` contient le ZIP, le checksum, le JSON et les fichiers de preuve validés ; il ne publie rien automatiquement.

Après téléchargement de cet artefact dans un répertoire local, exécuter `npm run release:preflight -- <repertoire-release-ready>`. Ce contrôle en lecture seule exige le ZIP `a11y-widget-1.9.0.zip`, son checksum, `g4-result.json` et `evidence/`, recalcule l'identité SHA-256 commune aux canaux privé et WordPress.org, réapplique le gate G4 et compare les preuves embarquées octet par octet. Il ne reconstruit ni ne modifie le ZIP, n'écrit aucun fichier, n'accède pas au réseau et ne publie rien ; un résumé JSON n'est émis qu'en cas de succès.

La passation macOS réelle est détaillée dans [`docs/QA_G4_MACOS.md`](docs/QA_G4_MACOS.md). Sur le Mac, `npm run g4:macos-preflight -- --url <url-wordpress> --output <environnement.json>` vérifie l'artefact, Safari, VoiceOver, `safaridriver` et la page WordPress sans activer ni piloter VoiceOver.

- NVDA + Firefox sous Windows : navigation, annonces de statut, modalité et retour du focus.
- VoiceOver + Safari sous macOS réel : ouverture, ordre de lecture, formulaires et fermeture. Une passe iOS éventuelle reste complémentaire.
- Windows Forced Colors : contrôles, bordures, états et focus, sans filtre visuel parasite.
- Zoom navigateur 200 % et 400 % : reflow, focus non masqué et absence de perte d'action.

### Curseur et boutons

- Activer curseur agrandi et boutons renforcés.
- Vérifier les effets sur les formulaires, liens, menus, cartes et boutons du thème.
- Vérifier qu’aucun élément essentiel ne devient impossible à cliquer.

## 9. Tests admin

| Réglage | Procédure | Résultat attendu |
|---|---|---|
| Masquer une fonction | Désactiver une fonction dans l’admin. | Elle disparaît du front. |
| Forcer tout afficher | Activer l’option si disponible. | Toutes les fonctions reviennent. |
| Ordre sections | Réordonner les sections. | L’ordre est conservé en front. |
| Ordre fonctions | Réordonner les fonctions. | L’ordre est conservé dans le panneau. |
| Logo lanceur | Choisir une variante. | Une seule variante active, via bouton radio. |
| Taille logo | Changer l’échelle. | Le bouton reste utilisable et non rogné. |
| Mode arrière-plan | Modal / interactif. | Le comportement front correspond au réglage. |
| Niveaux de titres | Modifier `h2,h3` vers `h2,h3,h4`. | Le sommaire suit le réglage. |
| Santé du widget | Ouvrir `Accessibilité > Santé du widget`. | La page affiche le statut global, les assets, le budget performance local, fonctionnalités visibles, mode d’arrière-plan, feedback, déclaration et liaison `RGAA_Audit`, sans appel externe ni lecture des critères d’audit. |
| Crédits | Ouvrir `Accessibilité > Crédits`, puis ouvrir `Accessibilité > Audit et suivi` et utiliser le lien vers les crédits. | La page liste les créatrices de l’application, le cadre du projet MOBLS et propose un retour vers l’audit. Le lien depuis Audit et suivi fonctionne. |
| Assistant de configuration | Ouvrir `Accessibilité > Assistant de configuration`, choisir un mode, un périmètre, la déclaration et les retours, puis enregistrer. | Les options choisies sont appliquées sans réinitialiser les notes internes d’audit ; `RGAA_Audit` reste affiché comme statut/lien de liaison uniquement. |
| Invitation d’onboarding | Activer le plugin seul, en lot puis en réseau multisite ; ouvrir ensuite l’administration avec et sans `manage_options`, puis utiliser **Configurer** et **Ignorer**. | Aucune redirection n’est forcée. Une seule invitation locale est visible aux administrateurs ; l’ignorance ou la fin de l’assistant la clôt, sans boucle sur les sites du réseau. |
| Assistant dynamique | Modifier successivement mode, périmètre, déclaration et retours ; désactiver puis réactiver déclaration et retours avant d’enregistrer. | Le récapitulatif suit immédiatement les choix. L’URL et la rétention deviennent indisponibles quand leur fonction est désactivée, mais leurs valeurs sont conservées à l’enregistrement. |
| Aperçu réel 320 / 390 / 1440 px | Dans l’assistant, utiliser **Enregistrer et prévisualiser**, puis sélectionner chaque largeur et revenir à l’assistant. | L’iframe isolée utilise le template et les assets publics du build courant avec les options sauvegardées ; aucun second markup du widget ni réglage temporaire n’est créé. |
| Profils de confort | Ouvrir `Accessibilité > Profils de confort`, modifier un libellé, décocher un profil et enregistrer. | Le panneau public reflète uniquement les profils actifs, les retours n’acceptent que ces profils et l’import/export conserve cette configuration sans données détaillées `RGAA_Audit`. |
| Audit et suivi | Ouvrir le sous-menu `Accessibilité > Audit et suivi`, renseigner statut, date et rapport. | Les données sont enregistrées sans modifier les autres réglages du widget. |
| Alignement audit | Contrôler les champs `Date de l’audit`, `Statut déclaré`, `Taux indiqué` et `Réalisé par`. | Les labels, champs et descriptions restent alignés sur desktop, puis passent proprement en deux colonnes et une colonne selon la largeur. |
| Intégration RGAA_Audit | Ouvrir `Accessibilité > Audit et suivi` avec `RGAA_Audit` actif, puis sans l’application compagnon. | La carte `Intégration RGAA_Audit` indique l’état détecté/non détecté, la version si disponible, le lien admin et rappelle que le widget ne lit pas les critères ni ne crée d’anomalie RGAA automatiquement. |
| Import/export de configuration | Ouvrir `Accessibilité > Réglages du widget`, exporter le JSON, coller ce JSON dans l’import, puis valider. | Un message de réussite indique le nombre de réglages importés. Les retours existants, notes de retour, notes internes d’audit et données détaillées `RGAA_Audit` ne sont pas inclus dans l’export. |
| Retours utilisateurs | Activer `Collecter les retours dans WordPress`, envoyer un retour depuis le widget, ouvrir `Accessibilité > Retours utilisateurs`. | Le retour apparaît côté admin avec la page, le commentaire et le contexte. |
| Détail d’un retour | Cliquer sur `Voir le détail`, changer le statut, renseigner une note interne, puis revenir à la liste. | Le statut et la note sont conservés, la note reste privée côté admin et le lien `RGAA_Audit` reste un rapprochement manuel. |
| État vide des retours | Ouvrir `Accessibilité > Retours utilisateurs` sans retour, puis avec un filtre sans résultat. | La page affiche un état vide compréhensible avec un accès au réglage de collecte. |
| Traitement des retours | Changer le statut d’un retour, filtrer par statut, exporter le filtre en CSV, régler une durée de conservation, puis supprimer ou purger les retours de test. | Chaque action est protégée et reflétée dans la liste admin. |
| Responsive retours | Réduire la largeur de l’admin ou tester à 200 % de zoom sur `Accessibilité > Retours utilisateurs`. | La table responsive reste lisible, les cellules sont libellées et les actions ne débordent pas. |
| Conservation automatique | Ouvrir `Accessibilité > Retours utilisateurs` et contrôler la ligne de conservation. | La page affiche que la purge automatique quotidienne est planifiée et indique le prochain passage. |
| Durcissement retours | Tenter deux envois publics rapprochés, exporter un commentaire commençant par `=`, et soumettre une URL de page externe via requête de test. | Le second envoi est temporisé, le CSV neutralise la formule et l’URL externe n’est pas conservée comme lien admin. |
| Design system léger | Contrôler le widget public et les pages admin après purge cache. | Les couleurs et états restent visuellement identiques, les états utilisent les tokens documentés et l’admin ne prend pas l’identité rose MOBLS. |

## 10. Recette finale 1.5.0 du 31/05/2026

Cette passe cible les derniers changements de panneau : recherche d’aide, profils rapides, action **Retours et informations**, icônes de pied de panneau, tooltips et reset global.

| Zone | Procédure validée | Résultat observé |
|---|---|---|
| Clavier | `Tab` jusqu’au lanceur, ouverture par `Entrée`, activation clavier de **Retours et informations**, fermeture par `Échap`, puis fermeture par la croix de pied. | Le lanceur est atteignable, le focus entre dans le bloc ouvert et revient au lanceur à la fermeture. |
| Noms accessibles | Inspecter les boutons **Retours et informations**, **Réinitialiser**, croix de pied et croix d’en-tête. | Les noms exposés sont explicites : `Afficher les retours et informations`, `Réinitialiser les préférences du widget`, `Fermer le panneau`. |
| Reflow / zoom | Émuler desktop, mobile 320 px et une largeur équivalente à un zoom 200 %. | Le panneau reste dans le viewport, sans scroll horizontal global ni interne. |
| Tooltips | Survoler l’icône **Retours et informations** et la croix de pied. | Les infobulles restent visibles dans le panneau et ne sont pas coupées aux bords. |
| Reset | Activer `Mode texte seul`, `Masquer les images` et `Réduire les distractions`, puis utiliser **Réinitialiser**. | Les états `aria-pressed`, les attributs `data-a11y*`, le stockage local, le résumé actif et l’historique local reviennent à zéro. |

## 11. Tests shortcode

1. Créer une page avec `[a11y_widget]`.
2. Charger la page avec l’injection automatique active.
3. Inspecter le DOM.
4. Chercher les identifiants `a11y-panel`, `a11y-overlay`, `a11y-toggle`.

Résultat attendu : une seule instance du widget est présente. Aucun doublon d’ID.

## 12. Tests avec contenu de démonstration

La démo doit contenir au minimum :

- une page longue avec plusieurs niveaux de titres ;
- une page formulaire ;
- une page avec tableaux ;
- une page avec images et alternatives variées ;
- une page avec faibles contrastes contrôlés ;
- une page avec animations CSS ;
- une page contenant des exemples volontairement problématiques, clairement signalés comme tels.

Ces contenus servent à tester le widget. Ils ne doivent pas être repris comme modèles éditoriaux sans correction.

## 13. Critères de go/no-go et blocage release

La release doit être bloquée si l’un de ces points est observé :

- impossibilité d’ouvrir ou fermer le widget au clavier ;
- focus bloqué définitivement ;
- contenu derrière le modal atteignable en mode modal ;
- doublon d’ID causé par le shortcode ;
- bouton reset laissant des états actifs visibles ;
- résumé actif, compteurs de catégorie ou profils rapides incohérents avec l’état réel ;
- catégories principales repoussées hors de portée sur une hauteur mobile courante ;
- erreur JS bloquante sur plusieurs pages ;
- vocabulaire trompeur : conformité automatique, lecteur d’écran intégré, support braille matériel, protection médicale ;
- conflit majeur avec un thème WordPress standard ;
- panneau inutilisable à 200 % ou 400 % de zoom navigateur réel, ou sur écran mobile courant ;
- recette manuelle G4 non exécutée, incomplète, sans preuve minimale, ou conclue NO-GO.

## 14. Modèle de rapport de bug

```text
Titre :
Version du plugin :
Version WordPress :
Thème :
Navigateur :
Lecteur d’écran, si utilisé :
URL ou page de test :
Réglage admin concerné :
Étapes de reproduction :
Résultat obtenu :
Résultat attendu :
Capture ou vidéo :
Console JS :
Gravité : bloquant / majeur / mineur
```
# Feedback administration checks

On the **User feedback** administration page, verify the status filters and search retain their context while opening a detail, updating a status or note, and returning to the list. With more than 20 private returns, verify the accessible pagination and the menu's bounded new-return badge. Select one or more returns with the native checkboxes (including Select all), archive them, then confirm the action ignores invalid or unavailable IDs without deleting any entry.
