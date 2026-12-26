import { copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { root } from './build.mjs';

const pluginVersion = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8')).version;
const sourceBlueprint = path.join(root, 'tests', 'playground', 'blueprint.json');
const sourceZip = path.join(root, 'dist', `a11y-widget-${pluginVersion}.zip`);
const bundleDirectory = path.join(root, 'build', 'playground-bundle');
const requestedTheme = process.env.A11Y_THEME || '';
const allowedThemes = new Set(['twentytwentyfive', 'twentytwentyfour', 'twentytwentyone']);
const requestedLocale = process.env.A11Y_PUBLIC_LOCALE || 'auto';
const allowedLocales = new Set(['auto', 'fr_FR', 'en_US']);
const requestedSiteLocale = process.env.A11Y_SITE_LOCALE || 'en_US';
const allowedSiteLocales = new Set(['fr_FR', 'en_US']);
const requestedWordPress = process.env.A11Y_WP_VERSION || '7.2';
const allowedWordPress = new Set(['6.6', '7.0', '7.2']);
const requestedPhp = process.env.A11Y_PHP_VERSION || (requestedWordPress === '6.6' ? '8.1' : '8.3');
const allowedPhp = new Set(['8.1', '8.3']);

if (requestedTheme && !allowedThemes.has(requestedTheme)) {
  throw new Error(`Unsupported A11Y_THEME: ${requestedTheme}.`);
}
if (!allowedLocales.has(requestedLocale)) {
  throw new Error(`Unsupported A11Y_PUBLIC_LOCALE: ${requestedLocale}.`);
}
if (!allowedSiteLocales.has(requestedSiteLocale)) {
  throw new Error(`Unsupported A11Y_SITE_LOCALE: ${requestedSiteLocale}.`);
}
if (!allowedWordPress.has(requestedWordPress)) {
  throw new Error(`Unsupported A11Y_WP_VERSION: ${requestedWordPress}.`);
}
if (!allowedPhp.has(requestedPhp)) {
  throw new Error(`Unsupported A11Y_PHP_VERSION: ${requestedPhp}.`);
}

const blueprint = JSON.parse(await readFile(sourceBlueprint, 'utf8'));
blueprint.preferredVersions.wp = requestedWordPress;
blueprint.preferredVersions.php = requestedPhp;
const setupStep = blueprint.steps.find(step => step.step === 'runPHP');
if (!setupStep || typeof setupStep.code !== 'string') {
  throw new Error('Playground setup runPHP step is missing.');
}
setupStep.code = setupStep.code.replace(
  "update_option('a11y_widget_content_scope', 'main');",
  `update_option('a11y_widget_content_scope', 'main'); update_option('a11y_widget_public_locale', '${requestedLocale}');`,
);
if (requestedSiteLocale !== 'en_US') {
  // WordPress ignores WPLANG until the matching language pack is installed.
  blueprint.steps.unshift({ step: 'setSiteLanguage', language: requestedSiteLocale });
}
if (requestedTheme) {
  blueprint.steps.unshift({
    step: 'installTheme',
    themeData: {
      resource: 'wordpress.org/themes',
      slug: requestedTheme,
    },
    options: { activate: true },
  });
}

await rm(bundleDirectory, { force: true, recursive: true });
await mkdir(bundleDirectory, { recursive: true });
await copyFile(sourceZip, path.join(bundleDirectory, 'a11y-widget.zip'));
await writeFile(
  path.join(bundleDirectory, 'blueprint.json'),
  `${JSON.stringify(blueprint, null, 2)}\n`,
  'utf8',
);

console.log(`Playground bundle prepared in ${path.relative(root, bundleDirectory)}.`);
