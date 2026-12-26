# Archive — audit WordPress.org du candidat 1.6.0

Ce document conserve l'état historique du ZIP 1.6.0, qui reste immuable comme base d'upgrade. Il ne s'applique pas au candidat courant 1.7.0 : consulter [`QA_RELEASE_1.7.0.md`](QA_RELEASE_1.7.0.md) et [`WORDPRESS_ORG_RELEASE_1.7.0.md`](WORDPRESS_ORG_RELEASE_1.7.0.md).

Date de l'audit : 13 juillet 2026  
Artefact audité : `dist/a11y-widget-1.6.0.zip`  
Taille : 1 347 817 octets  
SHA-256 constaté : `f523d6b940c1a0907fb76705e03ae6319fd2ef804ecca899c21a5997d91ca2d5`

## Verdict

**NO-GO pour la publication du ZIP 1.6.0 actuel.**

Ce verdict ne remet pas en cause les contrôles réussis sur le SHA exact : package reproductible, G0/G1 locaux, WordPress 7/PHP 8.3 avec thème bloc et WordPress 6.6/PHP 8.1 avec thème classique sous Chromium, Firefox et WebKit. Le zoom Chromium natif automatisé passe aussi à 200 % et 400 %. Plugin Check officiel 2.0.0 a été rejoué sur ce SHA, avec les catégories `general`, `plugin_repo`, `security`, `performance` et `accessibility`, les types `error` et `warning`, puis le résultat `Checks complete. No errors found.` et aucun finding `FILE`. Le dataset `bramstein/hyphenation-patterns`/LGPL reste absent du code distribué. `THIRD_PARTY_LICENSES.txt` ne couvre que Lucide/ISC et Feather/MIT et pointe vers la source officielle Lucide `main/LICENSE`. Il reste uniquement deux catégories de blocage :

1. Le manifeste `dist/QA-MANIFEST-1.6.0.md` classe encore G4 en **MANUEL NO-GO** : zoom et Forced Colors passent techniquement mais demandent encore une observation humaine ; NVDA + Firefox est INFRA faute de journal et VoiceOver + Safari est INFRA faute de Mac réel. Le gate de publication exige cinq résultats humains PASS et une décision signée GO liée au SHA-256 exact.
2. Les contrôles humains et WordPress.org/SVN restent ouverts : droits sur les actifs et le nom, slug attribué, compte committers, canal stable canonique, historique et tag SVN.

Toute correction du contenu impose un nouveau ZIP, une nouvelle empreinte et une nouvelle exécution des gates. Le présent document n'autorise aucune publication.

## Périmètre et preuves locales

- Le nouveau ZIP contient `a11y-widget/THIRD_PARTY_LICENSES.txt`, limité à Lucide/ISC et Feather/MIT avec texte des notices et lien vers la licence officielle amont.
- Aucun marqueur `bramstein`, `hyphenation-patterns`, `LGPL` ni table de motifs Hypher n'a été trouvé dans les fichiers texte distribués du ZIP. L'export de compatibilité `FRENCH_HYPHENATION_DATA` ne contient plus que l'identifiant de stratégie et la longueur maximale, sans donnée linguistique tierce.
- Le ZIP contient une seule racine `a11y-widget/`, sans dépendances de développement, exécutable, archive imbriquée ni bibliothèque WordPress dupliquée repérée.
- Le fichier `.sha256` concorde avec l'empreinte recalculée.
- Les anciens SHA-256 `5efc9899f56b899d1e3669a472c1e5222a32a2bab7f803be64fa72e80ebb0a85`, `21012f8350444b773dda987a3707949ee4a24318f391b4d385e01f4ee994b12c`, `4eb59bfc937f2dd837b71821718cd62e24b28c21a48ce505ea664ebf98908041`, ainsi que le candidat intermédiaire dont le SHA commence par `f1ef`, sont obsolètes et ne doivent être ni diffusés ni déposés.
- L'arborescence fournie n'est ni un checkout SVN (`.svn` absent), ni un dépôt Git local exploitable pour vérifier l'historique.
- L'audit statique ne remplace pas la vérification humaine des droits, du compte WordPress.org, du slug attribué, de l'historique SVN ou du comportement sur une installation publique.

## Revue des 18 guidelines

| # | Statut | Constat |
|---:|:---:|---|
| 1 | **PASS** | Le header principal est correct (`License: GPL-2.0-or-later`, URI GNU) et le readme annonce `GPLv2 or later`. Le dataset LGPL n'est plus distribué. `THIRD_PARTY_LICENSES.txt` couvre Lucide sous ISC et les icônes héritées de Feather sous MIT, reproduit les notices et renvoie à la licence officielle amont. Ces licences sont GPL-compatibles. Plugin Check officiel 2.0.0 ne relève aucune erreur ni aucun avertissement sélectionné sur le SHA exact. |
| 2 | **À VÉRIFIER** | Aucun actif manifestement interdit n'a été trouvé, mais la responsabilité de redistribution exige encore une validation humaine des droits sur les logos MOBLS, chaque chemin d'icône et les autres contenus. L'absence d'historique local empêche aussi de vérifier une éventuelle réintroduction de code précédemment refusé. |
| 3 | **À VÉRIFIER** | Localement, header, readme et artefact ciblent 1.6.0. Il faut vérifier dans le compte/SVN que WordPress.org est le canal stable canonique, que `tags/1.6.0` existe et qu'aucune diffusion externe activement maintenue n'est en avance. Aucun mécanisme de self-update externe n'a été trouvé. |
| 4 | **PASS** | PHP, JS et CSS sont lisibles ; pas d'obfuscation, `eval` ou chaîne `base64_decode`. Le bundle `widget-core.js` est accompagné de sa source map et les modules JS lisibles sont inclus. |
| 5 | **PASS** | Aucun contrôle de licence, paiement, quota artificiel, expiration fonctionnelle ou écran verrouillé n'a été trouvé. La purge de retours expirés relève de la conservation de données, pas d'un trialware. |
| 6 | **PASS** | Aucun SaaS ni service distant de validation de licence. L'intégration `RGAA_Audit` est locale, facultative et en lecture seule. |
| 7 | **PASS** | Aucun appel de télémétrie/analytics externe trouvé. Les préférences restent dans le navigateur. Le feedback est désactivé par défaut, exige activation administrateur et consentement explicite du visiteur, puis poste vers `admin-ajax.php` du même site ; le readme décrit les données stockées localement. |
| 8 | **PASS** | Scripts, styles et modules dynamiques sont construits depuis `A11Y_WIDGET_URL` et empaquetés localement. Aucun CDN exécutable, iframe distante, téléchargement/exécution de code ou self-update externe trouvé. |
| 9 | **PASS** | Aucun comportement illégal, trompeur ou offensant repéré. Le readme dit explicitement que le widget ne certifie ni ne garantit la conformité WCAG/RGAA. |
| 10 | **PASS** | Aucun backlink, lien « Powered by » ou crédit externe forcé. La carte de crédits affiche des noms, sans conditionner une fonctionnalité à un lien. |
| 11 | **PASS** | Pas de hook `admin_notices` global, d'overlay d'administration ou d'iframe. Les messages trouvés sont sur les pages du plugin et les succès sont dismissibles ; les assets admin sont limités aux hooks contenant `a11y-widget`. |
| 12 | **PASS** | `readme.txt` contient exactement cinq tags pertinents, sans bourrage de mots-clés, lien affilié ou concurrent. `Stable tag: 1.6.0`. |
| 13 | **PASS** | Aucune copie locale de jQuery, React, Backbone, Underscore, PHPMailer, SimplePie, Moment, CodeMirror ou autre bibliothèque WordPress connue n'est incluse. Les assets propres n'ont aucune dépendance core dupliquée. |
| 14 | **À VÉRIFIER** | Aucun checkout/historique SVN n'est disponible. Vérifier humainement que SVN ne sert qu'aux releases, sans commits de debug ni développement intermédiaire. Le ZIP ne contient ni `var_dump`, `error_log` ni `console.log` de debug repéré. |
| 15 | **À VÉRIFIER** | Les marqueurs locaux concordent : header, constante, readme, changelog, package et nom d'artefact sont en 1.6.0. Reste à confirmer que le tag SVN `1.6.0` est inédit et que chaque changement fonctionnel publié a son propre numéro. |
| 16 | **PASS** | Le paquet contient l'implémentation complète ; package reproductible, G0/G1 locaux, matrice WordPress 6.6/7.0 sous Chromium/Firefox/WebKit et Plugin Check officiel 2.0.0 sont PASS sur ce candidat exact. Ce PASS de complétude n'annule pas le NO-GO G4. |
| 17 | **À VÉRIFIER** | Le nom du header et celui du readme correspondent : « MOBLS A11Y Widget — Personnalisation et confort de lecture ». Le slug technique visé est `a11y-widget`, conforme en forme (minuscules, tiret, 11 caractères). Au 11 juillet 2026, l'URL publique `/plugins/a11y-widget/` redirige vers la recherche et aucune fiche correspondante n'apparaît, mais cela ne prouve ni disponibilité ni réservation : confirmer dans le compte la propriété/autorisation sur « MOBLS », l'attribution officielle du slug et le nom approuvé par WordPress.org. |
| 18 | **PASS** | Point informatif accepté : WordPress.org conserve le droit de modifier ses règles, refuser/retirer le plugin ou révoquer l'accès. Aucun contrôle de code supplémentaire ne peut garantir ce point. |

## Contrôles humains et compte/SVN obligatoires

Avant tout dépôt, obtenir et archiver les preuves suivantes :

- décision G4 signée GO pour le SHA-256 exact du candidat finalement retenu ;
- inventaire des composants et actifs tiers, version/source exacte, licence exacte et notices complètes ;
- droit de redistribution des cinq SVG/logo et droit d'utiliser le nom MOBLS ;
- compte WordPress.org en règle, identité des committers et accès SVN confirmés ;
- slug **attribué** par WordPress.org (ne pas présumer que `a11y-widget` sera accepté parce que le dossier local porte ce nom) ;
- absence de version externe plus récente que la version stable WordPress.org ;
- état SVN propre, absence préalable de `tags/1.6.0`, et cohérence de `trunk/readme.txt`, `trunk/a11y-widget.php` et `tags/1.6.0` ;
- contrôle final de la page générée après propagation : version, changelog, exigences WordPress/PHP, tags et téléchargement installable.

## Procédure de diffusion sans altérer le ZIP

Cette procédure est documentaire. Ne pas l'exécuter tant que les NO-GO ne sont pas levés. Elle ne publie rien et ne prévoit aucun contact avec l'équipe WordPress.org.

### 1. Geler l'artefact

1. Placer le ZIP final et son fichier `.sha256` dans un emplacement en lecture seule.
2. Recalculer SHA-256 et comparer la valeur caractère par caractère.
3. Noter taille, empreinte, date, décision G4 et responsable de release.
4. Ne jamais ouvrir puis réenregistrer l'archive, modifier un fichier dedans ou la recompresser. Si le contenu doit changer, produire un nouveau candidat et reprendre tous les gates.

### 2. Diffusion privée

1. Copier le fichier ZIP en mode binaire avec un outil de copie de fichiers (`Copy-Item`, stockage d'objets ou transfert équivalent), sans extraction/recompression.
2. Copier aussi le fichier `.sha256` et le manifeste QA autorisé à la diffusion.
3. Recalculer SHA-256 sur la copie de destination ; refuser la diffusion si taille ou empreinte diffère.
4. Distribuer le lien vers cette copie immuable. Ne pas créer un « nouveau ZIP » depuis le dossier de build.

### 3. Préparer le dépôt SVN WordPress.org

Le dépôt SVN reçoit les **fichiers extraits**, pas le ZIP. L'extraction lit l'archive sans la modifier.

1. Après attribution du slug et des accès, checkout du dépôt officiel dans un dossier de travail séparé.
2. Vérifier `svn info`, l'URL officielle, le slug et `svn status`; arrêter en cas de modification inattendue.
3. Extraire une copie de travail du ZIP gelé dans un répertoire temporaire. Vérifier qu'elle contient uniquement la racine `a11y-widget/`, tous les fichiers du manifeste attendu et `THIRD_PARTY_LICENSES.txt`.
4. Comparer chaque fichier extrait au manifeste/ZIP, puis copier **le contenu** de `a11y-widget/` dans `trunk/`. Ne jamais copier le ZIP dans `trunk/` ou `tags/`.
5. Supprimer explicitement de `trunk/`, via SVN, les anciens fichiers qui ne font plus partie de la release ; ajouter les nouveaux avec `svn add`. Examiner intégralement `svn status` et `svn diff`.
6. Vérifier dans `trunk/` : `Version: 1.6.0`, `Stable tag: 1.6.0`, headers de licence, readme, changelog et absence de fichiers de développement.
7. Vérifier que `tags/1.6.0` n'existe pas. Créer le tag SVN à partir du `trunk/` préparé, sans reconstruire ni recompresser l'artefact. Contrôler que `trunk/` et `tags/1.6.0` contiennent les mêmes fichiers de release.
8. Faire une revue humaine finale de `svn status`, `svn diff --summarize` et du contenu du tag. Un commit de release doit être atomique, intentionnel et porter le numéro 1.6.0.
9. **Point d'arrêt de ce document : ne pas exécuter `svn commit`, ne pas téléverser et ne pas contacter WordPress.org.** Le commit ne pourra être autorisé qu'après levée des NO-GO et validation explicite du responsable de publication.

## Conditions minimales pour réexaminer le GO

- préserver dans le candidat final les mentions et notices tierces désormais distribuées, et confirmer humainement les droits/provenances des actifs ;
- générer un nouvel artefact si un octet distribué change, puis recalculer son SHA-256 ;
- terminer G4 avec preuves réelles et décision signée ;
- valider les points humains/compte/SVN ci-dessus ;
- refaire cette checklist sur le ZIP exact destiné à la diffusion.
