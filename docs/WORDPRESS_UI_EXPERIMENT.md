# Piste expérimentale — `@wordpress/ui` et `@wordpress/admin-ui`

Version de référence : 1.5.0. Note initiale rédigée pendant la stabilisation 1.4.6.

## Position actuelle

La 1.4.6 conserve une administration PHP classique. C’est volontaire : la priorité était de stabiliser le plugin, d’ajouter la personnalisation visuelle et de rendre l’interface plus cohérente avec WordPress 7.0 sans introduire une chaîne de build.

## Ce que l’on gagnerait

### Cohérence avec le design system WordPress

`@wordpress/ui` fournit des composants React construits sur des tokens de design : couleurs, espacements, typographie et thème. Pour un écran de réglages moderne, cela permettrait de sortir progressivement des CSS maison et de se rapprocher des interfaces Gutenberg / Site Editor.

### Meilleure structure d’application

`@wordpress/admin-ui` fournit des abstractions de mise en page pour des pages d’administration : page, navigation, fil d’Ariane, zones navigables. C’est intéressant si le plugin devient plus qu’un écran de réglages unique.

### Évolutivité

Un écran React permettrait plus facilement :

- des aperçus de couleurs en direct ;
- des profils d’utilisation ;
- des presets réordonnables ;
- des validations de contraste côté client ;
- des panneaux d’aide contextuelle ;
- un tableau de bord de recette / signalements.

### Meilleure base pour l’innovation

Si l’objectif pédagogique est aussi de tester des architectures WordPress modernes, `@wordpress/ui` est pertinent. Il rapproche le projet des pratiques Gutenberg, des design tokens et d’une logique composant.

## Ce que cela coûte

### Chaîne de build

Il faut introduire au minimum :

- `package.json` ;
- `@wordpress/scripts` ou une configuration Vite/webpack ;
- compilation JS/CSS ;
- artefacts buildés dans le plugin ;
- scripts de release.

### Risque de rupture

`@wordpress/ui` est expérimental. Il faut donc isoler son usage : pas de dépendance critique sans fallback, pas de migration complète tant que les composants ne sont pas validés.

### Front-end non prioritaire

Les packages `@wordpress/*` sont d’abord faits pour l’écosystème éditeur / admin. Pour le widget front, il vaut mieux conserver du JavaScript autonome et léger.

## Recommandation

Ne pas migrer toute l’administration immédiatement. Faire une expérimentation isolée.

## Phase proposée : 1.5.0-lab

Créer une page ou un onglet expérimental :

```text
Accessibilité
├── Options classiques
└── Lab interface WordPress UI
```

La page classique reste la source stable. Le lab teste une interface React avec :

- `@wordpress/ui` pour les composants bas niveau ;
- `@wordpress/admin-ui` pour la mise en page ;
- `@wordpress/components` uniquement si un composant stable est préférable ;
- sauvegarde via REST API ou Settings API ;
- fallback vers l’écran PHP.

## Fonctions à prototyper dans le lab

1. Personnalisation visuelle avec aperçu en direct.
2. Validation de contraste avant sauvegarde.
3. Organisation des fonctionnalités par profils.
4. Aide contextuelle sur ce que le widget fait / ne fait pas.
5. Tableau de bord de recette : tests à faire, tests faits, anomalies ouvertes.

## Garde-fous

- Ne pas charger React sur le front public pour cette expérimentation.
- Ne pas casser l’écran PHP existant.
- Ne pas supprimer les tests statiques actuels.
- Documenter chaque composant expérimental.
- Versionner le lab séparément dans les release notes.
