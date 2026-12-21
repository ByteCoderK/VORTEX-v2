// Builds the static bundle that Capacitor copies into the Android app.
//
// Why this exists: the portal is served by the Python backend at /app/, and its
// HTML references /app/styles.css and /app/app.js. Inside the APK the WebView
// serves files from https://localhost/, so we lay the bundle out as:
//
//   www/index.html
//   www/app/styles.css
//   www/app/app.js
//
// Run with: npm run web:prepare

import { cp, mkdir, rm } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'www');

await rm(out, { recursive: true, force: true });
await mkdir(join(out, 'app'), { recursive: true });

// index.html is loaded from the WebView root; the assets it points at live in /app/.
await cp(join(root, 'index.html'), join(out, 'index.html'));
for (const file of ['styles.css', 'app.js']) {
  await cp(join(root, file), join(out, 'app', file));
}

console.log(`Prepared ${out}`);
