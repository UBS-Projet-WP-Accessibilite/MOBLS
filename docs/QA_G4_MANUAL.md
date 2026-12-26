# Recette manuelle G4 — exécution et preuves

Statut de ce document : **modèle de recette, non exécuté**.

Cette fiche prépare les contrôles manuels bloquants G4 du widget MOBLS A11y. Elle ne constate aucun résultat à elle seule et ne constitue ni un audit exhaustif, ni une preuve de conformité RGAA/WCAG du widget ou du site qui l'héberge. Les outils automatisés (tests du dépôt, axe-core, captures ou émulation) peuvent détecter certaines régressions ; ils ne remplacent pas les observations demandées ici sur des navigateurs, technologies d'assistance et réglages système réels.

## 1. Identification de la passe

À remplir avant l'exécution :

| Champ | Valeur |
|---|---|
| Référence de la passe | G4-____ |
| Version/commit exact testé | ____ |
| Nom du ZIP ou artefact testé | ____ |
| URL et page(s) de test | ____ |
| WordPress / PHP / thème | ____ |
| Date et heure | ____ |
| Testeur ou testeuse | ____ |
| Dossier ou lien vers les preuves | ____ |
| Statut initial | NON EXÉCUTÉ |

## 2. Environnements requis

Consigner les versions exactes observées dans l'interface des produits, sans écrire seulement « dernière version ».

| ID | Système et matériel | Navigateur / assistance | Réglage requis | Versions réellement testées |
|---|---|---|---|---|
| G4-Z200 | Windows ou macOS, écran desktop | Firefox, Chrome/Chromium ou Safari | zoom navigateur réel 200 % | ____ |
| G4-Z400 | Windows ou macOS, écran desktop | même navigateur que G4-Z200 | zoom navigateur réel 400 % | ____ |
| G4-NVDA | Windows desktop | NVDA + Firefox | NVDA actif, synthèse audible ou visionneuse de parole | Windows ____ / NVDA ____ / Firefox ____ |
| G4-VO | macOS | VoiceOver + Safari | VoiceOver actif | macOS ____ / VoiceOver ____ / Safari ____ |
| G4-FC | Windows desktop | Firefox et, si disponible, Chromium | Windows Forced Colors natif (thème de contraste) ; `forced-colors: active` confirmé | Windows ____ / Firefox ____ / Chromium ____ |

Le zoom doit être appliqué avec la commande de zoom du navigateur (`Ctrl/Cmd` + `+` ou menu du navigateur). Réduire artificiellement le viewport, utiliser l'émulation responsive ou modifier seulement la taille de police ne valide pas G4-Z200/G4-Z400. Pour G4-FC, utiliser **Paramètres Windows > Accessibilité > Thèmes de contraste** (ou le raccourci système disponible) ; une émulation DevTools de `forced-colors` ne suffit pas comme preuve G4.

## 3. Préconditions communes

1. Installer l'artefact candidat dans un WordPress de test distinct de la production et noter sa version/son commit.
2. Utiliser un thème WordPress représentatif et une page longue contenant au minimum titres, liens, formulaire, images, tableau et animation contrôlée.
3. Vérifier que le widget est visible, que l'injection/shortcode ne produit qu'une instance et que la console ne contient pas d'erreur bloquante au chargement.
4. Revenir au zoom 100 %, désactiver les thèmes de contraste et arrêter les lecteurs d'écran avant de constituer l'état initial.
5. Dans le widget, lancer la réinitialisation globale, recharger la page, puis supprimer les données `localStorage` du domaine. Noter toute autre préférence persistante qui ne serait pas remise à zéro.
6. Fermer les extensions ou feuilles de style personnelles susceptibles de modifier la page. Garder les versions, la résolution d'écran, l'échelle système et le thème WordPress constants pendant un cas.
7. Préparer un dossier de preuves nommé, par exemple, `G4_<version>_<date>` et utiliser les identifiants de cas dans les noms de fichiers.

## 4. Cas G4-Z200 et G4-Z400 — zoom navigateur réel

Exécuter toute la séquence à 200 %, réinitialiser, puis la répéter à 400 %. Partir d'une fenêtre desktop maximisée ; consigner sa résolution physique et l'échelle du système.

1. Régler le zoom via le navigateur et capturer l'indicateur de zoom ou le menu qui confirme 200 %/400 %.
2. Recharger la page. Sans ouvrir le widget, parcourir au clavier jusqu'au lanceur et vérifier qu'il reste visible et actionnable.
3. Ouvrir le widget au clavier. Parcourir l'en-tête, la recherche, les catégories, les cartes et le pied avec `Tab` et `Shift+Tab`.
4. Ouvrir successivement une catégorie longue, l'aide, les raccourcis et la structure de page. Faire défiler chaque vue jusqu'à sa dernière action, puis revenir au panneau principal.
5. Activer un réglage simple et un réglage détaillé ; vérifier le résumé actif, les libellés, champs, interrupteurs et boutons de réinitialisation.
6. Contrôler visuellement et au clavier le reflow : aucun texte ou contrôle essentiel tronqué, superposé ou hors d'atteinte ; pas de défilement horizontal global nécessaire pour lire une ligne ou atteindre une action ; le défilement interne reste utilisable.
7. Vérifier que chaque contrôle focalisé reste au moins partiellement visible et n'est pas masqué par un en-tête, un pied ou une vue superposée.
8. Fermer par `Échap`, vérifier le retour du focus au lanceur, rouvrir puis fermer par le bouton prévu.

Attendu : aucune perte de contenu ou fonctionnalité essentielle, navigation et actions réalisables, reflow cohérent et focus non masqué. Un défaut ne démontre pas à lui seul la non-conformité à un critère donné ; il impose cependant un NO-GO G4 s'il empêche une action, masque une information essentielle ou rend le parcours impraticable.

## 5. Cas G4-NVDA — NVDA avec Firefox

Utiliser les commandes et le mode de navigation habituels de NVDA. Ne pas déduire le résultat d'une inspection DOM seule.

1. Démarrer NVDA, puis Firefox et la page de test. Consigner le titre annoncé et l'absence ou la présence d'annonces parasites répétées.
2. Atteindre le lanceur par `Tab`, puis avec la liste/navigation des boutons. Relever son rôle, son nom et son état annoncés ; l'ouvrir avec `Entrée` ou `Espace`.
3. Relever l'annonce d'ouverture : nature du panneau/dialogue, titre et point d'entrée du focus.
4. Parcourir en mode formulaire et navigation : recherche, titres de catégories, boutons, interrupteurs, champs et pied. Vérifier que l'ordre annoncé correspond au parcours visible et qu'aucun contrôle essentiel n'est anonyme.
5. Activer/désactiver un réglage, appliquer un profil, effectuer une recherche sans résultat puis avec résultat. Relever les changements d'état et messages effectivement perceptibles sans se fier seulement à l'écran.
6. Ouvrir l'aide ou les raccourcis. Vérifier que le contenu derrière la vue modale n'entre pas dans le parcours actif et que `Échap` ramène au déclencheur attendu.
7. Fermer le panneau par `Échap`, vérifier le retour du focus au lanceur, puis répéter avec le bouton de fermeture.
8. Tester une erreur ou limite disponible (par exemple recherche sans résultat ou voix indisponible) et vérifier qu'elle reste compréhensible.

Attendu : rôles, noms, états, relations et changements utiles sont perceptibles ; l'ordre est cohérent ; aucune fuite ou perte de focus ne bloque le parcours. La « lecture vocale de confort » ne doit jamais être annoncée ou présentée comme un remplacement de NVDA.

## 6. Cas G4-VO — VoiceOver avec Safari

Exécuter sur macOS réel avec Safari. Noter si la navigation rapide est active et conserver ce réglage pendant tout le cas.

1. Démarrer VoiceOver, ouvrir Safari et la page de test, puis parcourir jusqu'au lanceur avec les commandes VoiceOver et au clavier.
2. Relever le rôle, le nom et l'état du lanceur, puis l'activer. Relever le titre/nature annoncé et la position du curseur VoiceOver à l'ouverture.
3. Parcourir le panneau dans l'ordre : recherche, catégories, cartes, contrôles détaillés et pied. Interagir avec au moins un champ, un interrupteur, un accordéon et un bouton.
4. Effectuer une recherche, activer un réglage et appliquer un profil. Vérifier que les états et résultats utiles sont perceptibles et compréhensibles.
5. Ouvrir l'aide ou les raccourcis, tenter d'atteindre le contenu arrière, fermer avec `Échap`/`VO` selon le comportement Safari, puis contrôler le retour au déclencheur.
6. Fermer le panneau et vérifier le retour au lanceur. Répéter au moyen du bouton de fermeture.

Attendu : le widget reste opérable avec VoiceOver/Safari, l'ordre de lecture est cohérent, les formulaires et changements d'état sont compréhensibles et le focus/curseur ne se perd pas. Une exécution sur iOS peut compléter la passe, mais ne remplace pas le cas macOS décrit ici sauf décision de périmètre documentée avant la recette.

## 7. Cas G4-FC — Windows Forced Colors natif

1. À zoom 100 %, activer un thème de contraste Windows natif et confirmer dans le navigateur que `forced-colors: active` s'applique. Capturer le réglage système actif et la page.
2. Parcourir au clavier le lanceur puis l'ensemble du panneau, en vérifiant à chaque étape la visibilité du focus.
3. Comparer les états repos, survol si pertinent, focus, actif/sélectionné, désactivé et erreur. Ne pas valider un état transmis par la couleur seule.
4. Ouvrir catégories, recherche, aide, raccourcis et structure de page. Contrôler textes, icônes indispensables, bordures, séparateurs, champs et boutons.
5. Activer successivement contraste, filtre visuel/daltonisme, mode texte seul et un profil. Vérifier qu'aucun filtre du widget ne neutralise les couleurs système, ne rend le texte invisible ou ne supprime l'indicateur de focus.
6. Fermer et rouvrir le panneau au clavier. Répéter au minimum dans Firefox ; consigner le résultat Chromium séparément s'il est exécuté.
7. Désactiver le thème de contraste Windows et vérifier que l'affichage normal revient sans rechargement forcé ou, si un rechargement est nécessaire, le consigner.

Attendu : contenus, contrôles, limites, états et focus essentiels restent distinguables dans les couleurs choisies par le système. L'émulation CSS ou une capture automatisée peut aider au diagnostic, mais ne valide pas ce cas natif.

## 8. Preuves minimales et formulaire de résultat

Pour chaque cas, conserver au minimum :

- la version exacte de l'environnement et l'identité de l'artefact ;
- une capture montrant le réglage réel (zoom ou thème de contraste) et une capture du panneau dans l'état le plus contraint ;
- pour NVDA/VoiceOver, des notes horodatées des annonces clés (lanceur, ouverture, état modifié, fermeture/retour du focus) ; une courte vidéo avec son ou la visionneuse de parole est préférable mais pas obligatoire si la politique de preuve l'interdit ;
- pour tout écart, étapes reproductibles, résultat obtenu/attendu et preuve visuelle ou audio quand elle n'expose aucune donnée sensible ;
- le résultat signé du cas et les réserves éventuelles.

Pour le JSON final, copier ces preuves dans un dossier voisin du fichier résultat et les référencer par des chemins relatifs utilisant `/`, par exemple `evidence/G4-VO-session.mp4`. Les URL, chemins absolus, liens symboliques et remontées `..` ne sont pas acceptés par le gate de publication.

Ne pas enregistrer de données personnelles, identifiants, voix ou contenu de production non autorisés.

| ID | Date/testeur | Environnement exact | Résultat (PASS/FAIL/BLOQUÉ/NON EXÉCUTÉ) | Observations et annonces clés | Preuves (fichiers/liens) | Anomalie |
|---|---|---|---|---|---|---|
| G4-Z200 | ____ | ____ | NON EXÉCUTÉ | ____ | ____ | ____ |
| G4-Z400 | ____ | ____ | NON EXÉCUTÉ | ____ | ____ | ____ |
| G4-NVDA | ____ | ____ | NON EXÉCUTÉ | ____ | ____ | ____ |
| G4-VO | ____ | ____ | NON EXÉCUTÉ | ____ | ____ | ____ |
| G4-FC Firefox | ____ | ____ | NON EXÉCUTÉ | ____ | ____ | ____ |
| G4-FC Chromium (complément) | ____ | ____ | NON EXÉCUTÉ | ____ | ____ | ____ |

## 9. Décision GO / NO-GO

**GO G4** uniquement si les cinq cas requis G4-Z200, G4-Z400, G4-NVDA, G4-VO et G4-FC Firefox sont PASS, leurs environnements et preuves minimales sont renseignés, et aucune anomalie bloquante ou majeure non acceptée ne subsiste.

**NO-GO G4** si un cas requis est FAIL, BLOQUÉ ou NON EXÉCUTÉ ; si la preuve minimale manque ; ou si une perte d'action/contenu essentiel, un blocage clavier, une perte de focus, une modalité défaillante, une annonce indispensable absente ou un affichage inutilisable en couleurs forcées est observé. Une dérogation produit éventuelle doit être décidée hors de cette fiche, explicitement documentée ; elle ne transforme pas un FAIL en PASS et ne vaut pas déclaration de conformité RGAA/WCAG.

| Conclusion | Valeur |
|---|---|
| Décision G4 | NON EXÉCUTÉ / GO / NO-GO |
| Anomalies bloquantes/majeures ouvertes | ____ |
| Réserves ou périmètre non couvert | ____ |
| Décision par | ____ |
| Date | ____ |
| Signature ou référence de validation | ____ |

## 10. Réinitialisation après chaque cas

1. Fermer les vues superposées et le panneau, puis utiliser la réinitialisation globale du widget.
2. Recharger la page et vérifier visuellement que résumé, profils, interrupteurs et effets sont revenus à leur état initial.
3. Supprimer le `localStorage` du domaine si le cas suivant exige un état vierge ; consigner tout état résiduel comme anomalie.
4. Revenir au zoom 100 % après G4-Z200/G4-Z400.
5. Arrêter NVDA ou VoiceOver après leur cas, sans modifier leurs préférences permanentes si cela n'est pas nécessaire.
6. Désactiver le thème de contraste Windows après G4-FC et confirmer le retour à `forced-colors: none`.
7. Fermer la session de test ou supprimer les données de démonstration/retours créés selon la politique du site de recette.

La réinitialisation prépare le cas suivant ; elle n'efface ni les captures, ni les notes, ni les anomalies associées à la passe.
