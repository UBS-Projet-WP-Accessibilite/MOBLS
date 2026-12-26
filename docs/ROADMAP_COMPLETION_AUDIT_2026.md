# Audit de clôture technique de la roadmap MOBLS

État de référence : 29 juillet 2026, candidat 1.9.1.

## Verdict

La partie réalisable localement par l’IA est épuisée pour le périmètre M0–M11. Ce constat ne ferme pas la roadmap produit : les preuves restantes exigent une autorité humaine, des personnes concernées, une technologie d’assistance active, un état système manuel ou du matériel absent de cet environnement.

Aucun test headless, jeu synthétique ou rapport automatique ne doit être utilisé comme substitut à ces gates.

## Preuves techniques fermées

| Surface | Preuve actuelle |
| --- | --- |
| Contrats M0–M10 | tests permanents, build, i18n, limites et claims documentés |
| M11 | manifeste borné, données pseudonymes strictes, incidents, rapport par cohorte, `automatic_verdict: null` |
| Navigateurs WordPress | Chromium, Firefox et WebKit Playwright, 320/390/768/1440 px |
| Versions WordPress | WordPress 7.0/PHP 8.3 et WordPress 6.6/PHP 8.1 |
| Thèmes explicitement contrôlés | Twenty Twenty-Four et Twenty Twenty-One |
| Zoom navigateur | Chromium natif 200 % et 400 %, DPR et viewport contrôlés, aucune émulation pinch |
| Régression mobile | la feuille à 400 % remplit ses insets sans dépendre de `100vw` |
| Paquet | ZIP reproductible de 2 184 625 octets, SHA-256 `6b5723759f16384f0e57e672be34dbcd87da7ce9cc3270511936395bc29e2ef5` |

WebKit Playwright constitue une preuve du moteur WebKit, pas une preuve de Safari ou VoiceOver sur macOS. Firefox Playwright ne constitue pas une session NVDA.

## Gates externes restant ouverts

| Gate | Lots | Preuve nécessaire | Pourquoi le dépôt ne peut pas la produire |
| --- | --- | --- | --- |
| Revue des claims et du vocabulaire santé | M0 | décision produit/juridique enregistrée | autorité organisationnelle requise |
| Forced Colors Windows natif | M2, vision | mode contraste activé dans Windows et parcours visible | l’émulation est explicitement interdite ; l’état système n’est pas actif |
| NVDA + Firefox | M1–M8 | NVDA actif, journal de parole et observation du parcours | NVDA et son journal actif sont absents |
| VoiceOver + Safari | M1–M8, G4 | machine macOS réelle, Safari et VoiceOver | l’hôte courant est Windows ; le préflight refuse volontairement toute substitution |
| Lecture vocale audible | M4 | moteurs et voix système réels, écoute et compréhension humaine | les événements synthétiques ne prouvent ni le son ni sa compréhension |
| Photosensibilité et mouvement | M1, M5 | revue spécialisée et sessions supervisées sans flash | expertise et personnes concernées requises |
| Qualité des alternatives média/dataviz | M7 | équivalence humaine, interactions clavier/toucher, arbre d’accessibilité final | l’inventaire source ne permet pas de déduire le sens ou la qualité |
| Ordre de lecture et de focus avec AT | M6, M8 | parcours réels sur AT, applications et contenus représentatifs | un DOM ou un moteur sans AT ne prouve pas l’expérience |
| Compréhension et bénéfice de tâche | M3, M4, M8, M9, M11 | recrutement, consentement, sessions et analyse qualitative par cohorte | aucune donnée synthétique ne peut représenter une personne |
| Braille | M10, M11 | prototype Liblouis autorisé, transcripteur, lecteur, afficheur et table BFU | prototype et matériel non autorisés ou absents |
| AAC | M10, M11 | concepts auteur, jeu de symboles familier et praticiens/utilisateurs AAC | toute inférence automatique est rejetée |
| Publication finale | G4 | dossier de preuves réel et décision de publication | gate volontairement manuel |

## État de l’environnement vérifié

- aucune variable `A11Y_*` persistante ;
- aucun serveur de recette laissé actif ;
- Chrome, Firefox ou NVDA système non résolus dans le `PATH` ;
- moteurs Playwright Chromium, Firefox et WebKit présents et utilisés ;
- hôte Windows, donc préflight macOS non exécutable par conception ;
- package exact reconstruit après la correction de zoom.

## Conditions de reprise

Le programme reprend seulement lorsque l’un des éléments suivants est fourni :

1. URL de recette et état système Forced Colors activé ;
2. session NVDA active avec chemin de journal ;
3. machine macOS avec Safari/VoiceOver et ZIP candidat exact ;
4. responsables humains et manifeste M11 approuvé ;
5. prototype Braille/AAC explicitement autorisé avec spécialistes et matériel ;
6. décision produit/juridique ou de publication enregistrée.

En l’absence de l’un de ces changements externes, poursuivre automatiquement ajouterait du code ou des données sans fermer de gate réel.
