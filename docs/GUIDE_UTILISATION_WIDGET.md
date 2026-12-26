# Guide d’utilisation intégré au widget

Version de référence : 1.5.0.

Ce document décrit le contenu pédagogique intégré dans la fenêtre **Aide et tutoriels** du widget. Il sert de référence éditoriale pour éviter les explications trop techniques, les promesses excessives et les formulations redondantes avec les technologies d’assistance.

## Objectif du guide

Le guide intégré doit aider l’utilisateur à comprendre rapidement :

- comment ouvrir, fermer, déplacer et réinitialiser le panneau ;
- comment choisir un réglage à partir d’un besoin concret ;
- à quoi servent les grandes catégories du module ;
- comment utiliser le widget au clavier ;
- quelles données sont stockées localement ;
- ce que le widget ne remplace pas.

Le guide ne doit pas présenter le widget comme un outil de conformité automatique.

## Rubriques intégrées

### Prise en main

Explique le parcours conseillé : ouvrir le widget, chercher une fonction, activer un seul réglage à la fois, observer l’effet réel, fermer le panneau et réinitialiser si nécessaire.

Cette rubrique explique aussi le mode d’arrière-plan configuré par l’administrateur : modal ou interactif.

### Choisir selon le besoin

Oriente l’utilisateur à partir de situations courantes : texte difficile à suivre, fatigue visuelle, couleurs confuses, excès de mouvement, boutons trop discrets ou besoin d’écouter un passage.

Cette rubrique insiste sur un principe : ne pas tout activer par défaut. Un réglage doit rester simple, compréhensible et réversible.

Les profils sont présentés comme des points de départ. Un profil actif signifie que tous les réglages prévus par ce profil sont encore actifs. Si l’utilisateur désactive ensuite un réglage inclus, le profil peut être indiqué comme partiel. L’action **Désactiver ce profil** ne remplace pas la réinitialisation globale : elle retire seulement les réglages du profil courant ou du dernier profil appliqué.

### Catégories du module

Présente les sections du widget en langage utilisateur : vision, luminosité, cognitif, moteur, mouvement et flashs, lecture audio, braille visuel.

Les descriptions restent prudentes : elles parlent de filtres, de confort, de repérage, de réduction de certains effets ou de démonstration visuelle.

### Clavier et raccourcis

Présente les commandes de base : Tabulation, Maj + Tabulation, Entrée, Espace, Échap et navigation par flèches dans les onglets.

Le guide précise que les raccourcis de fonctions ne sont actifs que lorsque le panneau est ouvert. Ils ne remplacent pas les raccourcis du navigateur ni ceux des technologies d’assistance.

### Données et limites

Explique que les préférences sont enregistrées localement dans le navigateur via `localStorage` et ne sont pas envoyées au serveur par le module. Le formulaire de retour utilisateur fait exception uniquement si l’administration active la collecte et si l’utilisateur confirme l’envoi.

Cette rubrique rappelle aussi les limites essentielles :

- le widget ne rend pas automatiquement un site conforme RGAA/WCAG ;
- il ne remplace pas un audit d’accessibilité ;
- la lecture audio ne remplace pas un lecteur d’écran ;
- le braille visuel ne pilote pas une plage braille matérielle ;
- les réglages mouvement, flashs ou migraine ne garantissent pas la suppression des risques visuels.

### Démo et administration

Donne des repères pour tester et présenter le module : pages longues, formulaires, tableaux, images, contenus animés, shortcode, zoom 200 %, mobile, clavier et lecteur d’écran.

Cette rubrique rappelle les réglages administrateur utiles : masquer une fonction, réordonner les sections, personnaliser les couleurs et choisir le mode modal ou interactif.

## Bloc « Raccourcis »

Le bloc « Raccourcis » du panneau principal a été reformulé pour préciser que les raccourcis :

- ne fonctionnent que lorsque le panneau est ouvert ;
- sont ignorés dans les champs de saisie ;
- servent à limiter les manipulations dans le panneau ;
- ne remplacent pas les raccourcis du navigateur ni ceux des technologies d’assistance.

## Principes de rédaction

À conserver :

- vocabulaire de confort, personnalisation, adaptation, atténuation et réduction d’exposition ;
- phrases courtes ;
- limites présentes dans l’interface, pas seulement dans la documentation ;
- distinction claire entre widget, site source et technologies d’assistance.

À éviter :

- « rend le site accessible » ;
- « conforme RGAA/WCAG » sans audit ;
- « lecteur d’écran intégré » ;
- « support braille » pour le convertisseur Unicode ;
- « protection médicale » ;
- « contraste AAA garanti » ;
- « corrige automatiquement ».

## Points de test

Lors de la recette, vérifier :

1. le bouton d’aide ouvre bien la fenêtre **Aide et tutoriels** ;
2. la rubrique **Prise en main** est ouverte par défaut ;
3. le premier panneau de la première rubrique est ouvert par défaut ;
4. les autres rubriques s’ouvrent et se ferment correctement ;
5. les associations `aria-controls` / `aria-labelledby` pointent vers des identifiants existants ;
6. le guide reste lisible au zoom 200 % ;
7. les cartes de besoin restent lisibles sur écran étroit ;
8. les formulations trompeuses listées ci-dessus ne réapparaissent pas.
