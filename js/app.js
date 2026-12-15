// ============================================================================
// 藥師少女的英語獨語：後宮百草破案錄 — 核心遊戲引擎
// ============================================================================

const SAVE_KEY = "maomao_english_chronicles_v1";

const DEFAULT_STATE = {
  exp: 0,
  silver: 60,
  solvedCases: [],
  unlockedHerbs: ["h_ginger", "h_mint", "h_honey", "h_snack"],
  inventory: {
    h_ginger: 1,
    h_mint: 1,
    h_honey: 1,
    h_snack: 2
  },
  affinity: {
    maomao: 25,
    jinshi: 20,
    gyokuyou: 20,
    xiaolan: 25,
    gaoshun: 20
  },
  completedStories: [],
  learnedWords: [],
  mistakes: [], // { key, promptEn, promptZh, passageEn, options, answerText, explain, vocabWord, wrongCount }
  totalAnswered: 0,
  totalCorrect: 0,
  hanlinBook: "B1",
  hanlinStars: {},
  sfxOn: true,
  slowTts: true
};

let state = loadState();
let currentTab = "cases";

// 懸案舞台暫存狀態
let activeCase = null;
let casePhase = "intro"; // intro | clues | alchemy | outro
let dialogueIdx = 0;
let clueIdx = 0;
let currentPreparedQ = null; // 含洗牌後選項的題目
let clueAnswered = false;
let showScrollZh = false;
let showGaoshunHint = false;

// 煉藥釜暫存狀態
let selectedHerbs = [];
let spellTiles = []; // [{ char, used, idx }]
let spellInput = []; // [{ char, tileIdx }]
let alchemySolved = false;

// 百草試煉場暫存狀態
let practiceGradeFilter = "all"; // all | 7 | 8 | 9
let practiceTypeFilter = "all"; // all | vocab | grammar | reading | listening
let practiceMistakeMode = false;
let practiceStreak = 0;
let currentPracticeQ = null;
let practiceAnswered = false;

// 單字與錯題本子分頁
let notebookSubTab = "mistakes"; // mistakes | dictionary
let dictGradeFilter = "all";

function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return structuredCloneFallback(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    return {
      ...structuredCloneFallback(DEFAULT_STATE),
      ...parsed,
      inventory: { ...DEFAULT_STATE.inventory, ...(parsed.inventory || {}) },
      affinity: { ...DEFAULT_STATE.affinity, ...(parsed.affinity || {}) },
      hanlinStars: { ...(parsed.hanlinStars || {}) }
    };
  } catch (_) {
    return structuredCloneFallback(DEFAULT_STATE);
  }
}

function structuredCloneFallback(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function saveState() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch (_) {}
  updateHeaderUI();
}

// ============================================================================
// 工具函式：選項隨機洗牌、角色頭像查詢、官階計算
// ============================================================================
function prepareShuffledQuestion(rawQ) {
  const correctText = rawQ.options[rawQ.answer];
  const indexed = rawQ.options.map(text => ({ text }));
  for (let i = indexed.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indexed[i], indexed[j]] = [indexed[j], indexed[i]];
  }
  const newOptions = indexed.map(item => item.text);
  const newAnswer = newOptions.indexOf(correctText);
  return {
    ...rawQ,
    shuffledOptions: newOptions,
    shuffledAnswer: newAnswer,
    correctText
  };
}

function getCharacterBySpeaker(speakerName) {
  const map = {
    "貓貓": "maomao",
    "壬氏": "jinshi",
    "玉葉妃": "gyokuyou",
    "小蘭": "xiaolan",
    "高順": "gaoshun"
  };
  const id = map[speakerName] || "maomao";
  return CHARACTERS.find(c => c.id === id) || CHARACTERS[0];
}

function renderAvatarHTML(charObj) {
  return `<img src="${charObj.portrait}" alt="${escapeHtml(charObj.name)}" onerror="this.style.display='none';this.nextElementSibling.style.display='grid';">
          <div class="avatar-fallback" style="display:none;">${charObj.fallbackEmoji}</div>`;
}

function getCurrentRank() {
  let current = APOTHECARY_RANKS[0];
  let next = null;
  for (let i = 0; i < APOTHECARY_RANKS.length; i++) {
    if (state.exp >= APOTHECARY_RANKS[i].minExp) {
      current = APOTHECARY_RANKS[i];
      next = APOTHECARY_RANKS[i + 1] || null;
    }
  }
  return { current, next };
}

function markWordLearned(wordStr) {
  if (!wordStr) return;
  const clean = wordStr.trim().toLowerCase();
  if (!state.learnedWords.includes(clean)) {
    state.learnedWords.push(clean);
  }
}

function recordMistake(qObj) {
  const key = qObj.id || qObj.promptEn;
  const existing = state.mistakes.find(m => m.key === key);
  if (existing) {
    existing.wrongCount = (existing.wrongCount || 1) + 1;
  } else {
    state.mistakes.unshift({
      key,
      promptEn: qObj.promptEn,
      promptZh: qObj.promptZh,
      passageEn: qObj.passageEn || "",
      options: qObj.options,
      answer: qObj.answer,
      explain: qObj.explain,
      vocabWord: qObj.vocabWord || ""
    });
  }
}

function removeMistake(key) {
  state.mistakes = state.mistakes.filter(m => m.key !== key);
}

function escapeHtml(str) {
  if (str === undefined || str === null) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapeJsStr(str) {
  return String(str || "").replace(/\\/g, "\\\\").replace(/'/g, "\\'").replace(/"/g, '\\"').replace(/\n/g, " ");
}

let toastTimer = null;
function showToast(message) {
  const el = document.getElementById("toast-msg");
  if (!el) return;
  el.textContent = message;
  el.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.add("hidden");
  }, 2700);
}

// ============================================================================
// 頂部狀態與導覽切換
// ============================================================================
function updateHeaderUI() {
  const { current } = getCurrentRank();
  document.getElementById("hdr-rank").textContent = `${current.badge} ${current.title}`;
  document.getElementById("hdr-silver").textContent = state.silver;
  document.getElementById("hdr-exp").textContent = state.exp;

  const badgeEl = document.getElementById("mistake-count-badge");
  if (badgeEl) {
    if (state.mistakes.length > 0) {
      badgeEl.textContent = state.mistakes.length;
      badgeEl.style.display = "inline-block";
    } else {
      badgeEl.style.display = "none";
    }
  }

  const speedBtn = document.getElementById("btn-tts-speed");
  if (speedBtn) {
    speedBtn.innerHTML = state.slowTts ? "🐢 慢速發音" : "🐇 自然語速";
  }

  const sfxBtn = document.getElementById("btn-sfx-toggle");
  if (sfxBtn) {
    sfxBtn.innerHTML = state.sfxOn ? "🔔 音效開" : "🔕 靜音";
  }
}

function switchTab(tabName) {
  SoundSystem.playClick();
  SoundSystem.stopSpeak();
  currentTab = tabName;
  activeCase = null;
  practiceMistakeMode = false;

  document.querySelectorAll(".nav-tab").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.tab === tabName);
  });

  renderMainView();
}

function renderMainView() {
  const container = document.getElementById("main-content");
  if (!container) return;

  if (currentTab === "cases") {
    if (activeCase) {
      renderCaseStage(container);
    } else {
      renderCasesHome(container);
    }
  } else if (currentTab === "hanlin") {
    renderHanlinTab(container);
  } else if (currentTab === "practice") {
    renderPracticeTab(container);
  } else if (currentTab === "notebook") {
    renderNotebookTab(container);
  } else if (currentTab === "herbs") {
    renderHerbsTab(container);
  } else if (currentTab === "characters") {
    renderCharactersTab(container);
  }
}

// ============================================================================
// 分頁 1：懸案卷宗總覽 (Cases Dashboard)
// ============================================================================
function renderCasesHome(container) {
  const { current, next } = getCurrentRank();
  const maomao = CHARACTERS[0];
  const progressPct = next
    ? Math.min(100, Math.round(((state.exp - current.minExp) / (next.minExp - current.minExp)) * 100))
    : 100;
  const accuracy = state.totalAnswered > 0
    ? Math.round((state.totalCorrect / state.totalAnswered) * 100)
    : 100;

  let html = `
    <section class="hero-banner">
      <div class="hero-avatar-wrap">
        ${renderAvatarHTML(maomao)}
      </div>
      <div class="hero-info">
        <h2 class="serif-title">${current.badge} 目前官階：${current.title} <span class="en-text" style="font-size:0.88rem;color:var(--jade);font-weight:600;">(${current.titleEn})</span></h2>
        <p>「這、這是罕見毒藥與英文線索的味道嗎？！✨」——跟著貓貓調查英文證物卷宗、在尚藥局煉製解藥，一步步晉升後宮首席藥師！</p>
        <div class="exp-bar-wrap">
          <div class="exp-track"><div class="exp-fill" style="width:${progressPct}%"></div></div>
          <span class="exp-label">${next ? `距離「${next.title}」還差 ${next.minExp - state.exp} 經驗` : "👑 已登頂傳說百草聖手！"}</span>
        </div>
      </div>
      <div class="hero-stats-box">
        <div class="mini-metric">
          <span class="num">${state.solvedCases.length} / ${MYSTERY_CASES.length}</span>
          <span class="lbl">已破奇案</span>
        </div>
        <div class="mini-metric">
          <span class="num">${state.learnedWords.length}</span>
          <span class="lbl">已掌握詞彙</span>
        </div>
        <div class="mini-metric">
          <span class="num">${accuracy}%</span>
          <span class="lbl">推理正確率</span>
        </div>
        <div class="mini-metric">
          <span class="num">${state.unlockedHerbs.length} / ${HERB_COMPENDIUM.length}</span>
          <span class="lbl">百草收集</span>
        </div>
      </div>
    </section>

    <div class="section-heading">
      <h3 class="serif-title">📜 後宮六大懸案卷宗 <span style="font-size:0.85rem;color:var(--text-muted);font-weight:400;">（對齊 108課綱【翰林版】B1 國一上 ～ B6 國三下）</span></h3>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button class="btn-gold" onclick="switchTab('hanlin')">📚 進入翰林 B1～B6 段考館</button>
        <button class="btn-secondary" onclick="switchTab('practice')">⚡ 百草自由刷題</button>
      </div>
    </div>

    <div class="cases-grid">
  `;

  MYSTERY_CASES.forEach(c => {
    const isSolved = state.solvedCases.includes(c.id);
    const rewardHerb = HERB_COMPENDIUM.find(h => h.id === c.rewards.herbId);
    html += `
      <article class="case-card ${isSolved ? "solved" : ""}">
        <div>
          <div class="case-top-tags">
            <span class="chapter-tag">${c.chapter}</span>
            <span class="grade-tag">${c.gradeLabel}</span>
            ${isSolved ? `<span class="solved-stamp">✅ 已結案</span>` : ""}
          </div>
          <h4 class="serif-title" style="margin-top:10px;">${escapeHtml(c.title)}</h4>
          <div class="en-sub en-text">${escapeHtml(c.titleEn)} ・ 📍${escapeHtml(c.location)}</div>
          <p class="summary">${escapeHtml(c.summary)}</p>
        </div>
        <div class="case-footer">
          <div class="reward-preview">
            🎁 賞銀 <strong>+${c.rewards.silver}</strong> ・ ${rewardHerb ? `${rewardHerb.icon} ${rewardHerb.nameZh}` : ""}
          </div>
          <button class="btn-primary" onclick="startCase('${c.id}')">
            ${isSolved ? "🔄 重溫辦案" : "🔍 開始調查"}
          </button>
        </div>
      </article>
    `;
  });

  html += `</div>`;
  container.innerHTML = html;
}

// ============================================================================
// 懸案舞台：三階段沉浸式破案 (Intro -> Stage 1 搜證 -> Stage 2 煉藥釜 -> Stage 3 結案)
// ============================================================================
function startCase(caseId) {
  SoundSystem.playClick();
  activeCase = MYSTERY_CASES.find(c => c.id === caseId);
  if (!activeCase) return;

  casePhase = "intro";
  dialogueIdx = 0;
  clueIdx = 0;
  clueAnswered = false;
  showScrollZh = false;
  showGaoshunHint = false;
  alchemySolved = false;
  renderMainView();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderCaseStage(container) {
  const step1Class = casePhase === "intro" || casePhase === "clues" ? "active" : "done";
  const step2Class = casePhase === "alchemy" ? "active" : (casePhase === "outro" ? "done" : "");
  const step3Class = casePhase === "outro" ? "active" : "";

  let html = `
    <div class="case-stage-shell">
      <div class="stage-topbar">
        <div>
          <span class="chapter-tag" style="margin-right:8px;">${activeCase.chapter}</span>
          <strong class="serif-title" style="font-size:1.15rem;color:var(--gold-light);">${escapeHtml(activeCase.title)}</strong>
        </div>
        <div class="stage-steps">
          <span class="step-dot ${step1Class}">① 現場英文搜證</span>
          <span class="step-dot ${step2Class}">② 尚藥局煉藥釜</span>
          <span class="step-dot ${step3Class}">③ 破案領賞</span>
        </div>
        <button class="btn-secondary" onclick="exitCase()">↩ 返回卷宗列表</button>
      </div>
  `;

  if (casePhase === "intro") {
    html += renderDialoguePhase(activeCase.introDialogue, "進入英文證物搜證 🔍");
  } else if (casePhase === "clues") {
    html += renderClueInvestigationPhase();
  } else if (casePhase === "alchemy") {
    html += renderAlchemyPhase();
  } else if (casePhase === "outro") {
    html += renderOutroPhase();
  }

  html += `</div>`;
  container.innerHTML = html;
}

function exitCase() {
  SoundSystem.playClick();
  SoundSystem.stopSpeak();
  activeCase = null;
  renderMainView();
}

function renderDialoguePhase(lines, finishBtnLabel) {
  const line = lines[dialogueIdx];
  const charObj = getCharacterBySpeaker(line.speaker);
  const isLast = dialogueIdx >= lines.length - 1;

  return `
    <div class="vn-dialogue-box">
      <div class="vn-avatar">${renderAvatarHTML(charObj)}</div>
      <div>
        <div class="vn-speaker-row">
          <span class="vn-speaker-name" style="background:${charObj.themeColor}">${escapeHtml(line.speaker)}</span>
          <span class="vn-mood">${escapeHtml(line.mood || "")}</span>
          <span style="font-size:0.78rem;color:var(--text-muted);margin-left:auto;">劇情對話 ${dialogueIdx + 1} / ${lines.length}</span>
        </div>
        <p class="vn-text">${escapeHtml(line.text)}</p>
      </div>
    </div>
    <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;">
      <button class="btn-secondary" onclick="skipIntroToClues()">⏭ 直接開始搜證</button>
      <button class="btn-gold" onclick="advanceDialogue()">
        ${isLast ? finishBtnLabel : "下一句對話 ▶"}
      </button>
    </div>
  `;
}

function advanceDialogue() {
  SoundSystem.playClick();
  if (casePhase === "intro") {
    if (dialogueIdx < activeCase.introDialogue.length - 1) {
      dialogueIdx++;
    } else {
      skipIntroToClues();
      return;
    }
  }
  renderMainView();
}

function skipIntroToClues() {
  SoundSystem.playClick();
  casePhase = "clues";
  clueIdx = 0;
  loadClueQuestion(0);
  renderMainView();
}

function loadClueQuestion(idx) {
  clueIdx = idx;
  clueAnswered = false;
  showGaoshunHint = false;
  currentPreparedQ = prepareShuffledQuestion(activeCase.clues[idx]);
}

function renderClueInvestigationPhase() {
  const scroll = activeCase.evidenceScroll;
  const q = currentPreparedQ;
  const letters = ["A", "B", "C", "D"];

  let kwHtml = scroll.keywords.map(kw =>
    `<button class="kw-chip en-text" onclick="speakAndToast('${escapeJsStr(kw.en)}', '${escapeJsStr(kw.zh)}')">🔊 <strong>${escapeHtml(kw.en)}</strong>：${escapeHtml(kw.zh)}</button>`
  ).join("");

  let optsHtml = q.shuffledOptions.map((opt, idx) => {
    let cls = "option-btn en-text";
    if (clueAnswered) {
      if (idx === q.shuffledAnswer) cls += " correct";
      else if (idx === q.userChoice) cls += " wrong";
    }
    return `
      <button class="${cls}" ${clueAnswered ? "disabled" : ""} onclick="answerCaseClue(${idx})">
        <span class="opt-letter">${letters[idx]}</span>
        <span>${escapeHtml(opt)}</span>
      </button>
    `;
  }).join("");

  return `
    <div class="parchment-scroll">
      <div class="scroll-header">
        <h4 class="serif-title">${escapeHtml(scroll.title)}</h4>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="tts-btn" style="background:#6b2437;color:#fff;border-color:#6b2437;" onclick="SoundSystem.speak('${escapeJsStr(scroll.textEn)}')">🔊 朗讀英文卷宗</button>
          <button class="kw-chip" onclick="toggleScrollTranslation()">${showScrollZh ? "🙈 隱藏中文翻譯" : "譯 查看中文對照"}</button>
        </div>
      </div>
      <p class="scroll-en en-text">${escapeHtml(scroll.textEn)}</p>
      ${showScrollZh ? `<div class="scroll-zh">💡 中文對照：${escapeHtml(scroll.textZh)}</div>` : ""}
      <div class="keyword-chips">${kwHtml}</div>
    </div>

    <div class="question-box">
      <div class="q-meta">
        <span class="q-type-badge">🔎 線索推理 ${clueIdx + 1} / ${activeCase.clues.length} ・ ${escapeHtml(q.type)}</span>
        <div style="display:flex;gap:8px;">
          <button class="tts-btn" onclick="SoundSystem.speak('${escapeJsStr(q.promptEn)}')">🔊 唸出題目</button>
          ${!clueAnswered ? `<button class="btn-secondary" style="padding:4px 11px;font-size:0.8rem;" onclick="revealGaoshunHint()">📋 高順提示</button>` : ""}
        </div>
      </div>

      <p class="q-prompt-en en-text">${escapeHtml(q.promptEn)}</p>
      <p class="q-prompt-zh">${escapeHtml(q.promptZh)}</p>

      ${showGaoshunHint ? `<div class="hint-banner">📋 ${escapeHtml(q.gaoshunHint)}</div>` : ""}

      <div class="options-list">${optsHtml}</div>

      ${clueAnswered ? `
        <div class="explain-box">
          <h5>${q.userChoice === q.shuffledAnswer ? "✨ 貓貓眼睛一亮：推理完全正確！" : "🐱 貓貓搖搖手指：別急，記住這個關鍵考點！"}</h5>
          <p>${escapeHtml(q.explain)}</p>
          <div style="margin-top:12px;display:flex;justify-content:flex-end;">
            <button class="btn-gold" onclick="nextCaseClue()">
              ${clueIdx < activeCase.clues.length - 1 ? "調查下一條線索 ▶" : "線索齊全！前往尚藥局煉藥釜 ⚗️"}
            </button>
          </div>
        </div>
      ` : ""}
    </div>
  `;
}

function speakAndToast(en, zh) {
  SoundSystem.speak(en);
  showToast(`🔊 ${en} — ${zh}`);
}

function toggleScrollTranslation() {
  SoundSystem.playClick();
  showScrollZh = !showScrollZh;
  renderMainView();
}

function revealGaoshunHint() {
  SoundSystem.playClick();
  showGaoshunHint = true;
  renderMainView();
}

function answerCaseClue(choiceIdx) {
  if (clueAnswered) return;
  clueAnswered = true;
  currentPreparedQ.userChoice = choiceIdx;
  state.totalAnswered++;

  const isCorrect = choiceIdx === currentPreparedQ.shuffledAnswer;
  if (isCorrect) {
    SoundSystem.playCorrect();
    state.totalCorrect++;
    state.exp += 12;
    state.silver += 8;
    markWordLearned(currentPreparedQ.vocabWord);
  } else {
    SoundSystem.playWrong();
    recordMistake({
      id: `${activeCase.id}_c${clueIdx}`,
      promptEn: currentPreparedQ.promptEn,
      promptZh: currentPreparedQ.promptZh,
      passageEn: activeCase.evidenceScroll.textEn,
      options: currentPreparedQ.options,
      answer: currentPreparedQ.answer,
      explain: currentPreparedQ.explain,
      vocabWord: currentPreparedQ.vocabWord
    });
  }

  // 自動唸出填入正確答案後的完整英文句，加深聽覺記憶！
  const completedSentence = currentPreparedQ.promptEn.replace(/_{2,}/g, currentPreparedQ.correctText);
  SoundSystem.speak(completedSentence);

  saveState();
  renderMainView();
}

function nextCaseClue() {
  SoundSystem.playClick();
  if (clueIdx < activeCase.clues.length - 1) {
    loadClueQuestion(clueIdx + 1);
    renderMainView();
  } else {
    initAlchemyPhase();
    renderMainView();
  }
}

// ============================================================================
// Stage 2: 尚藥局煉藥釜 (選對 3 味英文藥材 + 拼出核心英文單字)
// ============================================================================
function initAlchemyPhase() {
  casePhase = "alchemy";
  selectedHerbs = [];
  alchemySolved = false;

  const word = activeCase.alchemy.spellWord.toUpperCase();
  const chars = word.split("");
  // 打亂字母牌順序（確保不會剛好跟原字一模一樣）
  for (let i = chars.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  if (chars.join("") === word && chars.length > 1) {
    [chars[0], chars[chars.length - 1]] = [chars[chars.length - 1], chars[0]];
  }
  spellTiles = chars.map((ch, idx) => ({ char: ch, used: false, idx }));
  spellInput = [];
}

function renderAlchemyPhase() {
  const alch = activeCase.alchemy;
  const wordLen = alch.spellWord.length;

  const slotsHtml = [0, 1, 2].map(i => {
    const hid = selectedHerbs[i];
    const hObj = hid ? HERB_COMPENDIUM.find(h => h.id === hid) : null;
    return `<div class="c-slot ${hObj ? "filled" : ""}" title="${hObj ? hObj.nameZh : "空藥槽"}">${hObj ? hObj.icon : "＋"}</div>`;
  }).join("");

  const poolHtml = alch.poolIds.map(hid => {
    const hObj = HERB_COMPENDIUM.find(h => h.id === hid);
    if (!hObj) return "";
    const isSel = selectedHerbs.includes(hid);
    return `
      <button class="herb-pick-btn ${isSel ? "selected" : ""}" onclick="toggleAlchemyHerb('${hid}')">
        <span class="herb-icon-lg">${hObj.icon}</span>
        <div>
          <div class="en-text" style="font-weight:700;color:var(--gold-light);">${escapeHtml(hObj.nameEn)}</div>
          <div style="font-size:0.78rem;color:var(--text-muted);">${escapeHtml(hObj.nameZh)}</div>
        </div>
      </button>
    `;
  }).join("");

  const answerSlotsHtml = Array.from({ length: wordLen }).map((_, i) => {
    const item = spellInput[i];
    return `<button class="letter-slot en-text" onclick="removeSpellLetter(${i})" title="點擊退回字母">${item ? item.char : ""}</button>`;
  }).join("");

  const tilesHtml = spellTiles.map(tile => `
    <button class="letter-tile en-text" ${tile.used ? "disabled" : ""} onclick="tapSpellTile(${tile.idx})">
      ${tile.char}
    </button>
  `).join("");

  return `
    <div class="alchemy-layout">
      <div class="cauldron-card">
        <h4 class="serif-title" style="color:var(--gold-light);">⚗️ 尚藥局煉藥釜</h4>
        <p style="font-size:0.82rem;color:var(--text-muted);margin-top:4px;">已投入 ${selectedHerbs.length} / 3 味藥材</p>
        <div class="cauldron-pot">
          <div class="cauldron-liquid"></div>
          <span>${selectedHerbs.length === 3 ? "✨" : "🫧"}</span>
        </div>
        <div class="cauldron-slots">${slotsHtml}</div>
        <p style="font-size:0.8rem;color:var(--jade);margin-top:12px;">💡 支援點擊字母牌或直接用電腦鍵盤打字！</p>
      </div>

      <div>
        <h4 class="serif-title" style="font-size:1.15rem;color:var(--gold-light);margin-bottom:4px;">${escapeHtml(alch.title)}</h4>
        <p style="font-size:0.9rem;color:var(--text-muted);margin-bottom:10px;">${escapeHtml(alch.descZh)}</p>

        <div class="hint-banner" style="margin-bottom:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
            <strong>📜 英文處方箋 (Prescription Clues)：</strong>
            <button class="tts-btn" onclick="SoundSystem.speak('${escapeJsStr(alch.hintsEn.join(". "))}')">🔊 聽處方</button>
          </div>
          ${alch.hintsEn.map(h => `<div class="en-text" style="font-size:0.88rem;">• ${escapeHtml(h)}</div>`).join("")}
        </div>

        <div style="font-size:0.88rem;font-weight:700;color:#fff;">步驟一：點選投入 3 種符合英文處方的藥材</div>
        <div class="herb-select-grid">${poolHtml}</div>

        <div class="spell-zone">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
            <span style="font-size:0.9rem;font-weight:700;color:#fff;">步驟二：${escapeHtml(alch.spellHintZh)}</span>
            <div style="display:flex;gap:6px;">
              <button class="tts-btn" onclick="SoundSystem.speak('${escapeJsStr(alch.spellWord.toLowerCase())}')">🔊 聽單字發音</button>
              <button class="btn-secondary" style="padding:4px 10px;font-size:0.78rem;" onclick="clearSpellInput()">清空重拼</button>
            </div>
          </div>

          <div class="spell-answer-slots">${answerSlotsHtml}</div>
          <div class="letter-tiles-pool">${tilesHtml}</div>
        </div>

        <div style="margin-top:18px;display:flex;justify-content:flex-end;">
          <button class="btn-gold" onclick="submitAlchemyBrew()">🔥 點火開爐・煉製靈藥！</button>
        </div>
      </div>
    </div>
  `;
}

function toggleAlchemyHerb(herbId) {
  SoundSystem.playClick();
  const herb = HERB_COMPENDIUM.find(h => h.id === herbId);
  if (herb) SoundSystem.speak(herb.nameEn);

  if (selectedHerbs.includes(herbId)) {
    selectedHerbs = selectedHerbs.filter(id => id !== herbId);
  } else {
    if (selectedHerbs.length >= 3) {
      showToast("煉藥釜最多只能投入 3 種藥材喔！請先取消其中一種。");
      return;
    }
    selectedHerbs.push(herbId);
  }
  renderMainView();
}

function tapSpellTile(tileIdx) {
  const tile = spellTiles.find(t => t.idx === tileIdx);
  if (!tile || tile.used) return;
  SoundSystem.playClick();
  tile.used = true;
  spellInput.push({ char: tile.char, tileIdx: tile.idx });
  renderMainView();
}

function removeSpellLetter(slotIdx) {
  if (slotIdx < 0 || slotIdx >= spellInput.length) return;
  SoundSystem.playClick();
  const [removed] = spellInput.splice(slotIdx, 1);
  const tile = spellTiles.find(t => t.idx === removed.tileIdx);
  if (tile) tile.used = false;
  renderMainView();
}

function clearSpellInput() {
  SoundSystem.playClick();
  spellTiles.forEach(t => { t.used = false; });
  spellInput = [];
  renderMainView();
}

// 支援鍵盤直接打字拼藥方
document.addEventListener("keydown", e => {
  if (currentTab !== "cases" || !activeCase || casePhase !== "alchemy") return;
  if (e.key === "Backspace") {
    if (spellInput.length > 0) {
      e.preventDefault();
      removeSpellLetter(spellInput.length - 1);
    }
    return;
  }
  if (e.key === "Enter") {
    submitAlchemyBrew();
    return;
  }
  if (/^[a-zA-Z]$/.test(e.key)) {
    const upper = e.key.toUpperCase();
    const available = spellTiles.find(t => !t.used && t.char === upper);
    if (available) {
      tapSpellTile(available.idx);
    }
  }
});

function submitAlchemyBrew() {
  const alch = activeCase.alchemy;
  if (selectedHerbs.length < 3) {
    SoundSystem.playWrong();
    showToast("請先選滿 3 種處方藥材投入煉藥釜！");
    return;
  }

  const allHerbsMatch = alch.targetIds.every(id => selectedHerbs.includes(id));
  if (!allHerbsMatch) {
    SoundSystem.playWrong();
    showToast("藥材組合不太對喔！再看一次英文處方括號裡的提示吧！");
    return;
  }

  const userWord = spellInput.map(s => s.char).join("");
  if (userWord !== alch.spellWord.toUpperCase()) {
    SoundSystem.playWrong();
    SoundSystem.speak(alch.spellWord.toLowerCase());
    showToast("單字拼法還差一點點！已為妳播放發音，再試一次！");
    return;
  }

  // 煉藥大成功！
  SoundSystem.playBrew();
  SoundSystem.speak(alch.spellWord.toLowerCase());
  markWordLearned(alch.spellWord.toLowerCase());

  // 發放破案獎勵
  const isFirstClear = !state.solvedCases.includes(activeCase.id);
  if (isFirstClear) {
    state.solvedCases.push(activeCase.id);
    state.exp += activeCase.rewards.exp;
    state.silver += activeCase.rewards.silver;
  } else {
    state.exp += Math.round(activeCase.rewards.exp * 0.4);
    state.silver += Math.round(activeCase.rewards.silver * 0.4);
  }

  const rHerb = activeCase.rewards.herbId;
  if (rHerb) {
    if (!state.unlockedHerbs.includes(rHerb)) {
      state.unlockedHerbs.push(rHerb);
    }
    state.inventory[rHerb] = (state.inventory[rHerb] || 0) + 1;
  }

  casePhase = "outro";
  saveState();
  setTimeout(() => SoundSystem.playFanfare(), 350);
  renderMainView();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderOutroPhase() {
  const rewardHerb = HERB_COMPENDIUM.find(h => h.id === activeCase.rewards.herbId);
  const dialoguesHtml = activeCase.outroDialogue.map(line => {
    const charObj = getCharacterBySpeaker(line.speaker);
    return `
      <div class="vn-dialogue-box">
        <div class="vn-avatar">${renderAvatarHTML(charObj)}</div>
        <div>
          <div class="vn-speaker-row">
            <span class="vn-speaker-name" style="background:${charObj.themeColor}">${escapeHtml(line.speaker)}</span>
            <span class="vn-mood">${escapeHtml(line.mood || "")}</span>
          </div>
          <p class="vn-text">${escapeHtml(line.text)}</p>
        </div>
      </div>
    `;
  }).join("");

  return `
    <div style="text-align:center;padding:12px 0 18px;">
      <div style="font-size:2.4rem;">🎉⚗️✨</div>
      <h3 class="serif-title" style="font-size:1.5rem;color:var(--gold-light);margin:4px 0;">靈藥煉成・奇案圓滿偵破！</h3>
      <p style="color:var(--text-muted);font-size:0.92rem;">獲得破案賞賜：經驗值 <strong style="color:var(--gold-light);">+${activeCase.rewards.exp}</strong> ・ 賞銀 <strong style="color:var(--gold-light);">+${activeCase.rewards.silver}</strong> ${rewardHerb ? `・ 珍貴藥材 <strong>${rewardHerb.icon} ${rewardHerb.nameZh} (${rewardHerb.nameEn}) ×1</strong>` : ""}</p>
    </div>

    ${dialoguesHtml}

    <div style="display:flex;justify-content:center;gap:12px;margin-top:16px;flex-wrap:wrap;">
      <button class="btn-secondary" onclick="switchTab('characters')">💝 去把藥材送給角色提升好感</button>
      <button class="btn-gold" onclick="exitCase()">📜 繼續挑戰下一卷懸案</button>
    </div>
  `;
}

// ============================================================================
// 分頁 2：百草無盡試煉場 (自由切換國一～國三 & 單字/文法/閱讀/聽音辨字)
// ============================================================================
function buildDynamicVocabQuestions() {
  // 由 48 個核心單字自動生成「聽音辨義 / 例句選字」題目，擴充至 70+ 題豐富練習！
  return VOCAB_DICTIONARY.map(v => {
    const distractors = VOCAB_DICTIONARY
      .filter(other => other.id !== v.id && other.pos === v.pos)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    while (distractors.length < 3) {
      const rand = VOCAB_DICTIONARY[Math.floor(Math.random() * VOCAB_DICTIONARY.length)];
      if (rand.id !== v.id && !distractors.includes(rand)) distractors.push(rand);
    }

    const blankedSentence = v.exampleEn.replace(new RegExp(`\\b${v.word}(s|ed|ing)?\\b`, "i"), "______");
    return {
      id: `dyn_${v.id}`,
      grade: v.grade,
      type: "listening",
      speaker: "貓貓",
      listenWord: v.word,
      promptEn: blankedSentence !== v.exampleEn ? blankedSentence : `Which word means "${v.zh}"?`,
      promptZh: `【聽音與字彙】${v.exampleZh}（請選出「${v.zh}」的英文）`,
      options: [v.word, ...distractors.map(d => d.word)],
      answer: 0,
      vocabWord: v.word,
      explain: `【核心單字】${v.word} (${v.pos}) ${v.zh}。例句：${v.exampleEn}`
    };
  });
}

function pickNextPracticeQuestion() {
  practiceAnswered = false;

  if (practiceMistakeMode) {
    if (state.mistakes.length === 0) {
      practiceMistakeMode = false;
      showToast("🎉 太厲害了！錯題本已經全部清零！");
    } else {
      const rawM = state.mistakes[Math.floor(Math.random() * state.mistakes.length)];
      currentPracticeQ = prepareShuffledQuestion({
        ...rawM,
        id: rawM.key,
        type: "mistake",
        speaker: "貓貓"
      });
      return;
    }
  }

  const hanlinMapped = (typeof HANLIN_BOOKS !== "undefined" ? HANLIN_BOOKS : []).flatMap(b => {
    const g = (b.bookId === "B1" || b.bookId === "B2") ? 7 : (b.bookId === "B3" || b.bookId === "B4") ? 8 : 9;
    return b.questions.map(q => ({
      ...q,
      grade: g,
      type: "grammar",
      speaker: "高順"
    }));
  });

  let pool = [...PRACTICE_BANK, ...hanlinMapped, ...buildDynamicVocabQuestions()];
  if (practiceGradeFilter !== "all") {
    const g = Number(practiceGradeFilter);
    pool = pool.filter(q => q.grade === g);
  }
  if (practiceTypeFilter !== "all") {
    pool = pool.filter(q => q.type === practiceTypeFilter);
  }
  if (pool.length === 0) {
    pool = [...PRACTICE_BANK];
  }

  const chosen = pool[Math.floor(Math.random() * pool.length)];
  currentPracticeQ = prepareShuffledQuestion(chosen);

  if (currentPracticeQ.listenWord) {
    setTimeout(() => SoundSystem.speak(currentPracticeQ.listenWord), 200);
  }
}

function renderPracticeTab(container) {
  if (!currentPracticeQ) {
    pickNextPracticeQuestion();
  }

  const q = currentPracticeQ;
  const charObj = getCharacterBySpeaker(q.speaker || "貓貓");
  const letters = ["A", "B", "C", "D"];
  const typeNames = {
    vocab: "單字辨析",
    grammar: "會考文法",
    reading: "線索閱讀",
    listening: "聽音選字",
    mistake: "📓 錯題清零特訓"
  };

  let optsHtml = q.shuffledOptions.map((opt, idx) => {
    let cls = "option-btn en-text";
    if (practiceAnswered) {
      if (idx === q.shuffledAnswer) cls += " correct";
      else if (idx === q.userChoice) cls += " wrong";
    }
    return `
      <button class="${cls}" ${practiceAnswered ? "disabled" : ""} onclick="answerPracticeQ(${idx})">
        <span class="opt-letter">${letters[idx]}</span>
        <span>${escapeHtml(opt)}</span>
      </button>
    `;
  }).join("");

  container.innerHTML = `
    <div class="section-heading">
      <h3 class="serif-title">⚗️ 尚藥局・百草無盡試煉場 <span style="font-size:0.86rem;color:var(--jade);">🔥 目前連對：${practiceStreak} 題</span></h3>
      ${practiceMistakeMode
        ? `<button class="btn-secondary" onclick="exitMistakeMode()">↩ 結束錯題特訓（剩餘 ${state.mistakes.length} 題）</button>`
        : (state.mistakes.length > 0 ? `<button class="btn-gold" onclick="startMistakePractice()">⚔️ 挑戰錯題清零 (${state.mistakes.length})</button>` : "")}
    </div>

    ${!practiceMistakeMode ? `
      <div class="filter-bar">
        <div class="pill-group">
          <span style="font-size:0.82rem;color:var(--gold-light);align-self:center;margin-right:4px;">年級難度：</span>
          ${[
            ["all", "全部年級"],
            ["7", "國一基礎"],
            ["8", "國二進階"],
            ["9", "國三會考"]
          ].map(([val, lbl]) =>
            `<button class="filter-pill ${practiceGradeFilter === val ? "active" : ""}" onclick="setPracticeGrade('${val}')">${lbl}</button>`
          ).join("")}
        </div>
        <div class="pill-group">
          <span style="font-size:0.82rem;color:var(--gold-light);align-self:center;margin-right:4px;">題型：</span>
          ${[
            ["all", "綜合出題"],
            ["vocab", "單字"],
            ["grammar", "文法句型"],
            ["reading", "短篇閱讀"],
            ["listening", "聽音選字"]
          ].map(([val, lbl]) =>
            `<button class="filter-pill ${practiceTypeFilter === val ? "active" : ""}" onclick="setPracticeType('${val}')">${lbl}</button>`
          ).join("")}
        </div>
      </div>
    ` : ""}

    <div class="question-box">
      <div class="q-meta">
        <div style="display:flex;align-items:center;gap:10px;">
          <div style="width:40px;height:40px;border-radius:50%;overflow:hidden;border:1.5px solid var(--gold);">${renderAvatarHTML(charObj)}</div>
          <span class="q-type-badge">${typeNames[q.type] || "綜合試煉"} ${q.grade ? `・ 國${q.grade === 7 ? "一" : q.grade === 8 ? "二" : "三"}` : ""}</span>
        </div>
        <button class="tts-btn" onclick="SoundSystem.speak('${escapeJsStr(q.listenWord || q.passageEn || q.promptEn)}')">
          🔊 ${q.listenWord ? "再聽一次單字發音" : "朗讀英文"}
        </button>
      </div>

      ${q.passageEn ? `
        <div class="parchment-scroll" style="margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <strong style="color:#6b2437;font-size:0.9rem;">📜 英文短文線索：</strong>
            <button class="tts-btn" style="background:#6b2437;color:#fff;" onclick="SoundSystem.speak('${escapeJsStr(q.passageEn)}')">🔊 朗讀短文</button>
          </div>
          <p class="scroll-en en-text" style="margin-bottom:0;font-size:1rem;">${escapeHtml(q.passageEn)}</p>
        </div>
      ` : ""}

      <p class="q-prompt-en en-text">${escapeHtml(q.promptEn)}</p>
      <p class="q-prompt-zh">${escapeHtml(q.promptZh)}</p>

      <div class="options-list">${optsHtml}</div>

      ${practiceAnswered ? `
        <div class="explain-box">
          <h5>${q.userChoice === q.shuffledAnswer ? "🎉 答對了！賞銀 +12、藥師經驗 +15！" : "💡 記進貓貓的毒物筆記囉，看看解析吧："}</h5>
          <p>${escapeHtml(q.explain)}</p>
          <div style="margin-top:12px;display:flex;justify-content:flex-end;">
            <button class="btn-gold" onclick="nextPracticeQ()">下一題試煉 ▶</button>
          </div>
        </div>
      ` : ""}
    </div>
  `;
}

function setPracticeGrade(val) {
  SoundSystem.playClick();
  practiceGradeFilter = val;
  pickNextPracticeQuestion();
  renderMainView();
}

function setPracticeType(val) {
  SoundSystem.playClick();
  practiceTypeFilter = val;
  pickNextPracticeQuestion();
  renderMainView();
}

function answerPracticeQ(choiceIdx) {
  if (practiceAnswered) return;
  practiceAnswered = true;
  currentPracticeQ.userChoice = choiceIdx;
  state.totalAnswered++;

  const isCorrect = choiceIdx === currentPracticeQ.shuffledAnswer;
  if (isCorrect) {
    SoundSystem.playCorrect();
    state.totalCorrect++;
    practiceStreak++;
    state.silver += 12 + Math.min(15, practiceStreak * 2);
    state.exp += 15;
    markWordLearned(currentPracticeQ.vocabWord);

    if (practiceMistakeMode) {
      removeMistake(currentPracticeQ.key || currentPracticeQ.id);
      showToast("✨ 成功破解一道錯題！已從錯題本移除！");
    }
  } else {
    SoundSystem.playWrong();
    practiceStreak = 0;
    recordMistake(currentPracticeQ);
  }

  SoundSystem.speak(currentPracticeQ.correctText);
  saveState();
  renderMainView();
}

function nextPracticeQ() {
  SoundSystem.playClick();
  pickNextPracticeQuestion();
  renderMainView();
}

function startMistakePractice() {
  SoundSystem.playClick();
  if (state.mistakes.length === 0) {
    showToast("目前沒有錯題喔！");
    return;
  }
  currentTab = "practice";
  practiceMistakeMode = true;
  document.querySelectorAll(".nav-tab").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.tab === "practice");
  });
  pickNextPracticeQuestion();
  renderMainView();
}

function exitMistakeMode() {
  SoundSystem.playClick();
  practiceMistakeMode = false;
  pickNextPracticeQuestion();
  renderMainView();
}

// ============================================================================
// 分頁 3：毒物錯題本 & 國中核心單字圖鑑 (Mistake Notebook & Vocab Codex)
// ============================================================================
function renderNotebookTab(container) {
  let html = `
    <div class="filter-bar">
      <div class="pill-group">
        <button class="filter-pill ${notebookSubTab === "mistakes" ? "active" : ""}" onclick="setNotebookSub('mistakes')">
          📓 貓貓的毒物錯題本 (${state.mistakes.length})
        </button>
        <button class="filter-pill ${notebookSubTab === "dictionary" ? "active" : ""}" onclick="setNotebookSub('dictionary')">
          📖 國中會考核心單字寶典 (${VOCAB_DICTIONARY.length})
        </button>
      </div>
      ${notebookSubTab === "mistakes" && state.mistakes.length > 0 ? `
        <button class="btn-gold" onclick="startMistakePractice()">⚔️ 一鍵開始錯題清零特訓</button>
      ` : ""}
      ${notebookSubTab === "dictionary" ? `
        <div class="pill-group">
          ${[["all", "全部"], ["7", "國一"], ["8", "國二"], ["9", "國三會考"]].map(([g, lbl]) =>
            `<button class="filter-pill ${dictGradeFilter === g ? "active" : ""}" onclick="setDictGrade('${g}')">${lbl}</button>`
          ).join("")}
        </div>
      ` : ""}
    </div>
  `;

  if (notebookSubTab === "mistakes") {
    if (state.mistakes.length === 0) {
      html += `
        <div class="case-stage-shell" style="text-align:center;padding:42px 20px;">
          <div style="font-size:3rem;margin-bottom:10px;">🐱✨</div>
          <h4 class="serif-title" style="font-size:1.3rem;color:var(--gold-light);margin-bottom:6px;">太強了！目前毒物錯題本空空如也！</h4>
          <p style="color:var(--text-muted);margin-bottom:18px;">在「懸案調查」或「百草試煉場」答錯的題目會自動收錄在這裡，方便隨時複習考點。</p>
          <button class="btn-primary" onclick="switchTab('practice')">前往百草試煉場挑戰新題</button>
        </div>
      `;
    } else {
      html += `<div class="mistake-grid">`;
      state.mistakes.forEach(m => {
        const ansText = m.options[m.answer];
        html += `
          <div class="vocab-card">
            <div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                <span class="rarity-badge rarity-epic">正解：${escapeHtml(ansText)}</span>
                <button class="tts-btn" onclick="SoundSystem.speak('${escapeJsStr(m.promptEn.replace(/_{2,}/g, ansText))}')">🔊 聽完整句</button>
              </div>
              <p class="en-text" style="font-weight:700;color:#fff;margin-bottom:4px;">${escapeHtml(m.promptEn)}</p>
              <p style="font-size:0.84rem;color:var(--text-muted);margin-bottom:8px;">${escapeHtml(m.promptZh)}</p>
              <p class="word-ex">💡 ${escapeHtml(m.explain)}</p>
            </div>
            <button class="btn-secondary" style="font-size:0.78rem;padding:5px 10px;align-self:flex-end;" onclick="manualRemoveMistake('${escapeJsStr(m.key)}')">✓ 我已學會，移除此題</button>
          </div>
        `;
      });
      html += `</div>`;
    }
  } else {
    const filteredWords = dictGradeFilter === "all"
      ? VOCAB_DICTIONARY
      : VOCAB_DICTIONARY.filter(v => v.grade === Number(dictGradeFilter));

    html += `<div class="vocab-grid">`;
    filteredWords.forEach(v => {
      const learned = state.learnedWords.includes(v.word.toLowerCase());
      html += `
        <div class="vocab-card" style="${learned ? "border-color:rgba(62,207,142,0.55);" : ""}">
          <div>
            <div class="word-head">
              <div>
                <span class="word-en en-text">${escapeHtml(v.word)}</span>
                <span class="word-pos en-text">${escapeHtml(v.pos)}</span>
              </div>
              <button class="tts-btn" onclick="SoundSystem.speak('${escapeJsStr(v.word)}')">🔊 單字</button>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;margin:4px 0 6px;">
              <span class="word-zh">${escapeHtml(v.zh)}</span>
              <span class="grade-tag">國${v.grade === 7 ? "一" : v.grade === 8 ? "二" : "三"} ${learned ? "✓" : ""}</span>
            </div>
            <div class="word-ex">
              <div class="en-text" style="color:#e9f4ef;margin-bottom:3px;">"${escapeHtml(v.exampleEn)}"</div>
              <div>${escapeHtml(v.exampleZh)}</div>
            </div>
          </div>
          <button class="tts-btn" style="align-self:flex-start;" onclick="SoundSystem.speak('${escapeJsStr(v.exampleEn)}')">🔊 朗讀宮廷例句</button>
        </div>
      `;
    });
    html += `</div>`;
  }

  container.innerHTML = html;
}

function setNotebookSub(sub) {
  SoundSystem.playClick();
  notebookSubTab = sub;
  renderMainView();
}

function setDictGrade(g) {
  SoundSystem.playClick();
  dictGradeFilter = g;
  renderMainView();
}

function manualRemoveMistake(key) {
  SoundSystem.playClick();
  removeMistake(key);
  saveState();
  renderMainView();
}

// ============================================================================
// 分頁 4：百草藥典 & 尚藥局市集 (收集藥草、聽英文解說、用賞銀購買贈禮)
// ============================================================================
function renderHerbsTab(container) {
  const rarityLabel = {
    common: "常見良藥",
    rare: "宮廷上品",
    epic: "稀世珍藥",
    legendary: "傳說至寶"
  };

  let html = `
    <div class="section-heading">
      <h3 class="serif-title">🌿 百草藥典與尚藥局市集 <span style="font-size:0.86rem;color:var(--text-muted);font-weight:400;">（答題賺取賞銀，採買藥草與甜糕送給後宮夥伴！）</span></h3>
      <span class="stat-pill">💰 目前持有賞銀：<strong>${state.silver}</strong></span>
    </div>
    <div class="herbs-grid">
  `;

  HERB_COMPENDIUM.forEach(h => {
    const ownedCount = state.inventory[h.id] || 0;
    const unlocked = state.unlockedHerbs.includes(h.id) || ownedCount > 0;

    html += `
      <div class="herb-card">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <span class="rarity-badge rarity-${h.rarity}">${rarityLabel[h.rarity]}</span>
            <span style="font-size:0.82rem;color:var(--gold-light);">背包持有：<strong>${ownedCount}</strong></span>
          </div>
          <div style="display:flex;align-items:center;gap:12px;margin-bottom:8px;">
            <span style="font-size:2.3rem;">${h.icon}</span>
            <div>
              <h4 class="serif-title" style="color:#fff;font-size:1.1rem;">${escapeHtml(h.nameZh)}</h4>
              <div class="en-text" style="color:var(--jade);font-weight:700;font-size:0.9rem;">${escapeHtml(h.nameEn)}</div>
            </div>
            <button class="tts-btn" style="margin-left:auto;" onclick="SoundSystem.speak('${escapeJsStr(h.nameEn)}. ${escapeJsStr(h.descEn)}')">🔊</button>
          </div>
          <p class="en-text" style="font-size:0.86rem;color:#e6f2ed;margin-bottom:6px;">${escapeHtml(h.descEn)}</p>
          <p style="font-size:0.82rem;color:var(--text-muted);">${unlocked ? escapeHtml(h.descZh) : "🔒 偵破對應懸案或於市集採買即可解鎖貓貓的私房藥理筆記！"}</p>
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;padding-top:10px;border-top:1px dashed rgba(229,185,92,0.2);">
          <span style="font-size:0.82rem;color:var(--gold-light);">💝 好感 +${h.affinityPoints}</span>
          <button class="btn-primary" style="padding:6px 13px;font-size:0.84rem;" onclick="buyHerb('${h.id}')">
            💰 ${h.price} 賞銀採買
          </button>
        </div>
      </div>
    `;
  });

  html += `</div>`;
  container.innerHTML = html;
}

function buyHerb(herbId) {
  const herb = HERB_COMPENDIUM.find(h => h.id === herbId);
  if (!herb) return;
  if (state.silver < herb.price) {
    SoundSystem.playWrong();
    showToast(`賞銀不足喔！還差 ${herb.price - state.silver} 賞銀，去試煉場答幾題就能賺到囉！`);
    return;
  }
  SoundSystem.playCorrect();
  SoundSystem.speak(herb.nameEn);
  state.silver -= herb.price;
  state.inventory[herbId] = (state.inventory[herbId] || 0) + 1;
  if (!state.unlockedHerbs.includes(herbId)) {
    state.unlockedHerbs.push(herbId);
  }
  saveState();
  showToast(`✨ 成功採買 ${herb.icon} ${herb.nameZh} (${herb.nameEn}) ×1！`);
  renderMainView();
}

// ============================================================================
// 分頁 5：後宮人物錄 & 雙語羈絆番外小劇場
// ============================================================================
function renderCharactersTab(container) {
  let html = `
    <div class="section-heading">
      <h3 class="serif-title">💝 後宮人物錄與雙語番外小劇場 <span style="font-size:0.85rem;color:var(--text-muted);font-weight:400;">（贈送角色喜愛的藥草或點心，解鎖專屬搞笑雙語小劇場！）</span></h3>
    </div>
    <div class="characters-grid">
  `;

  CHARACTERS.forEach(c => {
    const aff = state.affinity[c.id] || 0;
    const pct = Math.min(100, aff);
    const favIcons = c.favHerbs.map(hid => {
      const h = HERB_COMPENDIUM.find(x => x.id === hid);
      return h ? `${h.icon}${h.nameZh}` : "";
    }).join("、");

    const storiesHtml = c.stories.map((st, sIdx) => {
      const unlocked = aff >= st.unlockAffinity;
      const storyKey = `${c.id}_${sIdx}`;
      const played = state.completedStories.includes(storyKey);
      return `
        <button class="story-btn" ${unlocked ? "" : "disabled"} onclick="openStoryModal('${c.id}', ${sIdx})">
          <span>${unlocked ? "🎭" : "🔒"} ${escapeHtml(st.title)}</span>
          <span style="font-size:0.76rem;color:${unlocked ? "var(--gold-light)" : "var(--text-muted)"};">
            ${unlocked ? (played ? "✅ 已讀（重溫）" : "✨ 點擊觀看") : `需好感 ${st.unlockAffinity}`}
          </span>
        </button>
      `;
    }).join("");

    html += `
      <div class="char-card">
        <div class="char-header">
          <div class="char-portrait">${renderAvatarHTML(c)}</div>
          <div style="flex:1;">
            <div style="display:flex;align-items:center;justify-content:space-between;">
              <h4 class="serif-title" style="font-size:1.2rem;color:var(--gold-light);">${escapeHtml(c.name)} <span class="en-text" style="font-size:0.85rem;color:var(--text-muted);">${escapeHtml(c.nameEn)}</span></h4>
              <button class="tts-btn" onclick="SoundSystem.speak('${escapeJsStr(c.quoteEn)}')">🔊 台詞</button>
            </div>
            <div style="font-size:0.8rem;color:var(--jade);margin-bottom:6px;">${escapeHtml(c.role)}</div>
            <div style="display:flex;justify-content:space-between;font-size:0.78rem;">
              <span>❤️ 羈絆好感度</span>
              <strong style="color:var(--gold-light);">${aff} / 100</strong>
            </div>
            <div class="affinity-bar"><div class="affinity-fill" style="width:${pct}%"></div></div>
          </div>
        </div>

        <div style="background:rgba(0,0,0,0.25);padding:10px 12px;border-radius:10px;font-size:0.85rem;">
          <div class="en-text" style="color:#fff;font-weight:600;">"${escapeHtml(c.quoteEn)}"</div>
          <div style="color:var(--text-muted);font-size:0.8rem;margin-top:2px;">${escapeHtml(c.quoteZh)}</div>
        </div>

        <p style="font-size:0.85rem;color:var(--text-muted);">${escapeHtml(c.bio)}</p>
        <div style="font-size:0.79rem;color:var(--gold-light);">⭐ 最愛贈禮（雙倍好感）：${favIcons}</div>

        <div class="story-unlock-list">${storiesHtml}</div>

        <button class="btn-primary" onclick="openGiftModal('${c.id}')">🎁 贈送藥草／點心提升好感</button>
      </div>
    `;
  });

  html += `</div>`;
  container.innerHTML = html;
}

function openGiftModal(charId) {
  SoundSystem.playClick();
  const c = CHARACTERS.find(x => x.id === charId);
  if (!c) return;

  const ownedHerbs = HERB_COMPENDIUM.filter(h => (state.inventory[h.id] || 0) > 0);
  const modal = document.getElementById("modal-overlay");
  const box = document.getElementById("modal-box");

  let itemsHtml = "";
  if (ownedHerbs.length === 0) {
    itemsHtml = `
      <div style="text-align:center;padding:20px 0;">
        <p style="color:var(--text-muted);margin-bottom:14px;">背包裡目前沒有藥材或點心喔！去破案或到「百草市集」用賞銀採買吧！</p>
        <button class="btn-gold" onclick="closeModal();switchTab('herbs');">前往百草市集採買</button>
      </div>
    `;
  } else {
    itemsHtml = `<div class="herb-select-grid">` + ownedHerbs.map(h => {
      const isFav = c.favHerbs.includes(h.id);
      const pts = isFav ? h.affinityPoints * 2 : h.affinityPoints;
      return `
        <button class="herb-pick-btn" onclick="giveGiftToChar('${c.id}', '${h.id}')">
          <span class="herb-icon-lg">${h.icon}</span>
          <div>
            <div style="font-weight:700;color:var(--gold-light);">${escapeHtml(h.nameZh)} ×${state.inventory[h.id]}</div>
            <div style="font-size:0.76rem;color:${isFav ? "#ff9bb3" : "var(--jade)"};">
              ${isFav ? `❤️ 最愛！好感 +${pts}` : `好感 +${pts}`}
            </div>
          </div>
        </button>
      `;
    }).join("") + `</div>`;
  }

  box.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
      <h3 class="serif-title" style="color:var(--gold-light);">🎁 選擇要送給「${escapeHtml(c.name)}」的禮物</h3>
      <button class="btn-secondary" onclick="closeModal()">✕ 關閉</button>
    </div>
    <p style="font-size:0.88rem;color:var(--text-muted);margin-bottom:10px;">目前好感度：<strong style="color:var(--gold-light);">${state.affinity[c.id] || 0}</strong> / 100</p>
    ${itemsHtml}
  `;

  modal.classList.remove("hidden");
}

function giveGiftToChar(charId, herbId) {
  const c = CHARACTERS.find(x => x.id === charId);
  const h = HERB_COMPENDIUM.find(x => x.id === herbId);
  if (!c || !h || (state.inventory[herbId] || 0) <= 0) return;

  const isFav = c.favHerbs.includes(herbId);
  const gain = isFav ? h.affinityPoints * 2 : h.affinityPoints;

  state.inventory[herbId]--;
  state.affinity[charId] = Math.min(150, (state.affinity[charId] || 0) + gain);
  SoundSystem.playBrew();
  SoundSystem.speak(h.nameEn);
  saveState();

  showToast(`${isFav ? "❤️ 雙倍驚喜！" : "✨"} 送出 ${h.nameZh}，${c.name}好感度 +${gain}！`);
  closeModal();
  renderMainView();
}

function openStoryModal(charId, storyIdx) {
  SoundSystem.playClick();
  const c = CHARACTERS.find(x => x.id === charId);
  if (!c || !c.stories[storyIdx]) return;
  const st = c.stories[storyIdx];
  const modal = document.getElementById("modal-overlay");
  const box = document.getElementById("modal-box");

  const linesHtml = st.lines.map(l => {
    const spChar = getCharacterBySpeaker(l.speaker);
    return `
      <div style="background:rgba(255,255,255,0.05);border:1px solid rgba(229,185,92,0.25);border-radius:12px;padding:12px 14px;margin-bottom:10px;">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:5px;">
          <span class="vn-speaker-name" style="background:${spChar.themeColor};font-size:0.8rem;">${escapeHtml(l.speaker)}</span>
          <button class="tts-btn" onclick="SoundSystem.speak('${escapeJsStr(l.en)}')">🔊 朗讀台詞</button>
        </div>
        <div class="en-text" style="font-weight:700;color:#fff;font-size:1rem;margin-bottom:3px;">${escapeHtml(l.en)}</div>
        <div style="font-size:0.86rem;color:var(--text-muted);">${escapeHtml(l.zh)}</div>
      </div>
    `;
  }).join("");

  const qPrep = prepareShuffledQuestion({
    options: st.quiz.options,
    answer: st.quiz.ans
  });
  window._activeStoryQuiz = { charId, storyIdx, qPrep, note: st.quiz.note };

  const quizOptsHtml = qPrep.shuffledOptions.map((opt, idx) => `
    <button class="option-btn" id="st-opt-${idx}" onclick="answerStoryQuiz(${idx})">
      <span class="opt-letter">${["A", "B", "C"][idx]}</span>
      <span>${escapeHtml(opt)}</span>
    </button>
  `).join("");

  box.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
      <h3 class="serif-title" style="color:var(--gold-light);">🎭 ${escapeHtml(c.name)}・${escapeHtml(st.title)}</h3>
      <button class="btn-secondary" onclick="closeModal()">✕ 關閉</button>
    </div>
    ${linesHtml}
    <div style="margin-top:16px;padding-top:14px;border-top:1px dashed rgba(229,185,92,0.3);">
      <div style="font-weight:700;color:var(--gold-light);margin-bottom:10px;">💡 貓貓隨堂小考驗：${escapeHtml(st.quiz.q)}</div>
      <div style="display:grid;gap:8px;">${quizOptsHtml}</div>
      <div id="story-quiz-feedback"></div>
    </div>
  `;

  modal.classList.remove("hidden");
}

function answerStoryQuiz(idx) {
  const ctx = window._activeStoryQuiz;
  if (!ctx || ctx.done) return;
  ctx.done = true;

  const isRight = idx === ctx.qPrep.shuffledAnswer;
  const btn = document.getElementById(`st-opt-${idx}`);
  const rightBtn = document.getElementById(`st-opt-${ctx.qPrep.shuffledAnswer}`);
  if (rightBtn) rightBtn.classList.add("correct");
  if (!isRight && btn) btn.classList.add("wrong");

  const storyKey = `${ctx.charId}_${ctx.storyIdx}`;
  let rewardText = "";
  if (!state.completedStories.includes(storyKey)) {
    state.completedStories.push(storyKey);
    state.exp += 25;
    state.silver += 20;
    saveState();
    rewardText = "（首次讀完小劇場：獲得 25 經驗 ＋ 20 賞銀！）";
  }

  if (isRight) SoundSystem.playCorrect();
  else SoundSystem.playWrong();

  const fb = document.getElementById("story-quiz-feedback");
  if (fb) {
    fb.innerHTML = `
      <div class="explain-box" style="margin-top:10px;">
        <h5>${isRight ? "✨ 答對囉！" : "🐱 正解在綠色選項喔！"} ${rewardText}</h5>
        <p>${escapeHtml(ctx.note)}</p>
      </div>
    `;
  }
  renderMainView();
}

function closeModal() {
  SoundSystem.stopSpeak();
  document.getElementById("modal-overlay").classList.add("hidden");
}

// ============================================================================
// 語速、音效與重置存檔控制
// ============================================================================
function toggleTtsSpeed() {
  state.slowTts = !state.slowTts;
  SoundSystem.setRate(state.slowTts ? 0.84 : 1.0);
  saveState();
  showToast(state.slowTts ? "🐢 已切換為「慢速清晰英語發音 (0.84x)」" : "🐇 已切換為「自然母語語速 (1.0x)」");
}

function toggleSfx() {
  state.sfxOn = !state.sfxOn;
  SoundSystem.setSfx(state.sfxOn);
  if (state.sfxOn) SoundSystem.playClick();
  saveState();
}

// ============================================================================
// 背景宮廷落花與藥草螢光微粒動畫 (Canvas)
// ============================================================================
function initPetalCanvas() {
  const canvas = document.getElementById("petal-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let w = (canvas.width = window.innerWidth);
  let h = (canvas.height = window.innerHeight);

  window.addEventListener("resize", () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  });

  const particles = Array.from({ length: 26 }).map(() => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: 2 + Math.random() * 3.5,
    vx: -0.35 + Math.random() * 0.7,
    vy: 0.3 + Math.random() * 0.65,
    isFirefly: Math.random() > 0.5,
    phase: Math.random() * Math.PI * 2
  }));

  function draw() {
    ctx.clearRect(0, 0, w, h);
    particles.forEach(p => {
      p.x += p.vx + Math.sin(p.phase) * 0.25;
      p.y += p.vy;
      p.phase += 0.02;

      if (p.y > h + 10) {
        p.y = -10;
        p.x = Math.random() * w;
      }
      if (p.x < -10) p.x = w + 10;
      if (p.x > w + 10) p.x = -10;

      ctx.beginPath();
      if (p.isFirefly) {
        const alpha = 0.22 + 0.25 * Math.sin(p.phase * 1.5);
        ctx.fillStyle = `rgba(110, 240, 194, ${alpha})`;
        ctx.arc(p.x, p.y, p.r * 0.85, 0, Math.PI * 2);
      } else {
        ctx.fillStyle = "rgba(242, 162, 184, 0.28)";
        ctx.ellipse(p.x, p.y, p.r * 1.3, p.r * 0.75, p.phase, 0, Math.PI * 2);
      }
      ctx.fill();
    });
    requestAnimationFrame(draw);
  }
  draw();
}

// ============================================================================
// 啟動初始化
// ============================================================================
window.addEventListener("DOMContentLoaded", () => {
  SoundSystem.setSfx(state.sfxOn);
  SoundSystem.setRate(state.slowTts ? 0.84 : 1.0);
  updateHeaderUI();
  renderMainView();
  initPetalCanvas();
});

// ============================================================================
// 分頁 2-A：108課綱【翰林版】B1～B6 段考御前試煉館
// ============================================================================
let hlSubMode = "overview"; // overview | exam | exam_result | spell
let hlExamQuestions = [];
let hlExamIdx = 0;
let hlExamScore = 0;
let hlExamAnswered = false;

let hlSpellWordObj = null;
let hlSpellTiles = [];
let hlSpellInput = [];

function getActiveHanlinBook() {
  const bid = state.hanlinBook || "B1";
  return HANLIN_BOOKS.find(b => b.bookId === bid) || HANLIN_BOOKS[0];
}

function selectHanlinBook(bookId) {
  SoundSystem.playClick();
  SoundSystem.stopSpeak();
  state.hanlinBook = bookId;
  hlSubMode = "overview";
  saveState();
  renderMainView();
}

function renderHanlinTab(container) {
  const activeBook = getActiveHanlinBook();

  // 頂部 B1～B6 六冊切換列
  const bookButtonsHtml = HANLIN_BOOKS.map(b => {
    const stars = state.hanlinStars[b.bookId] || 0;
    const starStr = "⭐".repeat(stars) + "☆".repeat(3 - stars);
    const isAct = b.bookId === activeBook.bookId;
    return `
      <button class="hl-book-btn ${isAct ? "active" : ""}" onclick="selectHanlinBook('${b.bookId}')">
        <div class="hl-book-top">
          <span>${b.bookId}</span>
          <span class="hl-stars" title="段考闖關最高星等">${starStr}</span>
        </div>
        <div style="font-size:0.8rem;">${escapeHtml(b.shortName)}</div>
      </button>
    `;
  }).join("");

  let bodyHtml = "";
  if (hlSubMode === "overview") {
    bodyHtml = renderHanlinOverview(activeBook);
  } else if (hlSubMode === "exam") {
    bodyHtml = renderHanlinExamQuestion(activeBook);
  } else if (hlSubMode === "exam_result") {
    bodyHtml = renderHanlinExamResult(activeBook);
  } else if (hlSubMode === "spell") {
    bodyHtml = renderHanlinSpellDrill(activeBook);
  }

  container.innerHTML = `
    <div class="section-heading">
      <h3 class="serif-title">📚 108課綱【翰林版】六冊段考御前試煉館 <span style="font-size:0.84rem;color:var(--text-muted);font-weight:400;">（點選女兒目前就讀的冊別，自動記憶進度！）</span></h3>
    </div>
    <div class="hanlin-book-bar">${bookButtonsHtml}</div>
    ${bodyHtml}
  `;
}

function renderHanlinOverview(book) {
  const stars = state.hanlinStars[book.bookId] || 0;
  const scrollsHtml = book.grammarScrolls.map(gs => `
    <div class="grammar-scroll-card">
      <div>
        <span class="gs-unit-tag">翰林 ${book.bookId} ・ ${escapeHtml(gs.unit)}</span>
        <h4 class="serif-title" style="color:#5c192b;font-size:1.05rem;margin-bottom:8px;">${escapeHtml(gs.topic)}</h4>
        <div class="gs-formula">${escapeHtml(gs.formula)}</div>
        <p class="gs-tip" style="margin-top:8px;">🐱 ${escapeHtml(gs.maomaoTip)}</p>
      </div>
      <div class="gs-example">
        <div>
          <div class="en-text" style="font-weight:700;color:#23180d;font-size:0.93rem;">"${escapeHtml(gs.exampleEn)}"</div>
          <div style="font-size:0.8rem;color:#664e32;">${escapeHtml(gs.exampleZh)}</div>
        </div>
        <button class="tts-btn" style="background:#6b2437;color:#fff;border-color:#6b2437;flex-shrink:0;" onclick="SoundSystem.speak('${escapeJsStr(gs.exampleEn)}')">🔊 例句</button>
      </div>
    </div>
  `).join("");

  const vocabHtml = book.vocab.map(v => {
    const learned = state.learnedWords.includes(v.word.toLowerCase());
    return `
      <div class="vocab-card" style="${learned ? "border-color:rgba(62,207,142,0.55);" : ""}">
        <div>
          <div class="word-head">
            <div>
              <span class="word-en en-text">${escapeHtml(v.word)}</span>
              <span class="word-pos en-text">${escapeHtml(v.pos)}</span>
            </div>
            <button class="tts-btn" onclick="SoundSystem.speak('${escapeJsStr(v.word)}')">🔊 發音</button>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin:4px 0 6px;">
            <span class="word-zh">${escapeHtml(v.zh)}</span>
            <span class="grade-tag">翰林 ${book.bookId} ${learned ? "✓" : ""}</span>
          </div>
          <div class="word-ex">
            <div class="en-text" style="color:#e9f4ef;margin-bottom:3px;">"${escapeHtml(v.exEn)}"</div>
            <div>${escapeHtml(v.exZh)}</div>
          </div>
        </div>
        <button class="tts-btn" style="align-self:flex-start;" onclick="SoundSystem.speak('${escapeJsStr(v.exEn)}')">🔊 朗讀例句</button>
      </div>
    `;
  }).join("");

  return `
    <div class="hl-hero-card">
      <div>
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:6px;flex-wrap:wrap;">
          <span class="chapter-tag">翰林版同步專區</span>
          <span style="color:var(--gold-light);font-size:0.88rem;">目前最高紀錄：${stars > 0 ? "⭐".repeat(stars) : "尚未挑戰段考"}</span>
        </div>
        <h3 class="serif-title" style="font-size:1.3rem;color:var(--gold-light);margin-bottom:4px;">${escapeHtml(book.title)}</h3>
        <p style="font-size:0.88rem;color:var(--text-muted);">段考核心範圍：${escapeHtml(book.subtitle)}</p>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;">
        <button class="btn-secondary" onclick="startHanlinSpell('${book.bookId}')">✍️ 本冊單字聽寫拼字</button>
        <button class="btn-gold" onclick="startHanlinExam('${book.bookId}')">⚔️ 開始本冊段考闖關（6題）</button>
      </div>
    </div>

    <div class="section-heading">
      <h4 class="serif-title" style="color:var(--gold-light);font-size:1.1rem;">📜 貓貓的翰林 ${book.bookId} 段考文法秘笈（考前必讀陷阱整理）</h4>
    </div>
    <div class="grammar-scrolls-grid">${scrollsHtml}</div>

    <div class="section-heading">
      <h4 class="serif-title" style="color:var(--gold-light);font-size:1.1rem;">📖 翰林 ${book.bookId} 必背高頻單字與宮廷例句</h4>
    </div>
    <div class="vocab-grid">${vocabHtml}</div>
  `;
}

// --- 翰林 6 題段考御前試煉 ---
function startHanlinExam(bookId) {
  SoundSystem.playClick();
  const book = HANLIN_BOOKS.find(b => b.bookId === bookId) || getActiveHanlinBook();
  hlExamQuestions = book.questions.map(q => prepareShuffledQuestion(q));
  hlExamIdx = 0;
  hlExamScore = 0;
  hlExamAnswered = false;
  hlSubMode = "exam";
  renderMainView();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderHanlinExamQuestion(book) {
  const q = hlExamQuestions[hlExamIdx];
  const letters = ["A", "B", "C", "D"];
  const optsHtml = q.shuffledOptions.map((opt, idx) => {
    let cls = "option-btn en-text";
    if (hlExamAnswered) {
      if (idx === q.shuffledAnswer) cls += " correct";
      else if (idx === q.userChoice) cls += " wrong";
    }
    return `
      <button class="${cls}" ${hlExamAnswered ? "disabled" : ""} onclick="answerHanlinExam(${idx})">
        <span class="opt-letter">${letters[idx]}</span>
        <span>${escapeHtml(opt)}</span>
      </button>
    `;
  }).join("");

  return `
    <div class="case-stage-shell">
      <div class="stage-topbar">
        <div>
          <span class="chapter-tag" style="margin-right:8px;">${escapeHtml(book.shortName)} 段考御前試煉</span>
          <strong style="color:var(--gold-light);">第 ${hlExamIdx + 1} / ${hlExamQuestions.length} 題 ・ 目前得分：${hlExamScore}</strong>
        </div>
        <button class="btn-secondary" onclick="hlSubMode='overview';renderMainView();">↩ 返回本冊秘笈</button>
      </div>

      <div class="question-box">
        <div class="q-meta">
          <span class="q-type-badge">📌 ${escapeHtml(q.unitTag)}</span>
          <button class="tts-btn" onclick="SoundSystem.speak('${escapeJsStr(q.promptEn)}')">🔊 朗讀考題</button>
        </div>
        <p class="q-prompt-en en-text">${escapeHtml(q.promptEn)}</p>
        <p class="q-prompt-zh">${escapeHtml(q.promptZh)}</p>
        <div class="options-list">${optsHtml}</div>

        ${hlExamAnswered ? `
          <div class="explain-box">
            <h5>${q.userChoice === q.shuffledAnswer ? "✨ 答對了！段考必拿分！" : "🐱 小心段考陷阱！已自動幫妳收進錯題本："}</h5>
            <p>${escapeHtml(q.explain)}</p>
            <div style="margin-top:12px;display:flex;justify-content:flex-end;">
              <button class="btn-gold" onclick="nextHanlinExamQ()">
                ${hlExamIdx < hlExamQuestions.length - 1 ? "下一道段考題 ▶" : "查看段考御賜評等 🏆"}
              </button>
            </div>
          </div>
        ` : ""}
      </div>
    </div>
  `;
}

function answerHanlinExam(choiceIdx) {
  if (hlExamAnswered) return;
  hlExamAnswered = true;
  const q = hlExamQuestions[hlExamIdx];
  q.userChoice = choiceIdx;
  state.totalAnswered++;

  const isRight = choiceIdx === q.shuffledAnswer;
  if (isRight) {
    SoundSystem.playCorrect();
    hlExamScore++;
    state.totalCorrect++;
    markWordLearned(q.vocabWord);
  } else {
    SoundSystem.playWrong();
    recordMistake(q);
  }

  const fullSentence = q.promptEn.replace(/_{2,}/g, q.correctText.replace(/×.*/, ""));
  SoundSystem.speak(fullSentence);
  saveState();
  renderMainView();
}

function nextHanlinExamQ() {
  SoundSystem.playClick();
  if (hlExamIdx < hlExamQuestions.length - 1) {
    hlExamIdx++;
    hlExamAnswered = false;
    renderMainView();
  } else {
    finishHanlinExam();
  }
}

function finishHanlinExam() {
  const book = getActiveHanlinBook();
  const total = hlExamQuestions.length;
  const stars = hlExamScore === total ? 3 : hlExamScore >= 4 ? 2 : hlExamScore >= 2 ? 1 : 0;

  const prevStars = state.hanlinStars[book.bookId] || 0;
  if (stars > prevStars) {
    state.hanlinStars[book.bookId] = stars;
  }

  const ratio = hlExamScore / total;
  const earnedExp = Math.round(book.bossReward.exp * (0.4 + 0.6 * ratio));
  const earnedSilver = Math.round(book.bossReward.silver * (0.4 + 0.6 * ratio));
  state.exp += earnedExp;
  state.silver += earnedSilver;
  window._lastHlReward = { stars, earnedExp, earnedSilver, total };

  saveState();
  SoundSystem.playFanfare();
  hlSubMode = "exam_result";
  renderMainView();
}

function renderHanlinExamResult(book) {
  const r = window._lastHlReward || { stars: 3, earnedExp: 100, earnedSilver: 80, total: 6 };
  const starDisplay = "⭐".repeat(r.stars) + "☆".repeat(3 - r.stars);
  const msg = r.stars === 3
    ? "御賜特優金印！壬氏大人與玉葉妃都為妳鼓掌，這冊段考穩拿高分啦！"
    : r.stars === 2
      ? "尚藥局優等印！表現很棒，答錯的題目已經收進「錯題本」，複習一下就能拿滿分三星！"
      : "貓貓鼓勵印！先看過本冊的 3 張「文法秘笈卡」，再來挑戰一次一定會突飛猛進！";

  return `
    <div class="case-stage-shell" style="text-align:center;padding:34px 20px;">
      <div style="font-size:2.6rem;margin-bottom:8px;">${starDisplay}</div>
      <h3 class="serif-title" style="font-size:1.5rem;color:var(--gold-light);margin-bottom:8px;">
        ${escapeHtml(book.shortName)} 段考結算：答對 ${hlExamScore} / ${r.total} 題
      </h3>
      <p style="color:var(--text-muted);max-width:540px;margin:0 auto 14px;">${msg}</p>
      <div class="stat-pill" style="margin-bottom:22px;font-size:0.95rem;">
        🎁 獲得經驗 <strong>+${r.earnedExp}</strong> ・ 賞銀 <strong>+${r.earnedSilver}</strong>
      </div>
      <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;">
        <button class="btn-secondary" onclick="hlSubMode='overview';renderMainView();">📜 溫習本冊文法秘笈</button>
        ${hlExamScore < r.total ? `<button class="btn-primary" onclick="switchTab('notebook')">📓 查看剛才的錯題解析</button>` : ""}
        <button class="btn-gold" onclick="startHanlinExam('${book.bookId}')">🔄 再挑戰一次拚三星</button>
      </div>
    </div>
  `;
}

// --- 翰林本冊單字聽寫拼字抽考 ---
function startHanlinSpell(bookId) {
  SoundSystem.playClick();
  const book = HANLIN_BOOKS.find(b => b.bookId === bookId) || getActiveHanlinBook();
  pickRandomHanlinSpellWord(book);
  hlSubMode = "spell";
  renderMainView();
}

function pickRandomHanlinSpellWord(book) {
  const chosen = book.vocab[Math.floor(Math.random() * book.vocab.length)];
  hlSpellWordObj = chosen;
  const upper = chosen.word.toUpperCase();
  const chars = upper.split("");
  for (let i = chars.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  if (chars.join("") === upper && chars.length > 1) {
    [chars[0], chars[chars.length - 1]] = [chars[chars.length - 1], chars[0]];
  }
  hlSpellTiles = chars.map((ch, idx) => ({ char: ch, used: false, idx }));
  hlSpellInput = [];
  setTimeout(() => SoundSystem.speak(chosen.word), 180);
}

function renderHanlinSpellDrill(book) {
  const v = hlSpellWordObj;
  const len = v.word.length;

  const slotsHtml = Array.from({ length: len }).map((_, i) => {
    const item = hlSpellInput[i];
    return `<button class="letter-slot en-text" onclick="removeHlSpellLetter(${i})">${item ? item.char : ""}</button>`;
  }).join("");

  const tilesHtml = hlSpellTiles.map(t => `
    <button class="letter-tile en-text" ${t.used ? "disabled" : ""} onclick="tapHlSpellTile(${t.idx})">${t.char}</button>
  `).join("");

  const maskedEx = v.exEn.replace(new RegExp(v.word, "ig"), "______");

  return `
    <div class="case-stage-shell">
      <div class="stage-topbar">
        <strong class="serif-title" style="color:var(--gold-light);font-size:1.12rem;">✍️ 翰林 ${book.bookId} 單字聽寫拼字特訓</strong>
        <button class="btn-secondary" onclick="hlSubMode='overview';renderMainView();">↩ 返回本冊秘笈</button>
      </div>

      <div class="question-box">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px;">
          <span class="q-type-badge">詞性：${escapeHtml(v.pos)} ・ 中文：${escapeHtml(v.zh)}</span>
          <div style="display:flex;gap:8px;">
            <button class="tts-btn" onclick="SoundSystem.speak('${escapeJsStr(v.word)}')">🔊 聽單字發音</button>
            <button class="btn-secondary" style="padding:4px 10px;font-size:0.8rem;" onclick="clearHlSpell()">清空重拼</button>
          </div>
        </div>

        <p class="q-prompt-en en-text">${escapeHtml(maskedEx)}</p>
        <p class="q-prompt-zh">${escapeHtml(v.exZh)}</p>

        <div class="spell-answer-slots">${slotsHtml}</div>
        <div class="letter-tiles-pool">${tilesHtml}</div>

        <div style="margin-top:18px;display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;">
          <button class="btn-secondary" onclick="pickRandomHanlinSpellWord(getActiveHanlinBook());renderMainView();">🎲 換下一個單字</button>
          <button class="btn-gold" onclick="checkHlSpell()">✨ 送出拼字檢查</button>
        </div>
      </div>
    </div>
  `;
}

function tapHlSpellTile(idx) {
  const tile = hlSpellTiles.find(t => t.idx === idx);
  if (!tile || tile.used) return;
  SoundSystem.playClick();
  tile.used = true;
  hlSpellInput.push({ char: tile.char, tileIdx: tile.idx });
  renderMainView();
}

function removeHlSpellLetter(slotIdx) {
  if (slotIdx < 0 || slotIdx >= hlSpellInput.length) return;
  SoundSystem.playClick();
  const [removed] = hlSpellInput.splice(slotIdx, 1);
  const tile = hlSpellTiles.find(t => t.idx === removed.tileIdx);
  if (tile) tile.used = false;
  renderMainView();
}

function clearHlSpell() {
  SoundSystem.playClick();
  hlSpellTiles.forEach(t => { t.used = false; });
  hlSpellInput = [];
  renderMainView();
}

function checkHlSpell() {
  if (!hlSpellWordObj) return;
  const userStr = hlSpellInput.map(x => x.char).join("");
  const target = hlSpellWordObj.word.toUpperCase();
  if (userStr !== target) {
    SoundSystem.playWrong();
    SoundSystem.speak(hlSpellWordObj.word);
    showToast("還差一點點喔！仔細聽發音再調整一下字母順序！");
    return;
  }
  SoundSystem.playCorrect();
  SoundSystem.speak(`${hlSpellWordObj.word}. ${hlSpellWordObj.exEn}`);
  markWordLearned(hlSpellWordObj.word);
  state.exp += 18;
  state.silver += 15;
  saveState();
  showToast(`🎉 拼字完全正確！${hlSpellWordObj.word} (${hlSpellWordObj.zh})！經驗 +18、賞銀 +15！`);
  setTimeout(() => {
    if (currentTab === "hanlin" && hlSubMode === "spell") {
      pickRandomHanlinSpellWord(getActiveHanlinBook());
      renderMainView();
    }
  }, 1100);
}

// 讓電腦鍵盤在「翰林單字拼字特訓」也能直接打字
document.addEventListener("keydown", e => {
  if (currentTab !== "hanlin" || hlSubMode !== "spell") return;
  if (e.key === "Backspace") {
    if (hlSpellInput.length > 0) {
      e.preventDefault();
      removeHlSpellLetter(hlSpellInput.length - 1);
    }
    return;
  }
  if (e.key === "Enter") {
    checkHlSpell();
    return;
  }
  if (/^[a-zA-Z]$/.test(e.key)) {
    const upper = e.key.toUpperCase();
    const avail = hlSpellTiles.find(t => !t.used && t.char === upper);
    if (avail) tapHlSpellTile(avail.idx);
  }
});
