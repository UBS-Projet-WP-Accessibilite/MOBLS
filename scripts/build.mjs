import { build as esbuild } from 'esbuild';
import { existsSync } from 'node:fs';
import { copyFile, lstat, mkdir, readFile, readdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const pluginSlug = 'a11y-widget';
export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const buildDirectory = path.join(root, 'build');
export const releaseDirectory = path.join(buildDirectory, pluginSlug);

const requiredFiles = ['a11y-widget.php', 'readme.txt', 'THIRD_PARTY_LICENSES.txt'];
// The repository LICENSE file does not match the GPL header of the plugin: do not ship it.
const optionalFiles = ['uninstall.php'];
const requiredDirectories = ['assets', 'features', 'includes', 'logo', 'templates'];
const optionalDirectories = ['languages'];

async function copyTree(source, destination) {
  const sourceStat = await lstat(source);

  if (sourceStat.isSymbolicLink()) {
    throw new Error(`Release input must not be a symbolic link: ${source}`);
  }

  if (sourceStat.isDirectory()) {
    await mkdir(destination, { recursive: true });
    const entries = await readdir(source, { withFileTypes: true });
    entries.sort((left, right) => left.name.localeCompare(right.name, 'en'));

    for (const entry of entries) {
      await copyTree(path.join(source, entry.name), path.join(destination, entry.name));
    }
    return;
  }

  if (!sourceStat.isFile()) {
    throw new Error(`Unsupported release input: ${source}`);
  }

  await mkdir(path.dirname(destination), { recursive: true });
  await copyFile(source, destination);
}

async function copyRequired(relativePath) {
  const source = path.join(root, relativePath);
  if (!existsSync(source)) {
    throw new Error(`Required release input is missing: ${relativePath}`);
  }
  await copyTree(source, path.join(releaseDirectory, relativePath));
}

async function copyOptional(relativePath) {
  const source = path.join(root, relativePath);
  if (existsSync(source)) {
    await copyTree(source, path.join(releaseDirectory, relativePath));
  }
}

async function buildAssets() {
  const common = {
    absWorkingDir: root,
    bundle: false,
    charset: 'utf8',
    entryNames: '[name]',
    legalComments: 'inline',
    minify: false,
    outdir: path.join(releaseDirectory, 'assets'),
    sourcemap: false,
    target: ['es2019'],
  };

  await esbuild({
    ...common,
    entryPoints: {
      admin: 'assets/admin.js',
      widget: 'assets/widget.js',
    },
    plugins: [{
      name: 'strip-extracted-lazy-groups',
      setup(build) {
        build.onLoad({ filter: /assets[\\/]widget\.js$/ }, async (args) => {
          const source = await readFile(args.path, 'utf8');
          let stripped = source;
          for (const group of ['audio', 'braille', 'vision-config', 'vision-filter-core', 'vision-colorblind-ui', 'vision-services', 'vision-ui', 'reading-config', 'reading-dyslexia-style', 'reading-dyslexia-storage', 'reading-runtime-ui', 'movement-epilepsy-config', 'epilepsy-runtime', 'controls-config', 'cursor-runtime', 'controls-ui', 'structure-glossary']) {
            const marker = new RegExp(`\\s*// BEGIN LAZY GROUP: ${group}[\\s\\S]*?// END LAZY GROUP: ${group}\\s*`);
            if (!marker.test(stripped)) throw new Error(`The ${group} lazy-group markers are missing.`);
            stripped = stripped.replace(marker, '\n');
          }
          return { contents: stripped, loader: 'js' };
        });
      },
    }],
  });

  await esbuild({
    ...common,
    bundle: true,
    entryNames: 'editor-authoring',
    entryPoints: ['src/js/editor/entry.mjs'],
    format: 'iife',
    globalName: 'A11yWidgetAuthoring',
  });

  await esbuild({
    ...common,
    entryPoints: {
      admin: 'assets/admin.css',
      'editor-authoring': 'assets/editor-authoring.css',
      widget: 'assets/widget.css',
    },
    minify: true,
  });

  await esbuild({
    ...common,
    bundle: true,
    entryNames: 'widget-core',
    entryPoints: ['src/js/entry.mjs'],
    format: 'esm',
    minifyWhitespace: true,
    sourcemap: true,
    sourcesContent: true,
  });

  await esbuild({
    ...common,
    bundle: true,
    entryPoints: {
      audio: 'src/js/groups/audio.mjs',
      braille: 'src/js/groups/braille.mjs',
      'movement-engine': 'src/js/groups/movement-engine.mjs',
      reading: 'src/js/groups/reading.mjs',
      vision: 'src/js/groups/vision.mjs',
      'structure-glossary': 'src/js/groups/structure-glossary.mjs',
    },
    format: 'esm',
    outdir: path.join(releaseDirectory, 'assets', 'modules'),
  });
}

export async function buildRelease() {
  await rm(buildDirectory, { force: true, recursive: true });
  await mkdir(releaseDirectory, { recursive: true });

  for (const file of requiredFiles) {
    await copyRequired(file);
  }
  for (const file of optionalFiles) {
    await copyOptional(file);
  }
  for (const directory of requiredDirectories) {
    await copyRequired(directory);
  }
  for (const directory of optionalDirectories) {
    await copyOptional(directory);
  }

  await buildAssets();
  console.log(`Release tree built in ${path.relative(root, releaseDirectory)}.`);
  return releaseDirectory;
}

const invokedPath = process.argv[1] ? pathToFileURL(path.resolve(process.argv[1])).href : '';
if (import.meta.url === invokedPath) {
  await buildRelease();
}
