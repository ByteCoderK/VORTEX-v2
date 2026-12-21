# Automated Android APK Releases

Every push to `main` builds the VORTEX Portal Android APK and publishes it as a
GitHub Release. The version number bumps itself — no manual tagging, no version
commits.

## How it works

`.github/workflows/android-release.yml` runs these steps on every push to `main`:

1. **Checkout** full history so git tags are available.
2. **Compute the next version** from the newest `v*` tag:

   | Newest tag | Next release | Android `versionCode` |
   | ---------- | ------------ | --------------------- |
   | (none)     | `v1.0.0`     | `10000`               |
   | `v1.0.0`   | `v1.0.1`     | `10001`               |
   | `v1.0.9`   | `v1.0.10`    | `10010`               |
   | `v1.4.7`   | `v1.4.8`     | `10408`               |

   `versionCode = major * 10000 + minor * 100 + patch`, so it always increases
   (Android refuses to install an APK with a `versionCode` lower than the
   installed one).
3. **Set up the toolchain** Capacitor 7 needs: Node 20, JDK 21, Android SDK 35.
4. **Build the web bundle** with `mobile/scripts/prepare-web.mjs`, which lays
   the portal out as `mobile/www/` (index at the root, assets under `/app/`).
5. **Generate + build the native project**:
   `npx cap add android` (first run) → `npx cap sync android` → `./gradlew assembleDebug`.
   The computed version is written into `android/app/build.gradle` first.
6. **Publish the release** with `gh release create`:
   - asset `VORTEX-Portal-v<version>.apk`
   - asset `latest.json` (machine readable version metadata)
   - the git tag `v<version>` is created at the triggering commit
   - marked as the **Latest** release automatically.

Tags/releases created with the workflow's built-in `GITHUB_TOKEN` do **not**
trigger another workflow run, so there is no infinite loop.

## Where to download

Releases page: <https://github.com/ByteCoderK/VORTEX-v2/releases/latest>

- `VORTEX-Portal-v<version>.apk` — the app.
- `latest.json` — current version, versionCode, commit, and APK URL.

## App content (mockup mode)

The portal is a self-contained mockup: device states, chat replies, and the
activity feed all run locally in `mobile/app.js`, so the APK works offline with
no backend.

- `DEVICES` — the four mock devices (`light`, `wind`, `ambient`, `socket`) and
  their starting states.
- `ACTIVITY` — the starting activity feed entries.
- `CHIPS` — the suggested chat prompts above the composer.
- `reply()` — the predefined chatbot responses (device on/off, "Good night",
  "Good morning", temperature, greetings, fallback).

Toggling a device or sending a chat message updates the local mock state and
prepends an entry to the activity feed.

## Changing the version scheme

- **Bump minor/major:** push a tag manually first, e.g.
  `git tag v1.1.0 && git push origin v1.1.0`. The next push builds `v1.1.1`.
- **Start over / reset:** delete tags on the Releases/Tags page and the next
  release restarts from `v1.0.0`.
- **Run by hand:** Actions → *Build & Release APK* → *Run workflow*.

## Going from debug-signed to release-signed

The APK is currently built with `assembleDebug` (debug keystore). It installs on
any phone via sideload and is fine for testing, but it is not suitable for the
Play Store and cannot be upgraded in place by a differently-signed build.

To produce a proper release APK:

1. Generate a keystore once (keep it somewhere safe — losing it means you can
   never update the app under the same identity):

   ```bash
   keytool -genkey -v -keystore vortex-release.jks -keyalg RSA -keysize 2048 \
     -validity 10000 -alias vortex
   ```

2. Base64-encode it: `base64 -w0 vortex-release.jks > vortex-release.b64`
3. Add four repository **secrets**:
   `KEYSTORE_BASE64`, `KEYSTORE_PASSWORD`, `KEY_ALIAS`, `KEY_PASSWORD`.
4. In the workflow, decode the keystore and add a `signingConfigs.release`
   block to the generated `android/app/build.gradle`, then switch
   `assembleDebug` to `assembleRelease` and copy
   `android/app/build/outputs/apk/release/app-release.apk`.

## Troubleshooting

- **Workflow did not run:** check the repo's Actions tab is enabled and the
  push went to `main`.
- **`cap add android` fails:** the `mobile/www` folder is prepared by
  `prepare-web.mjs` right before it; re-run locally with
  `cd mobile && npm install && npm run android:init`.
