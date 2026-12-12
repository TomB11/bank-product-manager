import { copyFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const browserDirectory = resolve('dist/frontend/browser');
const csrEntryPoint = resolve(browserDirectory, 'index.csr.html');
const indexEntryPoint = resolve(browserDirectory, 'index.html');
const fallbackEntryPoint = resolve(browserDirectory, '404.html');

// GitHub Pages serves index.html directly, so replace Angular's prerender redirect
// with the client-rendered entry point and add an SPA route fallback.
await copyFile(csrEntryPoint, indexEntryPoint);
await copyFile(csrEntryPoint, fallbackEntryPoint);
await writeFile(resolve(browserDirectory, '.nojekyll'), '');
