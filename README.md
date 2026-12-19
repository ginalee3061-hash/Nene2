# Nene · 3D Acoustic Deck

Tactile 3D cassette language-learning studio for English, Japanese, and Korean (`VOCAB` & `SCENARIO` tapes), with a 3D holographic foil-sticker weekly check-in folio and PWA offline support.

## Deploy to GitHub Pages

1. Upload all files (`index.html`, `sw.js`, `manifest.json`, `icon.png`, `assets/badges/`) to your GitHub repository root.

2. Open **Settings → Pages → Build and deployment**, choose **Deploy from a branch** (`main` / `/ (root)`).

3. All manifest, Service Worker, and asset URLs use relative `./` paths so the app works seamlessly under both root domains and `username.github.io/repo-name/` subpaths.

## Smooth Updates & User Data Safety

* Bump `CACHE_VERSION` in `sw.js` when publishing future updates. Home Screen PWA users will see a subtle top update bar (`发现新版本，点击刷新`) without needing to re-bookmark.

* Service Worker cache cleanup only removes old static asset caches and never clears `localStorage` or `IndexedDB`. Automatic schema migration (`app_data_version`) preserves all existing cards, badges, and weekly check-in records.