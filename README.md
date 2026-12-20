# Nene · 3D Acoustic Deck (`v2.6.0`)

## 新增功能（v2.6.0）
- **设置面板新增「GitHub 自动语音同步」**：
  - 填写一次 `用户名/仓库名`、分支名（默认 `main`）和 Fine-grained Token（仅勾选当前仓库、`Contents: Read and write`）。
  - 以后在手机上每次新建/编辑卡片，App 会在后台静默把新词追加同步到仓库的 `tts_items.json`（自动合并远端已有条目，不会覆盖丢失），并触发 GitHub Actions 免费生成微软神经语音 MP3。
  - 同时保留「立即同步」按钮和「手动导出 JSON」按钮作为备用。
- **三层自然发音 + 永久离线缓存**：
  - 优先播放 `./assets/audio/<lang>_<sha1>.mp3`（存在独立的 `nene-acoustic-audio-v1` 缓存中，发版也不清空，断网秒播）。
  - 未生成的新词：若填了 API Key 则走 API TTS（Gemini / OpenAI）；未填则平滑回退到手机本地语音。
- **严格保留老数据**：`localStorage` key（`nene_3d_deck_v3`）不变。
