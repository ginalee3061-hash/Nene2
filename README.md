# Nene · 3D Acoustic Deck (`v4.2.0`)

A zero-backend, local-first PWA for language retrieval practice, scenario cards, thermal-receipt daily summaries, and tactile spike archiving.

## Deploy & Update on GitHub Pages (Preserves Local Word Library)

1. Push the contents of this folder to your GitHub repository (`main` branch, root directory).
2. In **Settings → Pages**, set **Source** to `Deploy from a branch` → `main` / `/ (root)`.
3. **Updating without deleting user data**:
   - Simply replace `index.html`, `sw.js`, `manifest.json`, and `assets/` with newer versions and push.
   - `sw.js` uses **network-first** for `index.html` and deletes **only** old `nene-acoustic-deck-*` shell caches.
   - All user word libraries, ring progress, spike-archived receipts, and voice memos remain intact inside `localStorage` (`nene_3d_deck_v3`, `nene_spike_stack_v1`) and `IndexedDB` (`nene_voice_memos_v1`).

## Background Notifications Note

- This release wires `push` and `notificationclick` listeners inside `sw.js`, plus optional local reminders when granted.
- **Browser limitation**: A pure static GitHub Pages PWA cannot deliver true server-pushed notifications while the browser/app is completely closed without a Web Push backend (e.g., Cloudflare Workers + VAPID / Firebase Cloud Messaging). When you later connect a free push endpoint, `sw.js` is already ready to receive and display those alerts.
