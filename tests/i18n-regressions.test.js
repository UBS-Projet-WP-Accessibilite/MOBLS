const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');
const assert = require('node:assert/strict');

const root = path.resolve(__dirname, '..');
const widgetSource = fs.readFileSync(path.join(root, 'assets', 'widget.js'), 'utf8');

function loadCatalogueFactory() {
  const startMarker = '// BEGIN runtime catalogue helper';
  const endMarker = '// END runtime catalogue helper';
  const start = widgetSource.indexOf(startMarker);
  const end = widgetSource.indexOf(endMarker);

  assert.notEqual(start, -1, 'The runtime catalogue helper start marker must exist.');
  assert.notEqual(end, -1, 'The runtime catalogue helper end marker must exist.');

  const helperSource = widgetSource.slice(start + startMarker.length, end);
  return vm.runInNewContext(
    `(() => { ${helperSource}; return createRuntimeCatalogue; })()`,
    {},
  );
}

test('server runtime catalogue replaces core strings and interpolates values', () => {
  const createRuntimeCatalogue = loadCatalogueFactory();
  const catalogueText = createRuntimeCatalogue({
    textContent: JSON.stringify({
      strings: {
        active_summary_none: 'SERVER: aucun actif',
        active_summary_many: 'SERVER: {count} actifs',
        favorite_add: 'SERVER: ajouter',
      },
    }),
  });

  assert.equal(catalogueText('active_summary_none', 'No active settings'), 'SERVER: aucun actif');
  assert.equal(
    catalogueText('active_summary_many', '{count} active settings', { count: 3 }),
    'SERVER: 3 actifs',
  );
  assert.equal(catalogueText('favorite_add', 'Add to favorites'), 'SERVER: ajouter');
  assert.equal(catalogueText('missing', 'Local value'), 'Local value');
});

test('invalid runtime JSON keeps local fallbacks', () => {
  const createRuntimeCatalogue = loadCatalogueFactory();
  const catalogueText = createRuntimeCatalogue({ textContent: '{invalid' });

  assert.equal(catalogueText('active_summary_none', 'No active settings'), 'No active settings');
});

test('visible widget fallbacks use English source copy without flagging linguistic data', () => {
  const visibleFrenchFallbacks = [
    'À gauche',
    'Le panneau est placé à gauche.',
    '%d rubriques trouvées dans l’aide.',
    'Aucun tutoriel ne correspond à cette recherche.',
    'Aucun réglage actif',
    'Annuler le dernier changement',
    'Réglages',
    'Arrêter les animations',
    'Variation lumineuse détectée',
    'Réinitialisation des réductions de déclencheurs visuels',
    'Visionneuse Braille de MOBLS',
    'MOBLS Montrer la visionneuse Braille au démarrage',
    'Détails Braille',
    'Copier la transcription braille',
    'Mode de lecture',
    'Sélectionnez un mode de lecture.',
    'Page entière',
    'Lecture en cours…',
    'Vitesse de lecture',
    'Chargement des voix…',
    'Commandes audio',
    'Fermer le sommaire',
    'Aéré doux',
    'Patterns de surlignage',
    'Aligner le texte à gauche',
    'Thème précédent',
    'Lecture confortable',
    'Contraste renforcé',
    'Sécurité visuelle',
    'Profil appliqué',
    'Retour utilisateur',
    'Le réglage vous aide-t-il ?',
    'J’accepte d’envoyer ce retour à l’équipe du site.',
    'Réglages migraines réinitialisés',
    'Déclaration d’accessibilité',
    'Créatrices de l’application',
    'Référentiel français qui décrit comment vérifier l’accessibilité numérique d’un site ou service.',
    'Structure de page',
    'Glossaire intégré',
    'Sélectionnez un mot dans la page, puis réessayez.',
  ];

  visibleFrenchFallbacks.forEach((copy) => {
    assert.equal(widgetSource.includes(copy), false, `visible French fallback retained: ${copy}`);
  });

  assert.match(widgetSource, /'à': '⠁'/, 'French braille mapping must remain data, not UI copy.');
  assert.match(widgetSource, /morphemes: \[[^\]]*'pré'/, 'Syllabification morphemes must remain data, not UI copy.');
  assert.match(widgetSource, /const LETTER_PATTERN = '\[A-Za-zÀ-ÖØ-öø-ÿ\]';/, 'Syllabification regex must remain data, not UI copy.');
});

test('catalogue integration preserves the public A11yWidget API contract', () => {
  assert.match(widgetSource, /const A11yAPI\s*=\s*\{/);
  assert.match(widgetSource, /registerFeature\(key, handler\)/);
  assert.match(widgetSource, /get\(key\)/);
  assert.match(widgetSource, /set\(key, value\)/);
  assert.match(widgetSource, /window\.A11yWidget\s*=\s*A11yAPI;/);
  assert.match(widgetSource, /catalogueText\('active_summary_none'/);
  assert.match(widgetSource, /catalogueText\('history_enabled'/);
  assert.match(widgetSource, /catalogueText\(\s*'structure_summary'/);
});
