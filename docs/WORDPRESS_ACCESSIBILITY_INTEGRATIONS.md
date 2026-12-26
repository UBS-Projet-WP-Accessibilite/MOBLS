# Pistes d’intégration WordPress autour de l’accessibilité

Version de référence : 1.5.0.

Ce document liste des intégrations qui iraient au-delà du widget front. Elles doivent rester présentées comme des aides à l’amélioration continue, pas comme une conformité RGAA/WCAG automatique.

## Cadre avec RGAA_Audit

Le widget peut travailler avec l’application compagnon `RGAA_Audit`, mais il ne doit pas reprendre son périmètre.

- Le widget garde les fonctions de confort, d’affichage, de retours utilisateurs et de déclaration synthétique.
- `RGAA_Audit` garde l’audit, les critères, les preuves, les anomalies, les rapports et le suivi de conformité.
- Toute intégration de scan, de statut ou de rapport doit être conçue comme une liaison avec `RGAA_Audit`, pas comme une nouvelle responsabilité autonome du widget.
- Les retours utilisateurs collectés par le widget peuvent nourrir une revue humaine, mais ils ne créent pas automatiquement des non-conformités RGAA.

## 1. Panneau dans l’éditeur de blocs

Ajouter un panneau latéral dans Gutenberg pour signaler des problèmes fréquents sur la page en cours :

- images sans alternative ;
- alternative textuelle trop générique ;
- liens ambigus ;
- titres sautés ;
- absence de `h1` ou hiérarchie confuse ;
- boutons sans nom accessible ;
- médias sans transcription ou sous-titres déclarés.

Objectif : aider l’auteur au moment où il crée le contenu.

## 2. Bloc “Avertissement accessibilité” pour contenus pédagogiques

Créer des blocs pédagogiques réutilisables :

- encadré “À savoir” ;
- glossaire ;
- transcription ;
- résumé facile à lire ;
- navigation interne ;
- accordéon accessible ;
- alerte non intrusive.

Chaque bloc doit être conçu avec un HTML robuste et documenté.

## 3. Tableau de bord admin

Ajouter une page “État accessibilité” dans l’administration, ou un résumé de liaison si `RGAA_Audit` est actif :

- dernières pages analysées ;
- anomalies connues ;
- criticité ;
- responsable ;
- statut ;
- lien vers la page ;
- lien vers la documentation de correction.

Cette page ne doit pas annoncer “site conforme”. Elle doit annoncer “éléments à vérifier / corriger”. Si `RGAA_Audit` est disponible, les anomalies et statuts doivent venir de lui.

## 4. Site Health

Ajouter des tests dans l’outil Santé du site :

- plugin actif ;
- présence d’une page de déclaration d’accessibilité ;
- thème déclaré compatible clavier ;
- images récentes sans alternative ;
- médias récents sans transcription connue ;
- version du plugin ;
- configuration à risque.

## 5. WP-CLI

Créer des commandes WP-CLI pour la recette du widget et, si nécessaire, déléguer les audits complets à `RGAA_Audit` :

```bash
wp a11y-widget scan --post-type=page
wp a11y-widget report --format=json
wp a11y-widget demo populate
wp a11y-widget demo reset
```

Usage : démo, CI, recette, enseignement. Les commandes du widget ne doivent pas produire une conformité RGAA complète.

## 6. REST API

Créer des endpoints REST pour le widget et prévoir une liaison en lecture seule avec `RGAA_Audit` :

- l’état de configuration ;
- les résultats de scans simples ou la synthèse fournie par `RGAA_Audit` ;
- les signalements utilisateurs ;
- les préférences de démonstration ;
- les profils de réglages.

Prévoir les capacités WordPress (`manage_options`, `edit_posts`) selon les actions.

## 7. Signalement utilisateur

Ajouter un formulaire simple :

- page concernée ;
- problème rencontré ;
- technologie utilisée ;
- contact optionnel ;
- consentement si données personnelles.

Ce formulaire est plus utile qu’un widget qui prétend corriger tout automatiquement.

## 8. Déclaration d’accessibilité

Ajouter une aide à la création d’une page de déclaration :

- modèle éditable ;
- date de mise à jour ;
- méthode d’audit ;
- taux ou statut si audit réel ;
- contact ;
- voies de recours ;
- limites connues.

Ne jamais générer une déclaration de conformité sans audit.

## 9. Intégration `theme.json`

Lire les couleurs du thème et comparer certains couples couleur / fond courants :

- couleur principale / blanc ;
- texte / fond ;
- liens / fond ;
- boutons / texte.

L’objectif est de détecter les couples suspects, pas de valider toute la conformité visuelle.

## 10. Recette intégrée à la démo

Dans le WordPress de démonstration, ajouter une page admin ou un tableau :

- tests à faire ;
- statut ;
- navigateur ;
- lecteur d’écran ;
- résultat ;
- commentaire.

Cela transforme le plugin en support de cours : les étudiants ne testent pas seulement une interface, ils documentent une recette.

## Priorité recommandée

1. Contrat de liaison avec `RGAA_Audit` : statut, rapport, déclaration et responsabilité de chaque outil.
2. Panneau Gutenberg d’aide à la création de contenu accessible, sans audit complet côté widget.
3. Site Health avec tests simples et non trompeurs.
4. WP-CLI pour recette, peuplement et export, en laissant l’audit complet à `RGAA_Audit`.
5. Signalement utilisateur et rapprochement manuel avec `RGAA_Audit` si besoin.
6. Tableau de bord admin limité à la synthèse, aux liens et aux retours.
7. Lab React avec `@wordpress/ui`.
