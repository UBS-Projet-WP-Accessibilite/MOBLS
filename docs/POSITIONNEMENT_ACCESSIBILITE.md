# Positionnement accessibilité — A11y Widget MOBLS

Ce document fixe les formulations à conserver pour éviter les promesses excessives et les redondances trompeuses avec les technologies d’assistance.

## Formulation recommandée

Le widget peut être présenté comme :

> Un module de personnalisation d’affichage, de confort de lecture et d’aide au repérage, destiné à compléter — sans remplacer — un site correctement conçu, testé et audité.

## Formulations à éviter

Ne pas écrire :

- “rend le site conforme RGAA/WCAG” ;
- “corrige automatiquement l’accessibilité du site” ;
- “lecteur d’écran intégré” ;
- “support braille” sans préciser qu’il s’agit de braille visuel Unicode ;
- “protection médicale”, “anti-crise”, “anti-migraine” ou “anti-épilepsie” ;
- “solution complète pour personnes aveugles” ;
- “remplace NVDA, JAWS, VoiceOver ou Narrator”.

## Lecture audio

La lecture audio du widget est une lecture de confort. Elle peut aider des personnes fatiguées, dyslexiques, allophones ou souhaitant écouter un passage.

Elle ne remplace pas un lecteur d’écran. Un lecteur d’écran expose aussi les rôles, états, titres, landmarks, tableaux, champs de formulaire, erreurs, raccourcis et la structure de l’interface.

## Braille visuel

Le module braille doit être présenté comme une transcription visuelle en caractères braille Unicode, utile pour la sensibilisation ou la pédagogie.

Il ne pilote pas une plage braille matérielle et ne remplace pas l’usage d’une technologie d’assistance avec afficheur braille.

## Migraine et épilepsie

Les modules liés au confort visuel, à la luminosité, aux animations ou aux déclencheurs visuels potentiels doivent rester prudents.

Formulation recommandée :

> Réduit certains mouvements, animations ou effets visuels susceptibles de gêner certains utilisateurs.

Formulation à éviter :

> Protège contre les crises ou soulage les migraines.

## Sommaire et structure

Le sommaire automatique peut aider les utilisateurs voyants à se repérer dans une page longue. Il reste redondant avec les listes de titres et rotors des lecteurs d’écran, mais il est utile pour les personnes qui n’utilisent pas ces outils.

Il ne corrige pas une mauvaise hiérarchie de titres.

## Conformité RGAA/WCAG

Le widget ne doit jamais être présenté comme preuve de conformité. La conformité dépend du contenu réel, du code HTML, des alternatives textuelles, des contrastes, du clavier, des formulaires, des médias, des scripts et des tests réalisés sur chaque page.

La bonne formulation est :

> Le widget complète une démarche d’accessibilité, mais ne remplace pas l’audit, les corrections de fond et les tests utilisateurs.

## Coordination avec RGAA_Audit

`RGAA_Audit` est l’application compagnon dédiée à l’audit, aux critères, aux preuves, aux anomalies, au rapport et au suivi de conformité.

Le widget peut fonctionner en combo avec `RGAA_Audit`, mais il garde un rôle distinct : confort utilisateur, personnalisation, aide au repérage, retours utilisateurs et lien vers la déclaration publique.

Formulation recommandée :

> Le widget affiche une aide de confort et peut pointer vers les informations issues de RGAA_Audit, mais RGAA_Audit reste la source de vérité pour l’audit et la conformité.

Formulations à éviter :

- “le widget réalise l’audit RGAA” ;
- “les retours utilisateurs valent anomalies RGAA” ;
- “la déclaration du widget prouve la conformité” ;
- “le widget et RGAA_Audit ont les mêmes fonctions”.
