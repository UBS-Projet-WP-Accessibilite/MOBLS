const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const vm = require('node:vm');

(async () => {
  const moduleUrl = pathToFileURL(path.resolve(__dirname, '../src/js/groups/reading-syllabification.mjs')).href;
  const { FRENCH_HYPHENATION_DATA, insertReadingGuideMiddots, syllabifyReadingGuideWord } = await import(moduleUrl);

  assert.deepEqual(FRENCH_HYPHENATION_DATA, {
    strategy: 'bounded-french-heuristic',
    maxWordLength: 96,
  });
  assert.equal(Object.isFrozen(FRENCH_HYPHENATION_DATA), true);

  const expectedPairs = new Map([
    ['bonjour', 'bon·jour'],
    ['famille', 'fa·mille'],
    ['travailleur', 'tra·vailleur'],
    ['communication', 'com·mu·ni·ca·tion'],
    ['accentuation', 'ac·cen·tua·tion'],
    ['aération', 'aé·ra·tion'],
    ['éducation', 'édu·ca·tion'],
    ['coïncidence', 'coïn·ci·dence'],
    ['psychiatre', 'psy·chiatre'],
    ['parler', 'par·ler'],
    ['Éléphant', 'Élé·phant'],
  ]);

  for (const [word, expected] of expectedPairs) {
    assert.equal(syllabifyReadingGuideWord(word), expected, word);
  }

  const legacySource = fs.readFileSync(path.resolve(__dirname, '../assets/widget.js'), 'utf8');
  const legacyStart = legacySource.indexOf('const MAX_HEURISTIC_WORD_LENGTH = 96;');
  const legacyEnd = legacySource.indexOf('function applyReadingGuideSyllablesToElement', legacyStart);
  assert.ok(legacyStart >= 0 && legacyEnd > legacyStart, 'legacy heuristic markers');
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(`${legacySource.slice(legacyStart, legacyEnd)};this.syllabify=syllabifyReadingGuideWord;`, sandbox);
  for (const [word, expected] of expectedPairs) {
    assert.equal(sandbox.syllabify(word), expected, `legacy ${word}`);
  }

  ['paille', 'brouille', 'mœurs', 'SOUFFLE'].forEach(word => {
    assert.equal(syllabifyReadingGuideWord(word).includes('·'), false, word);
  });
  assert.equal(insertReadingGuideMiddots('Bonjour ! Éducation.'), 'Bon·jour ! Édu·ca·tion.');
  assert.equal(insertReadingGuideMiddots('« COMMUNICATION », parler ?'), '« COM·MU·NI·CA·TION », par·ler ?');
  assert.equal(insertReadingGuideMiddots('E\u0301ducation; déjà.'), 'E\u0301du·ca·tion; dé·jà.');
  assert.equal(syllabifyReadingGuideWord(`a${'b'.repeat(96)}a`), `a${'b'.repeat(96)}a`, 'bounded input');
  assert.equal(syllabifyReadingGuideWord('bon\u00ADjour'), 'bon\u00ADjour', 'existing soft hyphen');

  const descriptor = Object.getOwnPropertyDescriptor(String.prototype, 'normalize');
  Object.defineProperty(String.prototype, 'normalize', { value: undefined, writable: true, configurable: true });
  try {
    assert.equal(syllabifyReadingGuideWord('bonjour'), 'bon·jour');
    assert.equal(syllabifyReadingGuideWord('parler'), 'par·ler');
    assert.equal(syllabifyReadingGuideWord('Éléphant'), 'Élé·phant');
  } finally {
    if (descriptor) Object.defineProperty(String.prototype, 'normalize', descriptor);
    else delete String.prototype.normalize;
  }

  console.log('All ESM syllabification checks passed.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
