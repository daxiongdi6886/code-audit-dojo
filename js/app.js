import { DICTIONARY, DICT_KEYS_SORTED } from "./dictionary.js";
import { QUESTIONS } from "./questions.js";
import { LESSONS } from "./lessons.js";

const APP_VERSION = "v1.5.0";
const STORAGE_KEY = "code_audit_dojo_state_v1";

const DEFAULT_STATE = {
  passedIds: [],
  wrongIds: [],
  noiseReduction: true,
  showPlain: false,
  wrongOnly: false,
  theme: "light",
  activeTab: "practice",
  currentLessonId: LESSONS[0].id,
  currentId: QUESTIONS[0].id
};

let state = loadState();
let selectedLineNo = null;
let diffSolved = false;
let showRejectPicker = false;
let pinnedScopeId = null;
let logicExpanded = false;
let pendingRemoteVersion = null;
let dismissedVersion = null;

// 随机刷题洗牌队列与本次回看历史
let randomQueue = [];
let historyStack = [];
let historyIndex = -1;

// DOM 引用
const $ = (id) => document.getElementById(id);
const els = {
  workspace: $("workspace"),
  topbarInner: $("topbar-inner"),
  tabLearn: $("tab-learn"),
  tabPractice: $("tab-practice"),
  progressLabel: $("progress-label"),
  progressTrack: $("progress-track"),
  progressFill: $("progress-fill"),
  topSwitches: $("top-switches"),
  btnPlain: $("btn-plain"),
  btnNoise: $("btn-noise"),
  btnWrongOnly: $("btn-wrong-only"),
  btnTheme: $("btn-theme"),
  btnList: $("btn-list"),
  learnView: $("learn-view"),
  lessonPills: $("lesson-pills"),
  lessonArticle: $("lesson-article"),
  btnLessonPrev: $("btn-lesson-prev"),
  btnGoPractice: $("btn-go-practice"),
  btnLessonNext: $("btn-lesson-next"),
  practiceView: $("practice-view"),
  emptyWrongState: $("empty-wrong-state"),
  btnExitWrong: $("btn-exit-wrong"),
  questionView: $("question-view"),
  qCategory: $("q-category"),
  qModeBadge: $("q-mode-badge"),
  qStatusPill: $("q-status-pill"),
  qTitle: $("q-title"),
  qScenario: $("q-scenario"),
  codeBox: $("code-box"),
  diffActions: $("diff-actions"),
  railLegend: $("rail-legend"),
  btnLogic: $("btn-logic"),
  logicPanel: $("logic-panel"),
  resultPanel: $("result-panel"),
  btnPrev: $("btn-prev"),
  btnNext: $("btn-next"),
  statsSummary: $("stats-summary"),
  sideDict: $("side-dict"),
  sideDictWord: $("side-dict-word"),
  sideDictBody: $("side-dict-body"),
  btnCloseSideDict: $("btn-close-side-dict"),
  sheetBackdrop: $("sheet-backdrop"),
  bottomSheet: $("bottom-sheet"),
  sheetDictWord: $("sheet-dict-word"),
  sheetDictBody: $("sheet-dict-body"),
  btnCloseSheet: $("btn-close-sheet"),
  listBackdrop: $("list-backdrop"),
  listDrawer: $("list-drawer"),
  drawerStats: $("drawer-stats"),
  questionList: $("question-list"),
  btnCloseList: $("btn-close-list"),
  btnForceUpdate: $("btn-force-update"),
  btnResetProgress: $("btn-reset-progress"),
  updateBanner: $("update-banner"),
  btnReloadApp: $("btn-reload-app"),
  updateModalBackdrop: $("update-modal-backdrop"),
  updateModal: $("update-modal"),
  updateModalTitle: $("update-modal-title"),
  updateModalMeta: $("update-modal-meta"),
  updateModalNotes: $("update-modal-notes"),
  btnUpdateLater: $("btn-update-later"),
  btnUpdateNow: $("btn-update-now"),
  metaThemeColor: $("meta-theme-color")
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_STATE,
      ...parsed,
      passedIds: Array.isArray(parsed.passedIds) ? parsed.passedIds : [],
      wrongIds: Array.isArray(parsed.wrongIds) ? parsed.wrongIds : []
    };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // 隐私模式或存储受限时静默忽略
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getActiveList() {
  if (state.wrongOnly) {
    return QUESTIONS.filter((q) => state.wrongIds.includes(q.id));
  }
  return QUESTIONS;
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildRandomQueue(excludeId = null) {
  const activeIds = getActiveList().map((q) => q.id);
  if (!activeIds.length) return [];

  // 优先把尚未通关的题随机排前面，已通关的随机排后面，避免老抽到刷过的题
  const unpassed = shuffleArray(activeIds.filter((id) => !state.passedIds.includes(id)));
  const passed = shuffleArray(activeIds.filter((id) => state.passedIds.includes(id)));
  const queue = [...unpassed, ...passed];

  // 防止新一轮第一题与刚刚做完的那道题撞车
  if (excludeId !== null && queue.length > 1 && queue[0] === excludeId) {
    const swapIdx = 1 + Math.floor(Math.random() * (queue.length - 1));
    [queue[0], queue[swapIdx]] = [queue[swapIdx], queue[0]];
  }
  return queue;
}

function initRandomSession() {
  const queue = buildRandomQueue(null);
  if (!queue.length) {
    randomQueue = [];
    historyStack = [];
    historyIndex = -1;
    return;
  }
  const firstId = queue.shift();
  randomQueue = queue;
  historyStack = [firstId];
  historyIndex = 0;
  state.currentId = firstId;
  saveState();
}

function drawNextRandomQuestion() {
  const activeIds = new Set(getActiveList().map((q) => q.id));
  if (!activeIds.size) return;

  // 若正处于“上一题”回看状态，直接沿历史栈前进
  if (historyIndex >= 0 && historyIndex < historyStack.length - 1) {
    const nextHistoryId = historyStack[historyIndex + 1];
    if (activeIds.has(nextHistoryId)) {
      historyIndex += 1;
      loadQuestionById(nextHistoryId, { pushHistory: false });
      return;
    }
  }

  // 过滤掉已不在当前筛选范围（如已移出错题本）的题目
  randomQueue = randomQueue.filter((id) => activeIds.has(id) && id !== state.currentId);
  if (randomQueue.length === 0) {
    randomQueue = buildRandomQueue(state.currentId);
  }
  if (!randomQueue.length) return;

  const nextId = randomQueue.shift();
  loadQuestionById(nextId, { pushHistory: true });
}

function getCurrentQuestion() {
  const list = getActiveList();
  if (!list.length) return null;
  let found = list.find((q) => q.id === state.currentId);
  if (!found) {
    initRandomSession();
    found = list.find((q) => q.id === state.currentId) || list[0];
  }
  return found;
}

/* ============================================================
   缩进彩色引导线 (Scope Rail) 自动解析器
   每 4 个空格 = 1 级缩进，识别 for/while (蓝)、try/except (橙)、if/elif/else (青)
   ============================================================ */
function parseScopes(codeLines) {
  const stack = [];
  let seq = 0;
  const metaList = [];
  const scopesSummary = [];

  for (const line of codeLines) {
    const raw = line.code;
    const indentSpaces = raw.length - raw.trimStart().length;
    const level = Math.floor(indentSpaces / 4);
    const trimmed = raw.trim();

    // 弹出缩进深度大于等于当前行的外层块（except/elif/else 归并到同级已有块）
    const isContinuation =
      trimmed.startsWith("except") ||
      trimmed.startsWith("elif ") ||
      trimmed.startsWith("else:");

    while (stack.length > 0) {
      const top = stack[stack.length - 1];
      if (isContinuation && top.level === level) {
        break;
      }
      if (top.level >= level) {
        stack.pop();
      } else {
        break;
      }
    }

    let openedScope = null;
    if (!isContinuation) {
      if (trimmed.startsWith("for ") || trimmed.startsWith("while ")) {
        openedScope = {
          id: `scope-${++seq}`,
          type: "loop",
          level,
          label: "循环重复区",
          tip: "缩进内的动作每一轮都会重做"
        };
      } else if (trimmed.startsWith("try:")) {
        openedScope = {
          id: `scope-${++seq}`,
          type: "try",
          level,
          label: "异常捕获区",
          tip: "报错时走 except 分支"
        };
      } else if (trimmed.startsWith("if ")) {
        openedScope = {
          id: `scope-${++seq}`,
          type: "if",
          level,
          label: "条件分支区",
          tip: "满足条件才执行缩进内的动作"
        };
      }
    } else if (stack.length === 0) {
      // 独立出现的 except/else（例如 Diff 片段中）
      if (trimmed.startsWith("except")) {
        openedScope = {
          id: `scope-${++seq}`,
          type: "try",
          level,
          label: "异常捕获区",
          tip: "报错时走 except 分支"
        };
      } else {
        openedScope = {
          id: `scope-${++seq}`,
          type: "if",
          level,
          label: "条件分支区",
          tip: "条件分支"
        };
      }
    }

    // 当前行左侧需要绘制的轨道（父级块）
    const activeRails = stack.map((s) => ({ ...s }));
    const belongScopeIds = stack.map((s) => s.id);

    if (openedScope) {
      stack.push(openedScope);
      scopesSummary.push(openedScope);
      belongScopeIds.push(openedScope.id);
    } else if (isContinuation && stack.length > 0) {
      belongScopeIds.push(stack[stack.length - 1].id);
    }

    metaList.push({
      level,
      trimmed,
      activeRails,
      openedScope,
      belongScopeIds
    });
  }

  return { metaList, scopesSummary };
}

/* ============================================================
   代码分词与视觉降噪高亮渲染
   ============================================================ */
function isWordChar(ch) {
  return /[A-Za-z0-9_]/.test(ch || "");
}

function highlightCodeText(text) {
  let out = "";
  let i = 0;

  while (i < text.length) {
    let matchedKey = null;

    for (const key of DICT_KEYS_SORTED) {
      if (text.startsWith(key, i)) {
        const startsWord = isWordChar(key[0]);
        const endsWord = isWordChar(key[key.length - 1]);
        const prevChar = i > 0 ? text[i - 1] : "";
        const nextChar = i + key.length < text.length ? text[i + key.length] : "";

        const leftOk = !startsWord || !isWordChar(prevChar);
        const rightOk = !endsWord || !isWordChar(nextChar);

        if (leftOk && rightOk) {
          matchedKey = key;
          break;
        }
      }
    }

    if (matchedKey) {
      const entry = DICTIONARY[matchedKey];
      const cls = entry.risk ? "kw-risk" : "kw-normal";
      out += `<button type="button" class="${cls}" data-dict="${escapeHtml(matchedKey)}">${escapeHtml(matchedKey)}</button>`;
      i += matchedKey.length;
      continue;
    }

    const ch = text[i];
    if ("()[]{},:\"'".includes(ch)) {
      out += `<span class="punct">${escapeHtml(ch)}</span>`;
    } else {
      out += escapeHtml(ch);
    }
    i += 1;
  }

  return out;
}

/* ============================================================
   页面主渲染
   ============================================================ */
function applyTheme() {
  document.documentElement.setAttribute("data-theme", state.theme);
  els.btnTheme.textContent = state.theme === "dark" ? "☀️" : "🌙";
  els.metaThemeColor.setAttribute("content", state.theme === "dark" ? "#0f172a" : "#f8fafc");
}

function syncToolbarButtons() {
  els.btnPlain.classList.toggle("is-active", state.showPlain);
  els.btnPlain.setAttribute("aria-pressed", String(state.showPlain));

  els.btnNoise.classList.toggle("is-active", state.noiseReduction);
  els.btnNoise.setAttribute("aria-pressed", String(state.noiseReduction));
  els.btnNoise.textContent = state.noiseReduction ? "降噪已开" : "降噪已关";

  els.btnWrongOnly.classList.toggle("is-active", state.wrongOnly);
  els.btnWrongOnly.setAttribute("aria-pressed", String(state.wrongOnly));
  els.btnWrongOnly.textContent =
    state.wrongIds.length > 0 ? `仅错题 (${state.wrongIds.length})` : "仅错题";
}

function renderLearnView() {
  let lesson = LESSONS.find((l) => l.id === state.currentLessonId);
  if (!lesson) {
    lesson = LESSONS[0];
    state.currentLessonId = lesson.id;
    saveState();
  }
  const idx = LESSONS.findIndex((l) => l.id === lesson.id);

  els.lessonPills.innerHTML = LESSONS.map(
    (item) => `
      <button type="button" class="lesson-pill ${item.id === lesson.id ? "is-active" : ""}" data-lesson-id="${item.id}" role="tab" aria-selected="${item.id === lesson.id}">
        ${item.id}. ${escapeHtml(item.tag)}
      </button>
    `
  ).join("");

  els.lessonPills.querySelectorAll("[data-lesson-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.currentLessonId = Number(btn.getAttribute("data-lesson-id"));
      saveState();
      renderLearnView();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  const sectionsHtml = lesson.sections
    .map((sec) => {
      const codeLinesHtml = sec.code
        .map((item, i) => {
          const lineCode = typeof item === "string" ? item : item.code;
          const linePlain = typeof item === "string" ? "" : item.plain || "";
          return `
            <div class="lesson-code-item">
              <div class="lesson-code-line">
                <span class="line-no">${i + 1}</span>
                <span class="lesson-code-text">${highlightCodeText(lineCode)}</span>
              </div>
              ${linePlain ? `<div class="lesson-code-plain">${escapeHtml(linePlain)}</div>` : ""}
            </div>
          `;
        })
        .join("");

      return `
        <section class="card lesson-section-card">
          <h2 class="lesson-sec-title">${escapeHtml(sec.heading)}</h2>
          <div class="lesson-sop"><strong>人脑做底稿思路：</strong>${escapeHtml(sec.sop)}</div>
          <div class="lesson-code-block noise-on">${codeLinesHtml}</div>
          <div class="lesson-code-tip">提示：点击代码里带虚线的词，可直接查看 Excel 类比点读卡</div>
          <p class="lesson-why"><strong>为什么这么写：</strong>${escapeHtml(sec.why)}</p>
        </section>
      `;
    })
    .join("");

  els.lessonArticle.innerHTML = `
    <header class="lesson-hero">
      <div class="meta-row">
        <span class="tag">${escapeHtml(lesson.tag)}</span>
        <span class="mode-text">第 ${lesson.id} / ${LESSONS.length} 课 · 写作逻辑精讲</span>
      </div>
      <h1 class="q-title">${escapeHtml(lesson.title)}</h1>
      <p class="q-scenario">${escapeHtml(lesson.subtitle)}</p>
      <div class="lesson-takeaway"><strong>核心锦囊：</strong>${escapeHtml(lesson.takeaway)}</div>
    </header>
    ${sectionsHtml}
  `;

  els.lessonArticle.querySelectorAll("[data-dict]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      openDictionaryCard(btn.getAttribute("data-dict"));
    });
  });

  els.btnLessonPrev.disabled = idx <= 0;
  els.btnLessonNext.disabled = idx >= LESSONS.length - 1;
  els.btnLessonNext.textContent = idx >= LESSONS.length - 1 ? "已是最后一课" : "下一课 →";
}

function syncModeTabs() {
  const isLearn = state.activeTab === "learn";
  els.tabLearn.classList.toggle("is-active", isLearn);
  els.tabLearn.setAttribute("aria-selected", String(isLearn));
  els.tabPractice.classList.toggle("is-active", !isLearn);
  els.tabPractice.setAttribute("aria-selected", String(!isLearn));

  els.topbarInner.classList.toggle("is-learn-mode", isLearn);
  els.learnView.classList.toggle("hidden", !isLearn);
  els.practiceView.classList.toggle("hidden", isLearn);

  els.progressLabel.classList.toggle("hidden", isLearn);
  els.progressTrack.classList.toggle("hidden", isLearn);
  els.topSwitches.classList.toggle("hidden", isLearn);
  els.btnList.classList.toggle("hidden", isLearn);
}

function renderAll() {
  applyTheme();
  syncToolbarButtons();
  syncModeTabs();

  if (state.activeTab === "learn") {
    renderLearnView();
    return;
  }

  const activeList = getActiveList();
  const q = getCurrentQuestion();

  // 顶部总体进度
  const passedCount = state.passedIds.length;
  els.statsSummary.textContent = `已通关 ${passedCount} / ${QUESTIONS.length} · 错题 ${state.wrongIds.length}`;

  if (!q) {
    els.emptyWrongState.classList.remove("hidden");
    els.questionView.classList.add("hidden");
    els.progressLabel.textContent = "0 / 0";
    els.progressFill.style.width = "0%";
    return;
  }

  els.emptyWrongState.classList.add("hidden");
  els.questionView.classList.remove("hidden");

  els.progressLabel.textContent = `已通关 ${passedCount} / ${QUESTIONS.length}`;
  els.progressFill.style.width = `${Math.round((passedCount / QUESTIONS.length) * 100)}%`;

  // 题干信息
  els.qCategory.textContent = q.category;
  els.qModeBadge.textContent =
    q.mode === "diff_review"
      ? "Diff 改动审批 · 审查后决定准予合并或打回"
      : "代码排雷 · 点击有问题的一行";

  const isPassed = state.passedIds.includes(q.id);
  els.qStatusPill.classList.toggle("hidden", !isPassed);

  els.qTitle.textContent = `第 ${q.id} 题 · ${q.title}`;
  els.qScenario.textContent = q.scenario;

  // 代码渲染
  renderCodeBox(q);

  // Diff 审批模式按钮区
  renderDiffActions(q);

  // 书写逻辑拆解区
  renderLogicPanel(q);

  // 翻题按钮状态：上一题按历史栈回看，下一题始终随机抽新题
  els.btnPrev.disabled = historyIndex <= 0;
  els.btnNext.disabled = activeList.length <= 1;
  els.btnNext.textContent = activeList.length <= 1 ? "仅剩 1 题" : "随机下一题 →";
}

function renderCodeBox(q) {
  els.codeBox.className = `code-box ${state.noiseReduction ? "noise-on" : ""}`;
  const { metaList, scopesSummary } = parseScopes(q.codeLines);

  const html = q.codeLines
    .map((line, idx) => {
      const meta = metaList[idx];
      const isDiff = q.mode === "diff_review";
      const classes = ["code-line"];
      if (!isDiff) classes.push("is-clickable");

      if (line.diffType === "del") classes.push("diff-del");
      if (line.diffType === "add") classes.push("diff-add");

      if (!isDiff && selectedLineNo === line.no) {
        const hit = isBugHit(q, line.no);
        classes.push(hit ? "is-selected-bug" : "is-selected-miss");
      }

      const railsHtml = meta.activeRails
        .map(
          (r) =>
            `<span class="rail-unit rail-${r.type}" data-rail-id="${r.id}" data-rail-type="${r.type}" title="${r.label}：${r.tip}"></span>`
        )
        .join("");

      const scopeTagHtml = meta.openedScope
        ? `<span class="scope-tag tag-${meta.openedScope.type}" data-rail-id="${meta.openedScope.id}" data-rail-type="${meta.openedScope.type}" title="${meta.openedScope.tip}">${meta.openedScope.label}</span>`
        : "";

      const diffSign =
        line.diffType === "del"
          ? `<span class="diff-sign">-</span>`
          : line.diffType === "add"
          ? `<span class="diff-sign">+</span>`
          : isDiff
          ? `<span class="diff-sign"> </span>`
          : "";

      const extraSpaces = " ".repeat(Math.max(0, (line.code.length - line.code.trimStart().length) - meta.activeRails.length * 4));
      const codeHtml = highlightCodeText(extraSpaces + meta.trimmed);

      return `
        <div class="${classes.join(" ")}" data-line-no="${line.no}" data-scopes="${meta.belongScopeIds.join(",")}" role="listitem">
          <div class="line-main">
            <span class="line-no">${line.no}</span>
            ${diffSign}
            ${railsHtml ? `<span class="rails-wrap">${railsHtml}</span>` : ""}
            <span class="line-code">${codeHtml}</span>
            ${scopeTagHtml}
          </div>
          ${state.showPlain ? `<div class="line-plain">${escapeHtml(line.plain)}</div>` : ""}
        </div>
      `;
    })
    .join("");

  els.codeBox.innerHTML = html;

  // 底部轨道图例（仅显示当前题实际出现的块类型）
  const uniqueScopes = [];
  const seenTypes = new Set();
  for (const s of scopesSummary) {
    if (!seenTypes.has(s.type)) {
      seenTypes.add(s.type);
      uniqueScopes.push(s);
    }
  }

  if (uniqueScopes.length > 0) {
    els.railLegend.innerHTML = uniqueScopes
      .map(
        (s) =>
          `<button type="button" class="legend-item" data-legend-id="${s.id}" data-legend-type="${s.type}" title="${s.tip}">
            <span class="dot dot-${s.type}"></span>${s.label}
          </button>`
      )
      .join("");
  } else {
    els.railLegend.innerHTML = `<span class="legend-item" style="cursor:default;">点虚线词可查 Excel 类比</span>`;
  }

  bindCodeInteractions(q);
}

function applyScopeHighlight(scopeId, scopeType, active) {
  const rows = els.codeBox.querySelectorAll(".code-line");
  rows.forEach((row) => {
    row.classList.remove("scope-highlight-loop", "scope-highlight-try", "scope-highlight-if");
    if (active && scopeId) {
      const ids = (row.getAttribute("data-scopes") || "").split(",");
      if (ids.includes(scopeId)) {
        row.classList.add(`scope-highlight-${scopeType}`);
      }
    }
  });
}

function bindCodeInteractions(q) {
  // 1. 点击词典关键词 → 弹出 Excel 类比点读卡
  els.codeBox.querySelectorAll("[data-dict]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      openDictionaryCard(btn.getAttribute("data-dict"));
    });
  });

  // 2. 悬停/点击彩色缩进轨道或块标签 → 整块管辖区联动高亮
  const triggerHighlight = (el) => {
    const sid = el.getAttribute("data-rail-id") || el.getAttribute("data-legend-id");
    const stype = el.getAttribute("data-rail-type") || el.getAttribute("data-legend-type");
    if (!sid) return;
    el.addEventListener("mouseenter", () => applyScopeHighlight(sid, stype, true));
    el.addEventListener("mouseleave", () => {
      if (!pinnedScopeId) applyScopeHighlight(null, null, false);
    });
    el.addEventListener("click", (e) => {
      e.stopPropagation();
      if (pinnedScopeId === sid) {
        pinnedScopeId = null;
        applyScopeHighlight(null, null, false);
      } else {
        pinnedScopeId = sid;
        applyScopeHighlight(sid, stype, true);
      }
    });
  };

  els.codeBox.querySelectorAll(".rail-unit, .scope-tag").forEach(triggerHighlight);
  els.railLegend.querySelectorAll(".legend-item[data-legend-id]").forEach(triggerHighlight);

  // 3. 代码排雷模式：点击行提交判断
  if (q.mode === "bug_hunt") {
    els.codeBox.querySelectorAll(".code-line").forEach((row) => {
      row.addEventListener("click", () => {
        const lineNo = Number(row.getAttribute("data-line-no"));
        handleBugLinePick(q, lineNo);
      });
    });
  }
}

function isBugHit(q, lineNo) {
  if (Array.isArray(q.acceptLines) && q.acceptLines.length > 0) {
    return q.acceptLines.includes(lineNo);
  }
  return lineNo === q.bugLine;
}

function recordPassed(qId) {
  if (!state.passedIds.includes(qId)) {
    state.passedIds.push(qId);
  }
  // 在“仅错题”模式下答对后自动移出错题本
  if (state.wrongOnly) {
    state.wrongIds = state.wrongIds.filter((id) => id !== qId);
  }
  saveState();
}

function recordWrong(qId) {
  if (!state.wrongIds.includes(qId)) {
    state.wrongIds.push(qId);
    saveState();
  }
}

function handleBugLinePick(q, lineNo) {
  selectedLineNo = lineNo;
  const hit = isBugHit(q, lineNo);

  if (hit) {
    recordPassed(q.id);
    renderAll();
    renderSuccessResult(q, `第 ${lineNo} 行 · 精准排雷`);
  } else {
    recordWrong(q.id);
    renderAll();
    const pickedObj = q.codeLines.find((l) => l.no === lineNo);
    els.resultPanel.classList.remove("hidden");
    els.resultPanel.innerHTML = `
      <div class="result-head">
        <span class="result-title-miss">第 ${lineNo} 行其实是常规操作</span>
        <span class="mode-text">已记入错题本</span>
      </div>
      <p class="result-desc">
        这一行的作用是：<strong>${escapeHtml(pickedObj ? pickedObj.plain : "")}</strong>。再对照上面的审计目标看看，哪一行悄悄埋了雷？
      </p>
    `;
  }

  els.resultPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

/* ============================================================
   Diff 改动审批模式（第 9–10 题）
   ============================================================ */
function renderDiffActions(q) {
  if (q.mode !== "diff_review") {
    els.diffActions.classList.add("hidden");
    return;
  }

  els.diffActions.classList.remove("hidden");
  els.diffActions.innerHTML = `
    <div class="diff-rule-box">
      <strong>项目红线约束：</strong>${escapeHtml(q.contractRule)}
    </div>
    <div class="diff-btn-row">
      <button type="button" id="btn-approve-diff" class="approve-btn">✅ 准予合并</button>
      <button type="button" id="btn-reject-diff" class="reject-btn">❌ 打回重改</button>
    </div>
    <div id="reason-picker" class="reason-picker ${showRejectPicker ? "" : "hidden"}">
      <div class="reason-title">请选择打回重改的核心违规原因：</div>
      ${q.rejectReasons
        .map(
          (r) =>
            `<button type="button" class="reason-option" data-reason-id="${r.id}">${escapeHtml(r.text)}</button>`
        )
        .join("")}
    </div>
  `;

  $("btn-approve-diff").addEventListener("click", () => {
    if (q.correctDecision === "approve") {
      diffSolved = true;
      recordPassed(q.id);
      renderAll();
      renderSuccessResult(q, "审批正确 · 合规放行");
    } else {
      recordWrong(q.id);
      renderAll();
      els.resultPanel.classList.remove("hidden");
      els.resultPanel.innerHTML = `
        <div class="result-head">
          <span class="result-title-miss">不能直接放行哦</span>
          <span class="mode-text">已记入错题本</span>
        </div>
        <p class="result-desc">再仔细核对一下绿色新增行 <strong>(+)</strong> 和上面的项目红线约束——这次改动存在明显违规，请试试点「❌ 打回重改」。</p>
      `;
      els.resultPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  });

  $("btn-reject-diff").addEventListener("click", () => {
    if (q.correctDecision === "approve") {
      recordWrong(q.id);
      renderAll();
      els.resultPanel.classList.remove("hidden");
      els.resultPanel.innerHTML = `
        <div class="result-head">
          <span class="result-title-miss">先别急着打回，这次 AI 真的写对了！</span>
          <span class="mode-text">已记入错题本</span>
        </div>
        <p class="result-desc">逐行对照上面的 3 条项目红线看看：左连接加了防翻倍校验、金额用了高精度 Decimal、输出也没碰原始底稿——请试试点击「✅ 准予合并」放行。</p>
      `;
      els.resultPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
      return;
    }
    showRejectPicker = true;
    $("reason-picker").classList.remove("hidden");
  });

  els.diffActions.querySelectorAll("[data-reason-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const rid = btn.getAttribute("data-reason-id");
      const chosen = q.rejectReasons.find((r) => r.id === rid);
      if (chosen && chosen.isCorrect) {
        diffSolved = true;
        recordPassed(q.id);
        renderAll();
        renderSuccessResult(q, "审批精准 · 成功拦下违规提交");
      } else {
        recordWrong(q.id);
        renderAll();
        els.resultPanel.classList.remove("hidden");
        els.resultPanel.innerHTML = `
          <div class="result-head">
            <span class="result-title-miss">打回方向对了，但原因再核对一下</span>
          </div>
          <p class="result-desc">这个选项不是本次 Diff 真正的红线漏洞，再看看绿色新增行里最危险的动作是什么。</p>
        `;
      }
      els.resultPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  });
}

/* ============================================================
   揭晓答案面板（后果 + 红绿 Diff + 完整正确代码与白话 + AI 返工指令）
   ============================================================ */
function renderSuccessResult(q, heading) {
  els.resultPanel.classList.remove("hidden");

  const fixedCodeHtml = q.fixedFullCode
    .map((line) => {
      const noStr = String(line.no).padEnd(3, " ");
      if (line.highlight) {
        return `
          <div class="fixed-line-highlight">
            <div class="fixed-line-code">${noStr}${escapeHtml(line.code)}</div>
            ${line.plain ? `<div class="fixed-line-plain">${escapeHtml(line.plain)}</div>` : ""}
          </div>
        `;
      }
      return `<div class="fixed-line">${noStr}${escapeHtml(line.code)}</div>`;
    })
    .join("");

  els.resultPanel.innerHTML = `
    <div class="result-head">
      <span class="result-title-ok">✅ ${escapeHtml(heading)}</span>
      <span class="tag">${escapeHtml(q.category)}</span>
    </div>

    <div>
      <div class="section-label">隐患后果</div>
      <p class="result-desc">${escapeHtml(q.consequence)}</p>
    </div>

    <div>
      <div class="section-label">修复前后对比（红删 / 绿增）</div>
      <div class="diff-compare">
        <div class="diff-row-bad">${escapeHtml(q.fixedDiff.before)}</div>
        <div class="diff-row-good">${escapeHtml(q.fixedDiff.after)}</div>
      </div>
    </div>

    <div>
      <div class="section-label">修复后的完整正确写法（含关键行白话翻译）</div>
      <div class="fixed-code-box">${fixedCodeHtml}</div>
    </div>

    <div class="prompt-box">
      <div class="prompt-head">
        <span>可直接复制给 AI 的返工指令</span>
        <button type="button" id="btn-copy-prompt" class="copy-btn">一键复制</button>
      </div>
      <p class="prompt-text">“${escapeHtml(q.promptToAI)}”</p>
    </div>
  `;

  $("btn-copy-prompt").addEventListener("click", async (e) => {
    const btn = e.currentTarget;
    try {
      await navigator.clipboard.writeText(q.promptToAI);
      btn.textContent = "已复制 ✓";
    } catch {
      btn.textContent = "请手动长按复制";
    }
    setTimeout(() => {
      btn.textContent = "一键复制";
    }, 1600);
  });
}

/* ============================================================
   为什么这么写（代码搭积木逻辑拆解）
   ============================================================ */
function renderLogicPanel(q) {
  els.btnLogic.textContent = logicExpanded ? "收起书写逻辑 ▴" : "为什么这么写 ▾";
  els.btnLogic.setAttribute("aria-expanded", String(logicExpanded));
  els.logicPanel.classList.toggle("hidden", !logicExpanded);

  if (!logicExpanded) return;

  els.logicPanel.innerHTML = `
    <div class="logic-head">
      <h2 class="logic-title">这段代码的书写逻辑（按手工做账思路拆解）</h2>
    </div>
    <ol class="logic-steps">
      ${q.logicSteps
        .map(
          (step, i) => `
          <li class="logic-step">
            <span class="logic-num">${i + 1}</span>
            <span>${step}</span>
          </li>`
        )
        .join("")}
    </ol>
  `;
}

/* ============================================================
   点词 Excel 类比点读卡（PC/折叠屏右侧栏 vs 手机底部抽屉）
   ============================================================ */
function openDictionaryCard(key) {
  const entry = DICTIONARY[key];
  if (!entry) return;

  const bodyHtml = `
    <div>
      <div class="dict-block-label">大白话直译</div>
      <div>${escapeHtml(entry.plain)}</div>
    </div>
    <div>
      <div class="dict-block-label">Excel 熟悉类比</div>
      <div>${escapeHtml(entry.excel)}</div>
    </div>
    <div class="dict-risk-box">
      <div class="dict-block-label">审计盯防雷点</div>
      <div>${escapeHtml(entry.auditTip)}</div>
    </div>
  `;

  const isWide = window.innerWidth >= 680;
  if (isWide) {
    els.sideDictWord.textContent = entry.term;
    els.sideDictWord.className = `code-chip ${entry.risk ? "is-risk" : ""}`;
    els.sideDictBody.innerHTML = bodyHtml;
    els.sideDict.classList.remove("hidden");
    els.workspace.classList.add("has-side-dict");
  } else {
    els.sheetDictWord.textContent = entry.term;
    els.sheetDictWord.className = `code-chip ${entry.risk ? "is-risk" : ""}`;
    els.sheetDictBody.innerHTML = bodyHtml;
    els.sheetBackdrop.classList.remove("hidden");
    els.bottomSheet.classList.remove("hidden");
  }
}

function closeDictionaryCard() {
  els.sideDict.classList.add("hidden");
  els.workspace.classList.remove("has-side-dict");
  els.sheetBackdrop.classList.add("hidden");
  els.bottomSheet.classList.add("hidden");
}

/* ============================================================
   题库目录抽屉与切换题目
   ============================================================ */
function openListDrawer() {
  els.drawerStats.textContent = `已通关 ${state.passedIds.length} / ${QUESTIONS.length} 题 · 错题本 ${state.wrongIds.length} 题 · ${APP_VERSION}`;
  els.questionList.innerHTML = QUESTIONS.map((item) => {
    const isCurrent = item.id === state.currentId;
    const isPass = state.passedIds.includes(item.id);
    const isWrong = state.wrongIds.includes(item.id);
    const badge = isPass
      ? `<span class="q-badge-pass">已通关</span>`
      : isWrong
      ? `<span class="q-badge-wrong">错题</span>`
      : "";

    return `
      <button type="button" class="q-list-item ${isCurrent ? "is-current" : ""}" data-jump-id="${item.id}">
        <span class="q-list-meta">
          <span>${item.id}. ${escapeHtml(item.title)}</span>
          <span class="q-list-cat">${escapeHtml(item.category)}</span>
        </span>
        ${badge}
      </button>
    `;
  }).join("");

  els.questionList.querySelectorAll("[data-jump-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = Number(btn.getAttribute("data-jump-id"));
      state.wrongOnly = false;
      randomQueue = randomQueue.filter((id) => id !== targetId);
      loadQuestionById(targetId, { pushHistory: true });
      closeListDrawer();
    });
  });

  els.listBackdrop.classList.remove("hidden");
  els.listDrawer.classList.remove("hidden");
}

function closeListDrawer() {
  els.listBackdrop.classList.add("hidden");
  els.listDrawer.classList.add("hidden");
}

function loadQuestionById(id, { pushHistory = true } = {}) {
  if (pushHistory && historyStack[historyIndex] !== id) {
    historyStack = historyStack.slice(0, historyIndex + 1);
    historyStack.push(id);
    historyIndex = historyStack.length - 1;
  }
  state.currentId = id;
  saveState();
  selectedLineNo = null;
  diffSolved = false;
  showRejectPicker = false;
  pinnedScopeId = null;
  logicExpanded = false;
  els.resultPanel.classList.add("hidden");
  els.resultPanel.innerHTML = "";
  renderAll();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* ============================================================
   事件绑定与 PWA Service Worker 自动更新监听
   ============================================================ */
function bindGlobalEvents() {
  els.tabLearn.addEventListener("click", () => {
    if (state.activeTab !== "learn") {
      state.activeTab = "learn";
      saveState();
      closeDictionaryCard();
      renderAll();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  });

  els.tabPractice.addEventListener("click", () => {
    if (state.activeTab !== "practice") {
      state.activeTab = "practice";
      saveState();
      closeDictionaryCard();
      renderAll();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  });

  els.btnLessonPrev.addEventListener("click", () => {
    const idx = LESSONS.findIndex((l) => l.id === state.currentLessonId);
    if (idx > 0) {
      state.currentLessonId = LESSONS[idx - 1].id;
      saveState();
      renderLearnView();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  });

  els.btnLessonNext.addEventListener("click", () => {
    const idx = LESSONS.findIndex((l) => l.id === state.currentLessonId);
    if (idx >= 0 && idx < LESSONS.length - 1) {
      state.currentLessonId = LESSONS[idx + 1].id;
      saveState();
      renderLearnView();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  });

  els.btnGoPractice.addEventListener("click", () => {
    state.activeTab = "practice";
    saveState();
    closeDictionaryCard();
    initRandomSession();
    renderAll();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  els.btnPlain.addEventListener("click", () => {
    state.showPlain = !state.showPlain;
    saveState();
    renderAll();
  });

  els.btnNoise.addEventListener("click", () => {
    state.noiseReduction = !state.noiseReduction;
    saveState();
    renderAll();
  });

  els.btnWrongOnly.addEventListener("click", () => {
    state.wrongOnly = !state.wrongOnly;
    saveState();
    selectedLineNo = null;
    showRejectPicker = false;
    els.resultPanel.classList.add("hidden");
    initRandomSession();
    renderAll();
  });

  els.btnExitWrong.addEventListener("click", () => {
    state.wrongOnly = false;
    saveState();
    initRandomSession();
    renderAll();
  });

  els.btnTheme.addEventListener("click", () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    saveState();
    applyTheme();
  });

  els.btnLogic.addEventListener("click", () => {
    logicExpanded = !logicExpanded;
    const q = getCurrentQuestion();
    if (q) renderLogicPanel(q);
  });

  els.btnPrev.addEventListener("click", () => {
    if (historyIndex > 0) {
      historyIndex -= 1;
      loadQuestionById(historyStack[historyIndex], { pushHistory: false });
    }
  });

  els.btnNext.addEventListener("click", () => {
    drawNextRandomQuestion();
  });

  els.btnCloseSideDict.addEventListener("click", closeDictionaryCard);
  els.btnCloseSheet.addEventListener("click", closeDictionaryCard);
  els.sheetBackdrop.addEventListener("click", closeDictionaryCard);

  els.btnList.addEventListener("click", openListDrawer);
  els.btnCloseList.addEventListener("click", closeListDrawer);
  els.listBackdrop.addEventListener("click", closeListDrawer);

  els.btnForceUpdate.addEventListener("click", async () => {
    const btn = els.btnForceUpdate;
    const oldText = btn.textContent;
    btn.textContent = "正在检查…";
    btn.disabled = true;
    const info = await checkRemoteVersion({ manual: true });
    btn.disabled = false;
    if (!info) {
      btn.textContent = "网络未连接";
      setTimeout(() => { btn.textContent = oldText; }, 1800);
    } else if (info.version === APP_VERSION) {
      btn.textContent = `已是最新 (${APP_VERSION})`;
      setTimeout(() => { btn.textContent = oldText; }, 2200);
    } else {
      btn.textContent = oldText;
      closeListDrawer();
    }
  });

  els.btnUpdateLater.addEventListener("click", () => {
    if (pendingRemoteVersion) dismissedVersion = pendingRemoteVersion.version;
    closeUpdateModal();
  });

  els.updateModalBackdrop.addEventListener("click", () => {
    if (pendingRemoteVersion) dismissedVersion = pendingRemoteVersion.version;
    closeUpdateModal();
  });

  els.btnUpdateNow.addEventListener("click", () => {
    applyAppUpdate(pendingRemoteVersion ? pendingRemoteVersion.version : "");
  });

  els.btnResetProgress.addEventListener("click", () => {
    if (window.confirm("确定要清空所有通关记录与错题本吗？")) {
      state.passedIds = [];
      state.wrongIds = [];
      state.wrongOnly = false;
      saveState();
      closeListDrawer();
      initRandomSession();
      selectedLineNo = null;
      diffSolved = false;
      showRejectPicker = false;
      els.resultPanel.classList.add("hidden");
      renderAll();
    }
  });

  els.btnReloadApp.addEventListener("click", () => {
    applyAppUpdate(pendingRemoteVersion ? pendingRemoteVersion.version : "");
  });

  // 窗口在手机与折叠屏展开态之间切换时自动收起旧点读容器
  window.addEventListener("resize", () => {
    if (window.innerWidth < 680) {
      els.workspace.classList.remove("has-side-dict");
      els.sideDict.classList.add("hidden");
    } else {
      els.sheetBackdrop.classList.add("hidden");
      els.bottomSheet.classList.add("hidden");
    }
  });
}

function showUpdateModal(info) {
  pendingRemoteVersion = info;
  els.updateModalTitle.textContent = `发现新版本 ${info.version}`;
  els.updateModalMeta.textContent = `当前版本 ${APP_VERSION} → 最新版本 ${info.version}${info.date ? `（${info.date}）` : ""}`;
  const notes = Array.isArray(info.notes) && info.notes.length
    ? info.notes
    : ["包含最新题库、词典或界面体验优化"];
  els.updateModalNotes.innerHTML = notes.map((n) => `<li>${escapeHtml(n)}</li>`).join("");
  els.btnUpdateNow.textContent = "立即更新";
  els.btnUpdateNow.disabled = false;
  els.updateModalBackdrop.classList.remove("hidden");
  els.updateModal.classList.remove("hidden");
}

function closeUpdateModal() {
  els.updateModalBackdrop.classList.add("hidden");
  els.updateModal.classList.add("hidden");
}

async function applyAppUpdate(targetVer) {
  els.btnUpdateNow.textContent = "正在更新…";
  els.btnUpdateNow.disabled = true;
  try {
    if ("caches" in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
    }
    if ("serviceWorker" in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map((r) => r.unregister()));
    }
  } catch {
    // 忽略清理异常，继续强制刷新
  }
  const base = window.location.origin + window.location.pathname;
  const verTag = targetVer ? `v=${encodeURIComponent(targetVer)}&` : "";
  window.location.replace(`${base}?${verTag}t=${Date.now()}`);
}

async function checkRemoteVersion({ manual = false } = {}) {
  try {
    const res = await fetch(`./version.json?t=${Date.now()}`, { cache: "no-store" });
    if (!res.ok) return null;
    const info = await res.json();
    if (!info || !info.version) return null;
    if (info.version !== APP_VERSION) {
      if (manual || dismissedVersion !== info.version) {
        showUpdateModal(info);
      } else {
        els.updateBanner.classList.remove("hidden");
      }
    }
    return info;
  } catch {
    return null;
  }
}

function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return;

  navigator.serviceWorker.addEventListener("message", (event) => {
    if (event.data && event.data.type === "DOJO_CONTENT_UPDATED") {
      checkRemoteVersion();
    }
  });

  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./sw.js", { updateViaCache: "none" })
      .then((reg) => {
        reg.update().catch(() => {});
        reg.addEventListener("updatefound", () => {
          const newWorker = reg.installing;
          if (!newWorker) return;
          newWorker.addEventListener("statechange", () => {
            if (newWorker.state === "installed" && navigator.serviceWorker.controller) {
              checkRemoteVersion();
            }
          });
        });
      })
      .catch(() => {
        // file:// 直接双击打开时浏览器不允许注册 SW，静默跳过
      });

    // 打开 App 后自动静默比对一次线上版本，有新版立即弹确认更新框
    setTimeout(() => checkRemoteVersion(), 600);
  });

  // 手机 App 从后台切回前台时也自动检查一次新版本
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      checkRemoteVersion();
    }
  });
}

bindGlobalEvents();
initRandomSession();
renderAll();
registerServiceWorker();
