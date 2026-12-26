import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const phpBinary = process.env.PHP_BINARY || 'php';
const tool = process.argv[2];
const tools = {
  phpcs: {
    file: path.join(root, 'vendor', 'squizlabs', 'php_codesniffer', 'bin', 'phpcs'),
    args: ['--standard=phpcs.xml.dist'],
  },
  phpunit: {
    file: path.join(root, 'vendor', 'phpunit', 'phpunit', 'phpunit'),
    args: ['--configuration', 'phpunit.xml.dist'],
  },
};

if (!tools[tool]) {
  throw new Error(`Unknown PHP tool: ${tool || '(missing)'}.`);
}

const result = spawnSync(phpBinary, [tools[tool].file, ...tools[tool].args], {
  cwd: root,
  env: process.env,
  shell: false,
  stdio: 'inherit',
});

if (result.error) {
  throw result.error;
}

process.exit(result.status ?? 1);
