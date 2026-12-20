# Nene · 3D Acoustic Deck (`v2.5.0`)

## 更新亮点（v2.5.0）
- **三层自然发音管线（免 API、手机端离线可播）**：
  1. **离线自然发音 MP3（优先）**：读取 `./assets/audio/<lang>_<sha1>.mp3`，由 `sw.js` 的独立永久缓存 `nene-acoustic-audio-v1` 保存（后续发版升级也不会清空已缓存音频）。
  2. **可选自定义 API TTS**：如果某个新词还没预生成 MP3、且你在设置中填了 API Key，会自动调用 **Gemini TTS（`gemini-3.8-flash-lite-tts`）** 或 **OpenAI `/audio/speech`（`tts-1`）** 并缓存到内存。
  3. **手机本地语音兜底**：前两层均不可用时，自动回退到设备 `speechSynthesis`。
- **设置面板新增「Offline Voice Pack」**：一键导出当前所有日/韩/英卡片的 `tts_items.json`。
- **严格保留老数据**：`localStorage` key（`nene_3d_deck_v3`）完全不变，现有卡片、贴纸、周报、书架与设置均原样保留。

## GitHub Pages 自动生成离线自然发音（3 步）
1. 将本压缩包里的全部文件（**保留 `.github/workflows/build-tts.yml`、`scripts/build_tts.py`、`tts_items.json`、`assets/audio/`**）上传到你的 GitHub 仓库根目录并覆盖同名文件（请保留你原有的 `icon.png` 和 `assets/badges/` 图片）。
2. 在 GitHub 仓库页面打开 **Settings → Actions → General → Workflow permissions**，勾选 **Read and write permissions** 并保存。
3. 进入仓库 **Actions** → 点击 **Build Offline TTS Audio** → **Run workflow**（以后每次你把 App 里导出的新 `tts_items.json` 覆盖上传，Actions 都会自动增量生成新 MP3）。
