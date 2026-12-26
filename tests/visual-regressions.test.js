const fs = require('fs');
const path = require('path');
const assert = require('assert');

let chromium;
try {
  ({ chromium } = require('playwright'));
} catch (err) {
  console.error('Visual regression checks require Playwright. Run npm install before testing.');
  console.error(err);
  process.exit(1);
}

const root = path.resolve(__dirname, '..');
const css = fs.readFileSync(path.join(root, 'assets', 'widget.css'), 'utf8');
const artifactDir = process.env.A11Y_VISUAL_ARTIFACTS
  ? path.resolve(process.env.A11Y_VISUAL_ARTIFACTS)
  : path.resolve(root, '..', '_artifacts', 'a11y-widget-visual-tests');

fs.mkdirSync(artifactDir, { recursive: true });

const html = `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <style>${css}</style>
</head>
<body>
  <main style="min-height: 160vh; padding: 24px; font-family: system-ui, sans-serif;">
    <h1>Page de test</h1>
    <p>Texte de démonstration pour tester le panneau du widget.</p>
  </main>
  <div id="a11y-widget-root" class="a11y-root a11y-root--mode-modal a11y-root--theme-mobls is-open">
    <section class="a11y-panel is-right" id="a11y-panel" aria-hidden="false">
      <header class="a11y-header">
        <div class="a11y-header__title-row">
          <h2 id="a11y-title" class="a11y-title">Accessibilité et lecture</h2>
          <button type="button" class="a11y-close" aria-label="Fermer le panneau">×</button>
        </div>
      </header>
      <div class="a11y-content">
        <form class="a11y-search" role="search">
          <label class="a11y-search__label" for="a11y-search">Rechercher une fonctionnalité</label>
          <input id="a11y-search" class="a11y-search__input" type="search" placeholder="Rechercher une fonctionnalité…" />
        </form>
        <section class="a11y-active-summary has-active" aria-label="Résumé des réglages actifs">
          <span class="a11y-active-summary__count">2</span>
          <span class="a11y-active-summary__label">2 réglages actifs</span>
          <button type="button" class="a11y-active-summary__undo">Annuler</button>
          <button type="button" class="a11y-active-summary__reset">Désactiver les réglages actifs</button>
          <details class="a11y-active-history">
            <summary class="a11y-active-history__summary">Historique</summary>
            <ol class="a11y-active-history__list">
              <li class="a11y-active-history__item">
                <span class="a11y-active-history__state a11y-active-history__state--on">Activé</span>
                <span class="a11y-active-history__label">Guide de lecture</span>
                <time class="a11y-active-history__time">14:30</time>
              </li>
            </ol>
          </details>
        </section>
        <section class="a11y-favorites" aria-labelledby="a11y-favorites-title">
          <div class="a11y-favorites__header">
            <h3 class="a11y-favorites__title" id="a11y-favorites-title">Favoris</h3>
            <p class="a11y-favorites__count">2/5</p>
          </div>
          <div class="a11y-favorites__list">
            <article class="a11y-card a11y-card--standard-toggle a11y-card--favorite">
              <div class="meta">
                <span class="context">Lecture</span>
                <span class="a11y-feature-title-line">
                  <button type="button" class="a11y-favorite-toggle is-active" aria-pressed="true"><span aria-hidden="true">★</span></button>
                  <span class="label">Guide de lecture</span>
                  <span class="a11y-favorite-reorder" data-role="favorite-reorder">
                    <button type="button" class="a11y-favorite-move" disabled aria-disabled="true"><span aria-hidden="true">↑</span></button>
                    <button type="button" class="a11y-favorite-move"><span aria-hidden="true">↓</span></button>
                  </span>
                </span>
                <span class="hint">Règle de lecture et sommaire automatique.</span>
              </div>
              <button type="button" class="a11y-standard-toggle" aria-pressed="true">Activé</button>
            </article>
          </div>
        </section>
        <section class="a11y-tabs" data-role="section-accordion">
          <div class="a11y-tier a11y-tier--frequent" data-role="panel-tier" data-tier="frequent">
            <div class="a11y-tier__header">
              <h4 class="a11y-tier__title">Besoins fréquents</h4>
              <p class="a11y-tier__hint">Commencez par un besoin courant, puis affinez si nécessaire.</p>
            </div>
            <div class="a11y-tab-item">
              <h5 class="a11y-tab-heading"><button type="button" class="a11y-tab is-active" aria-expanded="true"><span class="a11y-tab__label">Profils rapides</span></button></h5>
            </div>
          </div>
          <div class="a11y-tier a11y-tier--adjustments" data-role="panel-tier" data-tier="adjustments">
            <div class="a11y-tier__header">
              <h4 class="a11y-tier__title">Ajustements</h4>
              <p class="a11y-tier__hint">Affinez l’affichage, la lecture et les interactions.</p>
            </div>
          </div>
        </section>
        <article class="a11y-card a11y-card--braille">
          <div class="a11y-braille__header">
            <div class="meta">
              <span class="label">Braille visuel non contracté</span>
              <span class="hint">Démonstration en caractères braille Unicode.</span>
            </div>
          </div>
          <details class="a11y-mobile-compact a11y-mobile-compact--braille">
            <summary class="a11y-mobile-compact__summary">
              <span class="a11y-mobile-compact__summary-text">
                <span class="a11y-mobile-compact__label">Détails Braille</span>
                <span class="a11y-mobile-compact__state">Mode visuel · non contracté</span>
              </span>
              <span class="a11y-mobile-compact__icon" aria-hidden="true">⌄</span>
            </summary>
            <div class="a11y-mobile-compact__content">
              <section class="a11y-braille__section a11y-braille__section--viewer">
                <p class="a11y-braille__title">Visionneuse Braille de MOBLS</p>
                <div class="a11y-braille-viewer">
                  <div class="a11y-braille-viewer__titlebar">
                    <span class="a11y-braille-viewer__icon" aria-hidden="true"></span>
                    <span class="a11y-braille-viewer__title">Visionneuse Braille de MOBLS</span>
                    <span class="a11y-braille-viewer__tools">
                      <button type="button" class="a11y-braille-viewer__tool">Copier</button>
                      <button type="button" class="a11y-braille-viewer__tool">Agrandir</button>
                      <button type="button" class="a11y-braille-viewer__tool">Détacher</button>
                    </span>
                    <span class="a11y-braille-viewer__close" aria-hidden="true">×</span>
                  </div>
                  <div class="a11y-braille-viewer__display">
                    <div class="a11y-braille-viewer__cells" aria-hidden="true">⠍⠕⠃⠇⠎ ⠍⠕⠝⠞⠗⠑⠗</div>
                    <div class="a11y-braille-viewer__text">MOBLS Montrer la visionneuse Braille</div>
                  </div>
                  <div class="a11y-braille-viewer__footer">
                    <p class="a11y-braille-viewer__mode">Mode affiché : Braille non contracté</p>
                    <p class="a11y-braille-viewer__status"></p>
                    <div class="a11y-braille-viewer__options">
                      <span class="a11y-braille-viewer__option"><span class="a11y-braille-viewer__checkbox"></span><span>Montrer la visionneuse Braille au démarrage</span></span>
                      <span class="a11y-braille-viewer__option"><span class="a11y-braille-viewer__checkbox"></span><span>Suivi de la sélection vers une cellule</span></span>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </details>
        </article>
      </div>
      <footer class="a11y-footer">
        <div class="a11y-footer__group a11y-footer__group--start">
          <button type="button" class="a11y-btn a11y-btn--reset" id="a11y-reset">Effacer toutes mes préférences</button>
        </div>
        <div class="a11y-footer__group a11y-footer__group--end">
          <button type="button" class="a11y-btn a11y-btn--icon a11y-footer__close" id="a11y-close2" aria-label="Fermer le panneau">×</button>
        </div>
      </footer>
    </section>
  </div>
</body>
</html>`;

async function run() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const viewports = [
    { name: 'mobile-320', width: 320, height: 720 },
    { name: 'mobile-390', width: 390, height: 844 },
    { name: 'tablet-768', width: 768, height: 1024 },
    { name: 'desktop-1440', width: 1440, height: 900 },
  ];

  for (const viewport of viewports) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.setContent(html, { waitUntil: 'load' });
    await page.screenshot({ path: path.join(artifactDir, `${viewport.name}.png`), fullPage: true });
    const result = await page.evaluate(() => {
      const panel = document.querySelector('.a11y-panel');
      const summary = document.querySelector('.a11y-active-summary');
      const favorites = document.querySelector('.a11y-favorites');
      const compact = document.querySelector('.a11y-mobile-compact');
      const compactSummary = document.querySelector('.a11y-mobile-compact__summary');
      const compactState = document.querySelector('.a11y-mobile-compact__state');
      const viewer = document.querySelector('.a11y-braille-viewer');
      const panelRect = panel.getBoundingClientRect();
      const compactSummaryRect = compactSummary.getBoundingClientRect();
      const compactStateRect = compactState.getBoundingClientRect();
      const viewerRect = viewer.getBoundingClientRect();
      const header = document.querySelector('.a11y-header');
      const footer = document.querySelector('.a11y-footer');
      const footerClose = document.querySelector('.a11y-footer__close');
      const headerClose = document.querySelector('.a11y-close');
      const footerCloseStyle = footerClose ? getComputedStyle(footerClose) : null;
      return {
        bodyOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
        panelWidth: panelRect.width,
        panelHeight: panelRect.height,
        panelTop: panelRect.top,
        panelBottom: panelRect.bottom,
        summaryHeight: summary.getBoundingClientRect().height,
        favoritesHeight: favorites.getBoundingClientRect().height,
        compactOpen: compact.open,
        compactSummaryVisible: compactSummaryRect.width > 0 && compactSummaryRect.height > 0,
        compactStateText: compactState.textContent.trim(),
        compactStateVisible: compactStateRect.width > 0 && compactStateRect.height > 0,
        viewerWidth: viewerRect.width,
        viewerHeight: viewerRect.height,
        viewerVisible: viewerRect.width > 0 && viewerRect.height > 0,
        headerHeight: header ? header.getBoundingClientRect().height : 0,
        footerHeight: footer ? footer.getBoundingClientRect().height : 0,
        headerCloseVisible: headerClose ? headerClose.getBoundingClientRect().width > 0 : false,
        footerCloseVisuallyHidden: footerCloseStyle ? (footerCloseStyle.position === 'absolute' || footerCloseStyle.clipPath.includes('inset') || footerCloseStyle.width === '1px') : true,
      };
    });
    assert.strictEqual(result.bodyOverflow, false, `${viewport.name}: page must not have horizontal overflow.`);
    assert(result.panelWidth <= viewport.width + 1, `${viewport.name}: panel must fit in viewport width.`);
    assert(result.panelHeight <= viewport.height + 1, `${viewport.name}: panel must fit in viewport height.`);
    if (viewport.width <= 390) {
      assert(result.panelHeight >= viewport.height * 0.92, `${viewport.name}: mobile sheet must occupy nearly full viewport height.`);
      assert(result.panelTop <= 2, `${viewport.name}: mobile sheet must start near the top edge.`);
      assert(result.headerCloseVisible, `${viewport.name}: header close must remain the primary close action.`);
      assert(result.footerCloseVisuallyHidden, `${viewport.name}: footer close must be demoted on mobile sheet.`);
      assert(result.headerHeight > 0 && result.footerHeight > 0, `${viewport.name}: sticky header/footer chrome must remain present.`);
    }
    assert(result.summaryHeight > 0, `${viewport.name}: active summary must be visible.`);
    assert(result.favoritesHeight > 0, `${viewport.name}: favorites section must be visible.`);
    if (viewport.width <= 520) {
      assert.strictEqual(result.compactOpen, false, `${viewport.name}: compact Braille details must start collapsed.`);
      assert(result.compactSummaryVisible, `${viewport.name}: compact Braille summary must be visible.`);
      assert.strictEqual(result.compactStateText, 'Mode visuel · non contracté', `${viewport.name}: compact Braille summary must expose the current mode.`);
      assert(result.compactStateVisible, `${viewport.name}: compact Braille state must be visible.`);
      assert.strictEqual(result.viewerVisible, false, `${viewport.name}: Braille viewer must be hidden while compact details are collapsed.`);
      await page.click('.a11y-mobile-compact__summary');
      const opened = await page.evaluate(() => {
        const panel = document.querySelector('.a11y-panel');
        const viewer = document.querySelector('.a11y-braille-viewer');
        const viewerRect = viewer.getBoundingClientRect();
        return {
          panelWidth: panel.getBoundingClientRect().width,
          viewerWidth: viewerRect.width,
          viewerVisible: viewerRect.width > 0 && viewerRect.height > 0,
        };
      });
      assert(opened.viewerVisible, `${viewport.name}: Braille viewer must become visible after opening compact details.`);
      assert(opened.viewerWidth <= opened.panelWidth, `${viewport.name}: opened Braille viewer must fit inside panel.`);
    } else {
      assert.strictEqual(result.compactSummaryVisible, false, `${viewport.name}: compact summary must stay hidden on desktop.`);
      assert(result.viewerVisible, `${viewport.name}: Braille viewer must be visible on desktop.`);
      assert(result.viewerWidth <= result.panelWidth, `${viewport.name}: Braille viewer must fit inside panel.`);
    }
  }

  await browser.close();
  console.log('Visual regression checks passed.');
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
