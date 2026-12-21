// Builds the static bundle that Capacitor copies into the Android app.
//
// Why this exists: the portal is served by the Python backend at /app/, and its
// HTML references /app/styles.css and /app/app.js. Inside the APK the WebView
// serves files from https://localhost/, so we lay the bundle out as:
//
//   www/index.html
//   www/app/styles.css
//   www/app/app.js
//   www/app/build-info.js
//
// Run with: npm run web:prepare

import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'www');

await rm(out, { recursive: true, force: true });
await mkdir(join(out, 'app'), { recursive: true });

// index.html is loaded from the WebView root; the assets it points at live in /app/.
await cp(join(root, 'index.html'), join(out, 'index.html'));
for (const file of ['styles.css', 'app.js', 'build-info.js']) {
  await cp(join(root, file), join(out, 'app', file));
}

// CI passes VERSION (e.g. 1.2.3) so the app can show its release version.
const version = (process.env.VERSION || '').trim() || 'dev';
await writeFile(
  join(out, 'app', 'build-info.js'),
  `window.VORTEX_BUILD = ${JSON.stringify({ version })};\n`,
);

console.log(`Prepared ${out} (version ${version})`);
