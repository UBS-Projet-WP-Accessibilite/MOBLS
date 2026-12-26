# Recette constructeurs de pages — MOBLS A11Y Widget 1.7.0

Date : 14 juillet 2026  
Artefact testé : `dist/a11y-widget-1.7.0.zip`  
SHA-256 : `1aa3f176896977c8a396efc77c37a9e8b12b7da194a443197f04354e82cff273`

## Environnement

- WordPress 7.0.1 sous WordPress Playground ;
- PHP 8.3 ;
- thème Twenty Twenty-Five ;
- Chromium headless ;
- installation propre et bundle recontrôlé avant chaque recette.

## Elementor Free

Version testée : 4.1.4.

- page publiée contenant un vrai document Elementor avec widgets titre et texte ;
- présence du DOM constructeur `.elementor` ;
- une seule racine `a11y-widget-root` ;
- ouverture et chargement différé du panneau ;
- recherche approximative, activation et réinitialisation ;
- assistant « Périmètre et exclusions » accessible dans l'administration ;
- aucune erreur JavaScript de page ;
- aucune violation axe-core `serious` ou `critical` sur le parcours contrôlé.

Verdict : **PASS**.

## Beaver Builder Lite

Version testée : 2.10.2.2.

- page publiée contenant un vrai layout `FLBuilder` : ligne, colonne et module Rich Text ;
- présence du DOM constructeur `.fl-builder-content` et du marqueur de contenu attendu ;
- données du layout enregistrées dans l'état publié avant activation du rendu Beaver Builder ;
- une seule racine `a11y-widget-root` ;
- ouverture et chargement différé du panneau ;
- recherche approximative, activation et réinitialisation ;
- assistant « Périmètre et exclusions » accessible dans l'administration ;
- aucune erreur JavaScript de page ;
- aucune violation axe-core `serious` ou `critical` sur le parcours contrôlé.

Verdict : **PASS**.

## Portée de l'attestation

Cette recette atteste l'intégration front et l'accès à l'assistant sur les versions et l'empreinte ci-dessus. Elle ne constitue ni une preuve de conformité du site construit ni une promesse de compatibilité avec toutes les extensions tierces des constructeurs.

