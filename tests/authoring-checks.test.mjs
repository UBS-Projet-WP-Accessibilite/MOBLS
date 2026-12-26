import assert from 'node:assert/strict';
import test from 'node:test';
import { analyzeAuthoringBlocks } from '../src/js/editor/authoring-checks.mjs';

const block = (clientId, name, attributes = {}, innerBlocks = []) => ({
  clientId,
  name,
  attributes,
  innerBlocks,
});

test('analyzer follows nested document order and reports bounded authoring checks', () => {
  const results = analyzeAuthoringBlocks([
    block('h2', 'core/heading', { level: 2, content: 'Section' }),
    block('group', 'core/group', {}, [
      block('image', 'core/image', { alt: '' }),
      block('paragraph', 'core/paragraph', { content: '<a href="/more">En savoir plus</a>' }),
      block('h4', 'core/heading', { level: 4, content: 'Détail' }),
      block('button', 'core/button', { text: '<span> </span>' }),
      block('video', 'core/video', { tracks: [{ kind: 'captions', src: '/captions.vtt' }] }),
    ]),
  ]);

  assert.deepEqual(
    results.map(result => [result.clientId, result.rule, result.type]),
    [
      ['image', 'image-alt-review', 'needs-review'],
      ['paragraph', 'ambiguous-link', 'problem'],
      ['h4', 'heading-level-jump', 'problem'],
      ['button', 'empty-button', 'problem'],
      ['video', 'media-alternatives-review', 'needs-review'],
      ['video', 'rendered-flash-analysis-unsupported', 'unsupported'],
    ],
  );
  results.forEach(result => {
    assert.equal(typeof result.explanation, 'string');
    assert.equal(typeof result.instruction, 'string');
    assert.equal(Array.isArray(result.evidence), true);
    assert.equal(result.action.type, 'select-block');
    assert.ok(result.action.label.length > 0);
  });
  assert.match(results.find(result => result.rule === 'image-alt-review').instruction, /alternative text/i);
  assert.match(results.find(result => result.rule === 'ambiguous-link').instruction, /destination or action/i);
  assert.match(results.find(result => result.rule === 'heading-level-jump').instruction, /h3/i);
  assert.match(results.find(result => result.rule === 'empty-button').instruction, /label/i);
  assert.match(results.find(result => result.rule === 'media-alternatives-review').instruction, /captions/i);
  assert.match(results.find(result => result.rule === 'rendered-flash-analysis-unsupported').limitation, /No pass or fail/i);
});

test('analyzer avoids absence-of-h1 and common valid-content false positives', () => {
  const results = analyzeAuthoringBlocks([
    block('heading', 'core/heading', { level: 2, content: 'Titre autonome' }),
    block('image', 'core/image', { alt: 'Personne utilisant un ordinateur' }),
    block('paragraph', 'core/paragraph', { content: '<a href="/contact">Contacter le service accessibilité</a>' }),
    block('icon-link', 'core/html', { content: '<a href="/accueil" aria-label="Retour à l’accueil"><svg></svg></a>' }),
    block('button', 'core/button', { text: 'Envoyer la demande' }),
    block('gallery', 'core/gallery', {}, [
      block('caption', 'core/paragraph', { content: 'Légende sans lien' }),
    ]),
  ]);

  assert.deepEqual(results, []);
});

test('audio is review-only and malformed or empty input stays safe', () => {
  assert.deepEqual(analyzeAuthoringBlocks(null), []);
  const results = analyzeAuthoringBlocks([null, block('audio', 'core/audio', { caption: 'Entretien' })]);
  assert.equal(results.length, 1);
  assert.equal(results[0].type, 'needs-review');
  assert.equal(results.some(result => result.rule === 'missing-h1'), false);
});

test('authoring checks never mutate editor block content', () => {
  const blocks = [
    block('image', 'core/image', { alt: '', caption: 'Un visuel' }),
    block('link', 'core/paragraph', { content: '<a href="/more">Read more</a>' }),
  ];
  const before = JSON.stringify(blocks);
  analyzeAuthoringBlocks(blocks);
  assert.equal(JSON.stringify(blocks), before);
});

test('Custom HTML markup is analyzed when WordPress 7.2 stores it in innerContent', () => {
  const legacy = analyzeAuthoringBlocks([block('html', 'core/html', { content: '<marquee>News</marquee>' })]);
  const current = analyzeAuthoringBlocks([{ ...block('html', 'core/html', {}), innerContent: ['<marquee>News</marquee>'] }]);

  assert(legacy.length > 0);
  assert.deepEqual(current, legacy);
});
