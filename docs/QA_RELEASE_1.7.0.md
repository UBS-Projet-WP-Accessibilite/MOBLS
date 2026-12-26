# État de release — candidat 1.7.0

Date de consolidation : 14 juillet 2026  
Artefact exact : `dist/a11y-widget-1.7.0.zip`  
SHA-256 : `1aa3f176896977c8a396efc77c37a9e8b12b7da194a443197f04354e82cff273`  
Taille : 1 681 275 octets

## Verdict actuel

**NO-GO humain, candidat automatisé validé.**

Le ZIP est reproductible et tous les gates automatisés exécutés sur ce SHA sont verts. Il ne doit toutefois pas être publié tant que les cinq observations humaines G4 ne sont pas toutes signées `PASS` dans un unique `g4-result.json` lié à ce SHA.

## Résultats vérifiés

- G0 : syntaxe PHP/JS, tests Node et PHPUnit — PASS.
- G1 : PHPCS/WPCS, compatibilité PHP, ESLint, Stylelint, i18n, intégrité et budget initial — PASS ; le contrôle officiel Plugin Check reste couvert par la CI.
- G2/G3 : contrats publics, migrations 1/2/3, périmètre/exemptions, profil système transactionnel, WordPress 6.6/PHP 8.1 et 7.0/PHP 8.3, thèmes bloc/classique, Chromium/Firefox/WebKit — PASS.
- Recette constructeurs : Elementor Free 4.1.4 et Beaver Builder Lite 2.10.2.2 sur WordPress 7.0.1/PHP 8.3/Chromium — PASS sur ce SHA ; détails dans [`QA_BUILDERS_1.7.0.md`](QA_BUILDERS_1.7.0.md).
- G5 : 205 058 octets non compressés au chargement initial, sous le budget de 256 000 ; aucun module lourd avant interaction — PASS.
- Zoom Chromium réellement appliqué à 200 % et 400 % sur WordPress réel — PASS technique.

## Passes humaines encore requises

1. Zoom 200 % et 400 % : observation humaine du reflow, du focus et des actions disponibles.
2. NVDA + Firefox sous Windows : annonces, parcours modal, recherche et retour du focus.
3. VoiceOver + Safari sur macOS réel : mêmes interactions et annonce des changements d’état.
4. Windows Forced Colors avec Firefox : états, bordures, contraste système et focus.

Suivre [`QA_G4_MANUAL.md`](QA_G4_MANUAL.md) et, pour macOS, [`QA_G4_MACOS.md`](QA_G4_MACOS.md). Déposer les preuves puis exécuter `npm run release:preflight -- <repertoire-release-ready>`. Ce contrôle refusera toute preuve, version ou empreinte qui ne correspond pas exactement à ce candidat.

## Invariants de diffusion

- Le ZIP 1.6 (`f523d6b940c1a0907fb76705e03ae6319fd2ef804ecca899c21a5997d91ca2d5`) reste inchangé comme base d’upgrade.
- Aucun nouveau build n’est autorisé après l’acceptation G4.
- Le même ZIP validé est destiné au canal privé et à WordPress.org, sous réserve des contrôles de compte, de slug et de droits propres à WordPress.org.
