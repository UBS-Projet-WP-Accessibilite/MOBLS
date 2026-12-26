const fs = require('fs');
const path = require('path');
const assert = require('assert');

const root = path.resolve(__dirname, '..');
const widget = fs.readFileSync(path.join(root, 'assets', 'widget.js'), 'utf8');
const storageAdapter = fs.readFileSync(path.join(root, 'src', 'js', 'runtime', 'storage-adapter.mjs'), 'utf8');
const readPhpTree = relativeDirectory => fs
  .readdirSync(path.join(root, relativeDirectory), { withFileTypes: true })
  .flatMap(entry => {
    const relativePath = path.join(relativeDirectory, entry.name);
    if (entry.isDirectory()) {
      return readPhpTree(relativePath);
    }
    return entry.isFile() && entry.name.endsWith('.php')
      ? [fs.readFileSync(path.join(root, relativePath), 'utf8')]
      : [];
  });
const plugin = [
  fs.readFileSync(path.join(root, 'a11y-widget.php'), 'utf8'),
  ...readPhpTree('includes'),
].join('\n');

assert(widget.includes('function createDirectStorageFallback()'), 'Direct-script storage must keep one bounded fallback adapter.');
assert(widget.includes('runtimeContext && runtimeContext.storage'), 'Legacy storage must reuse the runtime adapter when the module core is present.');
assert(widget.includes(': createDirectStorageFallback();'), 'Legacy localStorage calls must resolve to the runtime adapter or its fallback.');
assert(widget.includes('const memory = new Map();'), 'The adapter must retain a memory fallback.');
assert(storageAdapter.includes('function createRuntimeStorageAdapter'), 'The ESM runtime must centralize storage behind a dedicated adapter.');
assert(storageAdapter.includes('function getSafeLocalStorage'), 'Native storage access must remain defensive.');

const directWindowStorageReads = widget.match(/window\.localStorage/g) || [];
assert.strictEqual(directWindowStorageReads.length, 1, 'Only the adapter may access native window.localStorage.');

const phpKeys = [...plugin.matchAll(/'a11y-widget-[^']+:v1'/g)].map(match => match[0]);
assert(phpKeys.length >= 18, 'The PHP runtime must publish all existing v1 preference keys.');

console.log('Preference adapter regression checks passed.');
