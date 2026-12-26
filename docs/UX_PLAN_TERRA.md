# Plan Terra UX — après le candidat 1.9.0

Date de cadrage : 2026-07-22.
Entrée : candidat 1.9.0 figé + checklist `docs/CHECKLIST_RECETTE_1.9.0.md`.
Sortie attendue : lot intermédiaire prouvable (candidat `1.10.0-dev` ou patch UX), sans revendiquer G4 ni publication.

## Objectif produit

Rendre le premier usage immédiat, réversible et compréhensible, sans changer le positionnement MOBLS :

- confort / personnalisation ;
- calme, pédagogique, précis ;
- non médical, non marketing, non "AI-flavored" ;
- `RGAA_Audit` reste hors du widget.

## Hors périmètre Terra

- publication WordPress.org ;
- score de conformité ;
- redesign SaaS / medical ;
- nouveaux modules vision/lecture "vitrine" ;
- sync auto d'anomalies RGAA ;
- rewrite large du legacy `widget.js`.

## Ordre d'exécution

```text
T0 contrats/tests
 -> T2 reset séparé          (confiance)
 -> T1 premier écran         (immédiateté)
 -> T3 recherche enrichie    (différenciation)
 -> T4 mobile sheet          (usage réel)
 -> T5 admin lié             (cohérence)
 -> T6 docs/i18n/package
```

## T0 — Contrats et tests d'abord

Fichiers :

- `tests/shell.test.mjs`
- `tests/user-state.test.mjs`
- `tests/feature-controller.test.mjs`
- `tests/core-features.test.mjs`
- `tests/visual-regressions.test.js` si reflow concerné
- `TESTING.md`

Contrats à figer :

1. Premier écran : 3–5 besoins/profils, pas un catalogue.
2. `Désactiver les réglages actifs` ≠ `Effacer toutes mes préférences`.
3. Résultat de recherche : label, catégorie, effet court, état, count.
4. Mobile ≤ 390 : sheet quasi plein écran, 1 close, footer non bloquant.
5. Header public : actions primaires seulement ; utilitaires dans "Plus".

DoD T0 : tests/specs écrits avant le polish visible.

## T1 — Premier écran progressif

Fichiers :

- `templates/widget.php`
- `includes/feature-registry/sections.php`
- `src/js/runtime/shell.mjs`
- `src/js/runtime/core-features.mjs`
- `src/js/runtime/feature-controller.mjs`
- `assets/widget.css`

Comportement cible :

1. Ouverture → **Besoins fréquents** (3 profils + 1–2 actions utiles).
2. Résumé actif visible immédiatement.
3. **Ajustements** = catégories courantes.
4. **Outils avancés** = structure, diagnostics locaux, utilitaires secondaires.
5. Profil actif/partiel toujours visible s'il existe.

## T2 — Reset séparé (lot engagé)

Contrat produit :

| Action | Effet |
|---|---|
| Désactiver les réglages actifs (`#a11y-active-reset`) | éteint les features actives ; conserve favoris, historique et placement panneau |
| Effacer toutes mes préférences (`#a11y-reset`) | wipe features + favoris + historique + preset ; placement panneau conservé ; transaction annulable |

Fichiers :

- `templates/widget.php`
- `src/js/runtime/shell.mjs`
- `src/js/runtime/feature-controller.mjs`
- `src/js/runtime/user-state.mjs`
- `tests/shell.test.mjs`
- `tests/user-state.test.mjs`
- `tests/feature-controller.test.mjs`
- catalogues i18n si libellés publics changent

Décisions figées pour T2 :

1. Wipe total : confirmation navigateur simple (`window.confirm`) pour éviter une suppression accidentelle.
2. Undo après wipe total : une fois, via snapshot transactionnel.
3. Placement gauche/droite : conservé dans les deux resets.

DoD T2 :

- deux chemins de reset prouvés par tests ;
- favoris/historique survivant au reset actif ;
- aucun état résiduel après wipe total.

## T3 — Recherche par besoin enrichie

Fichiers :

- `templates/widget.php`
- `src/js/runtime/shell.mjs`
- search model / `feature-catalog.mjs` / registre PHP
- `assets/widget.css`
- tests shell + i18n

Carte résultat cible : label, catégorie, effet court, état, count, retour aux résultats.

## T4 — Mobile sheet

Fichiers :

- `assets/widget.css`
- `templates/widget.php` si structure header/footer
- `src/js/runtime/shell.mjs` / `shell-controllers.mjs`
- tests visuels / WordPress largeurs

Contrat ≤ 390 : quasi `100dvh`, header fixe, une fermeture évidente, footer non bloquant, scroll interne, safe-area.

## T5 — Admin lié (borné)

Périmètre serré :

1. Aperçu 320/390/1440 aligné au premier écran Terra.
2. Copy admin des resets/profils alignée.
3. Carte `RGAA_Audit` plus lisible, sans élargir le contrat.

## T6 — i18n, docs, preuves

- catalogues FR ;
- `RELEASE_NOTES.md` ;
- ce document maintenu à jour ;
- package + budget + static regressions ;
- frontière de statut explicite : Terra n'hérite pas automatiquement du G4 1.9.0.

## Preuves Terra

| Gate | Méthode | Obligatoire |
|---|---|---|
| Unit runtime | shell, user-state, feature-controller, core-features | oui |
| Visual | `npm run test:visual` + captures 320/390/1440 | oui pour T1/T4 |
| Package/budget | `package:verify` + `performance` | oui en sortie de lot |
| WordPress réel ciblé | open/search/reset/mobile/profils | oui |
| G4 complet | seulement si Terra devient release candidate | non pour lot intermédiaire |
| Publication | non | non |

## Risques et boucliers

| Risque | Bouclier |
|---|---|
| Casser le shell ESM 1.7.1–1.9.0 | tests shell d'abord, pas de retour à `widget.js` |
| Confondre reset actif / global | deux APIs + deux boutons + tests d'isolation storage |
| Budget assets | CSS d'abord, mesurer après chaque sous-lot |
| Wording glissant | revue copy + static regressions |
| Scope creep admin | T5 liste blanche |
| Fausse maturité release | docs Terra séparées ; G4 non hérité |

## État d'avancement

| Sous-lot | État |
|---|---|
| T0 contrats | fait (tests rouges/verts du contrat reset) |
| T2 reset séparé | fait dans le source courant (tests runtime PASS) |
| T1 premier écran | fait (tiers Besoins fréquents / Ajustements / Outils avancés) |
| T3 recherche | fait (cartes enrichies + count + retour aux résultats) |
| T4 mobile sheet | fait (sheet 320/390, close unique, safe-area) |
| T5 admin lié | fait (preview 320/390/1440 + copy RGAA/resets) |
| T6 sortie de lot | fait (docs/i18n notes; package/gates séparés) |


## Clôture Terra source

État au 2026-07-22 :

- T0/T1/T2/T3/T4/T5/T6 source livrés dans le checkout courant.
- Preuves automatisées ciblées : runtime shell/search/reset, static regressions, visual fixture mobile.
- Non revendiqué : recette WordPress réelle, G4 humain, publication WordPress.org, héritage automatique du ZIP 1.9.0 figé.
- Prochaine décision produit : soit rejouer la checklist 1.9.0 sur le ZIP figé, soit packager un candidat Terra distinct après rebuild/package:verify.


## Preuves automatisées exécutées (clôture Terra)

| Contrôle | Résultat |
|---|---|
| shell / user-state / feature-controller / static-regressions | PASS (42) |
| visual-regressions (fixture CSS, 320/390/768/1440) | PASS |
| admin-onboarding-preview | PASS (5) |
| preflight (PHP LocalWP 8.4.4) | PASS — 28 PHP, 92 JS, version 1.9.0 |
| package:verify / G4 / WordPress réel | NON EXÉCUTÉ |


## Candidat package 1.9.1

Artefact packagé depuis la vague Terra UX :

- ZIP : `dist/a11y-widget-1.9.1.zip`
- SHA-256 : `5090af7369cabc30ef6cdf78a319966f5f61146a0faa8a8a403ed8671af39e2b`
- Taille : 1 923 261 octets
- Budget initial : 227 856 / 256 000 octets (`passed: true`)
- Reproductibilité package:verify : PASS
- Gates d'identité 1.9.1 (manual/macos/publication preflight tests) : PASS

Frontière : ce package ne constitue ni G4 humain, ni recette WordPress réelle, ni GO WordPress.org. Le ZIP historique `1.9.0` reste intact.
