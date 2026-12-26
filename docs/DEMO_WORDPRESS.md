# WordPress de démonstration — A11y Widget MOBLS

Le plugin peut être testé dans un WordPress de démonstration peuplé avec des pages volontairement variées : page longue, images, formulaires, animations, contrastes, lecture, shortcode et contenus complexes.

Le kit de démonstration est fourni séparément du ZIP plugin afin de ne pas alourdir l’extension installable.

## Objectifs de la démo

La démo sert à vérifier :

- ouverture et fermeture du panneau ;
- comportement modal et mode interactif ;
- navigation clavier ;
- persistance et réinitialisation ;
- rendu sur pages longues ;
- rendu sur contenus animés ;
- comportement des filtres visuels ;
- lecture audio de confort ;
- guide de lecture ;
- sommaire automatique ;
- shortcode `[a11y_widget]` sans double instance ;
- wording non trompeur.

Elle ne sert pas à prouver la conformité RGAA/WCAG du site.

## Contenu recommandé

Un WordPress de test doit contenir au minimum :

1. une page d’accueil courte ;
2. une page longue structurée avec titres H2/H3/H4 ;
3. une page avec textes longs et paragraphes difficiles ;
4. une page avec tableau ;
5. une page avec formulaire ;
6. une page avec images avec et sans alternatives ;
7. une page avec contrastes et codes couleur ;
8. une page avec animations non dangereuses ;
9. une page avec le shortcode `[a11y_widget]` ;
10. un menu de navigation vers toutes les pages de test.

## Installation avec le kit de démo

Depuis le dossier du kit :

```bash
cp .env.example .env
./scripts/bootstrap-demo.sh
```

Puis ouvrir :

```text
http://localhost:8080
```

Identifiants par défaut :

```text
Utilisateur : admin
Mot de passe : admin
```

Ces identifiants sont destinés uniquement à un environnement local de démonstration.

## Réinitialiser la démo

```bash
./scripts/reset-demo.sh
./scripts/bootstrap-demo.sh
```

## Repeupler sans recréer les conteneurs

```bash
./scripts/populate-demo.sh
```

## Tests prioritaires sur la démo

1. Ouvrir le widget sur chaque page.
2. Vérifier le mode modal au clavier.
3. Vérifier le shortcode sur la page dédiée.
4. Activer plusieurs modules, recharger, puis réinitialiser.
5. Tester la page longue avec sommaire et guide de lecture.
6. Tester la page d’animations avec la réduction du mouvement.
7. Tester les pages images/formulaire avec lecteur d’écran.
8. Vérifier la console navigateur.

## Notes de prudence

- Les pages de démo contiennent volontairement certains contenus imparfaits pour tester les réactions du widget et les limites de l’outil.
- Les animations de démo doivent rester lentes et non flashantes.
- Les images sans alternative servent à tester la détection visuelle et l’audit manuel ; le widget ne corrige pas automatiquement le contenu.
- Les formulaires de démo ne doivent pas être connectés à une messagerie réelle.
