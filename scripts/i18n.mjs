import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outputDirectory = path.join(root, 'languages');
const outputFile = path.join(outputDirectory, 'a11y-widget.pot');
const frenchPo = path.join(outputDirectory, 'a11y-widget-fr_FR.po');
const frenchMo = path.join(outputDirectory, 'a11y-widget-fr_FR.mo');
const phpBinary = process.env.PHP_BINARY || 'php';
const wpCli = path.join(root, 'vendor', 'wp-cli', 'wp-cli', 'php', 'boot-fs.php');

const extractJsMessageIds = sources => {
  const ids = new Set();
  const singular = /\b__\(\s*(['"])((?:\\.|(?!\1).)*)\1/g;
  const plural = /\b_n\(\s*(['"])((?:\\.|(?!\1).)*)\1\s*,\s*(['"])((?:\\.|(?!\3).)*)\3/g;
  for (const match of sources.matchAll(singular)) ids.add(match[2].replace(/\\(['"])/g, '$1'));
  for (const match of sources.matchAll(plural)) {
    ids.add(match[2].replace(/\\(['"])/g, '$1'));
    ids.add(match[4].replace(/\\(['"])/g, '$1'));
  }
  for (const boundary of sources.matchAll(/\bAUTHORING_[A-Z_]*BOUNDARY_COPY\s*=\s*(['"])(.*?)\1/g)) {
    ids.add(boundary[2]);
  }
  return ids;
};

if (!existsSync(wpCli)) {
  throw new Error('WP-CLI i18n tooling is missing. Run composer install first.');
}

await mkdir(outputDirectory, { recursive: true });

const args = [
  'i18n',
  'make-pot',
  '.',
  'languages/a11y-widget.pot',
  '--slug=a11y-widget',
  '--domain=a11y-widget',
  '--package-name=A11y Widget',
  '--exclude=.cache,.github,build,dist,node_modules,scripts,tests,vendor',
  '--no-location',
  `--headers=${JSON.stringify({ 'POT-Creation-Date': '' })}`,
];

const result = spawnSync(phpBinary, [wpCli, ...args], {
  cwd: root,
  env: process.env,
  shell: false,
  stdio: 'inherit',
});

if (result.error) {
  throw result.error;
}

if (result.status !== 0) {
  process.exit(result.status ?? 1);
}

let pot = (await readFile(outputFile, 'utf8'))
  .replace(/\r\n/g, '\n')
  .replace(/^"POT-Creation-Date:.*\\n"$/m, '"POT-Creation-Date: \\n"');

const editorSources = (await Promise.all([
  path.join(root, 'src', 'js', 'editor', 'authoring-checks.mjs'),
  path.join(root, 'src', 'js', 'editor', 'authoring-language-glossary.mjs'),
  path.join(root, 'src', 'js', 'editor', 'authoring-media-graphics.mjs'),
  path.join(root, 'src', 'js', 'editor', 'authoring-motion-flash.mjs'),
  path.join(root, 'src', 'js', 'editor', 'authoring-structure-reflow.mjs'),
  path.join(root, 'src', 'js', 'editor', 'authoring-sidebar.mjs'),
].map(file => readFile(file, 'utf8')))).join('\n');
const extractedEditorIds = [...extractJsMessageIds(editorSources)].sort((left, right) => left.localeCompare(right, 'en'));
for (const id of extractedEditorIds) {
  if (pot.includes(`msgid ${JSON.stringify(id)}\n`)) continue;
  const formatFlag = /%(?:\d+\$)?[a-z]/i.test(id) ? '#, js-format\n' : '';
  pot += `\n${formatFlag}msgid ${JSON.stringify(id)}\nmsgstr ""\n`;
}

await writeFile(outputFile, pot, 'utf8');
console.log(`Translation template written to ${path.relative(root, outputFile)}.`);

if (existsSync(frenchPo)) {
  const normalizedFrenchPo = (await readFile(frenchPo, 'utf8')).replace(/\r\n/g, '\n');
  await writeFile(frenchPo, normalizedFrenchPo, 'utf8');

  const compile = spawnSync(phpBinary, [wpCli, 'i18n', 'make-mo', frenchPo, frenchMo], {
    cwd: root,
    env: process.env,
    shell: false,
    stdio: 'inherit',
  });
  if (compile.error) throw compile.error;
  if (compile.status !== 0) process.exit(compile.status ?? 1);

  const decode = (block, key) => {
    const lines = block.split('\n');
    const index = lines.findIndex(line => line.startsWith(`${key} `));
    if (index < 0) return null;
    let value = JSON.parse(lines[index].slice(key.length + 1));
    for (let cursor = index + 1; cursor < lines.length && lines[cursor].startsWith('"'); cursor += 1) {
      value += JSON.parse(lines[cursor]);
    }
    return value;
  };
  const translations = {};
  const po = await readFile(frenchPo, 'utf8');
  po.trimEnd().split(/\n\n+/).slice(1).forEach(block => {
    const id = decode(block, 'msgid');
    if (!id) return;
    const plural = decode(block, 'msgid_plural');
    if (plural) {
      translations[id] = [decode(block, 'msgstr[0]') || '', decode(block, 'msgstr[1]') || ''];
    } else {
      translations[id] = [decode(block, 'msgstr') || ''];
    }
  });

  const jsonTargets = {
    'a11y-widget-authoring': [
      path.join(root, 'src', 'js', 'editor', 'authoring-checks.mjs'),
      path.join(root, 'src', 'js', 'editor', 'authoring-language-glossary.mjs'),
      path.join(root, 'src', 'js', 'editor', 'authoring-media-graphics.mjs'),
      path.join(root, 'src', 'js', 'editor', 'authoring-motion-flash.mjs'),
      path.join(root, 'src', 'js', 'editor', 'authoring-structure-reflow.mjs'),
      path.join(root, 'src', 'js', 'editor', 'authoring-sidebar.mjs'),
    ],
    'a11y-widget-scope-assistant': [path.join(root, 'assets', 'scope-assistant.js')],
  };
  for (const [handle, sourceFiles] of Object.entries(jsonTargets)) {
    const sources = (await Promise.all(sourceFiles.map(file => readFile(file, 'utf8')))).join('\n');
    const ids = extractJsMessageIds(sources);
    const messages = Object.fromEntries(Object.entries(translations).filter(([id]) => ids.has(id)));
    const payload = {
      'translation-revision-date': '2026-07-13 00:00+0200',
      generator: 'A11y Widget deterministic i18n pipeline',
      domain: 'messages',
      locale_data: {
        messages: {
          '': {
            domain: 'messages',
            lang: 'fr_FR',
            'plural-forms': 'nplurals=2; plural=(n > 1);',
          },
          ...messages,
        },
      },
    };
    const jsonFile = path.join(outputDirectory, `a11y-widget-fr_FR-${handle}.json`);
    await writeFile(jsonFile, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
    console.log(`Script translations written to ${path.relative(root, jsonFile)}.`);
  }
}
