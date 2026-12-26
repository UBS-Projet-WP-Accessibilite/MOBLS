# M11 — Protocole d’étude d’usage et décision de promotion

État de référence : 29 juillet 2026, préparation IA uniquement.

Ce document prépare une étude ; il ne constitue ni un consentement valide, ni une approbation éthique, juridique ou médicale. Le recrutement, l’information des participants, le consentement, la conduite des sessions, la gestion des incidents et la décision produit appartiennent à des personnes responsables identifiées avant l’étude.

Le W3C recommande de combiner l’évaluation avec des personnes handicapées et l’évaluation de conformité, sans généraliser l’expérience d’une personne à toute une population ([Involving Users in Evaluating Web Accessibility](https://www.w3.org/WAI/test-evaluate/involving-users/)). Le protocole sépare donc strictement les cohortes, les fonctions et les environnements.

## Statut des fonctions

| Fonction | Étude autorisée | Condition préalable |
| --- | --- | --- |
| Mise en page de lecture | oui, faible risque | candidat technique M3 et pages de test accessibles |
| Lecture vocale et suivi | oui | moteur/voix réel caractérisé, sortie audible et confidentialité expliquée |
| Espace Lecteur | oui | contenu original toujours disponible, contrôles et alternatives préservés |
| Réduction de mouvement | oui, stimuli sûrs uniquement | aucun flash ; mouvement lent déjà validé techniquement ; arrêt immédiat |
| Aides couleur/contraste | oui comme préférence | écran, mode de contraste et lumière caractérisés ; aucun claim diagnostique |
| Cibles et contrôles | oui | tâches clavier, tactile et dispositif habituel disponibles |
| Braille | **non** sur le moteur manuscrit | outil externe BFU validé par un transcripteur et parcours sur afficheur réel |
| AAC | **non** sans prototype auteur | concepts choisis par l’auteur, droits et jeu utilisateur validés |

## Questions de recherche

Chaque question est étudiée séparément par cohorte et par fonction :

1. La condition adaptée change-t-elle la réussite de la tâche ou la compréhension par rapport à l’original ?
2. Change-t-elle les erreurs, l’abandon ou la durée parmi les tâches terminées ?
3. Change-t-elle la fatigue ou l’inconfort auto-déclarés ?
4. La personne préfère-t-elle l’original, l’adaptation ou aucun des deux, et pourquoi lors du débrief humain ?
5. Un incident, une perte d’information ou une incompatibilité avec l’AT impose-t-il le retrait ou la révision ?

Une préférence positive n’est pas assimilée à un bénéfice de tâche. Une moyenne positive n’autorise aucun claim universel.

## Cohortes et tâches

| Cohorte | Exemples de tâches | Mesure principale | Environnement à noter |
| --- | --- | --- | --- |
| lecture/dyslexie | lire une consigne, répondre à cinq questions, retrouver une information | compréhension et réussite | langue, navigateur, zoom, police, lecture vocale |
| basse vision | localiser une commande, suivre un formulaire, lire un tableau | réussite et erreurs | zoom, résolution CSS, contraste système, écran, éclairage caractérisé |
| sensibilité au mouvement/migraine | accomplir une tâche sur un prototype sans flash, avec mouvement lent puis réduit | abandon, inconfort, incident | `prefers-reduced-motion`, écran, fréquence, luminosité ; supervision définie |
| motricité | actionner contrôles, réordonner avec alternative non-glissée, corriger une saisie | réussite et erreurs | clavier, tactile, switch/voice input ou dispositif habituel |
| Braille | bloquée tant que M10 n’a pas de prototype autorisé | — | lecteur d’écran, version, afficheur, table |
| AAC | bloquée tant que l’auteur et l’utilisateur ne contrôlent pas concepts et symboles | — | outil AAC, jeu familier, vocabulaire |

Le protocole final fixe les tâches avant le recrutement. Il évite les données personnelles réelles et utilise des contenus synthétiques ou publics spécialement préparés.

## Plan expérimental

- Plan croisé intra-participant `original` / `adapted` pour les fonctions à faible risque.
- Ordre contrebalancé et enregistré ; jamais changé après observation d’un résultat.
- Une tâche d’entraînement distincte avant la mesure.
- Même contenu informationnel dans les deux conditions.
- Le facilitateur ne présente pas l’adaptation comme meilleure.
- Les réglages habituels et AT de la personne restent actifs ; ils sont décrits dans l’environnement.
- Les échecs, abandons et valeurs manquantes sont conservés, pas supprimés.
- Les cohortes, fonctions et AT ne sont jamais fusionnées dans un résultat « global ».

La taille d’échantillon et toute analyse inférentielle doivent être décidées avant la collecte par une personne compétente en méthodes quantitatives. Les petits échantillons peuvent révéler des problèmes, mais ne justifient pas une généralisation.

## Procédure de session

1. Vérifier que le prototype et le contenu ont passé les gates techniques et de sécurité.
2. Confirmer l’identité du facilitateur, du responsable d’incident et du propriétaire des données.
3. Présenter l’étude, les données collectées, la durée de conservation et le droit d’arrêter sans justification.
4. Recueillir le consentement selon le processus validé par l’organisation ; enregistrer seulement `consent_confirmed: true` dans le jeu d’analyse.
5. Noter les aménagements et l’environnement sans demander un diagnostic inutile.
6. Mesurer fatigue et inconfort avant chaque condition.
7. Exécuter la tâche, enregistrer réussite, erreurs, durée ou abandon.
8. Mesurer compréhension, fatigue, inconfort et préférence.
9. Appliquer immédiatement les règles d’arrêt.
10. Débriefer, expliquer le caractère expérimental et séparer les coordonnées de compensation du jeu d’analyse.

## Sécurité et règles d’arrêt

Les études mouvement n’incluent aucun contenu clignotant. Les stimuli doivent avoir été vérifiés avant la session ; le seuil WCAG ne remplace pas l’évaluation du risque individuel. Le critère 2.3.1 rappelle qu’un contenu peut provoquer migraine, nausée ou crise et que l’arrêt après exposition peut arriver trop tard ([Three Flashes or Below Threshold](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold)).

Arrêt immédiat si :

- la personne le demande, retire son consentement ou ne répond plus ;
- inconfort nouveau ou en hausse jugé préoccupant par la personne ou le facilitateur ;
- désorientation, douleur, nausée, fatigue forte ou symptôme inhabituel ;
- perte de contrôle d’un dispositif d’assistance ;
- contenu, environnement ou mesure différent du protocole ;
- incident de confidentialité.

Le facilitateur coupe le stimulus, revient à un écran neutre, suit le protocole local de sécurité et ne fournit pas de conseil médical. Un incident reste enregistré même si la personne poursuit une autre tâche.

## Formulaire de préparation

- Identifiant de protocole et version du candidat :
- Fonction et cohorte :
- Propriétaire produit :
- Facilitateur :
- Responsable sécurité/incident :
- Responsable des données :
- Revue accessibilité technique terminée :
- Revue confidentialité/juridique terminée :
- Contenu sans données personnelles :
- Condition mouvement vérifiée sans flash :
- Plan d’arrêt et contact d’urgence organisationnel :
- Durée de conservation et date de suppression :

## Checklist de consentement humain

À adapter et faire valider par l’organisation :

- objectif et caractère expérimental expliqués ;
- tâches, durée et risques prévisibles expliqués ;
- données, finalités, destinataires, conservation et droits expliqués ;
- compensation indépendante de la réussite ;
- droit de pause ou retrait sans justification ;
- enregistrement audio/vidéo absent par défaut et soumis à un consentement séparé ;
- questions répondues dans un format accessible ;
- consentement confirmé avant toute mesure.

Le jeu d’analyse ne contient ni nom, ni courriel, ni téléphone, ni date de naissance, ni diagnostic, ni adresse IP, ni verbatim libre. La CNIL recommande de ne collecter que les données adéquates, pertinentes et nécessaires et de réduire leur précision lorsque possible ([Minimiser les données collectées](https://www.cnil.fr/fr/minimiser-les-donnees-collectees)).

## Fiche d’observation

- `record_id`, `participant_id` pseudonyme, cohorte, fonction, tâche et condition ;
- ordre de passage et environnement caractérisé ;
- réussite selon le critère écrit avant la session ;
- nombre d’erreurs selon la grille de la tâche ;
- durée ou `null` si non mesurable ;
- score de compréhension ;
- abandon ;
- fatigue et inconfort avant/après ;
- préférence 1–5, sans verbatim dans le fichier analytique ;
- identifiants d’incidents éventuels.

Les notes qualitatives identifiantes restent dans un espace séparé, à accès restreint, avec une durée propre. Elles ne sont jamais copiées dans les données synthétiques ou le dépôt.

## Registre d’incident

- identifiant incident et identifiant participant pseudonyme ;
- cohorte, fonction, condition et tâche ;
- type borné : `safety`, `accessibility`, `privacy`, `protocol` ;
- gravité : `minor`, `moderate`, `serious` ;
- action : `pause`, `stop-task`, `stop-session`, `escalate` ;
- indicateur de résolution et date au jour, sans récit médical.

Tout incident sérieux suspend la promotion de la fonction jusqu’à une revue humaine explicite.

## Plan d’analyse

Les mesures calculées sont :

- taux de réussite ;
- moyenne des erreurs ;
- médiane de durée sur les durées présentes, en conservant séparément les abandons ;
- score global de compréhension `correct / total` ;
- taux d’abandon ;
- variation moyenne de fatigue et d’inconfort ;
- préférence moyenne comme description, jamais comme intervalle médical ;
- nombre d’incidents.

Les deltas `adapted - original` sont calculés uniquement à l’intérieur d’une même cohorte et d’une même fonction. Le rapport conserve le nombre de participants, les données manquantes, l’ordre et les environnements. Il ne remplace pas l’analyse qualitative menée par les humains.

## Règle de décision

La décision humaine par fonction est l’une de :

- `promote` : gates techniques, sécurité, confidentialité et cohorte fermés ;
- `revise` : signal utile mais erreurs, incompréhensions ou incompatibilités corrigeables ;
- `experimental` : preuve insuffisante ou trop hétérogène ;
- `remove` : perte d’information, risque, incompatibilité importante ou absence de valeur.

La promotion exige une décision enregistrée pour la cohorte étudiée. Elle n’étend pas le résultat aux autres cohortes.

## Données et outils de répétition

- manifeste de campagne : [`M11_STUDY_CAMPAIGN_SCHEMA_2026.json`](M11_STUDY_CAMPAIGN_SCHEMA_2026.json) ;
- campagne d’exercice : [`M11_SYNTHETIC_CAMPAIGN_2026.json`](M11_SYNTHETIC_CAMPAIGN_2026.json) ;
- schéma : [`M11_STUDY_RECORD_SCHEMA_2026.json`](M11_STUDY_RECORD_SCHEMA_2026.json) ;
- données synthétiques : [`M11_SYNTHETIC_STUDY_RECORDS_2026.jsonl`](M11_SYNTHETIC_STUDY_RECORDS_2026.jsonl) ;
- incidents synthétiques : [`M11_SYNTHETIC_INCIDENTS_2026.jsonl`](M11_SYNTHETIC_INCIDENTS_2026.jsonl) ;
- validation et calcul brut : `npm run m11:validate` ;
- rapport borné : `npm run m11:report` ;
- décision humaine : [`M11_PROMOTION_DECISION_SCHEMA_2026.json`](M11_PROMOTION_DECISION_SCHEMA_2026.json).

Ces données servent uniquement à prouver que les mesures sont calculables et séparées par cohorte. Elles ne décrivent aucune personne et ne peuvent soutenir aucune décision produit.

### Exécution d’une campagne autorisée

Avant la collecte, une personne responsable crée un manifeste conforme au schéma de campagne. Le statut `approved-for-collection` exige les revues technique, sécurité, confidentialité/juridique, les supports de consentement accessibles, un plan d’analyse figé et les quatre rôles humains assignés. Le manifeste ne contient ni leurs noms ni leurs coordonnées.

Après la clôture :

```text
npm run m11:report -- \
  --campaign chemin/campagne.json \
  --records chemin/enregistrements.jsonl \
  --incidents chemin/incidents.jsonl \
  --format markdown \
  --output chemin/rapport.md
```

L’outil refuse notamment :

- un enregistrement hors cohorte, fonction ou tâche déclarée ;
- un prototype non autorisé ;
- une paire qui ne contient pas exactement une condition `original` et une condition `adapted` ;
- un incident orphelin ou qui ne correspond pas au jour, à la tâche et à la condition ;
- une date d’étude postérieure à la date de suppression analytique ;
- une campagne approuvée dont un gate ou un rôle humain manque.

Le rapport conserve les comparaisons séparées et les incidents. Tant qu’un bloquant machine subsiste, son état est `not-eligible-for-human-decision`. Une campagne réelle fermée et sans bloquant atteint seulement `human-review-required`. Le champ `automatic_verdict` reste toujours `null` : seul un responsable humain peut créer une décision `promote`, `revise`, `experimental` ou `remove`, pour une cohorte et une fonction précises.
