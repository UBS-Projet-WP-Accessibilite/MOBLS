# M10 — Décision de faisabilité Braille et AAC

État de référence : 29 juillet 2026, MOBLS 1.9.1.

Ce lot est une étude indépendante. Il n’autorise ni une nouvelle traduction Braille dans le widget public, ni l’affectation automatique de pictogrammes AAC. La décision exploitable par les tests se trouve dans [`M10_BRAILLE_AAC_DECISION_2026.json`](M10_BRAILLE_AAC_DECISION_2026.json).

## Verdict

| Domaine | Décision | Portée |
| --- | --- | --- |
| Moteur Braille manuscrit actuel | **reject-as-authoritative-translation** | conserver uniquement sa frontière de démonstration visuelle tant qu’une décision produit distincte ne le retire ou ne le remplace pas |
| Traduction Braille MOBLS | **external-tool** | étudier un service ou module optionnel fondé sur Liblouis, avec langue, code, table et version explicites |
| Prototype Liblouis embarqué | **defer** | aucun ajout au paquet 1.9.1 ; wrapper, licences, poids et gates humains non fermés |
| AAC côté auteur | **defer** | suivre les métadonnées de concepts WAI-Adapt ; ne pas choisir un symbole à la place de l’auteur |
| Transformation AAC visiteur | **reject** | aucun mapping automatique texte → symbole et aucun remplacement de l’arbre accessible |

## Audit du Braille actuel

Le propriétaire actif est `src/js/groups/braille.mjs`. Il contient une table Unicode manuscrite et une liste finie de substitutions contractées. Le fichier source pèse 18 902 octets et son chunk distribué 23 658 octets dans le candidat mesuré. Il ne déclare ni langue, ni code, ni version de table dans le résultat, n’effectue pas de rétrotraduction et ne communique avec aucun afficheur Braille.

La frontière publique est déjà prudente : « visual demo », caractères Braille Unicode et absence de contrôle d’un afficheur matériel. Cette frontière ne rend toutefois pas les cellules linguistiquement valides. Trois contre-exemples suffisent à rejeter le mapping comme transcription française autoritative :

| Source | MOBLS actuel | BFU six points publié dans Liblouis |
| --- | --- | --- |
| `é` | `⠑` — cellule de `e` | points 123456, `⠿` |
| `à` | `⠁` — cellule de `a` | points 12356, `⠷` |
| `ç` | `⠉` — cellule de `c` | points 12346, `⠯` |

La table [`fr-bfu-comp6.utb`](https://raw.githubusercontent.com/liblouis/liblouis/master/tables/fr-bfu-comp6.utb) identifie explicitement le français, le Braille littéraire non contracté, six points et le système BFU. La table [`fr-bfu-g2.ctb`](https://raw.githubusercontent.com/liblouis/liblouis/master/tables/fr-bfu-g2.ctb) identifie le français contracté grade 2 et incorpore les règles BFU. À l’inverse, l’algorithme MOBLS applique ses substitutions dès qu’une sous-chaîne correspond ; il ne possède pas la grammaire, les classes, les indicateurs, les exceptions lexicales ni la rétrotraduction des tables BFU.

Conclusion : les sorties actuelles peuvent illustrer la forme de cellules Unicode, mais ne doivent jamais être exportées, annoncées ou documentées comme Braille français fiable.

## Candidat Liblouis

[Liblouis 3.38.0](https://liblouis.io/documentation/liblouis.html) est un traducteur et rétrotraducteur maintenu, utilisé notamment dans des lecteurs d’écran, avec tables linguistiques et outils de validation. Le cœur et les tables françaises étudiées sont sous LGPL ; les outils de ligne de commande et certains wrappers suivent d’autres licences. Chaque fichier de table conserve donc son propre avis de licence.

Le paquet JavaScript public `liblouis` n’est pas un choix de production acceptable en l’état :

- version npm 0.4.0 publiée il y a huit ans ;
- wrapper annoncé sous GPL-3.0, distinct du cœur LGPL ;
- ancienne chaîne Emscripten et chargement de tables qui documente encore le XHR synchrone ;
- absence de preuve actuelle sur un build WebAssembly navigateur maintenu, CSP-compatible et reproductible ;
- ajout probable très supérieur au budget initial restant de 19 228 octets, avant même les tables et fixtures.

L’orientation retenue est donc **external-tool** :

1. préférer une intégration séparée ou optionnelle, jamais chargée avec le widget initial ;
2. pinner le moteur, la table et leurs empreintes ;
3. exposer langue, système, grade, table et version ;
4. conserver le texte source et permettre la rétrotraduction ;
5. échouer explicitement plutôt que revenir au mapping manuscrit ;
6. réaliser une revue de licence avant toute distribution combinée ;
7. ne promouvoir qu’après validation d’un transcripteur Braille français et d’un lecteur utilisant un afficheur actualisable.

Aucun prototype n’est créé dans M10 : l’absence de wrapper navigateur moderne et de validation humaine rendrait le code plus trompeur que probant.

## AAC et symboles

Le [WAI-Adapt Symbols Module](https://www.w3.org/TR/adapt-symbols/) est une Candidate Recommendation. Il prévoit que l’auteur fournisse un identifiant de concept et que l’agent utilisateur choisisse la représentation du jeu de symboles préféré par la personne. Le [registre AAC W3C](https://www.w3.org/TR/aac-registry/) fournit plus de 5 000 concepts comme couche d’interopérabilité. Ces métadonnées augmentent la sémantique ; elles ne remplacent pas le nom, le rôle ou l’arbre accessible.

MOBLS ne contient actuellement aucun propriétaire AAC ni attribut `adapt-symbol`. La bonne prochaine expérience serait un contrôle auteur borné qui inventorie des métadonnées explicitement saisies et vérifie leur forme. Elle ne doit ni déduire un concept depuis un mot, ni télécharger un jeu de pictogrammes, ni injecter une image dans le contenu publié.

La décision reste **defer** jusqu’à :

- stabilisation et support vérifiable de la spécification ;
- sélection des concepts par l’auteur ;
- revue des droits du jeu de symboles ;
- validation avec des utilisateurs et praticiens AAC ;
- mécanisme laissant chaque personne utiliser son jeu familier.

## Gates de promotion

### Braille

- corpus français validé : accents, capitales, chiffres, ponctuation, mathématiques, mots contractés, exceptions et rétrotraduction ;
- tests différentiels contre la version épinglée de Liblouis ;
- validation par un transcripteur Braille qualifié ;
- parcours avec lecteur d’écran et afficheur Braille réel ;
- langue/table visibles, changement explicite et erreur sans fallback silencieux ;
- licence, nomenclature, avis tiers, CSP, poids, cache et mises à jour validés.

### AAC

- métadonnée choisie par l’auteur, jamais inférée automatiquement ;
- concept valide dans le registre choisi ;
- texte et sémantique native toujours présents ;
- préférence de jeu de symboles contrôlée par l’utilisateur ;
- revue des droits et de la confidentialité ;
- étude avec utilisateurs AAC séparée des préférences d’icônes du grand public.

## Sortie M10

M10 ferme la décision technique et documentaire, pas la valeur utilisateur. Le runtime public reste inchangé. La traduction Braille réelle est externalisée par défaut ; AAC est différé ; les deux domaines restent bloqués jusqu’aux gates humains M11.
