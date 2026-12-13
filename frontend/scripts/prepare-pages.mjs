import { cp, copyFile, mkdir, readFile, readdir, rm, rename, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const browserDirectory = resolve('dist/frontend/browser');
const repositoryDirectory = resolve('..');
const csrEntryPoint = resolve(browserDirectory, 'index.csr.html');
const indexEntryPoint = resolve(browserDirectory, 'index.html');
const fallbackEntryPoint = resolve(browserDirectory, '404.html');

// GitHub Pages serves index.html directly, so replace Angular's prerender redirect
// with the client-rendered entry point and add an SPA route fallback.
await copyFile(csrEntryPoint, indexEntryPoint);
await copyFile(csrEntryPoint, fallbackEntryPoint);
await writeFile(resolve(browserDirectory, '.nojekyll'), '');

const assetNames = (await readdir(browserDirectory))
  .filter((name) => /\.(?:js|css)$/.test(name) || name === 'favicon.ico');
const assetsDirectory = resolve(browserDirectory, 'assets');
await rm(assetsDirectory, { recursive: true, force: true });
await mkdir(assetsDirectory, { recursive: true });

for (const assetName of assetNames) {
  await rename(resolve(browserDirectory, assetName), resolve(assetsDirectory, assetName));
}

// Keep hashed bundles together under assets so the Pages repository root only
// contains application entry points and route documents.
const htmlPaths = [indexEntryPoint, fallbackEntryPoint];
for (const directoryEntry of await readdir(browserDirectory, { withFileTypes: true })) {
  if (!directoryEntry.isDirectory() || directoryEntry.name === 'assets') {
    continue;
  }

  const routeEntryPoint = join(browserDirectory, directoryEntry.name, 'index.html');
  try {
    const routeHtml = await readFile(routeEntryPoint);
    if (!routeHtml.length) {
      throw new Error(`Prerendered route is empty: ${routeEntryPoint}`);
    }
    htmlPaths.push(routeEntryPoint);
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
      continue;
    }
    throw error;
  }
}

for (const htmlPath of htmlPaths) {
  const html = await readFile(htmlPath, 'utf8');
  const updatedHtml = html
    .replaceAll('href="favicon.ico"', 'href="assets/favicon.ico"')
    .replaceAll(/(href|src)="((?:chunk-|main-|styles-)[^"]+)"/g, '$1="assets/$2"');
  await writeFile(htmlPath, updatedHtml);
}

const oldRootAssets = (await readdir(repositoryDirectory))
  .filter((name) => /^(?:chunk-|main-|styles-).*\.(?:js|css)$/.test(name) || name === 'favicon.ico');
for (const assetName of oldRootAssets) {
  await rm(resolve(repositoryDirectory, assetName), { force: true });
}

// Pages publishes the repository root, so copy only the static browser output
// there after preparing the CSR entry and route fallback.
await cp(browserDirectory, repositoryDirectory, {
  recursive: true,
  force: true,
});
await rm(resolve(repositoryDirectory, 'index.csr.html'), { force: true });
