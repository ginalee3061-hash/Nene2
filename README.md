# Nene · 3D Acoustic Deck

A mobile-first tactile 3D cassette language-learning web app for English, Japanese, and Korean, featuring:
- Interactive 3D cassette deck & Overdub card creation
- Real microphone recording & playback in Lexicon review
- Natural click-to-pronounce neural TTS (EN / JP / KR / ZH, with optional OpenAI `tts-1-hd` key in Settings)
- Typing review drills (Trace → Anchor → Blind) & loose-leaf archival report

## Deploy to GitHub Pages (部署到 GitHub Pages)

1. Unzip this archive and upload `index.html`, `icon.png`, `manifest.json`, and `README.md` to the root of a new GitHub repository.
2. Open your repository **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**, select `main` and `/ (root)`, then click **Save**.
4. Wait ~1 minute and open `https://<your-username>.github.io/<repo-name>/`.
5. On iOS Safari / Android Chrome, tap **Share → Add to Home Screen** to install Nene as a standalone app (HTTPS enables microphone recording).

> **Note**: Real microphone recording (`MediaRecorder`) requires HTTPS (GitHub Pages provides HTTPS automatically). For studio-grade neural human pronunciation across EN/JP/KR/ZH, you can optionally paste an OpenAI API key inside **SETTING → Neural Voice** (stored locally in your browser only).
