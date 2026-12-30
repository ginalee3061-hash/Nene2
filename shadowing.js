/* =========================================================================
   NENE Shadowing Module — Standalone IIFE (shadowing.js)
   - Mounts inside #shadowingOverlay (no global style overrides)
   - Text/marks/notes -> localStorage ('shadowing_archive_v1')
   - Audio Blobs -> IndexedDB ('nene_shadowing_audio_v1')
   - Unified stopAllPlayback + playToken lock; recording stops playback
   - Zero AI: Web Audio auto silence split + head/tail silence trim
   - Victory checkmark ONLY when current stage is recorded & Next/Done clicked
   - Only saves to Archive when user taps "保存到 Archive"
   ========================================================================= */
(function () {
  "use strict";

  const ARCHIVE_KEY = "shadowing_archive_v1";
  const IDB_NAME = "nene_shadowing_audio_v1";
  const IDB_STORE = "clips";
  const NUM_BADGES = ["①", "②", "③", "④", "⑤", "⑥", "⑦", "⑧", "⑨", "⑩"];

  const FALLBACK_CARDS = [
    { tag: "KO", text: "비가 많이 와서 내일로 미루는 게 어때요?", lang: "ko-KR", preset: { 1: { sz: "zoom", link: true, hl: "hl-coral", paren: "마니" }, 4: { link: true }, 5: { sz: "weak", link: true, paren: "게" }, 6: { sz: "zoom", hl: "hl-gold" } } },
    { tag: "EN", text: "Should we push this to tomorrow?", lang: "en-US", preset: { 0: { sz: "weak", link: true, paren: "shəd" }, 2: { sz: "zoom", link: true, hl: "hl-gold" }, 4: { sz: "weak", link: true, paren: "tə" }, 5: { sz: "zoom", hl: "hl-coral" } } },
    { tag: "JA", text: "ちょっと 確認しても いいですか？", lang: "ja-JP", preset: { 0: { sz: "zoom", hl: "hl-gold" }, 1: { link: true, paren: "かくにんしても" }, 2: { sz: "weak", paren: "いっすか" } } }
  ];

  // --- IndexedDB for persistent Audio Blobs ---
  function openAudioDb() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) return reject(new Error("no idb"));
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  async function idbPut(key, val) {
    try {
      const db = await openAudioDb();
      return await new Promise((resolve) => {
        const tx = db.transaction(IDB_STORE, "readwrite");
        tx.objectStore(IDB_STORE).put(val, key);
        tx.oncomplete = () => { db.close(); resolve(true); };
        tx.onerror = () => { db.close(); resolve(false); };
      });
    } catch { return false; }
  }
  async function idbGet(key) {
    try {
      const db = await openAudioDb();
      return await new Promise((resolve) => {
        const tx = db.transaction(IDB_STORE, "readonly");
        const r = tx.objectStore(IDB_STORE).get(key);
        r.onsuccess = () => { db.close(); resolve(r.result || null); };
        r.onerror = () => { db.close(); resolve(null); };
      });
    } catch { return null; }
  }
  async function idbDel(key) {
    try {
      const db = await openAudioDb();
      return await new Promise((resolve) => {
        const tx = db.transaction(IDB_STORE, "readwrite");
        tx.objectStore(IDB_STORE).delete(key);
        tx.oncomplete = () => { db.close(); resolve(true); };
        tx.onerror = () => { db.close(); resolve(false); };
      });
    } catch { return false; }
  }

  function hostToast(msg) {
    if (window.__neneShadowBridge && typeof window.__neneShadowBridge.toast === "function") {
      window.__neneShadowBridge.toast(msg);
      return;
    }
    // Minimal inline fallback if bridge absent
    console.log("[Shadowing]", msg);
  }

  function escapeHtml(str) {
    return String(str || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function detectLang(text) {
    if (/[가-힣]/.test(text)) return "ko-KR";
    if (/[ぁ-んァ-ン]/.test(text)) return "ja-JP";
    if (/^[a-zA-Z0-9\s.,!?'"’\-]+$/.test(String(text || "").trim())) return "en-US";
    const h = window.__neneShadowBridge && window.__neneShadowBridge.getLang ? window.__neneShadowBridge.getLang() : "";
    if (h === "ko") return "ko-KR";
    if (h === "ja") return "ja-JP";
    if (h === "en") return "en-US";
    return "zh-CN";
  }

  // --- Mount DOM once ---
  let overlay = null;
  let initialized = false;

  // State
  let currentView = "setup";
  let prevViewBeforeArchive = "setup";
  let archiveFilter = "all";
  let cardTypeTag = "";

  let tokens = [];
  let selectedTokIdx = -1;
  let currentLang = "auto";
  let rate = 1;

  let rawAudioBuffer = null;
  let trimStartPct = 0.06;
  let trimEndPct = 0.94;
  let splitPcts = [];
  let fullClipUrl = null;
  let fullClipBlob = null;
  let fullClipDur = 2.0;
  let fullMyUrl = null;
  let fullMyBlob = null;

  let stages = []; // [{ label, refUrl, refBlob, refDur, myUrl, myBlob, note }]
  let activeStageIdx = 0;

  let activeAudio = null;
  let activeTempUrl = null;
  let playToken = 0;
  let playbackMode = null;
  let refPaused = false;
  let refPosSec = 0;
  let refIsScrubbing = false;
  let rafId = null;
  let ttsTimer = null;
  let isCelebrating = false;

  let mediaRecorder = null;
  let recChunks = [];
  let recTarget = "stage";

  let sessionStartedAt = 0;
  let loggedThisSession = false;

  let archiveRecords = loadArchive();
  const sessionAudioMap = {};

  function loadArchive() {
    try {
      const raw = localStorage.getItem(ARCHIVE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch { return []; }
  }
  function persistArchive(archCountEl) {
    try { localStorage.setItem(ARCHIVE_KEY, JSON.stringify(archiveRecords)); } catch {}
    if (archCountEl) archCountEl.textContent = String(archiveRecords.length);
  }

  function flushShadowDuration(markCompleted = false) {
    if (!sessionStartedAt) return;
    const elapsedSec = Math.max(0, Math.min(3600, Math.round((Date.now() - sessionStartedAt) / 1000)));
    sessionStartedAt = Date.now();
    if (elapsedSec < 2 && !markCompleted) return;
    if (typeof window.__neneLogActivity === "function") {
      const txt = (document.getElementById("shdwSourceInput")?.value || "").trim();
      const recCount = stages.filter(s => Boolean(s.myUrl || s.myBlob)).length;
      window.__neneLogActivity({
        id: markCompleted ? `shadow_${Date.now()}` : `shadow_day_${new Date().toISOString().slice(0, 10)}`,
        mode: "shadow",
        trackKey: "shadow",
        trackLabel: "SHADOW 跟读",
        title: txt ? (txt.length > 26 ? txt.slice(0, 24) + "…" : txt) : "Shadowing 跟读练习",
        meta: `${stages.length || 1} 关${recCount ? ` · 已录 ${recCount} 段` : ""}`,
        elapsedSec,
        accuracy: null
      });
    }
    if (markCompleted) loggedThisSession = true;
  }

  function init() {
    if (initialized) return;
    overlay = document.getElementById("shadowingOverlay");
    if (!overlay) {
      overlay = document.createElement("section");
      overlay.id = "shadowingOverlay";
      overlay.className = "shdw-overlay";
      overlay.setAttribute("aria-hidden", "true");
      document.body.appendChild(overlay);
    }

    overlay.innerHTML = `
      <div class="shdw-grain"></div>
      <div class="shdw-celebrate-overlay" id="shdwCelebrateOverlay" aria-hidden="true">
        <div class="shdw-check-circle">
          <svg viewBox="0 0 24 24"><path d="M5 13l4.5 4.5L19 7" /></svg>
        </div>
        <div class="shdw-celebrate-label" id="shdwCelebrateLabel">完成</div>
      </div>

      <main class="shdw-app">
        <header class="shdw-topbar">
          <div class="shdw-topbar-left">
            <button class="shdw-icon-btn" id="shdwExitAppBtn" type="button" aria-label="退出" title="返回主 App">
              <svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>
            </button>
            <button class="shdw-icon-btn" id="shdwHomeBtn" type="button" style="display:none;" aria-label="主页" title="主页">
              <svg viewBox="0 0 24 24"><path d="M3 10.5L12 3l9 7.5"/><path d="M5.5 9.5V20h13V9.5"/></svg>
            </button>
            <div class="shdw-brand" id="shdwTopTitle">Shadowing</div>
            <span class="shdw-stage-pill" id="shdwStageBadge" style="display:none;">1/1</span>
          </div>
          <div class="shdw-topbar-right">
            <button class="shdw-icon-btn" id="shdwEditSetupBtn" type="button" style="display:none;" aria-label="修改" title="修改">
              <svg viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
            </button>
            <button class="shdw-icon-btn" id="shdwOpenSaveCardBtn" type="button" style="display:none;" aria-label="存卡" title="存卡">
              <svg viewBox="0 0 24 24"><path d="M12 5v14"/><path d="M5 12h14"/></svg>
            </button>
            <button class="shdw-icon-btn has-badge" id="shdwOpenArchiveBtn" type="button" aria-label="Archive" title="Archive">
              <svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v11a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/></svg>
              <span id="shdwArchCount">0</span>
            </button>
          </div>
        </header>

        <!-- VIEW 1: Setup -->
        <section class="shdw-view is-active" id="shdwViewSetup">
          <div class="shdw-panel">
            <div class="shdw-row-between">
              <span class="shdw-sec-label">台词</span>
              <button class="shdw-subtle-link" id="shdwOpenRepoBtn" type="button">从仓库导入 →</button>
            </div>
            <textarea class="shdw-source-input" id="shdwSourceInput" placeholder="输入对应文字…"></textarea>
            <div class="shdw-grid-2">
              <button class="shdw-btn" id="shdwImportAudioBtn" type="button">上传音频</button>
              <button class="shdw-btn shdw-btn-gold" id="shdwSplitBtn" type="button">拆词</button>
            </div>
            <input type="file" id="shdwFileInput" accept="audio/*,video/*" hidden />
            <div class="shdw-meta-txt" id="shdwAudioSrcMeta"></div>
          </div>

          <div class="shdw-panel" id="shdwTrimSection" style="display:none;">
            <div class="shdw-row-between">
              <span class="shdw-sec-label">分段</span>
              <span class="shdw-meta-txt" id="shdwTrimMeta">0.0s – 2.5s</span>
            </div>
            <div class="shdw-trim-wrap" id="shdwTrimWrap">
              <canvas id="shdwWaveCanvas" width="680" height="140"></canvas>
              <div class="shdw-trim-mask-left" id="shdwMaskLeft"></div>
              <div class="shdw-trim-mask-right" id="shdwMaskRight"></div>
              <div class="shdw-split-overlay" id="shdwSplitOverlay"></div>
              <div class="shdw-trim-handle" id="shdwHandleStart" style="left:8%;"></div>
              <div class="shdw-trim-handle" id="shdwHandleEnd" style="left:90%;"></div>
            </div>
            <div class="shdw-grid-3">
              <button class="shdw-btn" id="shdwAutoSplitBtn" type="button">自动切</button>
              <button class="shdw-btn" id="shdwPreviewTrimBtn" type="button">试听</button>
              <button class="shdw-btn" id="shdwClearSplitsBtn" type="button">清除</button>
            </div>
          </div>

          <button class="shdw-btn shdw-btn-gold shdw-btn-lg" id="shdwStartStagesBtn" type="button">开始 →</button>
        </section>

        <!-- VIEW 2: Focused Stage -->
        <section class="shdw-view" id="shdwViewStage">
          <div class="shdw-stepper" id="shdwStepperDots"></div>
          <div class="shdw-cream-card">
            <div class="shdw-row-between">
              <span class="shdw-meta-txt" style="color:#6E695B;font-weight:700;" id="shdwStageClipMeta">①</span>
              <button class="shdw-tool-btn" id="shdwClearMarksBtn" type="button">清空</button>
            </div>
            <div class="shdw-tokens-flow" id="shdwTokensFlow">
              <div class="shdw-empty-tip">点右上角 ✎ 输入文字</div>
            </div>
            <div class="shdw-tok-editor" id="shdwTokEditor">
              <div class="shdw-editor-row">
                <span class="shdw-editor-lbl" id="shdwEditingWordLbl"></span>
                <div class="shdw-tool-pills">
                  <button class="shdw-tool-btn" data-shdw-sz="zoom" type="button">放大</button>
                  <button class="shdw-tool-btn" data-shdw-sz="normal" type="button">正常</button>
                  <button class="shdw-tool-btn" data-shdw-sz="weak" type="button">弱读</button>
                  <button class="shdw-tool-btn" id="shdwToggleLinkBtn" type="button">‿</button>
                </div>
              </div>
              <div class="shdw-editor-row">
                <span class="shdw-editor-lbl">高亮</span>
                <div class="shdw-tool-pills">
                  <button class="shdw-hl-swatch" data-shdw-hl="" style="background:#FFFDF7;" aria-label="无" type="button"></button>
                  <button class="shdw-hl-swatch" data-shdw-hl="hl-coral" style="background:#EE7A52;" aria-label="橙" type="button"></button>
                  <button class="shdw-hl-swatch" data-shdw-hl="hl-gold" style="background:#F2CF7E;" aria-label="黄" type="button"></button>
                  <button class="shdw-hl-swatch" data-shdw-hl="hl-blue" style="background:#8BC5EF;" aria-label="蓝" type="button"></button>
                </div>
              </div>
              <input class="shdw-paren-input" id="shdwParenInput" type="text" placeholder="( 听起来像… )" />
            </div>
          </div>

          <div class="shdw-panel">
            <div class="shdw-speed-row">
              <button class="shdw-spd-btn" data-shdw-rate="0.75" type="button">0.75×</button>
              <button class="shdw-spd-btn is-active" data-shdw-rate="1" type="button">1×</button>
              <button class="shdw-spd-btn" data-shdw-rate="1.25" type="button">1.25×</button>
              <button class="shdw-spd-btn" data-shdw-rate="1.4" type="button">1.4×</button>
            </div>
            <div class="shdw-ref-seek-row">
              <span class="shdw-ref-time" id="shdwRefTimeCur">0.0s</span>
              <input class="shdw-ref-seek" id="shdwRefSeek" type="range" min="0" max="2" step="0.01" value="0" aria-label="进度" />
              <span class="shdw-ref-time" id="shdwRefTimeDur">2.0s</span>
            </div>
            <div class="shdw-transport-row">
              <button class="shdw-tr-btn" id="shdwRewind3Btn" type="button">-3s</button>
              <button class="shdw-play-btn" id="shdwPlayRefBtn" type="button">▶</button>
              <button class="shdw-tr-btn" id="shdwReplayRefBtn" type="button">↻</button>
            </div>
          </div>

          <div class="shdw-panel">
            <div class="shdw-grid-4">
              <button class="shdw-btn shdw-btn-coral" id="shdwRecBtn" type="button">● 跟读</button>
              <button class="shdw-btn" id="shdwAbBtn" type="button" disabled>A→B</button>
              <button class="shdw-btn" id="shdwQuickABtn" type="button">A</button>
              <button class="shdw-btn" id="shdwQuickBBtn" type="button" disabled>B</button>
            </div>
            <div class="shdw-note-fold-bar">
              <button class="shdw-note-toggle-btn" id="shdwNoteToggleBtn" type="button">✎ 笔记<span class="shdw-note-dot"></span></button>
            </div>
            <input class="shdw-note-input is-collapsed" id="shdwStageNoteInput" type="text" placeholder="笔记…" />
          </div>

          <div class="shdw-stage-nav">
            <button class="shdw-btn" id="shdwPrevStageBtn" type="button" aria-label="返回">←</button>
            <button class="shdw-btn shdw-btn-gold" id="shdwNextStageBtn" type="button">下一关 →</button>
          </div>
        </section>

        <!-- VIEW 3: Final -->
        <section class="shdw-view" id="shdwViewFinal">
          <div class="shdw-cream-card is-script-compact">
            <div class="shdw-tokens-flow is-compact" id="shdwFinalScriptFlow">
              <div class="shdw-empty-tip">暂无台词</div>
            </div>
          </div>
          <div class="shdw-panel">
            <div class="shdw-row-between">
              <span class="shdw-sec-label">整段</span>
              <span class="shdw-meta-txt" id="shdwFinalCountMeta">0/0</span>
            </div>
            <div class="shdw-grid-2">
              <button class="shdw-btn shdw-btn-gold" id="shdwPlayStitchedBtn" type="button">▶ 连播</button>
              <button class="shdw-btn" id="shdwPlayFullRefBtn" type="button">▶ 原声</button>
            </div>
            <div class="shdw-grid-2">
              <button class="shdw-btn shdw-btn-coral" id="shdwFullRecBtn" type="button">● 一口气录</button>
              <button class="shdw-btn" id="shdwFullAbBtn" type="button" disabled>A→B</button>
            </div>
          </div>
          <div class="shdw-panel">
            <details class="shdw-summary-notes-fold" id="shdwFinalNotesFold">
              <summary id="shdwFinalNotesSummary">本轮笔记</summary>
              <div id="shdwFinalNotesList" style="display:flex;flex-direction:column;gap:6px;"></div>
            </details>
            <textarea class="shdw-final-note-input" id="shdwFinalReflectionInput" placeholder="写下感想或学到的点…"></textarea>
            <div class="shdw-card-tag-row">
              <button class="shdw-tag-pill-btn" data-shdw-cardtype="phrase" type="button">＋ 短语</button>
              <button class="shdw-tag-pill-btn" data-shdw-cardtype="scene" type="button">＋ 情景</button>
            </div>
          </div>
          <button class="shdw-btn shdw-btn-gold shdw-btn-lg" id="shdwConfirmArchiveBtn" type="button">保存到 Archive</button>
          <div class="shdw-stage-nav">
            <button class="shdw-btn" id="shdwBackToStagesBtn" type="button" aria-label="返回">←</button>
            <button class="shdw-btn" id="shdwDiscardAndNewBtn" type="button">新建</button>
          </div>
        </section>

        <!-- VIEW 4: Archive -->
        <section class="shdw-view" id="shdwViewArchive">
          <div class="shdw-row-between">
            <div class="shdw-filter-row">
              <button class="shdw-filter-pill is-active" data-shdw-af="all" type="button">全部</button>
              <button class="shdw-filter-pill" data-shdw-af="phrase" type="button">短语</button>
              <button class="shdw-filter-pill" data-shdw-af="scene" type="button">情景</button>
            </div>
            <button class="shdw-btn" id="shdwCloseArchiveBtn" type="button" style="padding:6px 12px;">←</button>
          </div>
          <div id="shdwArchiveList" style="display:flex;flex-direction:column;gap:10px;"></div>
          <div class="shdw-rule-box">仅在你点「保存到 Archive」后收录（音频已存入本地 IndexedDB），可随时重练或删除。</div>
        </section>
      </main>

      <!-- Repo Drawer -->
      <div class="shdw-drawer-backdrop" id="shdwRepoDrawer" aria-hidden="true">
        <div class="shdw-drawer-sheet">
          <div class="shdw-row-between">
            <strong style="font-size:14px;color:var(--shdw-gold);">从仓库导入</strong>
            <button class="shdw-icon-btn" id="shdwCloseRepoBtn" type="button" style="width:30px;height:30px;" aria-label="关闭">×</button>
          </div>
          <div id="shdwRepoList" style="display:flex;flex-direction:column;gap:8px;"></div>
        </div>
      </div>

      <!-- Save-to-Card Drawer -->
      <div class="shdw-drawer-backdrop" id="shdwCardDrawer" aria-hidden="true">
        <div class="shdw-drawer-sheet">
          <div class="shdw-row-between">
            <strong style="font-size:14px;color:var(--shdw-gold);">存卡到主 App</strong>
            <button class="shdw-icon-btn" id="shdwCloseCardDrawerBtn" type="button" style="width:30px;height:30px;" aria-label="关闭">×</button>
          </div>
          <button class="shdw-repo-item" id="shdwSaveAsPhraseBtn" type="button">
            <span class="shdw-repo-item-tag">短语词汇 · VOCAB</span>
            <span class="shdw-repo-item-text">加入短语词汇卡</span>
          </button>
          <button class="shdw-repo-item" id="shdwSaveAsSceneBtn" type="button">
            <span class="shdw-repo-item-tag">情景句子 · SCENARIO</span>
            <span class="shdw-repo-item-text">加入情景句子卡</span>
          </button>
        </div>
      </div>
    `;

    bindEvents();
    initialized = true;
  }

  function bindEvents() {
    const $ = (id) => document.getElementById(id);
    const homeBtn = $("shdwHomeBtn");
    const exitAppBtn = $("shdwExitAppBtn");
    const topTitle = $("shdwTopTitle");
    const stageBadge = $("shdwStageBadge");
    const editSetupBtn = $("shdwEditSetupBtn");
    const openSaveCardBtn = $("shdwOpenSaveCardBtn");
    const openArchiveBtn = $("shdwOpenArchiveBtn");
    const archCount = $("shdwArchCount");

    const celebrateOverlay = $("shdwCelebrateOverlay");
    const celebrateLabel = $("shdwCelebrateLabel");

    const viewSetup = $("shdwViewSetup");
    const viewStage = $("shdwViewStage");
    const viewFinal = $("shdwViewFinal");
    const viewArchive = $("shdwViewArchive");

    const sourceInput = $("shdwSourceInput");
    const importAudioBtn = $("shdwImportAudioBtn");
    const splitBtn = $("shdwSplitBtn");
    const fileInput = $("shdwFileInput");
    const audioSrcMeta = $("shdwAudioSrcMeta");
    const trimSection = $("shdwTrimSection");
    const trimWrap = $("shdwTrimWrap");
    const waveCanvas = $("shdwWaveCanvas");
    const waveCtx = waveCanvas.getContext("2d");
    const maskLeft = $("shdwMaskLeft");
    const maskRight = $("shdwMaskRight");
    const splitOverlay = $("shdwSplitOverlay");
    const handleStart = $("shdwHandleStart");
    const handleEnd = $("shdwHandleEnd");
    const trimMeta = $("shdwTrimMeta");
    const autoSplitBtn = $("shdwAutoSplitBtn");
    const previewTrimBtn = $("shdwPreviewTrimBtn");
    const clearSplitsBtn = $("shdwClearSplitsBtn");
    const startStagesBtn = $("shdwStartStagesBtn");

    const stepperDots = $("shdwStepperDots");
    const stageClipMeta = $("shdwStageClipMeta");
    const clearMarksBtn = $("shdwClearMarksBtn");
    const tokensFlow = $("shdwTokensFlow");
    const tokEditor = $("shdwTokEditor");
    const editingWordLbl = $("shdwEditingWordLbl");
    const toggleLinkBtn = $("shdwToggleLinkBtn");
    const parenInput = $("shdwParenInput");
    const refSeek = $("shdwRefSeek");
    const refTimeCur = $("shdwRefTimeCur");
    const refTimeDur = $("shdwRefTimeDur");
    const rewind3Btn = $("shdwRewind3Btn");
    const playRefBtn = $("shdwPlayRefBtn");
    const replayRefBtn = $("shdwReplayRefBtn");
    const recBtn = $("shdwRecBtn");
    const abBtn = $("shdwAbBtn");
    const quickABtn = $("shdwQuickABtn");
    const quickBBtn = $("shdwQuickBBtn");
    const stageNoteInput = $("shdwStageNoteInput");
    const noteToggleBtn = $("shdwNoteToggleBtn");
    const syncNoteDot = () => {
      if (!noteToggleBtn || !stageNoteInput) return;
      noteToggleBtn.classList.toggle("has-note", Boolean(String(stageNoteInput.value || "").trim()));
    };
    if (noteToggleBtn && stageNoteInput) {
      noteToggleBtn.addEventListener("click", () => {
        const collapsed = stageNoteInput.classList.toggle("is-collapsed");
        if (!collapsed) stageNoteInput.focus();
      });
      stageNoteInput.addEventListener("input", syncNoteDot);
    }
    const prevStageBtn = $("shdwPrevStageBtn");
    const nextStageBtn = $("shdwNextStageBtn");

    const finalScriptFlow = $("shdwFinalScriptFlow");
    const finalCountMeta = $("shdwFinalCountMeta");
    const playStitchedBtn = $("shdwPlayStitchedBtn");
    const playFullRefBtn = $("shdwPlayFullRefBtn");
    const fullRecBtn = $("shdwFullRecBtn");
    const fullAbBtn = $("shdwFullAbBtn");
    const finalNotesList = $("shdwFinalNotesList");
    const finalReflectionInput = $("shdwFinalReflectionInput");
    const confirmArchiveBtn = $("shdwConfirmArchiveBtn");
    const backToStagesBtn = $("shdwBackToStagesBtn");
    const discardAndNewBtn = $("shdwDiscardAndNewBtn");

    const closeArchiveBtn = $("shdwCloseArchiveBtn");
    const archiveList = $("shdwArchiveList");

    const openRepoBtn = $("shdwOpenRepoBtn");
    const closeRepoBtn = $("shdwCloseRepoBtn");
    const repoDrawer = $("shdwRepoDrawer");
    const repoList = $("shdwRepoList");

    const cardDrawer = $("shdwCardDrawer");
    const closeCardDrawerBtn = $("shdwCloseCardDrawerBtn");
    const saveAsPhraseBtn = $("shdwSaveAsPhraseBtn");
    const saveAsSceneBtn = $("shdwSaveAsSceneBtn");

    function setView(name) {
      stopAllPlayback(false);
      currentView = name;
      viewSetup.classList.toggle("is-active", name === "setup");
      viewStage.classList.toggle("is-active", name === "stage");
      viewFinal.classList.toggle("is-active", name === "final");
      viewArchive.classList.toggle("is-active", name === "archive");

      exitAppBtn.style.display = name === "setup" ? "inline-flex" : "none";
      homeBtn.style.display = name === "setup" ? "none" : "inline-flex";
      editSetupBtn.style.display = (name === "stage" || name === "final") ? "inline-flex" : "none";
      openSaveCardBtn.style.display = (name === "stage" || name === "final") ? "inline-flex" : "none";
      openArchiveBtn.style.display = name === "archive" ? "none" : "inline-flex";

      if (name === "setup") {
        topTitle.textContent = "Shadowing";
        stageBadge.style.display = "none";
      } else if (name === "stage") {
        topTitle.textContent = "关卡";
        stageBadge.style.display = "inline-flex";
        stageBadge.textContent = `${activeStageIdx + 1}/${stages.length}`;
        renderStage();
      } else if (name === "final") {
        topTitle.textContent = "总览";
        stageBadge.style.display = "none";
        renderFinal();
      } else if (name === "archive") {
        topTitle.textContent = "Archive";
        stageBadge.style.display = "none";
        renderArchive();
      }
    }

    function playCelebrate(labelText, onDone) {
      if (isCelebrating) return;
      isCelebrating = true;
      celebrateLabel.textContent = labelText;
      celebrateOverlay.classList.remove("is-show");
      void celebrateOverlay.offsetWidth;
      celebrateOverlay.classList.add("is-show");
      setTimeout(() => {
        celebrateOverlay.classList.remove("is-show");
        isCelebrating = false;
        onDone();
      }, 680);
    }

    function buildTokens(text, preset = null) {
      const clean = String(text || "").trim();
      if (!clean) {
        tokens = [];
        selectedTokIdx = -1;
        tokEditor.classList.remove("is-open");
        renderTokens();
        return;
      }
      tokens = clean.split(/\s+/).filter(Boolean).map((word, i) => {
        const p = (preset && preset[i]) || {};
        return { word, sz: p.sz || "normal", link: Boolean(p.link), hl: p.hl || "", paren: p.paren || "" };
      });
      selectedTokIdx = -1;
      renderTokens();
      syncEditor();
    }

    function renderTokensHtml(interactive) {
      if (!tokens.length) return `<div class="shdw-empty-tip">${escapeHtml(sourceInput.value.trim() || "暂无台词")}</div>`;
      return tokens.map((t, i) => {
        const cls = ["shdw-tok-btn", `sz-${t.sz}`, t.hl, interactive && i === selectedTokIdx ? "is-selected" : ""].filter(Boolean).join(" ");
        const parenHtml = t.paren ? `<span class="shdw-tok-paren">(${escapeHtml(t.paren)})</span>` : `<span class="shdw-tok-paren"></span>`;
        const linkHtml = t.link && i < tokens.length - 1 ? `<span class="shdw-tok-link-arc" aria-hidden="true">‿</span>` : "";
        if (!interactive) {
          return `<span class="${cls}" style="cursor:default;"><span class="shdw-tok-word">${escapeHtml(t.word)}</span>${parenHtml}</span>${linkHtml}`;
        }
        return `<button class="${cls}" data-shdw-tidx="${i}" type="button"><span class="shdw-tok-word">${escapeHtml(t.word)}</span>${parenHtml}</button>${linkHtml}`;
      }).join("");
    }

    function renderTokens() {
      tokensFlow.innerHTML = renderTokensHtml(true);
      tokensFlow.querySelectorAll("[data-shdw-tidx]").forEach(btn => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.getAttribute("data-shdw-tidx"));
          selectedTokIdx = selectedTokIdx === idx ? -1 : idx;
          renderTokens();
          syncEditor();
        });
      });
    }

    function syncEditor() {
      if (selectedTokIdx < 0 || !tokens[selectedTokIdx]) {
        tokEditor.classList.remove("is-open");
        return;
      }
      const t = tokens[selectedTokIdx];
      tokEditor.classList.add("is-open");
      editingWordLbl.textContent = t.word;
      toggleLinkBtn.classList.toggle("is-on", t.link);
      parenInput.value = t.paren;
      tokEditor.querySelectorAll("[data-shdw-sz]").forEach(b => b.classList.toggle("is-on", b.getAttribute("data-shdw-sz") === t.sz));
      tokEditor.querySelectorAll("[data-shdw-hl]").forEach(b => b.classList.toggle("is-on", b.getAttribute("data-shdw-hl") === t.hl));
    }

    tokEditor.querySelectorAll("[data-shdw-sz]").forEach(btn => {
      btn.addEventListener("click", () => {
        if (selectedTokIdx < 0) return;
        tokens[selectedTokIdx].sz = btn.getAttribute("data-shdw-sz"); selectedTokIdx = -1;
        renderTokens(); syncEditor();
      });
    });
    tokEditor.querySelectorAll("[data-shdw-hl]").forEach(btn => {
      btn.addEventListener("click", () => {
        if (selectedTokIdx < 0) return;
        tokens[selectedTokIdx].hl = btn.getAttribute("data-shdw-hl"); selectedTokIdx = -1;
        renderTokens(); syncEditor();
      });
    });
    toggleLinkBtn.addEventListener("click", () => {
      if (selectedTokIdx < 0) return;
      tokens[selectedTokIdx].link = !tokens[selectedTokIdx].link; selectedTokIdx = -1;
      renderTokens(); syncEditor();
    });
    parenInput.addEventListener("input", () => {
      if (selectedTokIdx < 0) return;
      tokens[selectedTokIdx].paren = parenInput.value;
      renderTokens();
    });
    clearMarksBtn.addEventListener("click", () => {
      tokens.forEach(t => { t.sz = "normal"; t.link = false; t.hl = ""; t.paren = ""; });
      selectedTokIdx = -1;
      renderTokens(); syncEditor();
    });

    // Audio slicing & silence trim
    function sliceBufferToWavBlob(buffer, startSec, endSec) {
      const srcRate = buffer.sampleRate;
      const s = Math.max(0, Math.min(startSec, buffer.duration));
      const e = Math.max(s + 0.25, Math.min(endSec, buffer.duration));
      const startIdx = Math.floor(s * srcRate);
      const length = Math.floor((e - s) * srcRate);
      const mono = buffer.getChannelData(0);
      const step = Math.max(1, Math.round(srcRate / 22050));
      const outLen = Math.max(1, Math.floor(length / step));
      const outRate = Math.round(srcRate / step);

      const ab = new ArrayBuffer(44 + outLen * 2);
      const view = new DataView(ab);
      const ws = (off, str) => { for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i)); };
      ws(0, "RIFF"); view.setUint32(4, 36 + outLen * 2, true);
      ws(8, "WAVE"); ws(12, "fmt "); view.setUint32(16, 16, true);
      view.setUint16(20, 1, true); view.setUint16(22, 1, true);
      view.setUint32(24, outRate, true); view.setUint32(28, outRate * 2, true);
      view.setUint16(32, 2, true); view.setUint16(34, 16, true);
      ws(36, "data"); view.setUint32(40, outLen * 2, true);
      for (let i = 0; i < outLen; i++) {
        const v = Math.max(-1, Math.min(1, mono[startIdx + i * step] || 0));
        view.setInt16(44 + i * 2, v < 0 ? v * 0x8000 : v * 0x7FFF, true);
      }
      return { blob: new Blob([ab], { type: "audio/wav" }), dur: e - s };
    }

    function autoDetectSplitPcts(buffer, startPct, endPct) {
      const sr = buffer.sampleRate;
      const totalDur = buffer.duration;
      const sIdx = Math.floor(startPct * totalDur * sr);
      const eIdx = Math.floor(endPct * totalDur * sr);
      const mono = buffer.getChannelData(0);
      const win = Math.max(1, Math.floor(sr * 0.02));
      const frames = [];
      let peak = 0;
      for (let i = sIdx; i + win <= eIdx; i += win) {
        let sum = 0;
        for (let j = 0; j < win; j++) sum += mono[i + j] * mono[i + j];
        const rms = Math.sqrt(sum / win);
        if (rms > peak) peak = rms;
        frames.push({ t: (i + win * 0.5) / sr, rms });
      }
      if (!frames.length || peak < 0.004) return [];
      const thresh = Math.max(0.012, peak * 0.14);
      const rawSplits = [];
      let gapStart = null;
      for (const f of frames) {
        if (f.rms < thresh) { if (gapStart === null) gapStart = f.t; }
        else if (gapStart !== null) {
          if (f.t - gapStart >= 0.28) rawSplits.push((gapStart + f.t) * 0.5);
          gapStart = null;
        }
      }
      const selStart = startPct * totalDur;
      const selEnd = endPct * totalDur;
      const chosen = [];
      let last = selStart;
      for (const t of rawSplits) {
        if (t - last >= 1.1 && selEnd - t >= 1.1) { chosen.push(t / totalDur); last = t; }
        if (chosen.length >= 9) break;
      }
      return chosen;
    }

    async function trimSilenceFromBlob(blob) {
      try {
        const arr = await blob.arrayBuffer();
        const AC = window.AudioContext || window.webkitAudioContext;
        const ctx = new AC();
        const buf = await ctx.decodeAudioData(arr);
        await ctx.close();
        const mono = buf.getChannelData(0);
        const sr = buf.sampleRate;
        const win = Math.max(1, Math.floor(sr * 0.015));
        let peak = 0;
        for (let i = 0; i < mono.length; i++) { const a = Math.abs(mono[i]); if (a > peak) peak = a; }
        if (peak < 0.005) return blob;
        const thresh = Math.max(0.012, peak * 0.08);
        let first = 0;
        for (let i = 0; i < mono.length; i += win) { if (Math.abs(mono[i]) >= thresh) { first = i; break; } }
        let last = mono.length - 1;
        for (let i = mono.length - 1; i >= first; i -= win) { if (Math.abs(mono[i]) >= thresh) { last = i; break; } }
        const pad = Math.floor(sr * 0.06);
        const sSec = Math.max(0, (first - pad) / sr);
        const eSec = Math.min(buf.duration, (last + pad) / sr);
        if (eSec - sSec < 0.25) return blob;
        return sliceBufferToWavBlob(buf, sSec, eSec).blob;
      } catch { return blob; }
    }

    function drawWaveform(buffer) {
      const w = waveCanvas.width, h = waveCanvas.height;
      waveCtx.clearRect(0, 0, w, h);
      const data = buffer.getChannelData(0);
      const bars = 96;
      const step = Math.max(1, Math.floor(data.length / bars));
      waveCtx.fillStyle = "#EBD898";
      for (let i = 0; i < bars; i++) {
        let peak = 0;
        const base = i * step;
        for (let j = 0; j < step; j++) { const v = Math.abs(data[base + j] || 0); if (v > peak) peak = v; }
        const bh = Math.max(6, peak * h * 0.86);
        waveCtx.fillRect((i / bars) * w + 1, (h - bh) / 2, Math.max(2, w / bars - 2.5), bh);
      }
    }

    function updateTrimUI() {
      if (!rawAudioBuffer) return;
      handleStart.style.left = `${trimStartPct * 100}%`;
      handleEnd.style.left = `${trimEndPct * 100}%`;
      maskLeft.style.left = "0"; maskLeft.style.width = `${trimStartPct * 100}%`;
      maskRight.style.right = "0"; maskRight.style.width = `${(1 - trimEndPct) * 100}%`;
      trimMeta.textContent = `${(rawAudioBuffer.duration * trimStartPct).toFixed(1)}s – ${(rawAudioBuffer.duration * trimEndPct).toFixed(1)}s`;
    }

    function renderSplitLines() {
      splitOverlay.innerHTML = splitPcts.map((pct, i) => `<div class="shdw-split-line" data-shdw-sidx="${i}" style="left:${pct * 100}%;"></div>`).join("");
      splitOverlay.querySelectorAll("[data-shdw-sidx]").forEach(el => {
        el.addEventListener("click", (e) => {
          e.stopPropagation();
          splitPcts.splice(Number(el.getAttribute("data-shdw-sidx")), 1);
          renderSplitLines();
        });
      });
    }

    function bindHandle(el, isStart) {
      let dragging = false;
      el.addEventListener("pointerdown", (e) => { dragging = true; el.setPointerCapture(e.pointerId); });
      el.addEventListener("pointermove", (e) => {
        if (!dragging || !rawAudioBuffer) return;
        const r = trimWrap.getBoundingClientRect();
        const pct = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
        if (isStart) trimStartPct = Math.min(pct, trimEndPct - 0.06);
        else trimEndPct = Math.max(pct, trimStartPct + 0.06);
        updateTrimUI();
      });
      el.addEventListener("pointerup", () => { dragging = false; });
      el.addEventListener("pointercancel", () => { dragging = false; });
    }
    bindHandle(handleStart, true);
    bindHandle(handleEnd, false);

    trimWrap.addEventListener("click", (e) => {
      if (!rawAudioBuffer) return;
      if (e.target === handleStart || e.target === handleEnd || e.target.classList.contains("shdw-split-line")) return;
      const r = trimWrap.getBoundingClientRect();
      const pct = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
      if (pct <= trimStartPct + 0.03 || pct >= trimEndPct - 0.03) return;
      if (splitPcts.some(p => Math.abs(p - pct) < 0.03) || splitPcts.length >= 9) return;
      splitPcts.push(pct);
      splitPcts.sort((a, b) => a - b);
      renderSplitLines();
    });

    importAudioBtn.addEventListener("click", () => fileInput.click());
    fileInput.addEventListener("change", async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        const arr = await file.arrayBuffer();
        const AC = window.AudioContext || window.webkitAudioContext;
        const ctx = new AC();
        rawAudioBuffer = await ctx.decodeAudioData(arr);
        await ctx.close();
        trimStartPct = 0.04;
        trimEndPct = Math.min(0.96, Math.min(15.0, rawAudioBuffer.duration) / Math.max(0.5, rawAudioBuffer.duration));
        splitPcts = [];
        trimSection.style.display = "flex";
        drawWaveform(rawAudioBuffer);
        updateTrimUI();
        renderSplitLines();
        audioSrcMeta.textContent = `${rawAudioBuffer.duration.toFixed(1)}s`;
        audioSrcMeta.style.color = "#FFD0BF";
      } catch {
        hostToast("无法解码此文件");
      } finally {
        fileInput.value = "";
      }
    });

    autoSplitBtn.addEventListener("click", () => {
      if (!rawAudioBuffer) return;
      splitPcts = autoDetectSplitPcts(rawAudioBuffer, trimStartPct, trimEndPct);
      renderSplitLines();
      hostToast(splitPcts.length ? `已切 ${splitPcts.length + 1} 段` : "无明显停顿，点波形手动切");
    });
    clearSplitsBtn.addEventListener("click", () => { splitPcts = []; renderSplitLines(); });

    previewTrimBtn.addEventListener("click", () => {
      if (!rawAudioBuffer) return;
      if (playbackMode === "trim") return stopAllPlayback(false);
      stopAllPlayback(false);
      const myToken = playToken;
      playbackMode = "trim";
      previewTrimBtn.textContent = "■";
      const { blob } = sliceBufferToWavBlob(rawAudioBuffer, rawAudioBuffer.duration * trimStartPct, rawAudioBuffer.duration * trimEndPct);
      const u = URL.createObjectURL(blob);
      activeTempUrl = u;
      const a = new Audio(u);
      activeAudio = a;
      a.preservesPitch = true;
      a.playbackRate = rate;
      const done = () => { if (myToken === playToken) stopAllPlayback(false); };
      a.onended = done; a.onerror = done;
      a.play().catch(done);
    });

    splitBtn.addEventListener("click", () => {
      const txt = sourceInput.value.trim();
      if (!txt) return hostToast("先输入文字");
      currentLang = detectLang(txt);
      buildTokens(txt);
      hostToast("已拆词");
    });

    startStagesBtn.addEventListener("click", () => {
      const txt = sourceInput.value.trim();
      if (!txt && !rawAudioBuffer) return hostToast("先输入文字或上传音频");
      if (txt && !tokens.length) { currentLang = detectLang(txt); buildTokens(txt); }

      const oldStages = stages.slice();
      if (rawAudioBuffer) {
        const total = rawAudioBuffer.duration;
        const fullSlice = sliceBufferToWavBlob(rawAudioBuffer, total * trimStartPct, total * trimEndPct);
        if (fullClipUrl) URL.revokeObjectURL(fullClipUrl);
        fullClipBlob = fullSlice.blob;
        fullClipUrl = URL.createObjectURL(fullSlice.blob);
        fullClipDur = fullSlice.dur;

        const inner = splitPcts.filter(p => p > trimStartPct + 0.02 && p < trimEndPct - 0.02).sort((a, b) => a - b);
        const bounds = [trimStartPct, ...inner, trimEndPct];
        stages = [];
        for (let i = 0; i < bounds.length - 1; i++) {
          const piece = sliceBufferToWavBlob(rawAudioBuffer, total * bounds[i], total * bounds[i + 1]);
          const prev = oldStages[i];
          stages.push({
            label: NUM_BADGES[i] || `${i + 1}`,
            refBlob: piece.blob,
            refUrl: URL.createObjectURL(piece.blob),
            refDur: piece.dur,
            myBlob: prev ? prev.myBlob : null,
            myUrl: prev ? prev.myUrl : null,
            note: prev ? prev.note : ""
          });
        }
      } else {
        stages = [{
          label: "①",
          refBlob: null,
          refUrl: null,
          refDur: 2.0,
          myBlob: oldStages[0] ? oldStages[0].myBlob : null,
          myUrl: oldStages[0] ? oldStages[0].myUrl : null,
          note: oldStages[0] ? oldStages[0].note : ""
        }];
      }
      activeStageIdx = 0;
      setView("stage");
    });

    function getCurStage() {
      return stages[activeStageIdx] || { label: "①", refUrl: null, refDur: 2.0, myUrl: null, note: "" };
    }

    function renderStage() {
      const sg = getCurStage();
      stageBadge.textContent = `${activeStageIdx + 1}/${stages.length}`;
      stageClipMeta.textContent = sg.refUrl ? `${sg.label} ${sg.refDur.toFixed(1)}s` : `${sg.label}`;

      stepperDots.style.display = stages.length > 1 ? "flex" : "none";
      stepperDots.innerHTML = stages.map((st, i) => {
        const cls = ["shdw-step-dot", st.myUrl ? "is-done" : "", i === activeStageIdx ? "is-current" : ""].filter(Boolean).join(" ");
        return `<button class="${cls}" data-shdw-dot="${i}" type="button" aria-label="${i + 1}"></button>`;
      }).join("");
      stepperDots.querySelectorAll("[data-shdw-dot]").forEach(btn => {
        btn.addEventListener("click", () => {
          stopAllPlayback(false);
          activeStageIdx = Number(btn.getAttribute("data-shdw-dot"));
          renderStage();
        });
      });

      renderTokens();
      syncEditor();
      stageNoteInput.value = sg.note || "";
      syncRefProgress(0, getRefDuration());

      const hasRec = Boolean(sg.myUrl);
      recBtn.textContent = hasRec ? "● 重录" : "● 跟读";
      abBtn.disabled = !hasRec;
      quickBBtn.disabled = !hasRec;
      nextStageBtn.textContent = activeStageIdx === stages.length - 1 ? "完成" : "下一关 →";
    }

    stageNoteInput.addEventListener("input", () => {
      if (stages[activeStageIdx]) stages[activeStageIdx].note = stageNoteInput.value;
    });

    prevStageBtn.addEventListener("click", () => {
      stopAllPlayback(false);
      if (activeStageIdx > 0) { activeStageIdx -= 1; renderStage(); }
      else setView("setup");
    });

    // Rule 3: victory checkmark ONLY when current stage is recorded & Next/Done clicked
    nextStageBtn.addEventListener("click", () => {
      stopAllPlayback(false);
      const sg = getCurStage();
      const isLast = activeStageIdx >= stages.length - 1;
      const goNext = () => {
        if (isLast) setView("final");
        else { activeStageIdx += 1; renderStage(); }
      };
      if (sg.myUrl) {
        playCelebrate(isLast ? "全部通关" : `${sg.label} 完成`, goNext);
      } else {
        goNext();
      }
    });

    // Playback Lock
    function getRefDuration() {
      const sg = getCurStage();
      return sg.refUrl ? Math.max(0.3, sg.refDur) : 2.0;
    }
    function syncRefProgress(curSec, durSec) {
      const dur = Math.max(0.3, durSec || getRefDuration());
      const cur = Math.max(0, Math.min(dur, curSec || 0));
      refSeek.max = dur.toFixed(2);
      if (!refIsScrubbing) refSeek.value = cur.toFixed(2);
      refTimeCur.textContent = `${cur.toFixed(1)}s`;
      refTimeDur.textContent = `${dur.toFixed(1)}s`;
    }
    function updateRefBtnUI() {
      playRefBtn.classList.toggle("is-paused", refPaused && playbackMode === "ref");
      playRefBtn.textContent = (playbackMode === "ref" && !refPaused) ? "❚❚" : "▶";
    }
    function stopAllPlayback(keepRefPos = false) {
      playToken += 1;
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
      if (ttsTimer) { clearTimeout(ttsTimer); ttsTimer = null; }
      if (activeAudio) {
        try { activeAudio.onended = null; activeAudio.onerror = null; activeAudio.pause(); activeAudio.currentTime = 0; } catch {}
        activeAudio = null;
      }
      if (activeTempUrl) { URL.revokeObjectURL(activeTempUrl); activeTempUrl = null; }
      if ("speechSynthesis" in window) { try { window.speechSynthesis.cancel(); } catch {} }
      playbackMode = null;
      refPaused = false;
      if (!keepRefPos) { refPosSec = 0; syncRefProgress(0, getRefDuration()); }
      updateRefBtnUI();
      previewTrimBtn.textContent = "试听";
      abBtn.textContent = "A→B";
      quickABtn.classList.remove("is-playing");
      quickBBtn.classList.remove("is-playing");
      playStitchedBtn.textContent = "▶ 连播";
      playFullRefBtn.textContent = "▶ 原声";
      fullAbBtn.textContent = "A→B";
    }

    function startAudioProgressLoop(audio, durSec, myToken) {
      if (rafId) cancelAnimationFrame(rafId);
      function step() {
        if (myToken !== playToken) return;
        if (audio && !refIsScrubbing) { refPosSec = audio.currentTime; syncRefProgress(refPosSec, durSec); }
        if (playbackMode === "ref" && refPaused) return;
        rafId = requestAnimationFrame(step);
      }
      rafId = requestAnimationFrame(step);
    }

    function startTtsProgressLoop(durSec, offsetSec, myToken) {
      if (rafId) cancelAnimationFrame(rafId);
      const startWall = performance.now();
      function step() {
        if (myToken !== playToken || (playbackMode === "ref" && refPaused)) return;
        const cur = Math.min(durSec, offsetSec + ((performance.now() - startWall) / 1000) * rate);
        refPosSec = cur;
        syncRefProgress(cur, durSec);
        if (cur < durSec) rafId = requestAnimationFrame(step);
      }
      rafId = requestAnimationFrame(step);
    }

    function playUrl(url, myToken, startAt = 0, useRate = true, onLoopAudio = null) {
      return new Promise((resolve) => {
        if (myToken !== playToken || !url) return resolve(false);
        const a = new Audio(url);
        activeAudio = a;
        if (useRate) { a.preservesPitch = true; a.playbackRate = rate; }
        const done = () => { if (activeAudio === a) activeAudio = null; resolve(myToken === playToken); };
        const begin = () => {
          if (myToken !== playToken) return resolve(false);
          try { a.currentTime = Math.max(0, startAt); } catch {}
          if (onLoopAudio) onLoopAudio(a);
          a.play().catch(done);
        };
        a.onended = done; a.onerror = done;
        if (a.readyState >= 1) begin();
        else a.addEventListener("loadedmetadata", begin, { once: true });
      });
    }

    function playStageRef(myToken, startAt = 0) {
      const sg = getCurStage();
      if (sg.refUrl) {
        return playUrl(sg.refUrl, myToken, startAt, true, (a) => startAudioProgressLoop(a, getRefDuration(), myToken));
      }
      return new Promise((resolve) => {
        const txt = sourceInput.value.trim();
        if (!txt) { hostToast("先输入文字"); return resolve(false); }
        startTtsProgressLoop(getRefDuration(), 0, myToken);
        if ("speechSynthesis" in window) {
          try { window.speechSynthesis.cancel(); } catch {}
          const utt = new SpeechSynthesisUtterance(txt);
          utt.lang = currentLang === "auto" ? detectLang(txt) : currentLang;
          utt.rate = rate;
          const done = () => resolve(myToken === playToken);
          utt.onend = done; utt.onerror = done;
          window.speechSynthesis.speak(utt);
        } else {
          ttsTimer = setTimeout(() => resolve(myToken === playToken), 2000 / rate);
        }
      });
    }

    async function startRefFrom(sec) {
      stopAllPlayback(true);
      const myToken = playToken;
      playbackMode = "ref";
      refPaused = false;
      updateRefBtnUI();
      const ok = await playStageRef(myToken, sec);
      if (ok && myToken === playToken) stopAllPlayback(false);
    }

    playRefBtn.addEventListener("click", () => {
      if (playbackMode === "ref" && !refPaused) {
        refPaused = true;
        if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
        if (activeAudio) { refPosSec = activeAudio.currentTime; activeAudio.pause(); }
        else if ("speechSynthesis" in window) { try { window.speechSynthesis.pause(); } catch {} }
        updateRefBtnUI();
        return;
      }
      if (playbackMode === "ref" && refPaused) {
        refPaused = false;
        updateRefBtnUI();
        if (activeAudio) {
          activeAudio.playbackRate = rate;
          activeAudio.play().catch(() => stopAllPlayback(false));
          startAudioProgressLoop(activeAudio, getRefDuration(), playToken);
        } else if ("speechSynthesis" in window) {
          try { window.speechSynthesis.resume(); } catch {}
          startTtsProgressLoop(getRefDuration(), refPosSec, playToken);
        }
        return;
      }
      startRefFrom(refPosSec >= getRefDuration() - 0.1 ? 0 : refPosSec);
    });

    replayRefBtn.addEventListener("click", () => startRefFrom(0));
    rewind3Btn.addEventListener("click", () => {
      if (!getCurStage().refUrl) return startRefFrom(0);
      const target = Math.max(0, refPosSec - 3);
      refPosSec = target;
      if (playbackMode === "ref" && activeAudio) {
        activeAudio.currentTime = target;
        syncRefProgress(target, getRefDuration());
        if (!refPaused) startAudioProgressLoop(activeAudio, getRefDuration(), playToken);
      } else {
        startRefFrom(target);
      }
    });

    refSeek.addEventListener("pointerdown", () => { refIsScrubbing = true; });
    refSeek.addEventListener("input", () => {
      const v = Number(refSeek.value);
      refPosSec = v;
      syncRefProgress(v, getRefDuration());
      if (playbackMode === "ref" && activeAudio && getCurStage().refUrl) activeAudio.currentTime = v;
    });
    refSeek.addEventListener("change", () => { refIsScrubbing = false; });
    refSeek.addEventListener("pointerup", () => { refIsScrubbing = false; });

    overlay.querySelectorAll("[data-shdw-rate]").forEach(btn => {
      btn.addEventListener("click", () => {
        overlay.querySelectorAll("[data-shdw-rate]").forEach(b => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        rate = Number(btn.getAttribute("data-shdw-rate"));
        if (activeAudio) activeAudio.playbackRate = rate;
      });
    });

    // Recording (stops playback automatically)
    async function toggleRecord(target) {
      if (mediaRecorder && mediaRecorder.state === "recording") { mediaRecorder.stop(); return; }
      stopAllPlayback(false);
      recTarget = target;
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return hostToast("当前环境不支持录音");
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        recChunks = [];
        mediaRecorder = new MediaRecorder(stream);
        mediaRecorder.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) recChunks.push(ev.data); };
        mediaRecorder.onstop = async () => {
          stream.getTracks().forEach(t => t.stop());
          const raw = new Blob(recChunks, { type: mediaRecorder.mimeType || "audio/webm" });
          const clean = await trimSilenceFromBlob(raw);
          if (recTarget === "full") {
            if (fullMyUrl) URL.revokeObjectURL(fullMyUrl);
            fullMyBlob = clean;
            fullMyUrl = URL.createObjectURL(clean);
            fullRecBtn.classList.remove("is-recording");
            fullRecBtn.textContent = "● 重录";
            fullAbBtn.disabled = false;
          } else {
            const sg = stages[activeStageIdx];
            if (sg) {
              if (sg.myUrl) URL.revokeObjectURL(sg.myUrl);
              sg.myBlob = clean;
              sg.myUrl = URL.createObjectURL(clean);
            }
            recBtn.classList.remove("is-recording");
            renderStage();
          }
        };
        mediaRecorder.start();
        if (target === "full") { fullRecBtn.classList.add("is-recording"); fullRecBtn.textContent = "■ 停止"; }
        else { recBtn.classList.add("is-recording"); recBtn.textContent = "■ 停止"; }
      } catch { hostToast("未获取麦克风权限"); }
    }

    recBtn.addEventListener("click", () => toggleRecord("stage"));
    fullRecBtn.addEventListener("click", () => toggleRecord("full"));

    abBtn.addEventListener("click", async () => {
      const sg = getCurStage();
      if (!sg.myUrl) return;
      if (playbackMode === "ab") return stopAllPlayback(false);
      stopAllPlayback(false);
      const myToken = playToken;
      playbackMode = "ab";
      abBtn.textContent = "■";
      quickABtn.classList.add("is-playing");
      const ok1 = await playStageRef(myToken, 0);
      quickABtn.classList.remove("is-playing");
      if (!ok1 || myToken !== playToken) return;
      await new Promise(r => setTimeout(r, 150));
      if (myToken !== playToken) return;
      quickBBtn.classList.add("is-playing");
      await playUrl(sg.myUrl, myToken, 0, false);
      if (myToken === playToken) stopAllPlayback(false);
    });

    quickABtn.addEventListener("click", async () => {
      if (playbackMode === "qa") return stopAllPlayback(false);
      stopAllPlayback(false);
      const myToken = playToken;
      playbackMode = "qa";
      quickABtn.classList.add("is-playing");
      const ok = await playStageRef(myToken, 0);
      if (ok && myToken === playToken) stopAllPlayback(false);
    });

    quickBBtn.addEventListener("click", async () => {
      const sg = getCurStage();
      if (!sg.myUrl) return;
      if (playbackMode === "qb") return stopAllPlayback(false);
      stopAllPlayback(false);
      const myToken = playToken;
      playbackMode = "qb";
      quickBBtn.classList.add("is-playing");
      const ok = await playUrl(sg.myUrl, myToken, 0, false);
      if (ok && myToken === playToken) stopAllPlayback(false);
    });

    // Final View
    function renderFinal() {
      finalScriptFlow.innerHTML = renderTokensHtml(false);
      const recCount = stages.filter(s => Boolean(s.myUrl)).length;
      finalCountMeta.textContent = `${recCount}/${stages.length}`;
      playStitchedBtn.disabled = recCount === 0;
      playFullRefBtn.disabled = !fullClipUrl && !sourceInput.value.trim();
      fullAbBtn.disabled = !fullMyUrl;

      const notes = stages.map(s => ({ label: s.label, note: (s.note || "").trim() })).filter(x => x.note);
      finalNotesList.innerHTML = notes.map(n => `
        <div class="shdw-summary-note-item">
          <span class="shdw-summary-note-label">${n.label}</span>
          <span>${escapeHtml(n.note)}</span>
        </div>
      `).join("");

      overlay.querySelectorAll("[data-shdw-cardtype]").forEach(b => {
        b.classList.toggle("is-selected", b.getAttribute("data-shdw-cardtype") === cardTypeTag);
      });
    }

    playStitchedBtn.addEventListener("click", async () => {
      if (playbackMode === "stitch") return stopAllPlayback(false);
      const recorded = stages.filter(s => Boolean(s.myUrl));
      if (!recorded.length) return;
      stopAllPlayback(false);
      const myToken = playToken;
      playbackMode = "stitch";
      playStitchedBtn.textContent = "■ 停止";
      for (let i = 0; i < recorded.length; i++) {
        if (myToken !== playToken) return;
        const ok = await playUrl(recorded[i].myUrl, myToken, 0, false);
        if (!ok || myToken !== playToken) return;
        if (i < recorded.length - 1) await new Promise(r => setTimeout(r, 120));
      }
      if (myToken === playToken) stopAllPlayback(false);
    });

    playFullRefBtn.addEventListener("click", async () => {
      if (playbackMode === "fullref") return stopAllPlayback(false);
      stopAllPlayback(false);
      const myToken = playToken;
      playbackMode = "fullref";
      playFullRefBtn.textContent = "■ 停止";
      if (fullClipUrl) await playUrl(fullClipUrl, myToken, 0, true);
      else await playStageRef(myToken, 0);
      if (myToken === playToken) stopAllPlayback(false);
    });

    fullAbBtn.addEventListener("click", async () => {
      if (!fullMyUrl) return;
      if (playbackMode === "fullab") return stopAllPlayback(false);
      stopAllPlayback(false);
      const myToken = playToken;
      playbackMode = "fullab";
      fullAbBtn.textContent = "■";
      if (fullClipUrl) await playUrl(fullClipUrl, myToken, 0, true);
      else await playStageRef(myToken, 0);
      if (myToken !== playToken) return;
      await new Promise(r => setTimeout(r, 180));
      if (myToken !== playToken) return;
      await playUrl(fullMyUrl, myToken, 0, false);
      if (myToken === playToken) stopAllPlayback(false);
    });

    overlay.querySelectorAll("[data-shdw-cardtype]").forEach(btn => {
      btn.addEventListener("click", () => {
        const t = btn.getAttribute("data-shdw-cardtype");
        cardTypeTag = cardTypeTag === t ? "" : t;
        renderFinal();
      });
    });

    // Save to Archive (Rule 4: explicit save only, Blobs saved to IndexedDB)
    confirmArchiveBtn.addEventListener("click", async () => {
      const text = sourceInput.value.trim();
      if (!text) return hostToast("没有可保存的内容");
      const id = `arch_${Date.now()}`;
      const notes = stages.map(s => ({ label: s.label, note: (s.note || "").trim() })).filter(x => x.note);
      const reflection = finalReflectionInput.value.trim();
      if (reflection) notes.push({ label: "感想", note: reflection });
      archiveRecords.unshift({
        id,
        createdAt: new Date().toLocaleString("zh-CN", { month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }),
        text,
        lang: currentLang,
        tokens: tokens.map(t => ({ ...t })),
        stageCount: stages.length,
        notes,
        cardType: cardTypeTag
      });

      const firstMyBlob = fullMyBlob || (stages.find(s => s.myBlob) || {}).myBlob || null;
      const firstMyUrl = fullMyUrl || (stages.find(s => s.myUrl) || {}).myUrl || null;
      sessionAudioMap[id] = { refUrl: fullClipUrl || null, myUrl: firstMyUrl };
      if (fullClipBlob) await idbPut(`${id}:ref`, fullClipBlob);
      if (firstMyBlob) await idbPut(`${id}:my`, firstMyBlob);

      persistArchive(archCount);
      flushShadowDuration(true);
      finalReflectionInput.value = "";
      hostToast("已保存到 Archive");
      setView("archive");
    });

    backToStagesBtn.addEventListener("click", () => setView("stage"));
    discardAndNewBtn.addEventListener("click", () => {
      stopAllPlayback(false);
      sourceInput.value = "";
      finalReflectionInput.value = "";
      tokens = [];
      selectedTokIdx = -1;
      stages = [];
      cardTypeTag = "";
      rawAudioBuffer = null;
      fullClipUrl = null;
      fullClipBlob = null;
      fullMyUrl = null;
      fullMyBlob = null;
      splitPcts = [];
      trimSection.style.display = "none";
      audioSrcMeta.textContent = "";
      setView("setup");
    });

    // Archive View
    async function ensureSessionUrls(recId) {
      if (!sessionAudioMap[recId]) sessionAudioMap[recId] = { refUrl: null, myUrl: null };
      if (!sessionAudioMap[recId].refUrl) {
        const b = await idbGet(`${recId}:ref`);
        if (b) sessionAudioMap[recId].refUrl = URL.createObjectURL(b);
      }
      if (!sessionAudioMap[recId].myUrl) {
        const b = await idbGet(`${recId}:my`);
        if (b) sessionAudioMap[recId].myUrl = URL.createObjectURL(b);
      }
      return sessionAudioMap[recId];
    }

    function renderArchive() {
      const filtered = archiveRecords.filter(r => archiveFilter === "all" || r.cardType === archiveFilter);
      if (!filtered.length) {
        archiveList.innerHTML = `<div class="shdw-panel"><div class="shdw-meta-txt" style="text-align:center;padding:18px 0;">空</div></div>`;
        return;
      }
      archiveList.innerHTML = filtered.map(r => {
        const typeLabel = r.cardType === "phrase" ? "短语" : r.cardType === "scene" ? "情景" : "";
        const tagHtml = typeLabel ? `<span class="shdw-arch-tag">${typeLabel}</span>` : "";
        const noteHtml = r.notes && r.notes.length
          ? `<div class="shdw-arch-note">${r.notes.map(n => `<div><strong style="color:var(--shdw-gold);">${escapeHtml(n.label)}</strong> ${escapeHtml(n.note)}</div>`).join("")}</div>`
          : "";
        return `
          <div class="shdw-arch-card">
            <div class="shdw-row-between">
              <span class="shdw-meta-txt">${escapeHtml(r.createdAt)} · ${r.stageCount}关</span>
              ${tagHtml}
            </div>
            <div class="shdw-arch-text">${escapeHtml(r.text)}</div>
            ${noteHtml}
            <div class="shdw-grid-3">
              <button class="shdw-btn" data-shdw-aplay-ref="${r.id}" type="button">▶ 原声</button>
              <button class="shdw-btn" data-shdw-aplay-my="${r.id}" type="button">▶ 我的</button>
              <button class="shdw-btn" data-shdw-aload="${r.id}" type="button">重练</button>
            </div>
            <button class="shdw-btn" data-shdw-adel="${r.id}" type="button" style="color:#E08A78;padding:8px;">删除</button>
          </div>
        `;
      }).join("");

      archiveList.querySelectorAll("[data-shdw-aplay-ref]").forEach(btn => {
        btn.addEventListener("click", async () => {
          const s = await ensureSessionUrls(btn.getAttribute("data-shdw-aplay-ref"));
          if (!s.refUrl) return hostToast("无保存的原声");
          stopAllPlayback(false); playUrl(s.refUrl, playToken, 0, true);
        });
      });
      archiveList.querySelectorAll("[data-shdw-aplay-my]").forEach(btn => {
        btn.addEventListener("click", async () => {
          const s = await ensureSessionUrls(btn.getAttribute("data-shdw-aplay-my"));
          if (!s.myUrl) return hostToast("无保存的录音");
          stopAllPlayback(false); playUrl(s.myUrl, playToken, 0, false);
        });
      });
      archiveList.querySelectorAll("[data-shdw-aload]").forEach(btn => {
        btn.addEventListener("click", async () => {
          const rec = archiveRecords.find(x => x.id === btn.getAttribute("data-shdw-aload"));
          if (!rec) return;
          sourceInput.value = rec.text;
          currentLang = rec.lang || detectLang(rec.text);
          tokens = (rec.tokens || []).map(t => ({ ...t }));
          cardTypeTag = rec.cardType || "";
          const s = await ensureSessionUrls(rec.id);
          fullClipUrl = s.refUrl || null;
          stages = [{ label: "①", refUrl: fullClipUrl, refDur: fullClipDur, myUrl: null, myBlob: null, note: (rec.notes && rec.notes[0] && rec.notes[0].note) || "" }];
          activeStageIdx = 0;
          setView("stage");
        });
      });
      archiveList.querySelectorAll("[data-shdw-adel]").forEach(btn => {
        btn.addEventListener("click", async () => {
          const delId = btn.getAttribute("data-shdw-adel");
          archiveRecords = archiveRecords.filter(x => x.id !== delId);
          await idbDel(`${delId}:ref`);
          await idbDel(`${delId}:my`);
          persistArchive(archCount);
          renderArchive();
        });
      });
    }

    overlay.querySelectorAll("[data-shdw-af]").forEach(btn => {
      btn.addEventListener("click", () => {
        overlay.querySelectorAll("[data-shdw-af]").forEach(b => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        archiveFilter = btn.getAttribute("data-shdw-af");
        renderArchive();
      });
    });

    // Top bar navigation
    exitAppBtn.addEventListener("click", () => window.NeneShadowing.close());
    homeBtn.addEventListener("click", () => setView("setup"));
    editSetupBtn.addEventListener("click", () => setView("setup"));
    openArchiveBtn.addEventListener("click", () => { prevViewBeforeArchive = currentView; setView("archive"); });
    closeArchiveBtn.addEventListener("click", () => setView(prevViewBeforeArchive === "archive" ? "setup" : prevViewBeforeArchive));

    // Save-to-Card -> Main App Bridge
    function doSaveCardToHost(type) {
      cardTypeTag = type;
      cardDrawer.classList.remove("is-open");
      cardDrawer.setAttribute("aria-hidden", "true");
      const text = sourceInput.value.trim();
      if (!text) return hostToast("没有可存的台词");
      const notes = stages.map(s => (s.note || "").trim()).filter(Boolean).join(" / ");
      if (window.__neneShadowBridge && typeof window.__neneShadowBridge.addCard === "function") {
        const lang = currentLang.startsWith("ko") ? "ko" : currentLang.startsWith("ja") ? "ja" : currentLang.startsWith("en") ? "en" : undefined;
        window.__neneShadowBridge.addCard({ type, text, notes, lang });
      } else {
        hostToast(`已标记：${type === "phrase" ? "短语" : "情景"}`);
      }
    }
    openSaveCardBtn.addEventListener("click", () => { cardDrawer.classList.add("is-open"); cardDrawer.setAttribute("aria-hidden", "false"); });
    closeCardDrawerBtn.addEventListener("click", () => { cardDrawer.classList.remove("is-open"); cardDrawer.setAttribute("aria-hidden", "true"); });
    cardDrawer.addEventListener("click", (e) => { if (e.target === cardDrawer) { cardDrawer.classList.remove("is-open"); cardDrawer.setAttribute("aria-hidden", "true"); } });
    saveAsPhraseBtn.addEventListener("click", () => doSaveCardToHost("phrase"));
    saveAsSceneBtn.addEventListener("click", () => doSaveCardToHost("scene"));

    // Warehouse Drawer (reads live cards from main app bridge + fallback)
    function renderRepoDrawer() {
      const hostCards = (window.__neneShadowBridge && typeof window.__neneShadowBridge.getCards === "function")
        ? window.__neneShadowBridge.getCards()
        : [];
      const list = hostCards.length ? hostCards : FALLBACK_CARDS;
      repoList.innerHTML = list.map((c, idx) => `
        <button class="shdw-repo-item" data-shdw-ridx="${idx}" type="button">
          <span class="shdw-repo-item-tag">${escapeHtml(c.tag || "CARD")}</span>
          <span class="shdw-repo-item-text">${escapeHtml(c.text)}</span>
        </button>
      `).join("");
      repoList.querySelectorAll("[data-shdw-ridx]").forEach(btn => {
        btn.addEventListener("click", () => {
          const c = list[Number(btn.getAttribute("data-shdw-ridx"))];
          sourceInput.value = c.text;
          currentLang = c.lang || detectLang(c.text);
          buildTokens(c.text, c.preset || null);
          repoDrawer.classList.remove("is-open");
          repoDrawer.setAttribute("aria-hidden", "true");
        });
      });
    }
    openRepoBtn.addEventListener("click", () => { renderRepoDrawer(); repoDrawer.classList.add("is-open"); repoDrawer.setAttribute("aria-hidden", "false"); });
    closeRepoBtn.addEventListener("click", () => { repoDrawer.classList.remove("is-open"); repoDrawer.setAttribute("aria-hidden", "true"); });
    repoDrawer.addEventListener("click", (e) => { if (e.target === repoDrawer) { repoDrawer.classList.remove("is-open"); repoDrawer.setAttribute("aria-hidden", "true"); } });

    persistArchive(archCount);
  }

  // Public API
  window.NeneShadowing = {
    open(opts = {}) {
      init();
      sessionStartedAt = Date.now();
      loggedThisSession = false;
      overlay.classList.add("is-open");
      overlay.setAttribute("aria-hidden", "false");
      if (opts.text) {
        const inp = document.getElementById("shdwSourceInput");
        if (inp) inp.value = String(opts.text).trim();
        currentLang = opts.lang || detectLang(opts.text);
      }
      const archCountEl = document.getElementById("shdwArchCount");
      persistArchive(archCountEl);
    },
    close() {
      if (!overlay) return;
      flushShadowDuration(false);
      overlay.classList.remove("is-open");
      overlay.setAttribute("aria-hidden", "true");
      if ("speechSynthesis" in window) { try { window.speechSynthesis.cancel(); } catch {} }
    }
  };
})();
