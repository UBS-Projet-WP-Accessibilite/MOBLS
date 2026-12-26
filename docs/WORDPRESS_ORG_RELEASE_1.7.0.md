# Préparation WordPress.org — candidat 1.7.0

Artefact à publier, sans le reconstruire : `dist/a11y-widget-1.7.0.zip`  
SHA-256 : `1aa3f176896977c8a396efc77c37a9e8b12b7da194a443197f04354e82cff273`

## Décision actuelle

**NO-GO.** Le candidat est prêt côté automatisation mais la publication reste bloquée par le gate humain G4. Aucun téléversement, commit SVN ou contact WordPress.org n'est autorisé sur la seule base de ce document.

## Ce qui est établi

- Le paquet contient le plugin 1.7.0, ses métadonnées, les traductions et les assets de production sans fichiers de développement.
- Le même ZIP est vérifié pour les canaux privé et WordPress.org ; sa taille est de 1 681 275 octets et son budget initial est de 205 058 octets, sous 256 000.
- Les tests réels WordPress 6.6/PHP 8.1 et 7.0/PHP 8.3 couvrent thèmes bloc/classique et Chromium/Firefox/WebKit. Les tests de contrat, migrations, périmètre, Gutenberg et i18n sont verts.
- Le workflow CI exécute l'action officielle Plugin Check ; une exécution locale de cette action ne doit pas être présentée comme acquise si elle n'est pas attachée au run CI du SHA final.
- La recette Elementor Free et Beaver Builder Lite est attestée sur le SHA final dans [`QA_BUILDERS_1.7.0.md`](QA_BUILDERS_1.7.0.md).

## Conditions de levée du NO-GO

1. Cinq résultats humains `PASS` (zoom 200 %, zoom 400 %, NVDA + Firefox, VoiceOver + Safari et Windows Forced Colors + Firefox), leurs preuves et une décision signée `GO` pour ce SHA.
2. Exécution réussie de `npm run release:preflight -- <repertoire-release-ready>` sur ces preuves, sans build intermédiaire.
3. Validation humaine des droits de redistribution des actifs et du nom MOBLS, de l'accès compte/committer, du slug attribué et du canal stable WordPress.org.
4. Revue SVN finale : tag `1.7.0` inédit, contenu de `trunk/` identique au contenu extrait du ZIP, puis autorisation explicite du responsable de publication.

La déclaration interne à faire signer est disponible dans [`WORDPRESS_ORG_RIGHTS_DECLARATION.md`](WORDPRESS_ORG_RIGHTS_DECLARATION.md). Ne pas renseigner un compte générique partagé : WordPress.org exige un compte individuel par personne disposant d’un accès.

## État public constaté le 14 juillet 2026

- `https://wordpress.org/plugins/a11y-widget/` redirige vers la recherche : aucune fiche publique n’attribue actuellement ce slug.
- `https://plugins.svn.wordpress.org/a11y-widget/` répond 404 : aucun checkout SVN officiel n’est disponible.
- Le profil `mobls` répond 404. Cette valeur a été retirée de `Contributors` ; ajouter uniquement un identifiant WordPress.org réel et confirmé.
- Le dépôt de développement retrouvé est `UBS-Projet-WP-Accessibilite/MOBLS`, mais le compte GitHub actuellement authentifié n'a pas le droit d'y pousser. La CI ne peut pas être attestée tant que cet accès n'est pas accordé.

Le manifeste à compléter avec l'URL du run officiel est disponible dans [`PLUGIN_CHECK_CI_1.7.0.md`](PLUGIN_CHECK_CI_1.7.0.md).

## Procédure SVN après approbation du slug

1. Lire l’e-mail d’approbation et utiliser **le slug attribué**, sans le déduire du nom local. Si le slug n’est pas `a11y-widget`, arrêter : le domaine de traduction et les contrats doivent être arbitrés avant tout commit.
2. Installer un client SVN, puis exécuter `svn checkout https://plugins.svn.wordpress.org/<slug> <repertoire-vide>` avec le compte WordPress.org propriétaire.
3. Vérifier `svn info`, l’URL et un `svn status` propre. Confirmer que `tags/1.7.0` n’existe pas.
4. Extraire le ZIP validé sans le reconstruire. Copier **le contenu** du dossier `a11y-widget/` directement dans `trunk/`, jamais le dossier parent ni le ZIP.
5. Comparer chaque fichier de `trunk/` au ZIP et examiner intégralement `svn status` puis `svn diff`.
6. Après validation, créer `tags/1.7.0` depuis `trunk/` selon la procédure officielle. Vérifier que les deux arbres sont identiques et que `Stable tag: 1.7.0` correspond au header PHP.
7. Ajouter séparément les éventuels icônes, bannières et captures dans `/assets` à la racine du checkout SVN ; ils ne doivent pas entrer dans `trunk/` ou dans le ZIP du plugin.
8. Ne lancer `svn commit` qu’après GO G4, Plugin Check officiel, déclaration de droits signée et autorisation explicite du responsable de publication.
9. Si la confirmation de release WordPress.org est activée, un committer individuel doit confirmer la version depuis le tableau de gestion reçu par e-mail.

## Règle de diffusion

Après la dernière preuve G4, ne modifier aucun fichier inclus dans le ZIP. Le même artefact vérifié est copié pour la distribution privée et extrait pour `trunk/` puis `tags/1.7.0` dans SVN ; le ZIP lui-même n'est jamais commité dans SVN.
