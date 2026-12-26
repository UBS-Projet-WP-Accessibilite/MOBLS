# Passe G4 macOS — Safari et VoiceOver réels

Statut : **protocole de passation, non exécuté**. Ce document ne rapporte aucun résultat observé sur macOS. Il prépare une vérification humaine ciblée ; il ne constitue ni un audit exhaustif ni une déclaration de conformité WCAG ou RGAA.

## Périmètre et garde-fous

La passe doit être réalisée sur un Mac réel, avec la version système de Safari et VoiceOver. Le script de préflight contrôle seulement l'environnement, l'artefact et la page WordPress. Il n'active pas VoiceOver, ne modifie aucun réglage d'accessibilité et n'automatise ni commandes VO ni gestes. `safaridriver` est seulement détecté : sa présence ne transforme pas cette recette humaine en test automatisé.

Ne pas utiliser de site de production ni de compte contenant des données personnelles. Les enregistrements audio/vidéo doivent exclure notifications, identifiants, historique, favoris, autres onglets et voix de personnes. Le JSON de préflight ne contient ni nom d'utilisateur, ni nom du Mac, ni adresse IP ; l'URL est enregistrée sans identifiants, paramètres ni fragment.

## 1. Préparer WordPress et l'artefact exacts

1. Créer une instance WordPress de recette isolée, accessible depuis Safari, avec un compte administrateur dédié et sans contenu réel.
2. Dans **Extensions > Ajouter une extension > Téléverser une extension**, choisir exclusivement `dist/a11y-widget-1.7.0.zip`, puis **Installer maintenant** et **Activer l'extension**. Ne pas installer un dossier de travail ou un ZIP reconstruit.
3. Confirmer dans **Extensions installées** la version `1.7.0`.
4. Créer une page publiée de recette contenant au minimum : deux niveaux de titres, paragraphes, lien, bouton, champ texte avec étiquette, cases ou boutons radio, image avec alternative, tableau simple et contenu assez long pour défiler. Ajouter le widget selon la configuration normale du produit et vérifier qu'une seule instance est présente.
5. Utiliser une URL directe vers cette page, sans identifiant ni jeton dans la query string. Ouvrir cette URL dans une fenêtre Safari dédiée et fermer les extensions Safari susceptibles de modifier la page.
6. Conserver le ZIP reçu intact. Son SHA-256 attendu est :

   `1aa3f176896977c8a396efc77c37a9e8b12b7da194a443197f04354e82cff273`

## 2. Exécuter le préflight sur le Mac

Depuis la racine du dépôt copié sur le Mac :

```sh
node scripts/macos-g4-preflight.mjs \
  --url 'https://recette.example/page-g4/' \
  --zip dist/a11y-widget-1.7.0.zip \
  --output G4-macos-environment.json
```

Le fichier de sortie doit être neuf : le script refuse d'écraser un fichier existant. Un succès signifie seulement que le poste est prêt pour l'observation manuelle. Vérifier dans le JSON : `status`, le SHA-256, les versions de macOS/Safari/VoiceOver, `safaridriverAvailable`, l'URL finale WordPress et `manualResult: "NOT_EXECUTED"`.

Tout échec est un état **BLOQUÉ**, pas un FAIL d'accessibilité : conserver le message, corriger l'infrastructure, puis relancer. Ne jamais contourner une divergence de SHA-256. Le script refuse volontairement de s'exécuter hors macOS.

## 3. Fiche de session

Créer un dossier `G4-VO-1.7.0-AAAA-MM-JJ` et y copier le JSON sans le modifier. Compléter avant de commencer :

| Champ | Valeur |
|---|---|
| Référence de passe | G4-VO-____ |
| Commit/source du dépôt | ____ |
| ZIP / SHA-256 | `a11y-widget-1.7.0.zip` / `1aa3f1768969…cff273` |
| URL de recette | ____ |
| WordPress / PHP / thème | ____ |
| macOS / Safari / VoiceOver | reprendre le JSON |
| Taille/échelle de l'écran | ____ |
| Navigation rapide VoiceOver | active / inactive |
| Testeur, date et heure | à conserver dans le registre autorisé, pas dans le JSON public |

Avant le cas, remettre le widget à zéro, recharger la page et supprimer le stockage local de ce seul domaine si la politique de recette l'autorise. Garder le même réglage de navigation rapide pendant toute la session.

## 4. Parcours humain VoiceOver + Safari

Activer VoiceOver manuellement avec la méthode macOS habituelle. Annoncer oralement ou noter l'identifiant de chaque étape et l'heure ; transcrire le sens des annonces, sans chercher à produire une citation normative.

1. Depuis le haut de la page, atteindre le lanceur au clavier puis avec le curseur VoiceOver. Noter son nom, son rôle, son état et si les deux parcours convergent vers le même contrôle.
2. Activer le lanceur. Noter ce que Safari/VoiceOver annonce, la position du focus clavier et celle du curseur VoiceOver. Vérifier que l'entrée dans le panneau est compréhensible.
3. Parcourir séquentiellement recherche, catégories, cartes, contrôles détaillés et pied. Utiliser au moins un champ, un interrupteur, un accordéon et un bouton. Relever tout contrôle sans nom, rôle ou état utile.
4. Effectuer une recherche avec résultat puis sans résultat. Vérifier que le résultat ou l'absence de résultat est perceptible sans inspection visuelle seule.
5. Activer puis désactiver un réglage, et appliquer un profil. Noter les états annoncés et vérifier que l'action reste réversible.
6. Ouvrir l'aide ou les raccourcis. Essayer de poursuivre vers le contenu derrière la vue : consigner toute fuite de parcours. Fermer avec la commande effectivement proposée par Safari/VoiceOver ou `Échap`, puis vérifier le retour au déclencheur logique.
7. Fermer le panneau par son bouton, vérifier le retour au lanceur, rouvrir et fermer au clavier. Relever séparément focus clavier et curseur VoiceOver s'ils divergent.
8. Parcourir ensuite un titre, le formulaire, l'image et le tableau de la page hôte pour repérer un effet résiduel bloquant du widget.

Ne pas interpréter un écart isolé comme la preuve automatique qu'un critère WCAG/RGAA précis est non conforme. Décrire d'abord le comportement, son impact et sa reproductibilité ; le rattachement normatif demande une analyse dans le contexte de la page complète.

## 5. Preuves minimales

Conserver :

- le JSON de préflight original ;
- une capture de **À propos de ce Mac** et **Safari > À propos de Safari**, recadrée pour exclure le nom du Mac et toute donnée personnelle ;
- des notes horodatées pour le lanceur, l'ouverture, un changement d'état, la vue secondaire, la fermeture et le retour de focus ;
- si autorisé, une courte vidéo avec audio système, après activation d'un mode Ne pas déranger et fermeture des autres applications ;
- pour chaque anomalie, étapes, attendu, obtenu, fréquence et fichier de preuve.

Nommer les preuves `G4-VO_<étape>_<heure>.<ext>`. Une capture seule ne prouve pas une annonce VoiceOver ; une transcription seule ne prouve pas la disposition visuelle. Éviter toute donnée de production.

## 6. Résultat à reporter dans le futur JSON G4

Ne pas remplacer le JSON de préflight. Une fois la passe réellement terminée, le processus de recette pourra l'utiliser comme bloc `environment` et ajouter un résultat humain de cette forme :

```json
{
  "caseId": "G4-VO",
  "artifactSha256": "1aa3f176896977c8a396efc77c37a9e8b12b7da194a443197f04354e82cff273",
  "environmentFile": "G4-macos-environment.json",
  "result": "PASS | FAIL | BLOCKED",
  "quickNav": "ON | OFF",
  "observations": [
    { "step": "launcher", "outcome": "...", "evidence": ["..."] }
  ],
  "issues": [],
  "limitations": []
}
```

N'inscrire `PASS` que si toutes les étapes sont exécutées, les fonctions essentielles restent opérables et les preuves minimales sont disponibles. Inscrire `FAIL` pour un défaut produit reproductible qui empêche ou dégrade substantiellement le parcours. Inscrire `BLOCKED` pour un problème d'infrastructure, une étape non exécutable ou une preuve indispensable absente. Tant que cette passe n'a pas eu lieu, le résultat reste **NON EXÉCUTÉ** et ne peut soutenir un GO G4.

## 7. Fin de session

Fermer le panneau, réinitialiser le widget et recharger. Arrêter VoiceOver manuellement sans modifier ses préférences permanentes. Déconnecter le compte de recette, supprimer les données temporaires selon la politique du site, puis vérifier que preuves et JSON ne contiennent aucune donnée personnelle avant transmission.
