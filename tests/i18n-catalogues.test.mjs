import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import test from 'node:test';

function decode(block, key) {
  const lines = block.split('\n');
  const index = lines.findIndex(line => line.startsWith(`${key} `));
  if (index < 0) return null;
  let value = JSON.parse(lines[index].slice(key.length + 1));
  for (let cursor = index + 1; cursor < lines.length && lines[cursor].startsWith('"'); cursor += 1) {
    value += JSON.parse(lines[cursor]);
  }
  return value;
}

function parsePo(source) {
  const entries = new Map();
  source.trimEnd().split(/\n\n+/).slice(1).forEach(block => {
    const id = decode(block, 'msgid');
    if (!id) return;
    const plural = decode(block, 'msgid_plural');
    entries.set(id, {
      plural,
      values: plural
        ? [decode(block, 'msgstr[0]'), decode(block, 'msgstr[1]')]
        : [decode(block, 'msgstr')],
    });
  });
  return entries;
}

const placeholders = value => [...String(value).matchAll(/%(?:\d+\$)?[a-z]|\{\{[^}]+\}\}|\{[^}]+\}/gi)]
  .map(match => match[0])
  .sort();
const tags = value => [...String(value).matchAll(/<\/?[a-z][^>]*>/gi)].map(match => match[0].replace(/^<\//, '<')).sort();

const potSource = await readFile(new URL('../languages/a11y-widget.pot', import.meta.url), 'utf8');
const poSource = await readFile(new URL('../languages/a11y-widget-fr_FR.po', import.meta.url), 'utf8');
const pot = parsePo(potSource);
const po = parsePo(poSource);

test('French catalogue is complete and preserves placeholders, plurals and HTML', () => {
  assert.equal(po.size, pot.size);
  pot.forEach((entry, id) => {
    const translated = po.get(id);
    assert.ok(translated, id);
    assert.equal(translated.values.every(Boolean), true, id);
    assert.deepEqual(placeholders(translated.values[0]), placeholders(id), id);
    assert.deepEqual(tags(translated.values[0]), tags(id), id);
    if (entry.plural) {
      assert.equal(translated.values.length, 2, id);
      assert.deepEqual(placeholders(translated.values[1]), placeholders(entry.plural), entry.plural);
      assert.deepEqual(tags(translated.values[1]), tags(entry.plural), entry.plural);
    }
  });
  assert.match(poSource, /Plural-Forms: nplurals=2; plural=\(n > 1\);/);
});

test('English source catalogue has no residual French interface strings', () => {
  const withoutNames = potSource
    .replaceAll('Noémie Masclef', '')
    .replaceAll('Gaëlle Sing Ling', '')
    .replaceAll('Jérôme Le Gousse', '');
  assert.doesNotMatch(withoutNames, /[àâçéèêëîïôûùüÿœ]/i);
  assert.doesNotMatch(withoutNames, /msgid "(?:Aucun|Aucune|Activer|Afficher|Fermer|Enregistrer|Réinitialiser|Vérifier|Choisissez)\b/);
});

test('French pack restores representative public, admin and editor wording exactly', () => {
  assert.equal(po.get('Accessibility and reading').values[0], 'Accessibilité et lecture');
  assert.equal(po.get('Widget Settings').values[0], 'Réglages du widget');
  assert.equal(po.get('Editorial checks').values[0], 'Vérifications éditoriales');
  assert.equal(po.get('Show hidden visual: {label}').values[0], 'Afficher le visuel masqué : {label}');
  assert.equal(po.get('Indicative editorial guidance. RGAA_Audit remains the source of truth for criteria, evidence, issues, and compliance statuses.').values[0], 'Repérage éditorial indicatif. RGAA_Audit reste la source de vérité pour les critères, preuves, anomalies et statuts de conformité.');
});

test('compiled MO and handle-based editor catalogues are present and scoped', async () => {
  const mo = await stat(new URL('../languages/a11y-widget-fr_FR.mo', import.meta.url));
  assert.ok(mo.size > 0);
  const authoring = JSON.parse(await readFile(new URL('../languages/a11y-widget-fr_FR-a11y-widget-authoring.json', import.meta.url), 'utf8'));
  const assistant = JSON.parse(await readFile(new URL('../languages/a11y-widget-fr_FR-a11y-widget-scope-assistant.json', import.meta.url), 'utf8'));
  const authoringMessages = authoring.locale_data.messages;
  const assistantMessages = assistant.locale_data.messages;
  assert.equal(authoringMessages['Editorial checks'][0], 'Vérifications éditoriales');
  assert.equal(authoringMessages['Locate block'][0], 'Localiser le bloc');
  assert.equal(authoringMessages['A source declaration can constrain reflow or create horizontal scrolling.'][0], 'Une déclaration de la source peut contraindre le reflow ou créer un défilement horizontal.');
  assert.match(authoringMessages['Structure and reflow laboratory: explicit block source only. It cannot inspect theme CSS, final DOM, responsive breakpoints, rendered target boxes or spacing, focus order, runtime status announcements, or actual overflow.'][0], /Laboratoire structure et reflow/);
  assert.equal(authoringMessages['Chart series declare color without a local non-color cue for every series.'][0], 'Les séries du graphique déclarent des couleurs sans repère local non chromatique pour chacune d’elles.');
  assert.match(authoringMessages['Media and chart laboratory: declared block evidence only. It cannot decode media, judge captions or descriptions, infer chart meaning from pixels, inspect canvas drawing code, or prove keyboard, touch, color, contrast, or hover behavior.'][0], /Laboratoire médias et graphiques/);
  assert.equal(assistantMessages.Remove[0], 'Retirer');
  assert.deepEqual(assistantMessages['%d match'], ['%d correspondance', '%d correspondances']);
  assert.equal(Object.hasOwn(authoringMessages, 'User feedback'), false);
});

