(() => {
  'use strict';

  const LANG_META = {
    en: { code: 'EN', label: 'English', short: 'EN' },
    ja: { code: 'JA', label: '日本語', short: '日' },
    ko: { code: 'KO', label: '한국어', short: '한' }
  };

  const FLOW_GUIDES = {
    en: {
      id: 'guide-flow-en',
      title: 'How to use Flow',
      lang: 'en',
      text: 'Paste any long text here and split it into calm lines.\nTap a line to mark it as Deep; unselected lines stay Light.\nLight lines rotate through quick typing, beat reveal, and chunk building.\nDeep lines guide you from meaning to anchors, spotlight, and story stream.',
      flowSegments: [
        { text: 'Paste any long text here and split it into calm lines.', mode: 'light' },
        { text: 'Tap a line to mark it as Deep; unselected lines stay Light.', mode: 'light' },
        { text: 'Light lines rotate through quick typing, beat reveal, and chunk building.', mode: 'light' },
        {
          text: 'Deep lines guide you from meaning to anchors, spotlight, and story stream.',
          mode: 'deep',
          data: {
            pairs: [
              { zh: '精读句子会', en: 'Deep lines' },
              { zh: '带你依次经过', en: 'guide you from' },
              { zh: '意群锚点', en: 'meaning to anchors,' },
              { zh: '聚光高亮', en: 'spotlight,' },
              { zh: '和滚动对话流。', en: 'and story stream.' }
            ],
            pivots: ['guide you from', 'spotlight'],
            micro_knowledge: 'A to B, C',
            stream: [
              { type: 'line', text: 'Deep lines guide you from meaning to anchors, spotlight, and story stream.' },
              { type: 'habit', text: '遇到长难句不用死磕，先看中文意群，点亮拿不准的那一块。' },
              { type: 'bubble', who: 'other', text: 'Wait, do I have to mark every sentence as Deep?' },
              { type: 'bubble', who: 'me', text: 'No—only the ones that feel worth slowing down for.' }
            ]
          }
        }
      ]
    },
    ja: {
      id: 'guide-flow-ja',
      title: 'Flowの使い方ガイド',
      lang: 'ja',
      text: 'ここに長文を貼って、静かな行ごとに分けます。\n深く学びたい行だけをタップしてDeepにします。\nLightの行は、打字・リズム表示・ブロック並び替えを自動で回します。\nDeepの行は、意味からアンカー、ハイライト、会話ストリームへ進みます。',
      flowSegments: [
        { text: 'ここに長文を貼って、静かな行ごとに分けます。', mode: 'light' },
        { text: '深く学びたい行だけをタップしてDeepにします。', mode: 'light' },
        { text: 'Lightの行は、打字・リズム表示・ブロック並び替えを自動で回します。', mode: 'light' },
        {
          text: 'Deepの行は、意味からアンカー、ハイライト、会話ストリームへ進みます。',
          mode: 'deep',
          data: {
            pairs: [
              { zh: '精读的行', en: 'Deepの行は、' },
              { zh: '从意思到锚点', en: '意味からアンカー、' },
              { zh: '聚光高亮', en: 'ハイライト、' },
              { zh: '一路推进到对话流。', en: '会話ストリームへ進みます。' }
            ],
            pivots: ['意味から', 'へ進みます'],
            micro_knowledge: 'から〜へ',
            stream: [
              { type: 'line', text: 'Deepの行は、意味からアンカー、ハイライト、会話ストリームへ進みます。' },
              { type: 'habit', text: '日语没有空格，所以会自动按标点和语块切分，方便节奏阅读。' },
              { type: 'bubble', who: 'other', text: '全部Deepにしなくても大丈夫ですか？' },
              { type: 'bubble', who: 'me', text: 'はい、気になる一文だけで十分です。' }
            ]
          }
        }
      ]
    },
    ko: {
      id: 'guide-flow-ko',
      title: 'Flow 사용 가이드',
      lang: 'ko',
      text: '여기에 긴 글을 붙여 넣고 편하게 한 줄씩 나눕니다.\n깊게 보고 싶은 줄만 눌러 Deep으로 표시하세요.\nLight 줄은 타이핑, 박자 표시, 블록 조립을 번갈아 연습합니다.\nDeep 줄은 뜻에서 핵심, 스포트라이트, 대화 흐름으로 이어집니다.',
      flowSegments: [
        { text: '여기에 긴 글을 붙여 넣고 편하게 한 줄씩 나눕니다.', mode: 'light' },
        { text: '깊게 보고 싶은 줄만 눌러 Deep으로 표시하세요.', mode: 'light' },
        { text: 'Light 줄은 타이핑, 박자 표시, 블록 조립을 번갈아 연습합니다.', mode: 'light' },
        {
          text: 'Deep 줄은 뜻에서 핵심, 스포트라이트, 대화 흐름으로 이어집니다.',
          mode: 'deep',
          data: {
            pairs: [
              { zh: '精读句子', en: 'Deep 줄은' },
              { zh: '从含义到锚点', en: '뜻에서 핵심,' },
              { zh: '聚光高亮', en: '스포트라이트,' },
              { zh: '再进入对话流。', en: '대화 흐름으로 이어집니다.' }
            ],
            pivots: ['뜻에서', '이어집니다'],
            micro_knowledge: '에서〜으로',
            stream: [
              { type: 'line', text: 'Deep 줄은 뜻에서 핵심, 스포트라이트, 대화 흐름으로 이어집니다.' },
              { type: 'habit', text: '韩语打字支持完整拼字后再判定，中间组合时不会误判。' },
              { type: 'bubble', who: 'other', text: '모든 문장을 Deep으로 해야 하나요?' },
              { type: 'bubble', who: 'me', text: '아니요, 눈에 걸리는 문장만 고르면 돼요.' }
            ]
          }
        }
      ]
    }
  };

  function getBridge() {
    return window.__neneFlowBridge || {
      getLang: () => 'en',
      setLang: () => {},
      getShelf: () => [],
      saveShelf: () => {},
      openDeskPassage: () => {},
      logActivity: () => {},
      toast: () => {}
    };
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function splitLinesFromText(raw, lang) {
    const cleaned = String(raw || '').replace(/\r/g, '').trim();
    if (!cleaned) return [];
    let lines = cleaned.split(/\n+/).map(s => s.trim()).filter(Boolean);
    if (lines.length === 1) {
      if (lang === 'ja') {
        lines = lines[0].split(/(?<=[。！？!?])/).map(s => s.trim()).filter(Boolean);
      } else {
        lines = lines[0].split(/(?<=[.!?。！？])\s+/).map(s => s.trim()).filter(Boolean);
      }
    }
    return lines;
  }

  function tokenizeForLang(text, lang) {
    const t = String(text || '').trim();
    if (!t) return [];
    if (lang === 'ja') {
      const rough = t.split(/(?<=[、。！？・,!?])|(?<=[はがをにでともへやの])(?=[^はがをにでともへやの、。！？])/).map(s => s.trim()).filter(Boolean);
      if (rough.length >= 2) {
        const merged = [];
        for (let i = 0; i < rough.length; i++) {
          if (merged.length && merged[merged.length - 1].length <= 2 && rough[i].length <= 4) {
            merged[merged.length - 1] += rough[i];
          } else {
            merged.push(rough[i]);
          }
        }
        return merged;
      }
      const chunks = [];
      for (let i = 0; i < t.length; i += 4) chunks.push(t.slice(i, i + 4));
      return chunks;
    }
    return t.split(/\s+/).filter(Boolean);
  }

  function buildChunksForModeC(text, lang) {
    const toks = tokenizeForLang(text, lang);
    if (toks.length <= 4) return toks;
    const targetGroups = Math.min(5, Math.max(3, Math.ceil(toks.length / 3)));
    const size = Math.ceil(toks.length / targetGroups);
    const joiner = lang === 'ja' ? '' : ' ';
    const out = [];
    for (let i = 0; i < toks.length; i += size) {
      out.push(toks.slice(i, i + size).join(joiner));
    }
    return out;
  }

  function normCmp(s) {
    return String(s || '')
      .normalize('NFC')
      .replace(/[.,!?;:"'()\[\]「」『』、。！？…]/g, '')
      .replace(/\s+/g, '')
      .toLowerCase()
      .trim();
  }

  function ensureFlowSegments(article) {
    if (Array.isArray(article.flowSegments) && article.flowSegments.length) return article.flowSegments;
    const lines = splitLinesFromText(article.text, article.lang || 'en');
    article.flowSegments = lines.map(t => ({ text: t, mode: 'light' }));
    return article.flowSegments;
  }

  function getDeskProgress(article) {
    const words = tokenizeForLang(article.text, article.lang || 'en');
    const total = Math.max(1, words.length);
    const done = Math.min(total, Math.max(0, Number(article.wordIdx || (article.progress && article.progress.desk && article.progress.desk.done) || 0)));
    return { done, total, pct: Math.round((done / total) * 100) };
  }

  function getFlowProgress(article) {
    const segs = ensureFlowSegments(article);
    const total = Math.max(1, segs.length);
    const cursor = Math.min(total, Math.max(0, Number((article.progress && article.progress.flow && article.progress.flow.cursor) || 0)));
    return { cursor, total, pct: Math.round((cursor / total) * 100) };
  }

  function setFlowCursor(article, nextCursor) {
    const segs = ensureFlowSegments(article);
    const clamped = Math.max(0, Math.min(segs.length, nextCursor));
    if (!article.progress) article.progress = {};
    article.progress.flow = { cursor: clamped, total: segs.length, updatedAt: Date.now() };
    article.updatedAt = Date.now();
  }

  function buildPrompt(selectedLines, lang) {
    const langName = lang === 'ja' ? '日语' : (lang === 'ko' ? '韩语' : '英语');
    return `请把以下${langName}句子拆解成 Flow 精读 JSON 数组（只返回 JSON，不要多余解释）。
格式要求：
[
  {
    "text": "原句",
    "pairs": [
      { "zh": "对应自然中文意群", "en": "对应原文片段" }
    ],
    "pivots": ["1-2个结构锚点"],
    "micro_knowledge": "不超过6字的语法/搭配点",
    "stream": [
      { "type": "line", "text": "原句" },
      { "type": "habit", "text": "一句简短的人话理解提示" },
      { "type": "bubble", "who": "other", "text": "简短自然对话问句（${langName}）" },
      { "type": "bubble", "who": "me", "text": "简短自然回应（${langName}）" }
    ]
  }
]

待解析句子：
${selectedLines.map((l, i) => `${i + 1}. ${l}`).join('\n')}`;
  }

  function parseImportedJson(raw) {
    let txt = String(raw || '').trim();
    if (!txt) return null;
    txt = txt.replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
    const start = txt.indexOf('[');
    const end = txt.lastIndexOf(']');
    if (start >= 0 && end > start) txt = txt.slice(start, end + 1);
    const arr = JSON.parse(txt);
    return Array.isArray(arr) ? arr : null;
  }

  // ===== State =====
  let overlay = null;
  let isOpen = false;
  let scene = 'home';
  let activeLang = 'en';
  let activeArticleId = null;
  let segCursor = 0;
  let editMode = false;
  let lastLightMode = '';
  let beatTimer = null;
  let toastTimer = null;
  let sessionStartTs = 0;
  let lastSegStartTs = 0;
  let imeComposing = false;
  let markedPairIdx = new Set();
  let thoughtRevealed = false;
  let spotRevealed = false;
  let importSelected = new Set();
  let importLines = [];
  let builderAnswer = [];
  let builderPool = [];
  let builderExpected = [];

  function clearTimers() {
    if (beatTimer) { clearTimeout(beatTimer); beatTimer = null; }
  }

  function showToast(msg) {
    if (!overlay) return;
    const el = overlay.querySelector('#lflToast');
    const txt = overlay.querySelector('#lflToastText');
    if (!el || !txt) return;
    txt.textContent = msg;
    el.classList.add('is-show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-show'), 2200);
  }

  function logFlowElapsed(reasonTitle, isSegmentDone) {
    const now = Date.now();
    const base = lastSegStartTs || sessionStartTs || now;
    const sec = Math.max(0, Math.round((now - base) / 1000));
    lastSegStartTs = now;
    if (sec <= 0 && !isSegmentDone) return;
    const br = getBridge();
    if (typeof br.logActivity === 'function') {
      const d = new Date();
      const dKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      br.logActivity({
        id: `flow_${activeArticleId || 'sess'}_${dKey}`,
        mode: 'flow',
        trackKey: 'flow',
        trackLabel: 'FLOW 精读',
        title: reasonTitle || 'Flow 长文',
        meta: isSegmentDone ? '完成段落' : '阅读练习',
        elapsedSec: sec,
        accuracy: null
      });
    }
  }

  function getShelf() {
    return getBridge().getShelf() || [];
  }

  function saveShelf(list) {
    getBridge().saveShelf(list);
  }

  function getActiveArticle() {
    return getShelf().find(a => a.id === activeArticleId) || null;
  }

  function ensureDefaultGuides() {
    const shelf = getShelf();
    if (shelf.length > 0) return;
    const now = Date.now();
    ['en', 'ja', 'ko'].forEach((lng, i) => {
      const g = FLOW_GUIDES[lng];
      shelf.push({
        id: g.id,
        title: g.title,
        lang: g.lang,
        text: g.text,
        flowSegments: JSON.parse(JSON.stringify(g.flowSegments)),
        wordIdx: 0,
        highlights: [],
        completedPages: 0,
        progress: { flow: { cursor: 0, total: g.flowSegments.length, updatedAt: now } },
        createdAt: now - (3 - i) * 1000,
        updatedAt: now - (3 - i) * 1000
      });
    });
    saveShelf(shelf);
  }

  function setScene(next) {
    clearTimers();
    scene = next;
    if (!overlay) return;
    overlay.querySelectorAll('.lfl-scene').forEach(el => {
      el.classList.toggle('is-active', el.dataset.lflScene === next);
    });
    const back = overlay.querySelector('#lflBackBtn');
    const topActions = overlay.querySelector('#lflHomeTopActions');
    if (back) {
      back.classList.toggle('is-hidden', false);
      back.classList.toggle('is-bright', next === 'home' || next === 'import' || next === 'preview');
    }
    if (topActions) {
      topActions.style.display = next === 'home' ? 'inline-flex' : 'none';
    }
    const langMenu = overlay.querySelector('#lflLangMenu');
    if (langMenu) langMenu.classList.remove('is-open');
  }

  function buildDOM() {
    if (!overlay) return;
    overlay.innerHTML = `
      <div class="lfl-canvas">
        <button type="button" class="lfl-ghost-back is-bright" id="lflBackBtn" aria-label="返回">←</button>
        <div class="lfl-home-top-actions" id="lflHomeTopActions">
          <button type="button" class="lfl-lang-btn" id="lflLangBtn" aria-label="切换语言">
            <span>文</span><span class="lfl-lang-code" id="lflLangCode">EN</span>
          </button>
          <div class="lfl-lang-menu" id="lflLangMenu">
            <button type="button" class="lfl-lang-opt" data-lfl-lang="en">English</button>
            <button type="button" class="lfl-lang-opt" data-lfl-lang="ja">日本語</button>
            <button type="button" class="lfl-lang-opt" data-lfl-lang="ko">한국어</button>
          </div>
          <button type="button" class="lfl-home-add" id="lflAddBtn" aria-label="新建长文">＋</button>
        </div>

        <div class="lfl-toast" id="lflToast"><span class="lfl-toast-check">✓</span><span id="lflToastText"></span></div>

        <section class="lfl-scene lfl-scene-scroll is-active" data-lfl-scene="home">
          <div class="lfl-home-stage">
            <div class="lfl-home-brand">
              <span>READ · LIBRARY</span>
              <span class="lfl-home-sub" id="lflHomeCount"></span>
            </div>
            <div class="lfl-article-list" id="lflArticleList"></div>
          </div>
        </section>

        <section class="lfl-scene lfl-scene-scroll" data-lfl-scene="import">
          <div class="lfl-import-stage">
            <input type="text" class="lfl-title-input" id="lflImportTitle" placeholder="标题（可留空）" />
            <textarea class="lfl-raw-input" id="lflRawInput" placeholder="粘贴长文（按换行自动切段）…"></textarea>
            <div class="lfl-split-hint" id="lflSplitHint">点选你想精读（Deep）的句子；未选中的自动走轻读（Light）</div>
            <div class="lfl-split-area" id="lflSplitArea"></div>
            <textarea class="lfl-json-box" id="lflImportJson" placeholder="可选：粘贴 AI 返回的精读 JSON…"></textarea>
          </div>
          <div class="lfl-bottom-bar">
            <button type="button" class="lfl-btn" id="lflCopyPromptBtn">复制精读指令</button>
            <button type="button" class="lfl-btn is-primary" id="lflImportSaveBtn">保存到书架</button>
          </div>
        </section>

        <section class="lfl-scene lfl-scene-scroll" data-lfl-scene="preview">
          <div class="lfl-preview-stage">
            <div class="lfl-preview-head">
              <div class="lfl-preview-title" id="lflPreviewTitle"></div>
              <button type="button" class="lfl-edit-toggle" id="lflEditToggle">编辑</button>
            </div>
            <div class="lfl-split-hint" id="lflPreviewHint">轻点任意一句设定起读点（黄点）</div>
            <div class="lfl-preview-list" id="lflPreviewList"></div>
            <textarea class="lfl-json-box" id="lflPreviewJson" style="display:none;" placeholder="粘贴更新后的 AI 精读 JSON…"></textarea>
          </div>
          <div class="lfl-bottom-bar" id="lflPreviewBar"></div>
        </section>

        <section class="lfl-scene" data-lfl-scene="light">
          <div class="lfl-light-kicker" id="lflLightKicker">LIGHT</div>
          <div class="lfl-center-stage" id="lflLightStage"></div>
          <div class="lfl-bottom-bar">
            <button type="button" class="lfl-btn" id="lflLightSkipBtn">下一段 →</button>
          </div>
        </section>

        <section class="lfl-scene" data-lfl-scene="thought">
          <div class="lfl-light-kicker">DEEP · 1/3</div>
          <div class="lfl-center-stage" id="lflThoughtStage"></div>
          <div class="lfl-bottom-bar">
            <button type="button" class="lfl-btn is-primary" id="lflThoughtNextBtn">继续 →</button>
          </div>
        </section>

        <section class="lfl-scene" data-lfl-scene="spotlight">
          <div class="lfl-light-kicker">DEEP · 2/3</div>
          <div class="lfl-center-stage" id="lflSpotStage"></div>
          <div class="lfl-bottom-bar">
            <button type="button" class="lfl-btn is-primary" id="lflSpotNextBtn">进入对话流 →</button>
          </div>
        </section>

        <section class="lfl-scene lfl-scene-scroll" data-lfl-scene="stream">
          <div class="lfl-stream-wrap" id="lflStreamWrap"></div>
          <div class="lfl-bottom-bar">
            <button type="button" class="lfl-btn is-primary" id="lflStreamDoneBtn">完成这一段 ✓</button>
          </div>
        </section>

        <section class="lfl-scene" data-lfl-scene="celebrate">
          <div class="lfl-radiance" id="lflRadiance"></div>
          <div class="lfl-center-stage">
            <div class="lfl-cel-track"><div class="lfl-cel-fill" id="lflCelFill"></div></div>
            <div class="lfl-cel-label" id="lflCelLabel"></div>
          </div>
        </section>
      </div>
    `;

    bindEvents();
  }

  function renderHome() {
    ensureDefaultGuides();
    const codeEl = overlay.querySelector('#lflLangCode');
    if (codeEl) codeEl.textContent = (LANG_META[activeLang] || LANG_META.en).code;
    overlay.querySelectorAll('.lfl-lang-opt').forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.lflLang === activeLang);
    });

    const listEl = overlay.querySelector('#lflArticleList');
    const countEl = overlay.querySelector('#lflHomeCount');
    const items = getShelf().filter(a => (a.lang || 'en') === activeLang)
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));

    if (countEl) countEl.textContent = `${items.length} 篇`;
    if (!listEl) return;

    if (!items.length) {
      listEl.innerHTML = `<div class="lfl-empty-state">当前语言下还没有长文。<br/>点右上角 <strong>＋</strong> 粘贴一篇开始。</div>`;
      return;
    }

    listEl.innerHTML = items.map(art => {
      const dp = getDeskProgress(art);
      const fp = getFlowProgress(art);
      return `
        <article class="lfl-article-item" data-lfl-aid="${esc(art.id)}">
          <div class="lfl-article-top" data-lfl-open-flow="${esc(art.id)}">
            <div class="lfl-article-title">${esc(art.title || '未命名长文')}</div>
            <div class="lfl-article-actions">
              <button type="button" class="lfl-card-chip is-desk" data-lfl-go-desk="${esc(art.id)}">DESK</button>
              <button type="button" class="lfl-card-chip is-flow" data-lfl-open-flow="${esc(art.id)}">FLOW</button>
              <button type="button" class="lfl-card-del" data-lfl-del="${esc(art.id)}" aria-label="删除">×</button>
            </div>
          </div>
          <div class="lfl-dual-bars" data-lfl-open-flow="${esc(art.id)}">
            <div class="lfl-bar-row">
              <span>DESK</span>
              <div class="lfl-bar-track"><div class="lfl-bar-fill is-desk" style="width:${dp.pct}%;"></div></div>
              <span class="lfl-bar-pct">${dp.pct}%</span>
            </div>
            <div class="lfl-bar-row">
              <span>FLOW</span>
              <div class="lfl-bar-track"><div class="lfl-bar-fill is-flow" style="width:${fp.pct}%;"></div></div>
              <span class="lfl-bar-pct">${fp.pct}%</span>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  function renderImportSplit() {
    const raw = overlay.querySelector('#lflRawInput').value;
    importLines = splitLinesFromText(raw, activeLang);
    const area = overlay.querySelector('#lflSplitArea');
    const hint = overlay.querySelector('#lflSplitHint');
    if (hint) hint.style.display = importLines.length ? 'block' : 'none';
    area.innerHTML = importLines.map((line, i) => `
      <div class="lfl-split-item ${importSelected.has(i) ? 'is-selected' : ''}" data-lfl-si="${i}">${esc(line)}</div>
    `).join('');
  }

  function openImport() {
    importLines = [];
    importSelected = new Set();
    overlay.querySelector('#lflImportTitle').value = '';
    overlay.querySelector('#lflRawInput').value = '';
    overlay.querySelector('#lflImportJson').value = '';
    overlay.querySelector('#lflSplitArea').innerHTML = '';
    setScene('import');
  }

  function openPreview(articleId) {
    activeArticleId = articleId;
    const art = getActiveArticle();
    if (!art) return;
    ensureFlowSegments(art);
    const fp = getFlowProgress(art);
    segCursor = fp.cursor >= fp.total ? 0 : fp.cursor;
    editMode = false;
    renderPreview();
    setScene('preview');
  }

  function renderPreview(updatedIndices) {
    const art = getActiveArticle();
    if (!art) return;
    const segs = ensureFlowSegments(art);
    overlay.querySelector('#lflPreviewTitle').textContent = art.title || '未命名长文';
    const editBtn = overlay.querySelector('#lflEditToggle');
    editBtn.classList.toggle('is-on', editMode);
    editBtn.textContent = editMode ? '完成' : '编辑';
    overlay.querySelector('#lflPreviewHint').textContent = editMode
      ? '点选句子切换 Deep / Light；保存时未改动句子会自动保留旧解析'
      : '轻点任意一句设定起读点（黄点），点底部开始 Flow';
    overlay.querySelector('#lflPreviewJson').style.display = editMode ? 'block' : 'none';

    const listEl = overlay.querySelector('#lflPreviewList');
    listEl.innerHTML = segs.map((seg, i) => {
      const cls = ['lfl-preview-item'];
      if (seg.mode === 'deep') cls.push('is-deep');
      if (!editMode && i === segCursor) cls.push('is-cursor-start');
      if (updatedIndices && updatedIndices.has(i)) cls.push('is-just-updated');
      return `<div class="${cls.join(' ')}" data-lfl-pi="${i}">${esc(seg.text)}</div>`;
    }).join('');

    const bar = overlay.querySelector('#lflPreviewBar');
    if (editMode) {
      bar.innerHTML = `
        <button type="button" class="lfl-btn" id="lflPrevCopyPromptBtn">复制 Deep 指令</button>
        <button type="button" class="lfl-btn is-primary" id="lflPrevSaveEditBtn">保存修改</button>
      `;
    } else {
      bar.innerHTML = `
        <button type="button" class="lfl-btn" id="lflPrevOpenDeskBtn">去 DESK 抄写</button>
        <button type="button" class="lfl-btn is-primary" id="lflStartFlowBtn">开始 FLOW →</button>
      `;
    }
  }

  function startSegment(idx) {
    const art = getActiveArticle();
    if (!art) return;
    const segs = ensureFlowSegments(art);
    if (idx >= segs.length) {
      setFlowCursor(art, segs.length);
      saveShelf(getShelf());
      showCelebrate(segs.length, segs.length, true);
      return;
    }
    segCursor = idx;
    lastSegStartTs = Date.now();
    const seg = segs[idx];
    if (seg.mode === 'deep' && seg.data && Array.isArray(seg.data.pairs) && seg.data.pairs.length) {
      startThought(seg);
    } else {
      startLight(seg);
    }
  }

  function finishCurrentSegment() {
    const art = getActiveArticle();
    if (!art) return;
    const segs = ensureFlowSegments(art);
    const next = segCursor + 1;
    setFlowCursor(art, next);
    saveShelf(getShelf());
    logFlowElapsed(art.title || 'Flow 长文', true);
    showCelebrate(Math.min(next, segs.length), segs.length, next >= segs.length);
  }

  function showCelebrate(done, total, isFinal) {
    const fill = overlay.querySelector('#lflCelFill');
    const lbl = overlay.querySelector('#lflCelLabel');
    const rad = overlay.querySelector('#lflRadiance');
    fill.style.width = '0%';
    rad.classList.remove('is-burst');
    lbl.textContent = isFinal ? `已完成 ${total} / ${total}` : `${done} / ${total}`;
    setScene('celebrate');
    requestAnimationFrame(() => {
      fill.style.width = `${Math.round((done / Math.max(1, total)) * 100)}%`;
      if (isFinal) rad.classList.add('is-burst');
    });
    beatTimer = setTimeout(() => {
      if (isFinal) {
        renderHome();
        setScene('home');
      } else {
        startSegment(done);
      }
    }, isFinal ? 1850 : 950);
  }

  // ===== Light Modes (A / B / C) =====
  function startLight(seg) {
    const toks = tokenizeForLang(seg.text, activeLang);
    const pool = toks.length <= 4 ? ['A', 'B'] : ['A', 'B', 'C'];
    const filtered = pool.filter(m => m !== lastLightMode);
    const pick = filtered[Math.floor(Math.random() * filtered.length)] || pool[0];
    lastLightMode = pick;
    overlay.querySelector('#lflLightKicker').textContent = `LIGHT · ${segCursor + 1} / ${getActiveArticle().flowSegments.length}`;

    if (pick === 'A') renderModeA(toks);
    else if (pick === 'B') renderModeB(toks);
    else renderModeC(seg.text);
    setScene('light');
  }

  function renderModeA(toks) {
    const stage = overlay.querySelector('#lflLightStage');
    const count = Math.min(toks.length, Math.max(1, Math.min(3, Math.ceil(toks.length * 0.45))));
    const idxs = [...toks.keys()].sort(() => Math.random() - 0.5).slice(0, count).sort((a, b) => a - b);
    let step = 0;

    const joiner = activeLang === 'ja' ? '' : ' ';
    const draw = () => {
      const html = toks.map((t, i) => {
        const pos = idxs.indexOf(i);
        let cls = 'lfl-mode-a-word';
        if (pos >= step) cls += ' is-target';
        else if (pos >= 0 && pos < step) cls += ' is-done';
        return `<span class="${cls}" data-lfl-at="${i}">${esc(t)}</span>`;
      }).join(joiner);

      stage.innerHTML = `
        <div class="lfl-mode-a-text">${html}</div>
        <div class="lfl-ime-bar">
          <input type="text" class="lfl-ime-input" id="lflImeInput" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="输入暗下的词后按回车…" />
          <div class="lfl-ime-hint">${activeLang === 'ko' ? '韩语整词组合后再判定' : (activeLang === 'ja' ? '日语输入确认后再判定' : '支持整词提交，无中间误判')}</div>
        </div>
      `;
      const inp = stage.querySelector('#lflImeInput');
      if (!inp) return;
      inp.focus();

      const submitWord = () => {
        if (imeComposing) return;
        const val = normCmp(inp.value);
        if (!val) return;
        const targetIdx = idxs[step];
        const expected = normCmp(toks[targetIdx]);
        const el = stage.querySelector(`[data-lfl-at="${targetIdx}"]`);
        if (val === expected) {
          step += 1;
          if (step >= idxs.length) finishCurrentSegment();
          else draw();
        } else {
          if (el) el.classList.add('is-wrong');
          inp.value = '';
          showToast(`提示：${toks[targetIdx]}`);
        }
      };

      inp.addEventListener('compositionstart', () => { imeComposing = true; });
      inp.addEventListener('compositionend', () => {
        imeComposing = false;
        if (normCmp(inp.value) === normCmp(toks[idxs[step]])) submitWord();
      });
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !imeComposing) {
          e.preventDefault();
          submitWord();
        }
      });
      inp.addEventListener('input', () => {
        if (!imeComposing && normCmp(inp.value) === normCmp(toks[idxs[step]])) {
          submitWord();
        }
      });
    };
    draw();
  }

  function renderModeB(toks) {
    const stage = overlay.querySelector('#lflLightStage');
    stage.innerHTML = `
      <div class="lfl-beat-stage">${toks.map((t, i) => `<span class="lfl-beat-tok" data-lfl-bt="${i}">${esc(t)}</span>`).join('')}</div>
      <div class="lfl-beat-line"></div>
    `;
    let i = 0;
    const stepNext = () => {
      if (scene !== 'light') return;
      if (i >= toks.length) {
        beatTimer = setTimeout(() => finishCurrentSegment(), 900);
        return;
      }
      const el = stage.querySelector(`[data-lfl-bt="${i}"]`);
      if (el) el.classList.add('is-shown');
      const len = toks[i].length;
      const delay = Math.min(1800, Math.max(850, 620 + len * 110));
      i += 1;
      beatTimer = setTimeout(stepNext, delay);
    };
    stepNext();
    stage.onclick = () => {
      clearTimers();
      stepNext();
    };
  }

  function renderModeC(text) {
    const stage = overlay.querySelector('#lflLightStage');
    builderExpected = buildChunksForModeC(text, activeLang);
    builderAnswer = [];
    builderPool = builderExpected.map((txt, i) => ({ id: i, txt })).sort(() => Math.random() - 0.5);

    const draw = (floatFix) => {
      stage.onclick = null;
      stage.innerHTML = `
        <div class="lfl-build-answer">
          ${builderAnswer.map((c, idx) => `<button type="button" class="lfl-chunk ${floatFix ? 'is-float-fix' : ''}" data-lfl-ans="${idx}">${esc(c.txt)}</button>`).join('')}
        </div>
        <div class="lfl-build-pool">
          ${builderPool.map((c, idx) => `<button type="button" class="lfl-chunk" data-lfl-pool="${idx}">${esc(c.txt)}</button>`).join('')}
        </div>
      `;
      stage.querySelectorAll('[data-lfl-pool]').forEach(btn => {
        btn.addEventListener('click', () => {
          const i = Number(btn.dataset.lflPool);
          const item = builderPool.splice(i, 1)[0];
          builderAnswer.push(item);
          if (builderPool.length === 0) {
            const ok = builderAnswer.every((x, k) => x.txt === builderExpected[k]);
            if (ok) {
              draw(false);
              stage.querySelectorAll('.lfl-chunk').forEach(el => el.classList.add('is-correct'));
              showToast('顺序完全正确');
              beatTimer = setTimeout(() => finishCurrentSegment(), 1000);
            } else {
              builderAnswer = builderExpected.map((txt, k) => ({ id: k, txt }));
              draw(true);
              showToast('已帮你平滑归位');
              beatTimer = setTimeout(() => finishCurrentSegment(), 1550);
            }
          } else {
            draw(false);
          }
        });
      });
      stage.querySelectorAll('[data-lfl-ans]').forEach(btn => {
        btn.addEventListener('click', () => {
          const i = Number(btn.dataset.lflAns);
          const item = builderAnswer.splice(i, 1)[0];
          builderPool.push(item);
          draw(false);
        });
      });
    };
    draw(false);
  }

  // ===== Deep Steps =====
  function startThought(seg) {
    markedPairIdx = new Set();
    thoughtRevealed = false;
    const stage = overlay.querySelector('#lflThoughtStage');
    const pivots = Array.isArray(seg.data.pivots) ? seg.data.pivots : [];
    const draw = () => {
      stage.innerHTML = `
        <div class="lfl-pivots ${thoughtRevealed ? 'is-shown' : ''}">
          ${pivots.map(p => `<span class="lfl-pivot-pill">${esc(p)}</span>`).join('')}
        </div>
        <div class="lfl-pairs-flow">
          ${seg.data.pairs.map((p, i) => `
            <span class="lfl-pair-tok ${thoughtRevealed ? 'is-receded' : ''} ${markedPairIdx.has(i) ? 'is-marked' : ''}" data-lfl-pair="${i}">${esc(p.zh)}</span>
          `).join('')}
        </div>
      `;
      stage.onclick = (e) => {
        const tok = e.target.closest('[data-lfl-pair]');
        if (!thoughtRevealed) {
          thoughtRevealed = true;
          draw();
          return;
        }
        if (tok) {
          const idx = Number(tok.dataset.lflPair);
          if (markedPairIdx.has(idx)) markedPairIdx.delete(idx);
          else markedPairIdx.add(idx);
          draw();
        }
      };
    };
    draw();
    setScene('thought');
  }

  function startSpotlight(seg) {
    spotRevealed = false;
    const stage = overlay.querySelector('#lflSpotStage');
    const draw = () => {
      const hasMarks = markedPairIdx.size > 0;
      stage.innerHTML = `
        <div class="lfl-pairs-flow">
          ${seg.data.pairs.map((p, i) => {
            let cls = 'lfl-pair-tok';
            if (spotRevealed) {
              if (!hasMarks || markedPairIdx.has(i)) cls += ' is-spot';
              else cls += ' is-dim';
            }
            return `<span class="${cls}">${esc(p.en)}</span>`;
          }).join('')}
        </div>
        <div class="lfl-micro-pill ${spotRevealed && seg.data.micro_knowledge ? 'is-shown' : ''}">${esc(seg.data.micro_knowledge || '')}</div>
      `;
      stage.onclick = () => {
        if (!spotRevealed) {
          spotRevealed = true;
          draw();
        }
      };
    };
    draw();
    setScene('spotlight');
  }

  function startStream(seg) {
    const wrap = overlay.querySelector('#lflStreamWrap');
    const cards = Array.isArray(seg.data.stream) && seg.data.stream.length
      ? seg.data.stream
      : [{ type: 'line', text: seg.text }];
    wrap.innerHTML = cards.map(c => {
      if (c.type === 'habit') return `<div class="lfl-stream-card"><div class="lfl-stream-tag">提示</div>${esc(c.text)}</div>`;
      if (c.type === 'bubble') return `<div class="lfl-stream-card ${c.who === 'me' ? 'is-me' : 'is-other'}">${esc(c.text)}</div>`;
      return `<div class="lfl-stream-card"><div class="lfl-stream-tag">原句</div>${esc(c.text)}</div>`;
    }).join('');
    wrap.scrollTop = 0;

    const updateFocus = () => {
      const center = wrap.scrollTop + wrap.clientHeight * 0.45;
      wrap.querySelectorAll('.lfl-stream-card').forEach(el => {
        const elCenter = el.offsetTop + el.offsetHeight / 2;
        const dist = Math.min(1, Math.abs(elCenter - center) / Math.max(1, wrap.clientHeight * 0.65));
        el.style.transform = `scale(${(1 - dist * 0.08).toFixed(3)})`;
        el.style.opacity = (1 - dist * 0.58).toFixed(2);
      });
    };
    wrap.onscroll = updateFocus;
    setScene('stream');
    requestAnimationFrame(updateFocus);
  }

  function bindEvents() {
    overlay.querySelector('#lflBackBtn').addEventListener('click', () => {
      if (scene === 'home') {
        closeOverlay();
      } else if (scene === 'preview' || scene === 'import') {
        renderHome();
        setScene('home');
      } else {
        logFlowElapsed((getActiveArticle() || {}).title || 'Flow 长文', false);
        renderPreview();
        setScene('preview');
      }
    });

    const langBtn = overlay.querySelector('#lflLangBtn');
    const langMenu = overlay.querySelector('#lflLangMenu');
    langBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      langMenu.classList.toggle('is-open');
    });
    overlay.querySelectorAll('.lfl-lang-opt').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const nextLang = btn.dataset.lflLang;
        activeLang = nextLang;
        getBridge().setLang(nextLang);
        langMenu.classList.remove('is-open');
        renderHome();
        showToast(`已切换至 ${(LANG_META[nextLang] || {}).label || nextLang}`);
      });
    });

    overlay.querySelector('#lflAddBtn').addEventListener('click', openImport);

    overlay.querySelector('#lflArticleList').addEventListener('click', (e) => {
      const del = e.target.closest('[data-lfl-del]');
      if (del) {
        e.stopPropagation();
        const id = del.dataset.lflDel;
        if (!window.confirm('删除这篇长文？会同时移除 Desk 和 Flow 的进度。')) return;
        const next = getShelf().filter(a => a.id !== id);
        saveShelf(next);
        renderHome();
        showToast('已从书架移除');
        return;
      }
      const goDesk = e.target.closest('[data-lfl-go-desk]');
      if (goDesk) {
        e.stopPropagation();
        const id = goDesk.dataset.lflGoDesk;
        closeOverlay();
        getBridge().openDeskPassage(id);
        return;
      }
      const flowChip = e.target.closest('.lfl-card-chip.is-flow');
      if (flowChip) {
        e.stopPropagation();
        openPreview(flowChip.dataset.lflOpenFlow);
        return;
      }
      const goCard = e.target.closest('[data-lfl-open-flow]');
      if (goCard) {
        const id = goCard.dataset.lflOpenFlow;
        const art = getShelf().find(a => a.id === id);
        if (typeof window.__neneOpenReadChooser === 'function') {
          window.__neneOpenReadChooser(id, art ? (art.title || '未命名长文') : '');
        } else {
          openPreview(id);
        }
      }
    });

    overlay.querySelector('#lflRawInput').addEventListener('input', renderImportSplit);
    overlay.querySelector('#lflSplitArea').addEventListener('click', (e) => {
      const item = e.target.closest('[data-lfl-si]');
      if (!item) return;
      const idx = Number(item.dataset.lflSi);
      if (importSelected.has(idx)) importSelected.delete(idx);
      else importSelected.add(idx);
      item.classList.toggle('is-selected', importSelected.has(idx));
    });

    overlay.querySelector('#lflCopyPromptBtn').addEventListener('click', () => {
      const picked = importLines.filter((_, i) => importSelected.has(i));
      const targets = picked.length ? picked : importLines;
      if (!targets.length) { showToast('先粘贴正文'); return; }
      const prompt = buildPrompt(targets, activeLang);
      navigator.clipboard?.writeText(prompt).then(() => showToast('精读指令已复制')).catch(() => showToast('复制失败，请手动复制'));
    });

    overlay.querySelector('#lflImportSaveBtn').addEventListener('click', () => {
      const raw = overlay.querySelector('#lflRawInput').value.trim();
      if (!raw) { showToast('先粘贴正文'); return; }
      const lines = splitLinesFromText(raw, activeLang);
      let imported = null;
      const jsonRaw = overlay.querySelector('#lflImportJson').value.trim();
      if (jsonRaw) {
        try { imported = parseImportedJson(jsonRaw); } catch { showToast('JSON 格式有误，已按 Light 保存'); }
      }
      const segs = lines.map((line, i) => {
        const match = imported && (imported.find(x => normCmp(x.text) === normCmp(line)) || imported[i]);
        if (match && Array.isArray(match.pairs) && match.pairs.length) {
          return { text: line, mode: 'deep', data: match };
        }
        return { text: line, mode: importSelected.has(i) ? 'deep' : 'light' };
      });
      const title = overlay.querySelector('#lflImportTitle').value.trim() || lines[0].slice(0, 26);
      const now = Date.now();
      const shelf = getShelf();
      const art = {
        id: `lf_${now}`,
        title,
        lang: activeLang,
        text: raw,
        flowSegments: segs,
        wordIdx: 0,
        highlights: [],
        completedPages: 0,
        progress: { flow: { cursor: 0, total: segs.length, updatedAt: now } },
        createdAt: now,
        updatedAt: now
      };
      try {
        const nextShelf = Array.isArray(shelf) ? shelf.slice() : [];
        nextShelf.unshift(art);
        const ok = saveShelf(nextShelf);
        if (ok === false) {
          showToast('保存失败，请检查存储空间');
          return;
        }
        showToast('已保存（Desk 与 Flow 互通）');
        openPreview(art.id);
      } catch (err) {
        showToast('保存失败，请重试');
        console.error('LongFlow save error:', err);
      }
    });

    overlay.querySelector('#lflEditToggle').addEventListener('click', () => {
      editMode = !editMode;
      renderPreview();
    });

    overlay.querySelector('#lflPreviewList').addEventListener('click', (e) => {
      const item = e.target.closest('[data-lfl-pi]');
      if (!item) return;
      const idx = Number(item.dataset.lflPi);
      const art = getActiveArticle();
      if (!art) return;
      const segs = ensureFlowSegments(art);
      if (editMode) {
        segs[idx].mode = segs[idx].mode === 'deep' ? 'light' : 'deep';
        saveShelf(getShelf());
        renderPreview();
      } else {
        segCursor = idx;
        setFlowCursor(art, idx);
        saveShelf(getShelf());
        renderPreview();
      }
    });

    overlay.querySelector('#lflPreviewBar').addEventListener('click', (e) => {
      const art = getActiveArticle();
      if (!art) return;
      if (e.target.id === 'lflStartFlowBtn') {
        startSegment(segCursor);
      } else if (e.target.id === 'lflPrevOpenDeskBtn') {
        closeOverlay();
        getBridge().openDeskPassage(art.id);
      } else if (e.target.id === 'lflPrevCopyPromptBtn') {
        const deepLines = ensureFlowSegments(art).filter(s => s.mode === 'deep').map(s => s.text);
        if (!deepLines.length) { showToast('先点选要精读的句子'); return; }
        navigator.clipboard?.writeText(buildPrompt(deepLines, activeLang))
          .then(() => showToast('Deep 指令已复制'))
          .catch(() => showToast('复制失败'));
      } else if (e.target.id === 'lflPrevSaveEditBtn') {
        const rawJson = overlay.querySelector('#lflPreviewJson').value.trim();
        const updated = new Set();
        let kept = 0;
        if (rawJson) {
          try {
            const arr = parseImportedJson(rawJson) || [];
            ensureFlowSegments(art).forEach((seg, i) => {
              const hit = arr.find(x => normCmp(x.text) === normCmp(seg.text));
              if (hit && Array.isArray(hit.pairs) && hit.pairs.length) {
                seg.mode = 'deep';
                seg.data = hit;
                updated.add(i);
              } else if (seg.data) {
                kept += 1;
              }
            });
          } catch {
            showToast('JSON 格式有误');
            return;
          }
        }
        art.updatedAt = Date.now();
        saveShelf(getShelf());
        editMode = false;
        overlay.querySelector('#lflPreviewJson').value = '';
        renderPreview(updated);
        showToast(updated.size ? `已更新 ${updated.size} 句解析` : (kept ? `已保留 ${kept} 句未改动解析` : '已保存'));
      }
    });

    overlay.querySelector('#lflLightSkipBtn').addEventListener('click', finishCurrentSegment);
    overlay.querySelector('#lflThoughtNextBtn').addEventListener('click', () => {
      const seg = getActiveArticle().flowSegments[segCursor];
      startSpotlight(seg);
    });
    overlay.querySelector('#lflSpotNextBtn').addEventListener('click', () => {
      const seg = getActiveArticle().flowSegments[segCursor];
      startStream(seg);
    });
    overlay.querySelector('#lflStreamDoneBtn').addEventListener('click', finishCurrentSegment);
  }

  function openOverlay() {
    overlay = document.getElementById('longFlowOverlay');
    if (!overlay) return;
    if (!overlay.dataset.lflInit) {
      overlay.dataset.lflInit = '1';
      buildDOM();
    }
    activeLang = getBridge().getLang() || 'en';
    sessionStartTs = Date.now();
    lastSegStartTs = sessionStartTs;
    isOpen = true;
    renderHome();
    setScene('home');
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
  }

  function closeOverlay() {
    if (!overlay || !isOpen) return;
    clearTimers();
    logFlowElapsed((getActiveArticle() || {}).title || 'Flow 长文', false);
    isOpen = false;
    try { if (document.activeElement && overlay.contains(document.activeElement)) document.activeElement.blur(); } catch {}
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    const chooser = document.getElementById('readChooserModal');
    if (chooser) { chooser.classList.remove('is-open'); chooser.setAttribute('aria-hidden', 'true'); }
  }

  window.__neneLongFlow = {
    open: openOverlay,
    close: closeOverlay,
    openPassage: (id) => {
      openOverlay();
      openPreview(id);
    },
    guides: FLOW_GUIDES
  };
})();
