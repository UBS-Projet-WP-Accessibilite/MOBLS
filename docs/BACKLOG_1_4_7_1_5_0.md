# Backlog - A11y Widget apres 1.4.6

Date de cadrage: 2026-05-28

Ce backlog part de la version `1.4.6` livree et recettee en Local WP.

## Point de depart

La version `1.4.6` est consideree comme figee. Son ZIP de livraison ne doit plus etre modifie.

Etat actuel:

- widget public fonctionnel dans Local WP;
- panneau plus lisible, avec resume actif, compteurs et bloc `Demarrer avec`;
- parcours clavier renforce;
- page admin `Audit et suivi`;
- retours utilisateurs administres cote WordPress;
- separation documentee avec `RGAA_Audit`.

Regle de produit a conserver:

> Le widget aide l'utilisateur et l'administrateur du module. `RGAA_Audit` reste la source de verite pour l'audit, les criteres, les preuves, les anomalies et la conformite.

## Clarification: deploiement

Dans ce projet, "deployer" ne veut pas forcement dire publier l'extension sur internet ou dans le repertoire officiel WordPress.

Cela peut vouloir dire:

- installer le ZIP sur un site WordPress local;
- installer le ZIP sur une preproduction privee;
- installer le ZIP sur un site de production;
- publier plus tard l'extension dans un canal de distribution, si c'est decide.

Une preproduction est un site de test proche de la production, souvent prive, utilise pour verifier l'extension avant de toucher au vrai site public.

## Strategie de versions

### Version 1.4.7

Objectif: consolider la version livree avec des ameliorations courtes, peu risquees et faciles a recette.

Nature: release mineure de durcissement.

### Version 1.5.0

Objectif: franchir un palier produit, avec des fonctions plus visibles ou des contrats d'integration plus structures.

Nature: release fonctionnelle plus ambitieuse.

## Priorites 1.4.7

### P0 - Recette cible et robustesse de livraison

Statut: a faire quand une cible reelle existe.

Objectif:

- valider le comportement sur une vraie preproduction ou un vrai site client;
- detecter les conflits de theme, cache, plugins ou securite WordPress;
- documenter les ecarts par environnement.

Travaux:

- remplir `CHECKLIST_RECETTE_CLIENT.md` sur la cible;
- noter les versions WordPress, PHP, theme et plugins actifs;
- verifier front, admin, assets, clavier, audio et lien `RGAA_Audit`;
- ajouter un compte rendu de recette cible dans `_artifacts`.

Definition of done:

- checklist cible remplie;
- decision go/no-go explicite;
- aucun correctif non trace dans le ZIP fige `1.4.6`.

### P1 - Carte d'etat d'integration RGAA_Audit

Statut: implemente dans la branche source `1.5.0-dev`.

Objectif:

- rendre le combo plus lisible dans l'administration;
- montrer si `RGAA_Audit` est detecte;
- garder le widget hors du perimetre d'audit.

Travaux:

- ajouter une carte admin "Integration RGAA_Audit";
- afficher: detecte / non detecte, lien admin, version si disponible;
- expliquer que les criteres et preuves restent dans `RGAA_Audit`;
- ajouter un filtre WordPress pour personnaliser l'URL admin de `RGAA_Audit`.

Hors perimetre:

- pas de grille RGAA dans le widget;
- pas de creation automatique d'anomalie;
- pas de calcul de conformite.

Definition of done:

- carte visible dans `Audit et suivi`;
- wording prudent;
- tests statiques sur les formulations a risque.

### P1 - Retours utilisateurs: workflow admin plus net

Statut: implemente dans la branche source `1.5.0-dev`.

Objectif:

- rendre les retours plus exploitables sans les transformer automatiquement en audit.

Travaux:

- ajouter une vue detaillee par retour;
- ajouter action rapide: marquer vu, a traiter, traite, archive;
- ajouter champ note interne admin;
- ajouter lien manuel "ouvrir dans RGAA_Audit" si une URL est configuree;
- ameliorer export CSV avec colonnes stables.

Hors perimetre:

- pas de synchronisation automatique avec les anomalies RGAA;
- pas de donnees personnelles inutiles.

Definition of done:

- traitement d'un retour complet possible depuis l'admin;
- nonce et capability checks conserves;
- export CSV teste contre injection de formules.

### P1 - Presets utilisateur plus previsibles

Statut: implemente dans la branche source `1.5.0-dev`.

Objectif:

- rendre les profils plus clairs et plus proches des attentes utilisateur.

Travaux:

- documenter les effets exacts de chaque profil;
- ajouter un etat "dernier profil applique";
- permettre de desactiver seulement le dernier profil;
- stabiliser les compteurs lorsque plusieurs reglages se recouvrent;
- revoir les libelles courts sur mobile.

Implementation 1.5.0-dev:

- l'etat actif d'un profil depend des reglages effectivement actifs, pas seulement du dernier profil stocke;
- un profil modifie manuellement peut apparaitre en etat partiel;
- appliquer un nouveau profil retire les reglages propres au profil precedent avant d'activer le nouveau;
- `Desactiver ce profil` cible le profil courant ou dernier profil applique, sans lancer le reset global;
- le reset global efface aussi le profil memorise;
- les retours utilisateurs n'envoient plus un profil simplement memorise si ses reglages ne sont plus actifs.

Definition of done:

- un utilisateur comprend ce que le profil change;
- les compteurs restent coherents;
- reset partiel et reset global ne se confondent pas.

### P2 - Import/export de configuration admin

Statut: implemente dans la branche source `1.5.0-dev`.

Objectif:

- faciliter la reproduction d'une configuration entre local, preproduction et production.

Travaux:

- exporter les options publiques du widget en JSON;
- importer un JSON valide avec confirmation admin;
- valider schema, version et types;
- exclure les retours utilisateurs de l'export par defaut.

Implementation 1.5.0-dev:

- export JSON signe par nonce depuis `Accessibilite > Reglages du widget`;
- import par collage du JSON exporte, avec schema `mobls/a11y-widget-configuration` et version de schema;
- allowlist centralisee des options importables: affichage des fonctionnalites, ordre, sous-ordre, logo, taille du logo, mode d'arriere-plan, guide de lecture, theme visuel, profils de confort, declaration synthetique, collecte feedback et retention;
- exclusion explicite des retours utilisateurs, notes de retour, notes internes d'audit et donnees detaillees `RGAA_Audit`;
- preservation des notes internes d'audit deja presentes lors de l'import.

Definition of done:

- export/import teste sur Local WP;
- erreurs d'import lisibles;
- aucun ecrasement silencieux.

### P2 - Observabilite locale sans tracking externe

Statut: implemente dans la branche source `1.5.0-dev`.

Objectif:

- aider l'administrateur a comprendre si le widget est visible et utilisable, sans analytics tiers.

Travaux:

- ajouter un mode diagnostic admin;
- verifier les assets charges;
- afficher les options actives;
- signaler les conflits evidents de configuration;
- garder toute donnee cote WordPress/local, sans appel externe.

Implementation 1.5.0-dev:

- sous-menu `Accessibilite > Sante du widget`;
- rapport local en lecture seule: assets plugin, nombre de fonctionnalites visibles, mode d'arriere-plan, injection automatique, feedback, declaration et liaison `RGAA_Audit`;
- resume global `OK`, `A surveiller` ou `Action requise`;
- actions conseillees uniquement pour les alertes et erreurs;
- aucune telemetrie et aucune lecture des criteres, preuves ou anomalies `RGAA_Audit`.

Definition of done:

- diagnostic lisible;
- aucune collecte utilisateur sans consentement;
- aucun service externe ajoute.

### P2 - Qualite responsive et densite du panneau

Statut: implemente dans la branche source `1.5.0-dev`.

Objectif:

- continuer a rapprocher l'ergonomie du niveau "application pro".

Travaux:

- verifier les hauteurs courtes;
- reduire les zones encore trop hautes;
- stabiliser les tooltips et libelles masques;
- tester 320, 360, 390, 768 et desktop;
- verifier que les boutons restent atteignables au clavier.

Definition of done:

- pas de debordement horizontal;
- premiere action visible rapidement;
- interactions clavier stables.

Implementation 1.5.0-dev:

- densification du header, de la recherche, du resume actif et des espacements sur mobile;
- passage de `Demarrer avec` en rangee horizontale defilante sur largeur <= 360 px ou hauteur <= 540 px;
- conservation du scroll interne du panneau avec `overscroll-behavior`;
- utilisation de `100dvh` quand disponible pour mieux respecter les viewports mobiles dynamiques;
- alignement mobile des infobulles d'icones dans les limites du panneau;
- verification navigateur sur Local WP a 320x568, 360x640, 390x520, 768x720 et 1280x720.

## Candidats 1.5.0

### A - Contrat de lecture seule avec RGAA_Audit

Objectif:

- afficher une synthese fiable issue de `RGAA_Audit`, sans deplacer l'audit dans le widget.

Travaux possibles:

- definir un endpoint ou filtre de synthese cote `RGAA_Audit`;
- lire statut, date, perimetre, taux, rapport et responsable;
- afficher seulement les champs publies ou valides;
- documenter le contrat.

Risques:

- confusion produit si le widget parait "faire l'audit";
- dependance forte a `RGAA_Audit`;
- donnees incompletes ou non validees.

Condition d'entree:

- contrat clair cote `RGAA_Audit`;
- validation humaine obligatoire des donnees exposees.

### B - Bibliotheque de profils configurables

Statut: implemente dans la branche source `1.5.0-dev`.

Objectif:

- permettre a l'administrateur de creer ou ajuster des profils de confort.

Travaux possibles:

- UI admin de composition de profil;
- choix de reglages inclus;
- ordre d'affichage;
- preview;
- import/export.

Risques:

- complexite admin;
- profils incoherents;
- augmentation du besoin de recette.

Implementation 1.5.0-dev:

- sous-menu `Accessibilite > Profils de confort`;
- activation/desactivation des profils rapides existants;
- personnalisation du libelle et de l'aide courte de chaque profil;
- composition controlee a partir des reglages connus du widget;
- exposition front uniquement des profils actifs;
- validation backend des profils envoyes dans les retours selon les profils actifs;
- inclusion des profils dans l'import/export de configuration, sans retours utilisateurs ni donnees detaillees `RGAA_Audit`.

### C - Assistant de configuration admin

Statut: implemente dans la branche source `1.5.0-dev`.

Objectif:

- aider un administrateur a configurer le widget sans parcourir toutes les options.

Travaux possibles:

- parcours guide en plusieurs etapes;
- choix du mode modal/interactif;
- choix des fonctions visibles;
- configuration declaration et RGAA_Audit;
- recapitulatif avant enregistrement.

Risques:

- doublon avec les reglages existants;
- besoin de bien gerer les retours arriere.

Implementation 1.5.0-dev:

- sous-menu `Accessibilite > Assistant de configuration`;
- parcours en quatre blocs: mode d'ouverture, perimetre visible, declaration/retours, recapitulatif;
- sauvegarde via `admin-post` dedie avec nonce et capacite `manage_options`;
- scenarios de perimetre: conserver l'actuel, complet, usage courant, lecture et apprentissage;
- conservation des notes internes d'audit et affichage de `RGAA_Audit` comme statut/lien uniquement;
- aucun critere, preuve, anomalie ou rapport `RGAA_Audit` lu par l'assistant.

### D - Theme et design system plus industrialises

Statut: premiere passe legere implementee dans la branche source `1.5.0-dev`.

Objectif:

- renforcer la coherence visuelle entre admin et front.

Travaux possibles:

- tokens de design documentes;
- variantes contrastees;
- meilleur support themes WordPress;
- audit des couleurs;
- composants admin plus homogenes.

Risques:

- regressions CSS sur themes tiers;
- charge de recette responsive.

Implementation 1.5.0-dev:

- creation de `DESIGN.md` pour documenter l'intention professionnelle, les decisions a preserver et la frontiere avec `RGAA_Audit`;
- ajout de tokens semantiques front pour l'accent MOBLS, les surfaces actives, le focus et les statuts;
- ajout de tokens semantiques admin pour les etats ok, information, warning et erreur, en conservant l'esprit WordPress;
- remplacement de couleurs dupliquees par des variables equivalentes, sans refonte visuelle.

## Dette technique a surveiller

- `a11y-widget.php`, `includes/admin-settings.php` et `assets/widget.js` sont volumineux.
- Les tests statiques compensent une partie du risque, mais une decoupe progressive serait utile.
- Les comportements front sensibles doivent rester couverts par tests navigateur.
- Le vocabulaire produit doit rester sous controle pour eviter les promesses de conformite.

## Ordre recommande

1. Recette cible si un site preproduction existe.
2. Carte d'etat `RGAA_Audit` - fait.
3. Workflow admin des retours utilisateurs - fait.
4. Presets utilisateur plus previsibles - fait.
5. Import/export de configuration - fait.
6. Diagnostic admin local - fait.
7. Qualite responsive et densite du panneau - fait.
8. Assistant de configuration admin - fait.
9. Bibliotheque de profils configurables - fait.
10. Design system leger front/admin - fait.
11. Choix du prochain chantier `1.5.0`.

## Decision proposee

Continuer `1.5.0` avec un dernier chantier lourd seulement si necessaire:

1. recette cible sur un site preproduction reel;
2. contrat de lecture seule plus pousse avec `RGAA_Audit`, uniquement si l'app compagnon expose un contrat stable;
3. design system plus pousse seulement apres validation explicite d'une evolution visuelle.

Ces sujets restent utiles, mais ils augmentent la charge de recette. La frontiere avec `RGAA_Audit` doit rester stable.
