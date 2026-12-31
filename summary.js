(() => {
  'use strict';

  const REPORT_KEY = 'nene_last_mission_report';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function fmtSec(sec) {
    const s = Math.max(0, Math.round(Number(sec || 0)));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${String(r).padStart(2, '0')}`;
  }

  function getTodayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function readLastReport() {
    try {
      return JSON.parse(localStorage.getItem(REPORT_KEY) || 'null');
    } catch {
      return null;
    }
  }

  function saveReport(rep) {
    try {
      localStorage.setItem(REPORT_KEY, JSON.stringify(rep));
    } catch {}
  }

  function normalizeTasks(report) {
    const raw = (report && Array.isArray(report.tasks) && report.tasks.length)
      ? report.tasks
      : ((report && Array.isArray(report.items)) ? report.items : []);
    return raw.slice(0, 3);
  }

  function buildPrompt(tasks, elapsedSec) {
    const arr = Array.isArray(tasks) ? tasks : [];
    const lines = [
      '【NENE 今日 3 任务统一分析指令】',
      `今日总用时：${fmtSec(elapsedSec)}，共完成 ${arr.length} 项任务：`
    ];
    arr.forEach((t, i) => {
      const refTarget = String(t.origReply || t.targetReply || t.meaning || '').trim();
      const userAns = String(t.userAnswer || '(口头或未填写)').trim();
      lines.push(
        `${i + 1}. 「${t.title || t.word || '任务'}」（${t.stageZh || t.stageKey || '练习'}）`,
        refTarget ? `   - 参考表达：${refTarget}` : '',
        `   - 我的回复：${userAns}`
      );
    });
    lines.push(
      '',
      '评分标准：只要核心意思正确、本地人能听懂你想表达什么，就给 PASS！不要死抠必须和参考答案一字不差；允许自然近义表达、轻微拼写/助词/敬语小瑕疵。只有在完全答偏、意思相反、空白/敷衍或本地人完全看不懂时才给 RETRY。',
      '',
      '请用自然真诚、像朋友一样鼓励的中文，严格按以下标签逐行回复：',
      '[HIGHLIGHT]: 今日高光（1句话）',
      '[PROGRESS]: 比起之前有哪些进步（1-2句话）',
      '[SUMMARY]: 今日总结（1-2句话）',
      '[NEXT_PRACTICE]: 需要再巩固的点（没有可写“无明显卡点”）',
      '[NEXT_READY]: 可以稳稳推进到下一环的表达',
      ...arr.map((_, i) => `[PASS_${i + 1}]: PASS 或 RETRY`)
    );
    return lines.filter(Boolean).join('\n');
  }

  function parseTags(raw) {
    const out = {};
    const cleaned = String(raw || '').replace(/\*\*\s*(\[[A-Z0-9_]+\])\s*[:：]?\s*\*\*/g, '$1:');
    const re = /\[([A-Z0-9_]+)\]\s*[:：]\s*([^\n]+)/g;
    let m;
    while ((m = re.exec(cleaned)) !== null) {
      out[m[1].trim()] = m[2].replace(/^\*\*|\*\*$/g, '').trim();
    }
    return out;
  }

  let overlay = null;
  let currentReport = null;
  let toastTimer = null;

  function setStatus(msg) {
    if (!overlay) return;
    const el = overlay.querySelector('#sumToast');
    if (!el) return;
    el.textContent = msg || '';
    if (toastTimer) clearTimeout(toastTimer);
    if (msg) toastTimer = setTimeout(() => { el.textContent = ''; }, 2400);
  }

  function closeSummary() {
    if (!overlay) return;
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
  }

  function renderParsedBlock(parsed) {
    if (!parsed || typeof parsed !== 'object') return '';
    const rows = [
      parsed.HIGHLIGHT ? `<div class="sum-parsed-item"><strong>今日高光：</strong>${esc(parsed.HIGHLIGHT)}</div>` : '',
      parsed.PROGRESS ? `<div class="sum-parsed-item"><strong>进步在哪：</strong>${esc(parsed.PROGRESS)}</div>` : '',
      parsed.SUMMARY ? `<div class="sum-parsed-item"><strong>整体总结：</strong>${esc(parsed.SUMMARY)}</div>` : '',
      parsed.NEXT_PRACTICE ? `<div class="sum-parsed-item"><strong>再巩固：</strong>${esc(parsed.NEXT_PRACTICE)}</div>` : '',
      parsed.NEXT_READY ? `<div class="sum-parsed-item"><strong>可进阶：</strong>${esc(parsed.NEXT_READY)}</div>` : ''
    ].filter(Boolean);
    if (!rows.length) return '';
    return `<div class="sum-parsed">${rows.join('')}</div>`;
  }

  function renderOverlay() {
    if (!overlay) return;
    const rep = currentReport || readLastReport() || {};
    const tasks = normalizeTasks(rep);
    const elapsedSec = Number(rep.elapsedSec || 0);
    const parsed = rep.aiTags || rep.summaryTags || null;

    const cardsHtml = tasks.length
      ? tasks.map((t, i) => {
          const passVal = parsed && parsed[`PASS_${i + 1}`]
            ? String(parsed[`PASS_${i + 1}`]).toUpperCase()
            : '';
          const isPass = passVal.includes('PASS');
          const isRetry = passVal.includes('RETRY');
          const badgeCls = isPass ? 'is-pass' : (isRetry ? 'is-retry' : '');
          const badgeTxt = isPass ? 'PASS ✓' : (isRetry ? 'RETRY' : '待分析');
          const ref = String(t.origReply || t.targetReply || t.meaning || '').trim();
          const ans = String(t.userAnswer || '').trim() || '（未录入文本 / 口头完成）';
          return `
            <div class="sum-task-card">
              <div class="sum-task-top">
                <span class="sum-task-name">${i + 1}. ${esc(t.title || t.word || '任务')}</span>
                <span class="sum-badge ${badgeCls}">${badgeTxt}</span>
              </div>
              <div class="sum-row"><strong>你的回复：</strong>${esc(ans)}</div>
              ${ref ? `<div class="sum-row"><strong>参考表达：</strong>${esc(ref)}</div>` : ''}
            </div>
          `;
        }).join('')
      : `<div class="sum-task-card"><div class="sum-row">今天还没有完成的 3 项任务记录。</div></div>`;

    overlay.innerHTML = `
      <div class="sum-sheet" role="dialog" aria-label="今日 3 任务总结">
        <div class="sum-head">
          <div>
            <div class="sum-kicker">TODAY · 3 TASKS</div>
            <div class="sum-title">今日任务总结</div>
            <div class="sum-meta">${esc(rep.dateKey || getTodayKey())} · 用时 ${fmtSec(elapsedSec)}</div>
          </div>
          <button type="button" class="sum-close-btn" id="sumCloseBtn" aria-label="关闭">×</button>
        </div>

        <div class="sum-task-list">${cardsHtml}</div>

        <div id="sumParsedWrap">${renderParsedBlock(parsed)}</div>

        <div class="sum-ai-box">
          <div class="sum-ai-tip">3 项任务的回复已全程本地保存，最后在这里一次性复制给 AI 统一分析即可。</div>
          <div class="sum-btn-row">
            <button type="button" class="sum-btn" id="sumCopyBtn">复制分析指令</button>
            <button type="button" class="sum-btn is-primary" id="sumApplyBtn">应用 AI 分析</button>
          </div>
          <textarea class="sum-paste-input" id="sumPasteInput" placeholder="粘贴 AI 返回的 [HIGHLIGHT] / [PROGRESS] / [PASS_1]…"></textarea>
          <div class="sum-toast" id="sumToast"></div>
          <button type="button" class="sum-btn is-primary" id="sumDoneBtn">完成并返回</button>
        </div>
      </div>
    `;

    overlay.querySelector('#sumCloseBtn').addEventListener('click', closeSummary);
    overlay.querySelector('#sumDoneBtn').addEventListener('click', closeSummary);

    overlay.querySelector('#sumCopyBtn').addEventListener('click', () => {
      if (!tasks.length) { setStatus('暂无可复制的任务'); return; }
      const prompt = buildPrompt(tasks, elapsedSec);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(prompt)
          .then(() => setStatus('已复制今日 3 任务指令 ✓'))
          .catch(() => setStatus('复制失败，请检查剪贴板权限'));
      } else {
        setStatus('当前环境不支持自动复制');
      }
    });

    overlay.querySelector('#sumApplyBtn').addEventListener('click', () => {
      const raw = overlay.querySelector('#sumPasteInput').value.trim();
      if (!raw) { setStatus('先粘贴 AI 返回的分析内容'); return; }
      const tags = parseTags(raw);
      if (!Object.keys(tags).length) { setStatus('未识别到 [TAG]: 标签，请确认格式'); return; }

      const nextRep = Object.assign({}, rep, {
        dateKey: rep.dateKey || getTodayKey(),
        tasks,
        elapsedSec,
        aiTags: tags,
        summaryTags: tags,
        highlight: tags.HIGHLIGHT || rep.highlight || '',
        progressText: tags.PROGRESS || rep.progressText || '',
        summaryText: tags.SUMMARY || rep.summaryText || '',
        nextPractice: tags.NEXT_PRACTICE || rep.nextPractice || '',
        nextReady: tags.NEXT_READY || rep.nextReady || '',
        updatedAt: Date.now()
      });
      currentReport = nextRep;
      saveReport(nextRep);
      renderOverlay();
      setStatus('已应用今日 3 任务分析 ✓');
    });
  }

  function openSummary(report) {
    overlay = document.getElementById('dailySummaryOverlay');
    if (!overlay) return;
    currentReport = (report && (Array.isArray(report.tasks) || Array.isArray(report.items)))
      ? report
      : (readLastReport() || report || {});
    renderOverlay();
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
  }

  // Override legacy 3D thermal receipt printer entry point cleanly
  const bindOverride = () => {
    window.__v480OpenReceipt = (report) => openSummary(report);
    window.__neneOpenDailySummary = openSummary;
  };
  bindOverride();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bindOverride);
  setTimeout(bindOverride, 400);
})();
