# MOBLS : module d’accessibilité pour WordPress

<img src="./MOBLS.jpg" alt="MOBLS">

**Créatrices et mainteneuses (année 2025-2026) :** Amandine Bouteloup, Marie Le Bout, Noémie Masclef, Miranda Oger, Gaëlle Sing Ling

Pour favoriser l’accessibilité des sites web, Miranda Oger, Marie Le Bout, Noémie Masclef, Gaëlle Sing Ling et Amandine Bouteloup, cinq étudiantes en master édition numérique et contemporaine sont pionnières du projet “Accessibilité Numérique”, encadré par leur professeur M. Jérôme Le Gousse. Elles ont donc réussi à développer une extension wordpress, MOBLS, permettant à ses utilisateurs de personnaliser les sites web qu'ils visitent au quotidien. Avec des fonctionnalités très variées, l’extension essaye de prendre en compte tous types de handicap mais permet également un meilleur confort et personnalisation pour une adaptation à tous les utilisateurs. Concrètement, la variation de taille de police, de luminosité ou encore la gestion des contrastes à l’écran, entre autres, rend la navigation plus agréable et naturelle. La révolution de ce projet est qu’il est open source et gratuit, ce qui renforce cette mission d’accessibilité et d'équité du monde numérique.

## En bref

| | |
|---|---|
| Version | 1.9.3 |
| WordPress | 6.6 à 7.2 |
| PHP | 8.1 ou plus |
| Langues | français, anglais |
| Licence | [GPL 2.0 ou ultérieure](LICENSE) |

MOBLS ajoute un panneau de réglages sur le site. Chaque visiteur adapte la page à ses besoins :

- **Vision** : luminosité, contrastes, confort visuel, aide à la distinction des couleurs.
- **Lecture** : guide de lecture, espacements, police, structure de page, texte seul.
- **Cognitif** : réduction des distractions, glossaire.
- **Moteur** : boutons plus visibles, curseur personnalisé.
- **Mouvement et flashs** : arrêt des animations, des GIF et des vidéos automatiques.
- **Audio** : lecture à voix haute de confort.
- **Braille visuel** : démonstration en caractères Unicode.

> **Important.** MOBLS est une aide de confort. Il ne rend pas un site conforme au RGAA ou aux WCAG, et ne remplace ni un audit, ni un lecteur d’écran, ni une plage braille. Les modules « mouvement » et « confort visuel » ne sont pas des dispositifs médicaux.

## Installer

Le dossier du dépôt contient les sources. Il faut d’abord fabriquer le ZIP de l’extension :

```sh
npm ci
npm run package
```

Le ZIP est créé dans `dist/`. Dans WordPress, ouvrir **Extensions > Ajouter > Téléverser une extension**, choisir ce ZIP, puis activer MOBLS.

Le panneau apparaît alors en bas à droite de toutes les pages.

- Pour le placer à un endroit précis : shortcode `[a11y_widget]`.
- Pour retirer l’affichage automatique : `add_filter( 'a11y_widget_enable_auto', '__return_false' );`

## Régler

Le menu **Accessibilité** de l’administration permet de choisir les fonctions visibles, leur ordre, les couleurs, les profils rapides, la langue du panneau et la zone de page modifiable. L’assistant de configuration suffit pour commencer.

## Données

Les préférences restent dans le navigateur du visiteur. L’extension n’envoie rien à un service externe. Seule réserve : certaines voix de lecture du navigateur sont distantes et peuvent recevoir le texte lu. Le panneau les signale. Le formulaire de retour est facultatif et désactivé par défaut.

## Développer

Les outils demandent Node.js 20 ou plus, PHP 8.1 ou plus et Composer. Tous les contrôles tournent en local.

```sh
npm ci
composer install
npm run ci:g0   # syntaxe, tests unitaires, tests PHP
npm run ci:g1   # style, traductions, ZIP, performances, tests navigateur
```

Si PHP n’est pas dans le `PATH`, indiquer son chemin dans la variable `PHP_BINARY`.

L’extension propose aussi une API JavaScript :

- `window.A11yWidget.registerFeature('mode-nuit', fn)` : écoute un réglage.
- `window.A11yWidget.get('mode-nuit')` : lit son état.
- `window.A11yWidget.set('mode-nuit', true)` : change son état et le mémorise.

Un fichier Markdown placé dans `features/` ajoute une section sans écrire de code :

```
# Titre de ma section
- `mon-slug` **Nom lisible** : Indice/description optionnel.
- `autre-slug` **Autre fonctionnalité** : Texte d’aide.
```

## Documentation

- [Guide d’utilisation](docs/GUIDE_UTILISATION_WIDGET.md)
- [Protocole de recette](TESTING.md)
- [Limites et formulations recommandées](docs/POSITIONNEMENT_ACCESSIBILITE.md)
- [Démonstration WordPress](docs/DEMO_WORDPRESS.md)
- [Lien avec RGAA_Audit](docs/ARCHITECTURE_COMBO_RGAA_AUDIT.md)
- [Notes de version](RELEASE_NOTES.md) et [historique 1.1 à 1.5](docs/HISTORIQUE_1.1_A_1.5.md)

## Licence

Copyright (c) 2026 UBS - Projet WP-Accessibilité.

MOBLS est distribué sous licence [GPL version 2 ou ultérieure](LICENSE), comme WordPress. Les icônes gardent leur propre licence, décrite dans [THIRD_PARTY_LICENSES.txt](THIRD_PARTY_LICENSES.txt).

Avant la version 1.9.2, ce dépôt était publié sous licence MIT. Les copies déjà reçues sous licence MIT gardent cette licence.
