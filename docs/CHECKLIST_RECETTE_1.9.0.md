# Checklist de recette — candidat 1.9.0

Date de cadrage : 2026-07-22.
Artefact de référence :

- ZIP : `dist/a11y-widget-1.9.0.zip`
- SHA-256 : `eead8d94d7c9f3259cfba315f92410fcb3ef2b6e261a39c9726a75550e3f4d8a`
- Docs d'exécution : `TESTING.md`, `docs/QA_G4_MANUAL.md`, `docs/UX_ROADMAP_1.9.0.md`

Cette checklist transforme le candidat technique 1.9.0 en décision GO / NO-GO.

Note Terra source : le checkout peut contenir des améliorations UX post-1.9.0 (resets séparés, premier écran progressif, recherche enrichie, mobile sheet). Elles ne valident pas le ZIP 1.9.0 figé tant qu’elles ne sont pas rejouées sur cet artefact exact.
Elle ne constitue ni une conformité RGAA/WCAG, ni une autorisation WordPress.org tant que les gates humains et externes ne sont pas signés.

## Frontière de statut

| Niveau | Signifie | Ne signifie pas |
|---|---|---|
| Tech green | Build, tests auto, package, budget verts | GO de publication |
| Runtime green | WordPress réel sans régression bloquante | Conformité RGAA/WCAG |
| G4 green | Zoom, NVDA, VoiceOver, Forced Colors PASS avec preuves | Certification d'accessibilité |
| Release GO | G4 signé + préflight + droits/slug/SVN OK | Validation produit exhaustive |

## Comment cocher

Pour chaque ligne : `PASS` / `FAIL` / `BLOQUÉ` / `NON EXÉCUTÉ`.
Un seul `FAIL` bloquant dans A–D ou H impose un NO-GO release.

### Rapport d'anomalie

```text
Titre :
Version : 1.9.0 / SHA eead8d94d7c9f3259cfba315f92410fcb3ef2b6e261a39c9726a75550e3f4d8a
WordPress / PHP / thème :
Navigateur / AT :
URL :
Étapes :
Obtenu :
Attendu :
Console :
Capture/vidéo :
Gravité : bloquant / majeur / mineur
Gate impacté : A/B/C/D/E/F/G/H/I
```

---

## A. Préflight local (automatisé)

| # | Contrôle | Commande / preuve | Résultat | Notes |
|---|---|---|---|---|
| A1 | Identité version | `package.json`, `a11y-widget.php`, `readme.txt` = 1.9.0 | NON EXÉCUTÉ | |
| A2 | Préflight | `npm run preflight` | NON EXÉCUTÉ | |
| A3 | Unit Node | `npm run test:unit` | NON EXÉCUTÉ | |
| A4 | PHPUnit | `npm run test:php` | NON EXÉCUTÉ | |
| A5 | Lint | `npm run lint` | NON EXÉCUTÉ | 0 erreur attendue |
| A6 | i18n | `npm run i18n` | NON EXÉCUTÉ | |
| A7 | Package | `npm run package:verify` | NON EXÉCUTÉ | SHA exact |
| A8 | Budget | `npm run performance` | NON EXÉCUTÉ | ≤ 256000 o |
| A9 | Visual fixture | `npm run test:visual` | NON EXÉCUTÉ | |
| A10 | Gates 1.9.0 | tests gate ciblés | NON EXÉCUTÉ | |

**Verdict A :** NON EXÉCUTÉ

---

## B. WordPress réel — installation et assets

Environnements minimum : WP 6.6/PHP 8.1, WP 7.0/PHP 8.3, thèmes bloc + classique, Chromium/Firefox/WebKit.

| # | Scénario | Attendu | Résultat | Notes |
|---|---|---|---|---|
| B1 | Activation plugin | pas d'erreur fatale | NON EXÉCUTÉ | |
| B2 | Désactivation / réactivation | site stable | NON EXÉCUTÉ | |
| B3 | Injection `wp_footer` | 1 seul `#a11y-widget-root` | NON EXÉCUTÉ | |
| B4 | Shortcode `[a11y_widget]` | 1 instance, pas de double ID | NON EXÉCUTÉ | |
| B5 | Assets nominaux | `widget.css` + `widget-core.js` ; pas de `widget.js` | NON EXÉCUTÉ | |
| B6 | Lazy Structure | Structure charge son chunk seulement | NON EXÉCUTÉ | |
| B7 | Console | 0 erreur JS bloquante | NON EXÉCUTÉ | |
| B8 | Builders cibles | Elementor / Beaver si requis | NON EXÉCUTÉ | |

Commandes utiles :

```bash
npm run package:verify
npm run playground:prepare
# A11Y_WORDPRESS_URL=... A11Y_BROWSER=chromium|firefox|webkit npm run test:wordpress
```

**Verdict B :** NON EXÉCUTÉ

---

## C. Shell public — commandes visibles

Largeurs obligatoires : 320 / 390 / 1440. Vider `localStorage` au début de chaque largeur.

| # | Commande | Attendu | 320 | 390 | 1440 | Notes |
|---|---|---|---|---|---|---|
| C1 | Ouverture clavier/souris | panneau ouvert, focus dedans | NON EXÉCUTÉ | NON EXÉCUTÉ | NON EXÉCUTÉ | |
| C2 | Fermeture croix | focus revient au lanceur | NON EXÉCUTÉ | NON EXÉCUTÉ | NON EXÉCUTÉ | |
| C3 | `Échap` panneau | ferme panneau, focus lanceur | NON EXÉCUTÉ | NON EXÉCUTÉ | NON EXÉCUTÉ | |
| C4 | Aide | `Échap` ferme seulement l'aide | NON EXÉCUTÉ | NON EXÉCUTÉ | NON EXÉCUTÉ | |
| C5 | Raccourcis | focus piégé, croix/`Échap` OK | NON EXÉCUTÉ | NON EXÉCUTÉ | NON EXÉCUTÉ | |
| C6 | Placement G/D | côté persisté + annonce live | NON EXÉCUTÉ | NON EXÉCUTÉ | NON EXÉCUTÉ | |
| C7 | Structure | retour panneau principal | NON EXÉCUTÉ | NON EXÉCUTÉ | NON EXÉCUTÉ | |
| C8 | Retours / Infos | section restaurée à la fermeture | NON EXÉCUTÉ | NON EXÉCUTÉ | NON EXÉCUTÉ | |
| C9 | Mode modal | pas de fuite de focus | NON EXÉCUTÉ | NON EXÉCUTÉ | NON EXÉCUTÉ | |
| C10 | Mode interactif | pas d'isolation stricte | NON EXÉCUTÉ | NON EXÉCUTÉ | NON EXÉCUTÉ | |

**Verdict C :** NON EXÉCUTÉ

---

## D. État utilisateur — profils, favoris, reset, undo

| # | Scénario | Attendu | Résultat | Notes |
|---|---|---|---|---|
| D1 | Activer 3 réglages | compteur résumé = 3 | NON EXÉCUTÉ | |
| D2 | Reload | préférences persistées | NON EXÉCUTÉ | |
| D3 | Annuler | dernier état restauré | NON EXÉCUTÉ | |
| D4 | Favoris 5 max | 6e refusé, ordre conservé | NON EXÉCUTÉ | |
| D5 | Historique | local only, vidé par wipe total | NON EXÉCUTÉ | |
| D6 | Profil complet | `aria-pressed` + effets | NON EXÉCUTÉ | |
| D7 | Profil partiel | visible sans `aria-pressed` | NON EXÉCUTÉ | |
| D8 | Désactiver ce profil | n'efface pas favoris/historique | NON EXÉCUTÉ | |
| D9 | Désactiver les réglages actifs | features off, favoris/historique conservés | NON EXÉCUTÉ | contrat Terra T2 |
| D10 | Effacer toutes mes préférences | wipe localStorage widget + favoris/historique | NON EXÉCUTÉ | contrat Terra T2 |
| D11 | Concurrence reset/profil | pas de corruption d'état | NON EXÉCUTÉ | |

**Verdict D :** NON EXÉCUTÉ

---

## E. Recherche, modules, wording

| # | Zone | Checks | Résultat | Notes |
|---|---|---|---|---|
| E1 | Recherche besoins | synonymes clés (`mal aux yeux`, etc.) | NON EXÉCUTÉ | |
| E2 | Vision | contrastes, daltonisme, focus non masqué | NON EXÉCUTÉ | |
| E3 | Lecture | guide, espacements, syllabification | NON EXÉCUTÉ | |
| E4 | Mouvement | animations réduites, wording prudent | NON EXÉCUTÉ | |
| E5 | Audio confort | jamais "lecteur d'écran" | NON EXÉCUTÉ | |
| E6 | Braille visuel | jamais "plage braille" | NON EXÉCUTÉ | |
| E7 | Wording global | pas de promesse conformité/médicale | NON EXÉCUTÉ | |

**Verdict E :** NON EXÉCUTÉ

---

## F. Responsive / zoom / forced colors

| # | Cas | Attendu | Résultat | Notes |
|---|---|---|---|---|
| F1 | 320 / 360 / 390 | pas de scroll horizontal global | NON EXÉCUTÉ | |
| F2 | 390x520 | scroll interne utilisable | NON EXÉCUTÉ | |
| F3 | 768 / desktop | header non chevauché | NON EXÉCUTÉ | |
| F4 | Zoom 200 % | actions essentielles atteignables | NON EXÉCUTÉ | |
| F5 | Zoom 400 % | reflow narrow, focus non masqué | NON EXÉCUTÉ | |
| F6 | Forced Colors natif | états/focus distinguables | NON EXÉCUTÉ | |
| F7 | Cibles tactiles | >= 24x24, viser 44x44 | NON EXÉCUTÉ | |

**Verdict F :** NON EXÉCUTÉ

---

## G. Administration 1.9.0

| # | Page / flux | Attendu | Résultat | Notes |
|---|---|---|---|---|
| G1 | Onboarding | invitation non forcée | NON EXÉCUTÉ | |
| G2 | Assistant dynamique | champs dépendants conservés | NON EXÉCUTÉ | |
| G3 | Enregistrer et prévisualiser | 320 / 390 / 1440 | NON EXÉCUTÉ | |
| G4 | Réglages panneaux | utilisables sans JS | NON EXÉCUTÉ | |
| G5 | Recherche / filtres fonctions | ne mutent pas les cases | NON EXÉCUTÉ | |
| G6 | Périmètre | snapshot réversible | NON EXÉCUTÉ | |
| G7 | Import config | diff, single-use, backup | NON EXÉCUTÉ | |
| G8 | Retours admin | pagination, filtres, archive, purge | NON EXÉCUTÉ | |
| G9 | Gutenberg authoring | pas de score / conformité | NON EXÉCUTÉ | |
| G10 | Santé widget | diagnostic local | NON EXÉCUTÉ | |
| G11 | Intégration RGAA_Audit | wording prudent | NON EXÉCUTÉ | |
| G12 | Crédits / Audit et suivi | pages lisibles | NON EXÉCUTÉ | |

**Verdict G :** NON EXÉCUTÉ

---

## H. G4 humain bloquant

Référence : `docs/QA_G4_MANUAL.md` + `docs/QA_G4_RESULT.example.json`.

| ID | Environnement | Résultat | Preuves | Notes |
|---|---|---|---|---|
| G4-Z200 | zoom navigateur réel 200 % | NON EXÉCUTÉ | | |
| G4-Z400 | zoom 400 % | NON EXÉCUTÉ | | |
| G4-NVDA | NVDA + Firefox Windows | NON EXÉCUTÉ | | |
| G4-VO | VoiceOver + Safari macOS | NON EXÉCUTÉ | | |
| G4-FC | Forced Colors Windows natif | NON EXÉCUTÉ | | |

Puis :

```bash
npm run release:gate -- <g4-result.json>
npm run release:preflight -- <repertoire-release-ready>
```

**Verdict H :** NON EXÉCUTÉ

---

## I. Publication (externe)

| # | Gate | Résultat | Notes |
|---|---|---|---|
| I1 | Droits push GitHub MOBLS | NON EXÉCUTÉ | |
| I2 | Slug WordPress.org | NON EXÉCUTÉ | |
| I3 | SVN `/assets` + trunk | NON EXÉCUTÉ | |
| I4 | Plugin Check CI | NON EXÉCUTÉ | |
| I5 | Décision humaine de publication | NON EXÉCUTÉ | |

**Verdict I :** NON EXÉCUTÉ

---

## Matrice de décision

| Situation | Décision |
|---|---|
| A FAIL | stop, corriger le candidat |
| B/C/D bloquant | stop release, hotfix 1.9.x |
| E/F/G mineur | noter, décider si 1.9.0 ou Terra |
| H non exécuté | 1.9.0 = candidat technique seulement |
| H PASS + I FAIL | livrable privé possible, pas WordPress.org |
| H PASS + I PASS | GO publication possible |

## Synthèse finale

| Gate | Verdict | Date | Testeur |
|---|---|---|---|
| A Préflight | NON EXÉCUTÉ | | |
| B WordPress réel | NON EXÉCUTÉ | | |
| C Shell public | NON EXÉCUTÉ | | |
| D État utilisateur | NON EXÉCUTÉ | | |
| E Modules / wording | NON EXÉCUTÉ | | |
| F Responsive / zoom | NON EXÉCUTÉ | | |
| G Administration | NON EXÉCUTÉ | | |
| H G4 | NON EXÉCUTÉ | | |
| I Publication | NON EXÉCUTÉ | | |
| **Décision globale** | **NON EXÉCUTÉ** | | |
