const fs = require('fs');
const path = require('path');
const assert = require('assert');

const root = path.resolve(__dirname, '..');
const widget = fs.readFileSync(path.join(root, 'assets', 'widget.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'assets', 'widget.css'), 'utf8');
const entry = fs.readFileSync(path.join(root, 'src', 'js', 'entry.mjs'), 'utf8');
const template = fs.readFileSync(path.join(root, 'templates', 'widget.php'), 'utf8');

assert(widget.includes('function queryContentAll(selector)'), 'Page queries must use the configured ContentScope adapter.');
assert(widget.includes('pageContentScope.queryAll(selector)'), 'Legacy transformations must delegate to ContentScope.');
assert(widget.includes("closest('#a11y-widget-root, [data-a11y-exempt]')"), 'Fallback page queries must honor data-a11y-exempt.');
assert(entry.includes("setAttribute('data-a11y-content-root', '')"), 'The configured content root must be marked for scoped styles.');

assert(widget.includes('const epilepsyMediaState = new Map();'), 'Media transformations must preserve original state.');
assert(widget.includes('function restoreAutoplayMedia()'), 'Autoplay transformations must be reversible.');
assert(widget.includes("case 'stopVideos'"), 'The autoplay safeguard must remain available.');
assert(widget.includes('restoreAutoplayMedia();'), 'Disabling the autoplay safeguard must restore media state.');

assert(widget.includes('const temporaryFocusTargets = new Map();'), 'Temporary focus mutations must preserve their prior attributes.');
assert(widget.includes('function restoreTemporaryFocusTarget(element)'), 'Temporary focus mutations must be reversible.');
assert(widget.includes("addEventListener('blur', () => restoreTemporaryFocusTarget(element), { once: true })"), 'Temporary focus attributes must be restored after use.');

assert(css.includes('[data-a11y-exempt]'), 'Global CSS transformations must expose the public exemption contract.');
assert(css.includes('@media (forced-colors: active)'), 'System forced-colors adaptation must remain present.');
assert.match(template, /'styles'\s*=>\s*\$runtime_style_urls/, 'Deferred module styles must be provided by the local PHP runtime catalogue.');

console.log('Transformation safety regression checks passed.');
