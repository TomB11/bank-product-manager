import { cp, copyFile, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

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

// Pages publishes the repository root, so copy only the static browser output
// there after preparing the CSR entry and route fallback.
await cp(browserDirectory, repositoryDirectory, {
  recursive: true,
  force: true,
});
await rm(resolve(repositoryDirectory, 'index.csr.html'), { force: true });
