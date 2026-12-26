# Rapport UX et livraison — candidat 1.9.0

Date de l’état : 18 juillet 2026.

Ce document récapitule les vagues UX intégrées depuis 1.7.0 et les preuves disponibles dans le dépôt source. Il ne vaut ni recette humaine, ni validation sur un WordPress réel, ni autorisation de publication.

## État synthétique

| Version | Lots | État du code source | Limite de livraison |
|---|---|---|---|
| 1.7.1 | 1A, 1B, 1C | Intégré et couvert par des contrats ciblés. | La recette WordPress réelle des commandes publiques reste à exécuter. |
| 1.8.0 | 2A, 2B, 2C | Intégré et couvert par des tests unitaires de shell, profils, état utilisateur et chargement différé. | L’observation humaine du premier écran, du reflow et du focus reste à exécuter. |
| 1.9.0 | 3A, 3B, 3C | Intégré, construit et couvert par les gates automatisés disponibles. | La partie humaine de 3D reste **pending** : WordPress réel, navigateurs/lecteur d’écran et décision G4. |

## 1.7.1 — continuité ESM et sauvegarde administrateur

### Lots livrés

- **1A — runtime public** : Aide, Raccourcis, placement gauche/droite et Retours/Informations sont possédés par le shell ESM nominal. Les sous-dialogues synchronisent leurs états ARIA, gèrent le focus, ferment d’abord la couche supérieure avec `Échap`, restaurent Retours à son emplacement et libèrent leurs listeners au nettoyage.
- **1B — réordonnancement et sauvegarde** : les sections, fonctionnalités et sous-fonctionnalités disposent d’actions Monter/Descendre utilisables au clavier, avec annonce de position. Une barre responsive signale les changements non enregistrés et conserve l’action principale à portée.
- **1C — contrat et recette** : les tests imposent `widget-core.js` sur le chemin nominal et refusent le chargement de `widget.js`. La recette couvre Aide, Raccourcis, placement et Retours, le focus, `Échap` et les largeurs 320/390/1440 px.

### Fichiers majeurs

- `src/js/runtime/shell-controllers.mjs`, `shell.mjs`, `feature-controller.mjs`, `runtime-context.mjs` ;
- `includes/admin-settings.php`, `assets/admin.js`, `assets/admin.css` ;
- `tests/shell.test.mjs`, `tests/static-regressions.test.js`, `tests/wordpress-real.test.mjs`, `TESTING.md`.

## 1.8.0 — première vue progressive et transactions réversibles

### Lots livrés

- **2A — premier écran et profils** : la vue initiale est allégée ; trois profils sont présentés en premier, tandis qu’un profil actif ou partiel reste visible. Une divulgation explicite donne accès aux autres profils et les libellés décrivent l’état réellement appliqué.
- **2B — état utilisateur** : profils, favoris, historique et fonctionnalités restent synchronisés. Les changements de profil et la réinitialisation globale produisent une transaction annulable ; une erreur restaure le snapshot précédent et les actions concurrentes sont neutralisées pendant l’opération.
- **2C — divulgation et résilience** : recherche et couches du shell sont coordonnées. Les sections différées exposent chargement, erreur et nouvelle tentative ; une réponse tardive ne peut plus survivre au nettoyage. Retours/Informations reste accessible dans le pied lorsqu’une section correspondante est configurée, avec un libellé adapté à la collecte disponible.

### Fichiers majeurs

- `templates/widget.php`, `includes/feature-registry/sections.php`, `assets/widget.css` ;
- `src/js/runtime/user-state.mjs`, `core-features.mjs`, `feature-controller.mjs`, `runtime-context.mjs`, `shell.mjs` ;
- `tests/user-state.test.mjs`, `tests/core-features.test.mjs`, `tests/feature-controller.test.mjs`, `tests/runtime-context.test.mjs`, `tests/shell.test.mjs`.

## 1.9.0 — onboarding et administration opérationnelle

### Lots livrés

- **3A — onboarding et aperçu** : l’activation marque une invitation locale non autoloadée sans redirection forcée. L’assistant conserve les valeurs des champs dépendants et l’action Enregistrer et prévisualiser ouvre une page authentifiée qui réutilise le renderer public à 320, 390 et 1440 px.
- **3B — panneaux, recherche et opérations sensibles** : les panneaux de réglages restent disponibles sans JavaScript puis gagnent une navigation clavier progressive. La recherche et les filtres de fonctionnalités ne modifient pas les cases. Le périmètre utilise un sélecteur de page borné et un snapshot réversible. L’import montre un diff, reste lié à l’utilisateur, expire, se consomme une seule fois et propose l’export d’une sauvegarde avant confirmation.
- **3C — retours et aide éditoriale** : les retours disposent d’une requête bornée, pagination, recherche, filtres persistants, badge de nouveaux éléments, archivage en lot et purge explicite des archives. Le panneau Gutenberg fournit uniquement des indications éditoriales locales, sélectionne le bloc concerné et ne produit ni score, ni persistance, ni statut de conformité.
- **3D — gates techniques** : les identités du candidat courant sont alignées sur 1.9.0 dans les métadonnées, les trois scripts de gate, l’exemple G4 générique et le workflow actif. Le build et le ZIP reproductible 1.9.0 ont été générés ; les documents, ZIP, checksums et preuves explicitement historiques 1.7.0 n’ont pas été modifiés.

### Fichiers majeurs

- `includes/runtime/lifecycle.php`, `includes/admin-settings.php`, `includes/admin/class-scope-assistant.php` ;
- `assets/admin.js`, `assets/admin.css`, `assets/scope-assistant.js` ;
- `src/js/editor/authoring-checks.mjs`, `authoring-sidebar.mjs`, `includes/admin/editor-authoring.php` ;
- `tests/admin-onboarding-preview.test.mjs`, `tests/admin-navigation-import.test.mjs`, `tests/scope-assistant.test.mjs`, `tests/FeedbackAdminTest.php`, `tests/authoring-checks.test.mjs`, `tests/authoring-sidebar.test.mjs` ;
- `scripts/macos-g4-preflight.mjs`, `scripts/manual-g4-gate.mjs`, `scripts/publication-preflight.mjs`, `.github/workflows/g4-release-readiness.yml`.

## Preuves automatiques exécutées sur le source 1.9.0

| Contrôle | Résultat |
|---|---|
| Tests Node ciblés des lots UX (`shell`, état utilisateur, profils, lazy runtime, onboarding, navigation/import, périmètre, aide éditoriale) | **79/79 PASS** |
| Tests ciblés des trois gates 1.9.0 | **10/10 PASS** |
| Régressions statiques | **PASS** |
| Suite Node complète, dont catalogues i18n, runtime, administration et gates de release | **PASS** |
| PHPUnit avec PHP LocalWP 8.4.4 | **27/27 PASS**, 86 assertions |
| ESLint complet | **PASS**, aucune erreur ; avertissements historiques du runtime classique conservés |
| Stylelint et PHPCS | **PASS** |
| Préflight de cohérence et syntaxe | **PASS** — 28 fichiers PHP, 92 fichiers JavaScript, version commune 1.9.0 |
| Catalogues français | **PASS** — 95 traductions ajoutées, aucun `msgstr` actif vide ou fuzzy |
| Package reproductible | **PASS** — `dist/a11y-widget-1.9.0.zip`, 1 879 867 octets, SHA-256 `eead8d94d7c9f3259cfba315f92410fcb3ef2b6e261a39c9726a75550e3f4d8a` |
| Budget initial | **PASS** — 218 973 / 256 000 octets ; runtime classique non référencé par le parcours public nominal |
| Reflow du fixture CSS | **PASS** — captures fraîches 320, 390, 768 et 1440 px, sans débordement horizontal |

Les alias `ci:g0` et `ci:g1` n’ont pas servi directement de preuve, le lanceur pnpm local refusant les dépendances dont les scripts de build ont été ignorés. Leurs constituants pertinents ont été exécutés séparément avec les runtimes du projet. Les captures visuelles proviennent du fixture CSS isolé : elles ne remplacent pas la recette du véritable template dans WordPress.

## Gates et validations encore non exécutés

1. Exécuter les parcours publics et administrateur sur un WordPress réel, notamment 320/390/1440 px, thèmes bloc et classique, focus visible, `Échap`, aperçu et retours.
2. Exécuter la recette humaine **NVDA + Firefox**. Aucun résultat lecteur d’écran n’est acquis par les tests Node.
3. Exécuter VoiceOver + Safari sur macOS réel, Forced Colors natif et les zooms manuels requis par G4.
4. Compléter le JSON G4 avec environnements, testeurs, dates et preuves réelles, puis faire passer le gate manuel sur le ZIP 1.9.0 exact.
5. Exécuter le workflow `G4 release readiness`, vérifier l’artefact `release-ready`, puis le préflight de publication. Aucun GO de publication ni dépôt WordPress.org n’est revendiqué à ce stade.

## Manifeste exact des fichiers source modifiés

Ce manifeste provient d’une comparaison SHA-256 avec l’instantané antérieur à l’implémentation. Il exclut les dépendances et les arbres générés `build/` et `dist/`.

- Racine et livraison : `.github/workflows/g4-release-readiness.yml`, `a11y-widget.php`, `package.json`, `package-lock.json`, `phpunit.xml.dist`, `readme.txt`, `RELEASE_NOTES.md`, `TESTING.md`.
- Styles et scripts administrateur : `assets/admin.css`, `assets/admin.js`, `assets/scope-assistant.css`, `assets/scope-assistant.js`, `assets/widget.css`.
- PHP et template : `includes/admin-settings.php`, `includes/admin/class-scope-assistant.php`, `includes/runtime/lifecycle.php`, `templates/widget.php`.
- Runtime public : `src/js/entry.mjs`, `src/js/groups/card-disclosure.mjs`, `src/js/groups/movement-engine.mjs`, `src/js/groups/reading.mjs`, `src/js/groups/vision.mjs`, `src/js/runtime/core-features.mjs`, `src/js/runtime/feature-controller.mjs`, `src/js/runtime/runtime-context.mjs`, `src/js/runtime/shell-controllers.mjs`, `src/js/runtime/shell.mjs`, `src/js/runtime/user-state.mjs`.
- Aide éditoriale : `src/js/editor/authoring-checks.mjs`, `src/js/editor/authoring-sidebar.mjs`.
- Internationalisation : `languages/a11y-widget.pot`, `languages/a11y-widget-fr_FR.po`, `languages/a11y-widget-fr_FR.mo`, `languages/a11y-widget-fr_FR-a11y-widget-authoring.json`, `languages/a11y-widget-fr_FR-a11y-widget-scope-assistant.json`.
- Build, gates et rapports : `scripts/build.mjs`, `scripts/macos-g4-preflight.mjs`, `scripts/manual-g4-gate.mjs`, `scripts/publication-preflight.mjs`, `docs/QA_G4_RESULT.example.json`, `docs/UX_ROADMAP_1.9.0.md`.
- Tests : `tests/admin-navigation-import.test.mjs`, `tests/admin-onboarding-preview.test.mjs`, `tests/AdminImportClaimTest.php`, `tests/authoring-checks.test.mjs`, `tests/authoring-sidebar.test.mjs`, `tests/core-features.test.mjs`, `tests/feature-controller.test.mjs`, `tests/FeedbackAdminTest.php`, `tests/macos-g4-preflight.test.mjs`, `tests/manual-g4-gate.test.mjs`, `tests/OnboardingLifecycleTest.php`, `tests/ProductionTest.php`, `tests/publication-preflight.test.mjs`, `tests/runtime-context.test.mjs`, `tests/scope-assistant.test.mjs`, `tests/shell.test.mjs`, `tests/static-regressions.test.js`, `tests/user-state.test.mjs`, `tests/visual-regressions.test.js`, `tests/wordpress-real.test.mjs`, `tests/wordpress-scope-assistant.test.mjs`.

Artefacts générés : `build/a11y-widget/`, `dist/a11y-widget-1.9.0.zip`, `dist/a11y-widget-1.9.0.zip.sha256`, `dist/performance-budget.json` et `dist/evidence/UX-1.9.0-css-fixture/`.

## Frontière de statut

Le candidat 1.9.0 dispose de son code, de ses catalogues, d’un ZIP reproductible et de preuves automatisées vertes. Il reste **pending pour les gates humains** et **non exécuté** pour WordPress réel, NVDA/Firefox et la publication. Ces états ne doivent pas être reformulés en validation humaine, conformité RGAA/WCAG, certification ou disponibilité publique.
