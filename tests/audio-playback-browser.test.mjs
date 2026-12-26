import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { chromium } from 'playwright';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const artifactDir = process.env.A11Y_AUDIO_ARTIFACTS
  ? path.resolve(process.env.A11Y_AUDIO_ARTIFACTS)
  : path.resolve(root, '..', '_artifacts', 'a11y-widget-audio-tests');
await mkdir(artifactDir, { recursive: true });
const [widgetCss, assistiveCss] = await Promise.all([
  readFile(path.join(root, 'assets', 'widget.css'), 'utf8'),
  readFile(path.join(root, 'assets', 'css', 'modules-assistive.css'), 'utf8'),
]);
const bundle = await build({
  entryPoints: ['tests/fixtures/audio-playback-browser-entry.mjs'],
  bundle: true,
  format: 'iife',
  platform: 'browser',
  target: ['es2020'],
  write: false,
});

const html = `<!doctype html>
<html lang="fr-FR">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <style>${widgetCss}
      ${assistiveCss}
      * { box-sizing: border-box; }
      html, body { margin: 0; max-width: 100%; }
      body { font-family: system-ui, sans-serif; }
      main { padding: 12px; }
      #a11y-widget-root {
        display: block;
        position: static;
        width: min(100%, 440px);
        margin: 24px auto;
        padding: 8px;
      }
    </style>
  </head>
  <body>
    <main data-a11y-content-root>
      <h1>Audio fixture</h1>
      <p id="spoken-paragraph">Bonjour bateau stable.</p>
      <p>Second sentence for a stable page snapshot.</p>
      <p data-a11y-exempt>Excluded private fixture text.</p>
    </main>
    <aside id="a11y-widget-root" class="a11y-root"></aside>
    <script src="/audio-playback.js"></script>
  </body>
</html>`;

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
await page.route('https://mobls.test/**', async route => {
  const url = new URL(route.request().url());
  if (url.pathname === '/audio-playback.js') {
    await route.fulfill({ status: 200, contentType: 'text/javascript', body: bundle.outputFiles[0].text });
    return;
  }
  await route.fulfill({ status: 200, contentType: 'text/html', body: html });
});

try {
  await page.goto('https://mobls.test/');
  assert.deepEqual(await page.evaluate(() => {
    const test = globalThis.__a11yAudioPlaybackTest;
    return {
      state: test.service.getPlaybackState().state,
      liveRegions: globalThis.document.querySelectorAll('[role="status"]').length,
      voiceDisabled: globalThis.document.querySelector('.a11y-tts__select').disabled,
      trackingSupported: test.service.isTrackingSupported(),
      trackingUnavailableHidden: globalThis.document.querySelector('.a11y-tts__tracking-unavailable').hidden,
    };
  }), {
    state: 'idle',
    liveRegions: 1,
    voiceDisabled: true,
    trackingSupported: true,
    trackingUnavailableHidden: true,
  });

  await page.evaluate(() => {
    const test = globalThis.__a11yAudioPlaybackTest;
    const paragraph = globalThis.document.querySelector('#spoken-paragraph');
    test.service.play({ text: paragraph.textContent, node: paragraph, language: 'fr-FR' });
    test.fire(0, 'start');
  });
  assert.deepEqual(await page.evaluate(() => {
    const test = globalThis.__a11yAudioPlaybackTest;
    const highlight = globalThis.CSS.highlights.get(test.highlightName);
    return {
      mode: test.service.getPlaybackState().tracking,
      text: highlight ? Array.from(highlight, range => range.toString()).join('') : '',
      html: globalThis.document.querySelector('#spoken-paragraph').innerHTML,
    };
  }), { mode: 'phrase', text: 'Bonjour bateau stable.', html: 'Bonjour bateau stable.' });
  await page.screenshot({ path: path.join(artifactDir, 'audio-tracking-phrase.png'), fullPage: true });

  await page.evaluate(() => {
    const test = globalThis.__a11yAudioPlaybackTest;
    test.fire(0, 'boundary', { charIndex: 8, charLength: 6, name: 'word' });
  });
  assert.deepEqual(await page.evaluate(() => {
    const test = globalThis.__a11yAudioPlaybackTest;
    const highlight = globalThis.CSS.highlights.get(test.highlightName);
    return {
      mode: test.service.getPlaybackState().tracking,
      text: highlight ? Array.from(highlight, range => range.toString()).join('') : '',
      active: test.service.getPlaybackState().trackingActive,
    };
  }), { mode: 'word', text: 'bateau', active: true });
  await page.screenshot({ path: path.join(artifactDir, 'audio-tracking-word.png'), fullPage: true });
  await page.emulateMedia({ forcedColors: 'active' });
  await page.screenshot({ path: path.join(artifactDir, 'audio-tracking-word-forced-colors.png'), fullPage: true });
  await page.emulateMedia({ forcedColors: 'none' });

  await page.evaluate(() => {
    const test = globalThis.__a11yAudioPlaybackTest;
    const foreignRange = globalThis.document.createRange();
    foreignRange.selectNodeContents(globalThis.document.querySelector('h1'));
    globalThis.CSS.highlights.set('third-party-proof', new globalThis.Highlight(foreignRange));
    test.service.pause();
    test.service.updateSettings({ rate: 1.25 });
    test.fire(0, 'end');
    test.fire(0, 'error', { error: 'canceled' });
  });
  assert.deepEqual(await page.evaluate(() => {
    const test = globalThis.__a11yAudioPlaybackTest;
    return {
      state: test.service.getPlaybackState().state,
      text: test.spoken[1].text,
      rate: test.spoken[1].rate,
      button: globalThis.document.querySelector('.a11y-tts__button--pause').textContent,
      tracking: globalThis.CSS.highlights.has(test.highlightName),
    };
  }), { state: 'paused', text: 'bateau stable.', rate: 1.25, button: 'Resume', tracking: false });

  await page.evaluate(() => {
    const test = globalThis.__a11yAudioPlaybackTest;
    test.service.resume();
    test.fire(1, 'start');
  });
  assert.deepEqual(await page.evaluate(() => {
    const test = globalThis.__a11yAudioPlaybackTest;
    const highlight = globalThis.CSS.highlights.get(test.highlightName);
    return {
      mode: test.service.getPlaybackState().tracking,
      text: highlight ? Array.from(highlight, range => range.toString()).join('') : '',
    };
  }), { mode: 'phrase', text: 'bateau stable.' });
  await page.evaluate(() => {
    const test = globalThis.__a11yAudioPlaybackTest;
    test.fire(1, 'end');
  });
  assert.deepEqual(await page.evaluate(() => {
    const test = globalThis.__a11yAudioPlaybackTest;
    return {
      state: test.service.getPlaybackState().state,
      tracking: globalThis.CSS.highlights.has(test.highlightName),
      foreignTracking: globalThis.CSS.highlights.has('third-party-proof'),
      html: globalThis.document.querySelector('#spoken-paragraph').innerHTML,
    };
  }), { state: 'finished', tracking: false, foreignTracking: true, html: 'Bonjour bateau stable.' });

  await page.evaluate(() => {
    const test = globalThis.__a11yAudioPlaybackTest;
    test.service.play({ text: 'Network voice.' });
    test.fire(2, 'start');
    test.fire(2, 'error', { error: 'network' });
  });
  assert.deepEqual(await page.evaluate(() => ({
    state: globalThis.__a11yAudioPlaybackTest.service.getPlaybackState().state,
    error: globalThis.__a11yAudioPlaybackTest.service.getPlaybackState().error,
    status: globalThis.document.querySelector('.a11y-tts__status').textContent,
  })), { state: 'error', error: 'network', status: 'The voice service could not be reached.' });

  await page.evaluate(() => {
    const test = globalThis.__a11yAudioPlaybackTest;
    const text = globalThis.document.querySelector('#spoken-paragraph').firstChild;
    const range = globalThis.document.createRange();
    range.setStart(text, 8);
    range.setEnd(text, 14);
    const selection = globalThis.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    globalThis.document.dispatchEvent(new Event('selectionchange'));
    test.service.play();
    test.fire(3, 'start');
  });
  assert.deepEqual(await page.evaluate(() => {
    const test = globalThis.__a11yAudioPlaybackTest;
    const highlight = globalThis.CSS.highlights.get(test.highlightName);
    return {
      spoken: test.spoken[3].text,
      highlighted: highlight ? Array.from(highlight, range => range.toString()).join('') : '',
      trackingState: test.service.getPlaybackState().tracking,
      trackingActive: test.service.getPlaybackState().trackingActive,
      trackingMapped: test.service.getPlaybackState().trackingMapped,
      registryKeys: Array.from(globalThis.CSS.highlights.keys()),
      html: globalThis.document.querySelector('#spoken-paragraph').innerHTML,
    };
  }), {
    spoken: 'bateau',
    highlighted: 'bateau',
    trackingState: 'phrase',
    trackingActive: true,
    trackingMapped: true,
    registryKeys: ['third-party-proof', 'a11y-widget-tts-current'],
    html: 'Bonjour bateau stable.',
  });
  await page.evaluate(() => {
    const test = globalThis.__a11yAudioPlaybackTest;
    globalThis.document.querySelector('#spoken-paragraph').firstChild.nodeValue = 'Bonjour bateau modifié.';
    test.fire(3, 'boundary', { charIndex: 0, name: 'word' });
  });
  assert.deepEqual(await page.evaluate(() => {
    const test = globalThis.__a11yAudioPlaybackTest;
    return {
      tracking: globalThis.CSS.highlights.has(test.highlightName),
      html: globalThis.document.querySelector('#spoken-paragraph').innerHTML,
    };
  }), { tracking: false, html: 'Bonjour bateau modifié.' });
  await page.evaluate(() => globalThis.__a11yAudioPlaybackTest.fire(3, 'end'));

  await page.evaluate(() => {
    const test = globalThis.__a11yAudioPlaybackTest;
    test.setVoices([
      { name: 'Device voice', lang: 'fr-FR', localService: true },
      { name: 'Cloud voice', lang: 'fr-FR', localService: false },
    ]);
  });
  assert.deepEqual(await page.evaluate(() => ({
    disabled: globalThis.document.querySelector('.a11y-tts__select').disabled,
    labels: Array.from(globalThis.document.querySelector('.a11y-tts__select').options).map(option => option.textContent),
  })), {
    disabled: false,
    labels: ['Browser voice (automatic)', 'Cloud voice — remote voice', 'Device voice — local voice'],
  });

  await page.evaluate(() => {
    const test = globalThis.__a11yAudioPlaybackTest;
    test.service.updateSettings({ mode: 'page', voice: 'Cloud voice' });
    globalThis.document.documentElement.lang = 'fr-FR';
    test.service.play();
    test.fire(4, 'start');
    globalThis.document.documentElement.lang = 'en-GB';
  });
  await page.waitForFunction(() => globalThis.__a11yAudioPlaybackTest.spoken.length >= 6);
  assert.deepEqual(await page.evaluate(() => {
    const test = globalThis.__a11yAudioPlaybackTest;
    return {
      language: test.spoken[5].lang,
      voice: test.spoken[5].voice?.name,
      selected: globalThis.document.querySelector('.a11y-tts__select').value,
      staleState: test.service.getPlaybackState().state,
    };
  }), { language: 'en-GB', voice: 'Cloud voice', selected: 'Cloud voice', staleState: 'queued' });
  await page.evaluate(() => {
    const test = globalThis.__a11yAudioPlaybackTest;
    test.fire(5, 'start');
    test.contentRoot.remove();
    test.fire(5, 'boundary', { charIndex: 0, name: 'sentence' });
    let cursor = 5;
    while (test.service.getPlaybackState().state !== 'finished' && cursor < 20) {
      test.fire(cursor, 'end');
      cursor += 1;
      test.fire(cursor, 'start');
    }
  });
  assert.deepEqual(await page.evaluate(() => {
    const test = globalThis.__a11yAudioPlaybackTest;
    return {
      state: test.service.getPlaybackState().state,
      tracking: globalThis.CSS.highlights.has(test.highlightName),
      excludedSpoken: test.spoken.slice(4).some(utterance => utterance.text.includes('Excluded private fixture text')),
    };
  }), { state: 'finished', tracking: false, excludedSpoken: false });

  for (const viewport of [
    { name: 'audio-320', width: 320, height: 720 },
    { name: 'audio-390', width: 390, height: 844 },
    { name: 'audio-768', width: 768, height: 1024 },
    { name: 'audio-1440', width: 1440, height: 900 },
  ]) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    const overflow = await page.evaluate(() => {
      const card = globalThis.document.querySelector('.a11y-card--tts');
      return card.scrollWidth > card.clientWidth + 1 || globalThis.document.documentElement.scrollWidth > globalThis.document.documentElement.clientWidth + 1;
    });
    assert.equal(overflow, false, `${viewport.name}: audio card must reflow`);
    await page.screenshot({ path: path.join(artifactDir, `${viewport.name}.png`), fullPage: true });
  }
  console.log(`Audio playback browser regression passed. Captures: ${artifactDir}`);
} finally {
  await browser.close();
}
