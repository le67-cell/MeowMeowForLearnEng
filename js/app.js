// ============================================================================
// 藥師少女的英語獨語：後宮百草破案錄 — 核心遊戲引擎 (V2 全面強化版)
// ============================================================================

const SAVE_KEY = "maomao_english_chronicles_v1";

const DEFAULT_STATE = {
  exp: 0,
  silver: 80,
  gachaTickets: 1, // 新手先送 1 張免費尋寶券，讓孩子立刻體驗盲盒驚喜！
  gachaPitySr: 0,
  gachaPitySsr: 0,
  solvedCases: [],
  caseStars: {}, // { case_1: 3 }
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
  mistakes: [],
  totalAnswered: 0,
  totalCorrect: 0,
  bestCombo: 0,
  survivalBest: 0,
  matchWins: 0,
  unlockedCards: [],
  equippedFrame: "frame_jade",
  claimedAchievements: [],
  dailyDate: "",
  dailyQuests: [], // [{ id, progress, claimed }]
  customWords: [], // [{ word, zh }]
  hanlinBook: "B1",
  hanlinStars: {},
  sfxOn: true,
  bgmOn: false,
  slowTts: true
};

let state = loadState();
let currentTab = "cases";

// 懸案舞台暫存狀態
let activeCase = null;
let casePhase = "intro"; // intro | clues | alchemy | outro
let dialogueIdx = 0;
let clueIdx = 0;
let currentPreparedQ = null;
let clueAnswered = false;
let showScrollZh = false;
let showGaoshunHint = false;
let caseClueMistakes = 0;
let caseHintsUsed = 0;
let lastCaseResult = null;

// 煉藥釜暫存狀態
let selectedHerbs = [];
let spellTiles = [];
let spellInput = [];
let showAlchemyHintZh = false;
let alchemyBrewing = false;

// 百草試煉場暫存狀態
let practiceGradeFilter = "all"; // all | 7 | 8 | 9
let practiceBookFilter = "all";  // all | B1..B6
let practiceTypeFilter = "all";  // all | vocab | grammar | reading | listening
let practiceMistakeMode = false;
let practiceStreak = 0;
let practiceQueue = [];
let currentPracticeQ = null;
let practiceAnswered = false;
let showPracticeListenZh = false;
let lastPracticeSilverGain = 12;

// 翰林段考館暫存狀態
let hlSubMode = "overview"; // overview | exam | exam_result | spell
let hlExamScope = "all"; // all | 1 | 2 | 3
let hlExamQuestions = [];
let hlExamIdx = 0;
let hlExamScore = 0;
let hlExamAnswered = false;
let hlSpellSource = "book"; // book | custom
let hlSpellQueue = [];
let hlSpellWordObj = null;
let hlSpellTiles = [];
let hlSpellInput = [];
let hlSpellLocked = false;

// 單字與錯題本子分頁
let notebookSubTab = "mistakes"; // mistakes | dictionary | custom
let dictBookFilter = "all"; // all | B1..B6 | CUSTOM
let dictOnlyUnlearned = false;
let dictSearchQuery = "";

// 個人檔案／設定彈窗子分頁
let profileModalTab = "achievements"; // achievements | frames | save
let resetArmed = false;

// ============================================================================
// 存檔讀寫與每日宮廷密令初始化
// ============================================================================
function structuredCloneFallback(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function getLocalDateKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return ensureMobileState(ensureDailyQuests(structuredCloneFallback(DEFAULT_STATE)));
    const parsed = JSON.parse(raw);
    const merged = {
      ...structuredCloneFallback(DEFAULT_STATE),
      ...parsed,
      inventory: { ...DEFAULT_STATE.inventory, ...(parsed.inventory || {}) },
      affinity: { ...DEFAULT_STATE.affinity, ...(parsed.affinity || {}) },
      hanlinStars: { ...(parsed.hanlinStars || {}) },
      caseStars: { ...(parsed.caseStars || {}) }
    };
    // 相容舊存檔：把超過 100 的好感度修整回 100 上限
    Object.keys(merged.affinity).forEach(k => {
      merged.affinity[k] = Math.min(100, Math.max(0, Number(merged.affinity[k]) || 0));
    });
    return ensureMobileState(ensureDailyQuests(merged));
  } catch (_) {
    return ensureMobileState(ensureDailyQuests(structuredCloneFallback(DEFAULT_STATE)));
  }
}

function ensureDailyQuests(st) {
  const today = getLocalDateKey();
  if (st.dailyDate === today && Array.isArray(st.dailyQuests) && st.dailyQuests.length === 3) {
    return st;
  }
  // 依日期雜湊決定當日 3 項密令（穩定且每天換新）
  const seed = today.split("-").reduce((acc, s) => acc * 31 + Number(s), 7);
  const copy = DAILY_QUEST_TEMPLATES.slice();
  const picked = [];
  for (let i = 0; i < 3 && copy.length > 0; i++) {
    const idx = Math.abs(seed + i * 17) % copy.length;
    const tpl = copy.splice(idx, 1)[0];
    picked.push({ id: tpl.id, progress: 0, claimed: false });
  }
  st.dailyDate = today;
  st.dailyQuests = picked;
  return st;
}

function trackDailyProgress(metric, amount = 1) {
  ensureDailyQuests(state);
  let newlyReady = false;
  state.dailyQuests.forEach(dq => {
    if (dq.claimed) return;
    const tpl = DAILY_QUEST_TEMPLATES.find(t => t.id === dq.id);
    if (!tpl || tpl.metric !== metric) return;
    const before = dq.progress;
    dq.progress = Math.min(tpl.target, dq.progress + amount);
    if (before < tpl.target && dq.progress >= tpl.target) {
      newlyReady = true;
    }
  });
  if (newlyReady) {
    showToast("📅 今日宮廷密令達成！回首頁可領取賞銀與免費尋寶券！");
  }
}

function updateBestCombo(combo) {
  if (combo > (state.bestCombo || 0)) {
    state.bestCombo = combo;
  }
  if (combo >= 4) {
    trackDailyProgress("combo4", 1);
  }
}

function getClaimableAchievementsCount() {
  return ACHIEVEMENTS.filter(a => a.check(state) && !(state.claimedAchievements || []).includes(a.id)).length;
}

function saveState() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch (_) {}
  updateHeaderUI();
}

// ============================================================================
// 工具函式：安全遮罩正則、選項洗牌、單字彙整、轉義
// ============================================================================
function buildWordMaskRegex(word, matchPattern) {
  if (matchPattern) {
    return new RegExp(`\\b(?:${matchPattern})\\b`, "ig");
  }
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  // 若字尾是 e，支援去 e 加 ing/ed（如 make -> making, notice -> noticed）
  if (/e$/i.test(word) && word.length > 2) {
    const stem = escaped.slice(0, -1);
    return new RegExp(`\\b(?:${escaped}(?:s|d)?|${stem}(?:ing|ed))\\b`, "ig");
  }
  return new RegExp(`\\b${escaped}(?:s|es|ed|ing)?\\b`, "ig");
}

function getMergedVocabulary() {
  const map = new Map();
  VOCAB_DICTIONARY.forEach(v => {
    map.set(v.word.toLowerCase(), {
      word: v.word,
      pos: v.pos,
      zh: v.zh,
      book: v.book || (v.grade === 7 ? "B1" : v.grade === 8 ? "B3" : "B5"),
      grade: v.grade,
      exampleEn: v.exampleEn,
      exampleZh: v.exampleZh,
      matchPattern: v.matchPattern || "",
      isCustom: false
    });
  });

  HANLIN_BOOKS.forEach(b => {
    const grade = (b.bookId === "B1" || b.bookId === "B2") ? 7 : (b.bookId === "B3" || b.bookId === "B4") ? 8 : 9;
    b.vocab.forEach(v => {
      const k = v.word.toLowerCase();
      if (!map.has(k)) {
        map.set(k, {
          word: v.word,
          pos: v.pos,
          zh: v.zh,
          book: b.bookId,
          grade,
          exampleEn: v.exEn,
          exampleZh: v.exZh,
          matchPattern: v.matchPattern || "",
          isCustom: false
        });
      }
    });
  });

  (state.customWords || []).forEach(cw => {
    const k = cw.word.toLowerCase();
    map.set(k, {
      word: cw.word,
      pos: cw.pos || "自訂",
      zh: cw.zh,
      book: "CUSTOM",
      grade: 0,
      exampleEn: cw.exampleEn || `Practice this school exam word: ${cw.word}.`,
      exampleZh: cw.exampleZh || `學校段考自訂單字：${cw.zh}`,
      matchPattern: "",
      isCustom: true
    });
  });

  return Array.from(map.values());
}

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
  if (clean && !state.learnedWords.includes(clean)) {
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
      vocabWord: qObj.vocabWord || "",
      wrongCount: 1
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
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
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
  }, 2900);
}

// 統一事件代理：徹底取代 inline onclick 字串拼接，杜絕雙引號截斷與 XSS！
document.addEventListener("click", e => {
  const ttsEl = e.target.closest("[data-tts]");
  if (ttsEl) {
    e.stopPropagation();
    const text = ttsEl.getAttribute("data-tts");
    const toastNote = ttsEl.getAttribute("data-toast");
    const charId = ttsEl.getAttribute("data-tts-char") || "";
    SoundSystem.speak(text, { charId, triggerEl: ttsEl });
    if (toastNote) {
      showToast(`🔊 ${text} — ${toastNote}`);
    }
    return;
  }
});

// Esc 鍵關閉彈窗
document.addEventListener("keydown", e => {
  if (e.key === "Escape") {
    const modal = document.getElementById("modal-overlay");
    if (modal && !modal.classList.contains("hidden")) {
      closeModal();
    }
  }
});

// ============================================================================
// 頂部狀態與導覽切換（含辦案／段考中途防誤觸確認）
// ============================================================================
function updateHeaderUI() {
  const { current } = getCurrentRank();
  const rankEl = document.getElementById("hdr-rank");
  if (rankEl) rankEl.textContent = `${current.badge} ${current.title}`;
  const silverEl = document.getElementById("hdr-silver");
  if (silverEl) silverEl.textContent = state.silver;
  const expEl = document.getElementById("hdr-exp");
  if (expEl) expEl.textContent = state.exp;

  const badgeEl = document.getElementById("mistake-count-badge");
  if (badgeEl) {
    if (state.mistakes.length > 0) {
      badgeEl.textContent = state.mistakes.length;
      badgeEl.style.display = "inline-block";
    } else {
      badgeEl.style.display = "none";
    }
  }

  const achBadge = document.getElementById("ach-claim-badge");
  if (achBadge) {
    const cnt = getClaimableAchievementsCount();
    achBadge.textContent = cnt;
    achBadge.style.display = cnt > 0 ? "inline-block" : "none";
  }

  const speedBtn = document.getElementById("btn-tts-speed");
  if (speedBtn) speedBtn.innerHTML = state.slowTts ? "🐢 慢速" : "🐇 自然";

  const sfxBtn = document.getElementById("btn-sfx-toggle");
  if (sfxBtn) sfxBtn.innerHTML = state.sfxOn ? "🔔 音效" : "🔕 靜音";

  const bgmBtn = document.getElementById("btn-bgm-toggle");
  if (bgmBtn) bgmBtn.innerHTML = state.bgmOn ? "🎵 古箏開" : "🎵 古箏關";
}

function isMidSessionGuarded() {
  if (currentTab === "cases" && activeCase && casePhase !== "outro") return "目前正在進行懸案調查，離開將會重置本卷進度，確定要切換分頁嗎？";
  if (currentTab === "hanlin" && hlSubMode === "exam") return "目前正在進行翰林段考測驗，離開將會中斷本次計分，確定要切換分頁嗎？";
  if (currentTab === "arcade" && arcadeSubTab === "survival" && svRunning) return "60 秒御膳試毒生存戰正在計時中，確定要中途離開嗎？";
  if (currentTab === "arcade" && arcadeSubTab === "boss" && typeof bossState !== "undefined" && bossState === "fighting") return "正在進行毒理 BOSS 討伐戰，確定要中途撤退嗎？";
  return "";
}

function switchTab(tabName, force = false) {
  if (!force && tabName !== currentTab) {
    const warn = isMidSessionGuarded();
    if (warn) {
      openConfirmModal(warn, () => switchTab(tabName, true));
      return;
    }
  }

  SoundSystem.playClick();
  SoundSystem.stopSpeak();
  if (typeof stopArcadeTimers === "function") stopArcadeTimers();
  if (tabName !== "arcade" && typeof bossState !== "undefined" && bossState !== "select") {
    bossState = "select";
    bossActive = null;
  }
  FX.setFever(false);

  currentTab = tabName;
  activeCase = null;
  practiceMistakeMode = false;
  hlSubMode = "overview";

  document.querySelectorAll(".nav-tab").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.tab === tabName);
  });

  renderMainView();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function openCustomWordbookTab() {
  notebookSubTab = "custom";
  switchTab("notebook", true);
}

function renderMainView() {
  const container = document.getElementById("main-content");
  if (!container) return;

  if (currentTab === "cases") {
    if (activeCase) renderCaseStage(container);
    else renderCasesHome(container);
  } else if (currentTab === "hanlin") {
    renderHanlinTab(container);
  } else if (currentTab === "arcade") {
    renderArcadeTab(container);
  } else if (currentTab === "practice") {
    renderPracticeTab(container);
  } else if (currentTab === "notebook") {
    renderNotebookTab(container);
  } else if (currentTab === "characters") {
    renderCharactersAndHerbsTab(container);
  }
}

// ============================================================================
// 分頁 1：懸案卷宗總覽 ＋ 📅 每日宮廷密令
// ============================================================================
function goToDailyQuestTarget(questId) {
  switch (questId) {
    case "dq_answer":
      switchTab("practice", true);
      showToast("⚔️ 已前往練習競技場，答對 5 題即可完成今日試毒練習！");
      break;
    case "dq_survival":
      switchTab("arcade", true);
      if (typeof setArcadeSubTab === "function") setArcadeSubTab("survival");
      showToast("⚡ 已前往 60 秒御膳試毒生存戰！");
      break;
    case "dq_match":
      switchTab("arcade", true);
      if (typeof setArcadeSubTab === "function") setArcadeSubTab("match");
      showToast("🧩 已前往百草單字配對消消樂！");
      break;
    case "dq_spell": {
      const bookId = state.hanlinBook || "B1";
      switchTab("hanlin", true);
      startHanlinSpell(bookId, "book");
      showToast(`✍️ 已開啟翰林 ${bookId} 拼字特訓（點「返回秘笈」可切換冊別或自訂字表）！`);
      break;
    }
    case "dq_gacha":
      switchTab("arcade", true);
      if (typeof setArcadeSubTab === "function") setArcadeSubTab("gacha");
      showToast("🎲 已前往尚藥局神秘尋寶盲盒！");
      break;
    case "dq_combo":
      switchTab("arcade", true);
      if (typeof setArcadeSubTab === "function") setArcadeSubTab("boss");
      showToast("🔥 已前往頭目討伐戰（連擊達 Combo x4 即可達標）！");
      break;
    default:
      switchTab("arcade", true);
      break;
  }
}

function claimDailyQuest(questId) {
  const dq = (state.dailyQuests || []).find(q => q.id === questId);
  const tpl = DAILY_QUEST_TEMPLATES.find(t => t.id === questId);
  if (!dq || !tpl || dq.claimed || dq.progress < tpl.target) return;

  dq.claimed = true;
  state.silver += tpl.silver;
  state.gachaTickets = (state.gachaTickets || 0) + tpl.tickets;
  state.exp += 25;
  saveState();

  SoundSystem.playBrewJackpot();
  FX.burst(null, null, 28);
  FX.floatText(`🎁 +${tpl.silver}賞銀 +${tpl.tickets}🎟️`, "gold");
  showToast(`🎉 領取每日密令獎勵：賞銀 +${tpl.silver}、免費尋寶券 +${tpl.tickets}！`);
  renderMainView();
}

function renderCasesHome(container) {
  ensureDailyQuests(state);
  ensureMobileState(state);
  const { current, next } = getCurrentRank();
  const partner = getActivePartnerChar();
  const frameObj = AVATAR_FRAMES.find(f => f.id === state.equippedFrame) || AVATAR_FRAMES[0];
  const progressPct = next
    ? Math.min(100, Math.round(((state.exp - current.minExp) / (next.minExp - current.minExp)) * 100))
    : 100;
  const accuracy = state.totalAnswered > 0
    ? Math.round((state.totalCorrect / state.totalAnswered) * 100)
    : 100;

  const checkinReady = hasUnclaimedCheckinToday();
  const wheelReady = canSpinWheelToday();
  const wheelSpun = state.lastWheelDate === getLocalDateKey();
  const todayCnt = Math.min(3, state.todayCorrectCount || 0);
  const readyGardenCount = (state.gardenPlots || []).filter(p => p && getPlotProgress(p)?.ready).length;

  const dailyHtml = state.dailyQuests.map(dq => {
    const tpl = DAILY_QUEST_TEMPLATES.find(t => t.id === dq.id);
    if (!tpl) return "";
    const done = dq.progress >= tpl.target;
    const actionable = !dq.claimed && !done;
    const actionAttrs = actionable
      ? ` role="button" tabindex="0" title="點擊前往對應玩法" onclick="goToDailyQuestTarget('${dq.id}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();goToDailyQuestTarget('${dq.id}');}"`
      : "";
    return `
      <div class="daily-quest-item ${dq.claimed ? "claimed" : done ? "ready" : "actionable"}" data-quest-id="${dq.id}"${actionAttrs}>
        <div>
          <div style="font-weight:700;font-size:0.88rem;color:#fff;">${escapeHtml(tpl.title)}</div>
          <div style="font-size:0.78rem;color:var(--text-muted);">${escapeHtml(tpl.desc)}（${dq.progress}/${tpl.target}）</div>
        </div>
        <div class="dq-right-col">
          ${dq.claimed
            ? `<span style="font-size:0.78rem;color:var(--success);font-weight:700;">✅ 已領</span>`
            : done
              ? `<button class="btn-gold" style="padding:5px 11px;font-size:0.78rem;" onclick="claimDailyQuest('${dq.id}')">領 +${tpl.silver}銀 +${tpl.tickets}🎟️</button>`
              : `<span class="dq-reward-mini">+${tpl.silver}銀 +${tpl.tickets}🎟️</span><span class="dq-go-pill">前往 ➜</span>`}
        </div>
      </div>
    `;
  }).join("");

  let html = `
    <section class="hero-banner">
      <div class="hero-avatar-col">
        <div class="hero-avatar-wrap ${frameObj.cssClass}" onclick="pokePartnerCharacter()" title="戳一下跟${escapeHtml(partner.name)}互動！" style="cursor:pointer;">
          ${renderAvatarHTML(partner)}
        </div>
        <button class="poke-mini-btn" onclick="pokePartnerCharacter()">👆 戳${escapeHtml(partner.name)}</button>
      </div>
      <div class="hero-info">
        <h2 class="serif-title">${current.badge} 目前官階：${current.title} <span class="en-text" style="font-size:0.86rem;color:var(--jade);font-weight:600;">(${current.titleEn})</span></h2>
        ${partnerBubble ? `
          <div class="partner-bubble">
            <span class="vn-mood" style="margin-right:6px;">${escapeHtml(partner.name)}・${escapeHtml(partnerBubble.mood)}</span>
            <span class="en-text" style="color:#fff;font-weight:700;">"${escapeHtml(partnerBubble.en)}"</span>
            <div style="font-size:0.8rem;color:var(--text-muted);margin-top:2px;">${escapeHtml(partnerBubble.zh)}</div>
          </div>
        ` : `<p>「這、這是罕見毒藥與英文線索的味道嗎？！✨」——點左邊頭像可互動語音！破案、打 BOSS、種藥草、抽 SSR 護身符！</p>`}
        <div class="exp-bar-wrap">
          <div class="exp-track"><div class="exp-fill" style="width:${progressPct}%"></div></div>
          <span class="exp-label">${next ? `距「${next.title}」還差 ${next.minExp - state.exp} 經驗` : "👑 已登頂傳說牛黃大宗師！"}</span>
        </div>
      </div>
      <div class="hero-stats-box">
        <div class="mini-metric"><span class="num">${state.solvedCases.length}/${MYSTERY_CASES.length}</span><span class="lbl">已破奇案</span></div>
        <div class="mini-metric"><span class="num">${(state.defeatedBosses || []).length}/${BOSS_ROSTER.length}</span><span class="lbl">討伐BOSS</span></div>
        <div class="mini-metric"><span class="num">${accuracy}%</span><span class="lbl">正確率</span></div>
        <div class="mini-metric"><span class="num">${(state.unlockedCards || []).length}/${TREASURE_CARDS.length}</span><span class="lbl">閃卡圖鑑</span></div>
      </div>
    </section>

    <section class="mobile-ritual-strip">
      <button class="ritual-pill ${checkinReady ? "pulse-gold" : ""}" onclick="openCheckinModal()">
        <span class="ritual-title">${SvgArt.uiIcon("calendar")} 七日簽到</span>
        <small>${checkinReady ? "今日可領賞銀！" : `已連簽 ${state.checkinDayCount} 天`}</small>
      </button>
      <button class="ritual-pill ${wheelReady ? "pulse-jade" : ""}" onclick="openLuckyWheelModal()">
        <span class="ritual-title">${SvgArt.uiIcon("wheel")} 幸運轉盤</span>
        <small>${wheelSpun ? "今日已完成" : wheelReady ? "已解鎖・立即轉盤" : `答對 ${todayCnt}/3 題解鎖`}</small>
      </button>
      <button class="ritual-pill ${readyGardenCount > 0 ? "pulse-jade" : ""}" onclick="socialSubTab='garden';switchTab('characters', true);">
        <span class="ritual-title">${SvgArt.uiIcon("sprout")} 翡翠宮藥圃</span>
        <small>${readyGardenCount > 0 ? `${readyGardenCount} 盆已成熟可收成` : `持有靈露 ${state.dewDrops || 0}`}</small>
      </button>
      <button class="ritual-pill" onclick="arcadeSubTab='boss';switchTab('arcade', true);">
        <span class="ritual-title">${SvgArt.uiIcon("sword")} BOSS 討伐</span>
        <small>護身符出戰 ${(state.equippedCards || []).length}/3</small>
      </button>
      <button class="ritual-pill" onclick="openProfileModal('themes')">
        <span class="ritual-title">${SvgArt.uiIcon("mask")} 夥伴與換膚</span>
        <small>${escapeHtml((PALACE_THEMES.find(t=>t.id===state.activeTheme)||PALACE_THEMES[0]).name)}</small>
      </button>
    </section>

    <section class="daily-quest-bar">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:8px;">
        <h3 class="serif-title heading-with-icon" style="font-size:1.05rem;color:var(--gold-light);">${SvgArt.uiIcon("edict")} 今日宮廷密令（點擊直達完成領賞銀與尋寶券）</h3>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn-primary btn-nowrap" style="padding:5px 12px;font-size:0.82rem;" onclick="switchTab('arcade')">${SvgArt.uiIcon("lantern")} 趣玩挑戰館</button>
          <button class="btn-secondary btn-nowrap" style="padding:5px 12px;font-size:0.82rem;" onclick="openProfileModal('achievements')">${SvgArt.uiIcon("trophy")} 成就與存檔</button>
        </div>
      </div>
      <div class="daily-quests-grid">${dailyHtml}</div>
    </section>

    <div class="section-heading">
      <h3 class="serif-title heading-with-icon">${SvgArt.uiIcon("scroll")} 後宮六大懸案卷宗 <span style="font-size:0.84rem;color:var(--text-muted);font-weight:400;">（全對且無提示可獲 ⭐⭐⭐ 無傷神探印）</span></h3>
      <button class="btn-gold btn-nowrap" onclick="switchTab('hanlin')">${SvgArt.uiIcon("book")} 前往翰林 B1/B3 加厚段考館</button>
    </div>

    <div class="cases-grid">
  `;

  MYSTERY_CASES.forEach(c => {
    const isSolved = state.solvedCases.includes(c.id);
    const stars = (state.caseStars && state.caseStars[c.id]) || 0;
    const rewardHerb = HERB_COMPENDIUM.find(h => h.id === c.rewards.herbId);
    const leadChar = CHARACTERS.find(ch => ch.id === c.leadCharId) || CHARACTERS[0];
    const coverHtml = c.cover
      ? `
        <div class="case-cover-banner">
          <img src="${c.cover}" alt="${escapeHtml(c.title)}" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" />
          <div class="case-cover-crest" style="display:none;">
            <div class="case-crest-avatar">${renderAvatarHTML(leadChar)}</div>
            <div class="case-crest-meta">
              <span class="case-crest-loc">${escapeHtml(c.location)}</span>
              <span class="case-crest-lead">關鍵人物・${escapeHtml(leadChar.name)}</span>
            </div>
          </div>
          <span class="case-cover-seal">${c.chapter}</span>
        </div>
      `
      : `
        <div class="case-cover-banner">
          <div class="case-cover-crest">
            <div class="case-crest-avatar">${renderAvatarHTML(leadChar)}</div>
            <div class="case-crest-meta">
              <span class="case-crest-loc">${escapeHtml(c.location)}</span>
              <span class="case-crest-lead">關鍵人物・${escapeHtml(leadChar.name)}</span>
            </div>
          </div>
          <span class="case-cover-seal">${c.chapter}</span>
        </div>
      `;
    html += `
      <article class="case-card ${isSolved ? "solved" : ""}">
        <div>
          ${coverHtml}
          <div class="case-top-tags">
            <span class="chapter-tag">${c.chapter}</span>
            <span class="grade-tag">${c.gradeLabel}</span>
            ${isSolved ? `<span class="solved-stamp">${"⭐".repeat(stars || 1)} 已結案</span>` : ""}
          </div>
          <h4 class="serif-title" style="margin-top:10px;">${escapeHtml(c.title)}</h4>
          <div class="en-sub en-text">${escapeHtml(c.titleEn)}</div>
          <p class="summary">${escapeHtml(c.summary)}</p>
        </div>
        <div class="case-footer">
          <div class="reward-preview">
            🎁 賞銀 <strong>+${c.rewards.silver}</strong> ・ ${rewardHerb ? `${rewardHerb.icon} ${rewardHerb.nameZh}` : ""}
          </div>
          <button class="btn-primary btn-nowrap" onclick="startCase('${c.id}')">
            ${isSolved ? "🔄 重溫拚三星" : "🔍 開始調查"}
          </button>
        </div>
      </article>
    `;
  });

  html += `</div>`;
  container.innerHTML = html;
}

// ============================================================================
// 懸案舞台：三階段破案 (Intro -> Stage 1 搜證 -> Stage 2 動態煉藥釜 -> Stage 3 結案)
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
  caseClueMistakes = 0;
  caseHintsUsed = 0;
  lastCaseResult = null;
  alchemyBrewing = false;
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
        <button class="btn-secondary" onclick="requestExitCase()">↩ 返回卷宗列表</button>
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

function requestExitCase() {
  if (casePhase !== "outro") {
    openConfirmModal("目前正在進行懸案調查，返回將重置本卷進度，確定要離開嗎？", () => exitCase());
    return;
  }
  exitCase();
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

  const kwHtml = scroll.keywords.map(kw =>
    `<button class="kw-chip en-text" data-tts="${escapeHtml(kw.en)}" data-toast="${escapeHtml(kw.zh)}">🔊 <strong>${escapeHtml(kw.en)}</strong>：${escapeHtml(kw.zh)}</button>`
  ).join("");

  const optsHtml = q.shuffledOptions.map((opt, idx) => {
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
          <button class="tts-btn" style="background:#6b2437;color:#fff;border-color:#6b2437;" data-tts="${escapeHtml(scroll.textEn)}">🔊 朗讀英文卷宗</button>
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
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="tts-btn" data-tts="${escapeHtml(q.promptEn)}">🔊 唸出題目</button>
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

function toggleScrollTranslation() {
  SoundSystem.playClick();
  showScrollZh = !showScrollZh;
  renderMainView();
}

function revealGaoshunHint() {
  SoundSystem.playClick();
  if (!showGaoshunHint) {
    showGaoshunHint = true;
    caseHintsUsed++;
  }
  renderMainView();
}

function answerCaseClue(choiceIdx) {
  if (clueAnswered) return;
  clueAnswered = true;
  currentPreparedQ.userChoice = choiceIdx;
  state.totalAnswered++;

  const isCorrect = choiceIdx === currentPreparedQ.shuffledAnswer;
  if (isCorrect) {
    SoundSystem.playCorrect(clueIdx + 1);
    FX.burst(null, null, 18);
    FX.floatText("✨ 推理命中！+12經驗", "gold");
    state.totalCorrect++;
    state.exp += applyExpBonus(12);
    state.silver += applySilverBonus(8);
    markWordLearned(currentPreparedQ.vocabWord);
    trackDailyProgress("correct", 1);
    onCorrectEnglishAnswerHook();
  } else {
    caseClueMistakes++;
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

  SoundSystem.speak(SoundSystem.buildSpokenAnswer(currentPreparedQ));
  saveState();
  renderMainView();
  if (!isCorrect) FX.shake(".question-box");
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
// Stage 2: 尚藥局煉藥釜 (無劇透英文處方 + 動態變色與開爐異變演出)
// ============================================================================
function initAlchemyPhase() {
  casePhase = "alchemy";
  selectedHerbs = [];
  showAlchemyHintZh = false;
  alchemyBrewing = false;

  const word = activeCase.alchemy.spellWord.toUpperCase();
  const chars = word.split("");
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

  const liquidClass = alchemyBrewing
    ? "liquid-boiling"
    : selectedHerbs.length === 3 ? "liquid-ready" : selectedHerbs.length >= 1 ? "liquid-mixing" : "";

  const slotsHtml = [0, 1, 2].map(i => {
    const hid = selectedHerbs[i];
    const hObj = hid ? HERB_COMPENDIUM.find(h => h.id === hid) : null;
    return `<div class="c-slot ${hObj ? "filled" : ""}" title="${hObj ? escapeHtml(hObj.nameZh) : "空藥槽"}">${hObj ? hObj.icon : "＋"}</div>`;
  }).join("");

  const poolHtml = alch.poolIds.map(hid => {
    const hObj = HERB_COMPENDIUM.find(h => h.id === hid);
    if (!hObj) return "";
    const isSel = selectedHerbs.includes(hid);
    return `
      <button class="herb-pick-btn ${isSel ? "selected" : ""}" ${alchemyBrewing ? "disabled" : ""} onclick="toggleAlchemyHerb('${hid}')">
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
    return `<button class="letter-slot en-text" ${alchemyBrewing ? "disabled" : ""} onclick="removeSpellLetter(${i})" title="點擊退回字母">${item ? item.char : ""}</button>`;
  }).join("");

  const tilesHtml = spellTiles.map(tile => `
    <button class="letter-tile en-text" ${tile.used || alchemyBrewing ? "disabled" : ""} onclick="tapSpellTile(${tile.idx})">
      ${tile.char}
    </button>
  `).join("");

  return `
    <div class="alchemy-layout">
      <div class="cauldron-card">
        <h4 class="serif-title" style="color:var(--gold-light);">⚗️ 尚藥局煉藥釜</h4>
        <p style="font-size:0.82rem;color:var(--text-muted);margin-top:4px;">
          ${alchemyBrewing ? "🔥 爐火升溫・靈藥煉成中……" : `已投入 ${selectedHerbs.length} / 3 味藥材`}
        </p>
        ${SvgArt.cauldron(selectedHerbs.length, alchemyBrewing)}
        <div class="cauldron-slots">${slotsHtml}</div>
        <p style="font-size:0.78rem;color:var(--jade);margin-top:12px;">✨ 煉藥時有 25% 機率觸發「極品異變」額外獎金！</p>
      </div>

      <div>
        <h4 class="serif-title" style="font-size:1.15rem;color:var(--gold-light);margin-bottom:4px;">${escapeHtml(alch.title)}</h4>
        <p style="font-size:0.9rem;color:var(--text-muted);margin-bottom:10px;">${escapeHtml(alch.descZh)}</p>

        <div class="hint-banner" style="margin-bottom:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;flex-wrap:wrap;gap:6px;">
            <strong>📜 英文處方箋（請閱讀英文藥效選出對應 3 味藥材）：</strong>
            <div style="display:flex;gap:6px;">
              <button class="tts-btn" data-tts="${escapeHtml(alch.hintsEn.join(" "))}">🔊 聽處方</button>
              <button class="btn-secondary" style="padding:3px 9px;font-size:0.76rem;" onclick="toggleAlchemyHint()">
                ${showAlchemyHintZh ? "🙈 隱藏提示" : "🐱 貓貓藥理提示"}
              </button>
            </div>
          </div>
          ${alch.hintsEn.map(h => `<div class="en-text" style="font-size:0.88rem;margin-bottom:2px;">• ${escapeHtml(h)}</div>`).join("")}
          ${showAlchemyHintZh && alch.hintsZh ? `<div style="margin-top:8px;padding-top:6px;border-top:1px dashed rgba(91,180,229,0.4);color:var(--gold-light);font-size:0.84rem;">${escapeHtml(alch.hintsZh)}</div>` : ""}
        </div>

        <div style="font-size:0.88rem;font-weight:700;color:#fff;">步驟一：點選投入 3 種符合英文處方的藥材</div>
        <div class="herb-select-grid">${poolHtml}</div>

        <div class="spell-zone">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
            <span style="font-size:0.9rem;font-weight:700;color:#fff;">步驟二：${escapeHtml(alch.spellHintZh)}</span>
            <div style="display:flex;gap:6px;">
              <button class="tts-btn" data-tts="${escapeHtml(alch.spellWord.toLowerCase())}">🔊 聽單字發音</button>
              <button class="btn-secondary" style="padding:4px 10px;font-size:0.78rem;" ${alchemyBrewing ? "disabled" : ""} onclick="clearSpellInput()">清空重拼</button>
            </div>
          </div>
          <div class="spell-answer-slots">${answerSlotsHtml}</div>
          <div class="letter-tiles-pool">${tilesHtml}</div>
        </div>

        <div style="margin-top:18px;display:flex;justify-content:flex-end;">
          <button class="btn-gold" ${alchemyBrewing ? "disabled" : ""} onclick="submitAlchemyBrew()">
            ${alchemyBrewing ? "🔥 煉製中，請稍候……" : "🔥 點火開爐・煉製靈藥！"}
          </button>
        </div>
      </div>
    </div>
  `;
}

function toggleAlchemyHint() {
  SoundSystem.playClick();
  if (!showAlchemyHintZh) caseHintsUsed++;
  showAlchemyHintZh = !showAlchemyHintZh;
  renderMainView();
}

function toggleAlchemyHerb(herbId) {
  if (alchemyBrewing) return;
  const herb = HERB_COMPENDIUM.find(h => h.id === herbId);
  if (selectedHerbs.includes(herbId)) {
    SoundSystem.playClick();
    selectedHerbs = selectedHerbs.filter(id => id !== herbId);
  } else {
    if (selectedHerbs.length >= 3) {
      SoundSystem.playWrong();
      showToast("煉藥釜最多只能投入 3 種藥材！請先取消其中一種。");
      return;
    }
    SoundSystem.playHerbDrop();
    if (herb) SoundSystem.speak(herb.nameEn);
    selectedHerbs.push(herbId);
  }
  renderMainView();
}

function tapSpellTile(tileIdx) {
  if (alchemyBrewing) return;
  const tile = spellTiles.find(t => t.idx === tileIdx);
  if (!tile || tile.used) return;
  SoundSystem.playClick();
  tile.used = true;
  spellInput.push({ char: tile.char, tileIdx: tile.idx });
  renderMainView();
}

function removeSpellLetter(slotIdx) {
  if (alchemyBrewing || slotIdx < 0 || slotIdx >= spellInput.length) return;
  SoundSystem.playClick();
  const [removed] = spellInput.splice(slotIdx, 1);
  const tile = spellTiles.find(t => t.idx === removed.tileIdx);
  if (tile) tile.used = false;
  renderMainView();
}

function clearSpellInput() {
  if (alchemyBrewing) return;
  SoundSystem.playClick();
  spellTiles.forEach(t => { t.used = false; });
  spellInput = [];
  renderMainView();
}

document.addEventListener("keydown", e => {
  if (currentTab !== "cases" || !activeCase || casePhase !== "alchemy" || alchemyBrewing) return;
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
    if (available) tapSpellTile(available.idx);
  }
});

function submitAlchemyBrew() {
  if (alchemyBrewing) return;
  const alch = activeCase.alchemy;
  if (selectedHerbs.length < 3) {
    SoundSystem.playWrong();
    showToast("請先選滿 3 種處方藥材投入煉藥釜！");
    return;
  }

  const allHerbsMatch = alch.targetIds.every(id => selectedHerbs.includes(id));
  if (!allHerbsMatch) {
    SoundSystem.playWrong();
    FX.shake(".herb-select-grid");
    showToast("藥材組合不太對喔！可以點「🐱 貓貓藥理提示」再核對英文藥效！");
    return;
  }

  const userWord = spellInput.map(s => s.char).join("");
  if (userWord !== alch.spellWord.toUpperCase()) {
    SoundSystem.playWrong();
    SoundSystem.speak(alch.spellWord.toLowerCase());
    FX.shake(".spell-zone");
    showToast("單字拼法還差一點點！已播放發音，請再試一次！");
    return;
  }

  // 啟動 1.1 秒動態開爐煉藥演出！
  alchemyBrewing = true;
  SoundSystem.playBrewStart();
  renderMainView();

  setTimeout(() => {
    alchemyBrewing = false;
    markWordLearned(alch.spellWord.toLowerCase());

    const isFirstClear = !state.solvedCases.includes(activeCase.id);
    const stars = (caseClueMistakes === 0 && caseHintsUsed === 0) ? 3 : (caseClueMistakes <= 1 ? 2 : 1);
    const prevStars = (state.caseStars && state.caseStars[activeCase.id]) || 0;
    if (!state.caseStars) state.caseStars = {};
    if (stars > prevStars) state.caseStars[activeCase.id] = stars;

    // 25% 機率觸發「極品異變」額外獎金
    const isJackpot = Math.random() < 0.25;
    const baseExp = applyExpBonus(isFirstClear ? activeCase.rewards.exp : Math.round(activeCase.rewards.exp * 0.4));
    const baseSilver = applySilverBonus(isFirstClear ? activeCase.rewards.silver : Math.round(activeCase.rewards.silver * 0.4));
    const jackpotBonus = isJackpot ? 35 : 0;

    if (isFirstClear) state.solvedCases.push(activeCase.id);
    state.exp += baseExp;
    state.silver += baseSilver + jackpotBonus;

    // 珍稀藥材掉落：首通必掉，或重玩達成 3 星無傷才再掉 1 份（避免無腦洗無限牛黃）
    const rHerb = activeCase.rewards.herbId;
    let herbDropped = false;
    if (rHerb && (isFirstClear || stars === 3)) {
      if (!state.unlockedHerbs.includes(rHerb)) state.unlockedHerbs.push(rHerb);
      state.inventory[rHerb] = (state.inventory[rHerb] || 0) + 1;
      herbDropped = true;
    }

    lastCaseResult = {
      isFirstClear,
      stars,
      earnedExp: baseExp,
      earnedSilver: baseSilver + jackpotBonus,
      isJackpot,
      jackpotBonus,
      herbDropped
    };

    casePhase = "outro";
    saveState();

    if (isJackpot || stars === 3) {
      SoundSystem.playBrewJackpot();
      FX.fireworks();
      FX.showStamp(isJackpot ? "極品異變大成功！" : "無傷神探三星印", "⭐".repeat(stars));
    } else {
      SoundSystem.playBrew();
      FX.burst(null, null, 30);
      FX.showStamp("奇案圓滿偵破", "⭐".repeat(stars));
    }
    SoundSystem.speak(alch.spellWord.toLowerCase());
    renderMainView();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, 1100);
}

function renderOutroPhase() {
  const res = lastCaseResult || {
    isFirstClear: true, stars: 3, earnedExp: activeCase.rewards.exp,
    earnedSilver: activeCase.rewards.silver, isJackpot: false, jackpotBonus: 0, herbDropped: true
  };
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
      <div style="font-size:2.3rem;">${"⭐".repeat(res.stars)}${"☆".repeat(3 - res.stars)}</div>
      <h3 class="serif-title" style="font-size:1.5rem;color:var(--gold-light);margin:4px 0;">
        ${res.isJackpot ? "✨ 極品異變・靈藥超常煉成！" : "靈藥煉成・奇案圓滿偵破！"}
      </h3>
      <p style="color:var(--text-muted);font-size:0.9rem;">
        ${res.isFirstClear ? "【首次破案全額獎勵】" : "【重溫案件 40% 獎勵】"}
        經驗 <strong style="color:var(--gold-light);">+${res.earnedExp}</strong> ・
        賞銀 <strong style="color:var(--gold-light);">+${res.earnedSilver}</strong>${res.isJackpot ? `（含異變紅利 +${res.jackpotBonus}）` : ""}
        ${res.herbDropped && rewardHerb ? ` ・ 藥材 <strong>${rewardHerb.icon} ${rewardHerb.nameZh} ×1</strong>` : ""}
      </p>
      <p style="font-size:0.8rem;color:var(--jade);margin-top:4px;">
        本次表現：答錯 ${caseClueMistakes} 題、使用提示 ${caseHintsUsed} 次（0 錯且 0 提示可獲三星神探印！）
      </p>
    </div>

    ${dialoguesHtml}

    <div style="display:flex;justify-content:center;gap:12px;margin-top:16px;flex-wrap:wrap;">
      <button class="btn-secondary" onclick="switchTab('arcade', true)">🎲 用賞銀去抽尋寶盲盒</button>
      <button class="btn-secondary" onclick="switchTab('characters', true)">💝 把藥材送給角色</button>
      <button class="btn-gold" onclick="exitCase()">📜 返回懸案卷宗</button>
    </div>
  `;
}

// ============================================================================
// 分頁 2：108課綱【翰林版】B1～B6 段考御前試煉館（含一～三段考範圍切換）
// ============================================================================
function getActiveHanlinBook() {
  const bid = state.hanlinBook || "B1";
  return HANLIN_BOOKS.find(b => b.bookId === bid) || HANLIN_BOOKS[0];
}

function selectHanlinBook(bookId) {
  SoundSystem.playClick();
  SoundSystem.stopSpeak();
  state.hanlinBook = bookId;
  hlExamScope = "all";
  hlSubMode = "overview";
  saveState();
  renderMainView();
}

function setHanlinExamScope(scope) {
  SoundSystem.playClick();
  hlExamScope = scope;
  renderMainView();
}

function renderHanlinTab(container) {
  const activeBook = getActiveHanlinBook();

  const bookButtonsHtml = HANLIN_BOOKS.map(b => {
    const stars = state.hanlinStars[b.bookId] || 0;
    const starStr = "⭐".repeat(stars) + "☆".repeat(3 - stars);
    const isAct = b.bookId === activeBook.bookId;
    return `
      <button class="hl-book-btn ${isAct ? "active" : ""}" onclick="selectHanlinBook('${b.bookId}')">
        <div class="hl-book-top">
          <span>${b.bookId}</span>
          <span class="hl-stars">${starStr}</span>
        </div>
        <div style="font-size:0.78rem;">${escapeHtml(b.shortName)}</div>
      </button>
    `;
  }).join("");

  let bodyHtml = "";
  if (hlSubMode === "overview") bodyHtml = renderHanlinOverview(activeBook);
  else if (hlSubMode === "exam") bodyHtml = renderHanlinExamQuestion(activeBook);
  else if (hlSubMode === "exam_result") bodyHtml = renderHanlinExamResult(activeBook);
  else if (hlSubMode === "spell") bodyHtml = renderHanlinSpellDrill(activeBook);

  container.innerHTML = `
    <div class="section-heading">
      <h3 class="serif-title">📚 108課綱【翰林版】B1～B6 段考御前試煉館 <span style="font-size:0.84rem;color:var(--gold-light);font-weight:600;">（★ 國一 B1 與國二 B3 已特別加厚至 12 題＋14 詞！）</span></h3>
    </div>
    <div class="hanlin-book-bar">${bookButtonsHtml}</div>
    ${bodyHtml}
  `;
}

function renderHanlinOverview(book) {
  const stars = state.hanlinStars[book.bookId] || 0;
  const scopedQuestions = hlExamScope === "all"
    ? book.questions
    : book.questions.filter(q => String(q.exam) === hlExamScope);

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
        <button class="tts-btn" style="background:#6b2437;color:#fff;border-color:#6b2437;flex-shrink:0;" data-tts="${escapeHtml(gs.exampleEn)}">🔊 例句</button>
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
            <button class="tts-btn" data-tts="${escapeHtml(v.word)}">🔊 發音</button>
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
        <button class="tts-btn" style="align-self:flex-start;" data-tts="${escapeHtml(v.exEn)}">🔊 朗讀例句</button>
      </div>
    `;
  }).join("");

  return `
    <div class="hl-hero-card">
      <div style="flex:1;min-width:260px;">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:6px;flex-wrap:wrap;">
          <span class="chapter-tag">翰林版同步專區</span>
          <span style="color:var(--gold-light);font-size:0.88rem;">最高紀錄：${stars > 0 ? "⭐".repeat(stars) : "尚未挑戰段考"}</span>
        </div>
        <h3 class="serif-title" style="font-size:1.28rem;color:var(--gold-light);margin-bottom:4px;">${escapeHtml(book.title)}</h3>
        <p style="font-size:0.84rem;color:var(--text-muted);margin-bottom:10px;">${escapeHtml(book.subtitle)}</p>
        <div class="pill-group">
          ${[
            ["all", `全冊 (${book.questions.length}題)`],
            ["1", "第一次段考 (U1-U2)"],
            ["2", "第二次段考 (U3-U4)"],
            ["3", "第三次段考 (U5-U6)"]
          ].map(([k, lbl]) =>
            `<button class="filter-pill ${hlExamScope === k ? "active" : ""}" onclick="setHanlinExamScope('${k}')">${lbl}</button>`
          ).join("")}
        </div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button class="btn-secondary" onclick="startHanlinSpell('${book.bookId}', 'book')">✍️ 本冊單字聽寫拼字</button>
        <button class="btn-gold" onclick="startHanlinExam('${book.bookId}')">⚔️ 開始段考闖關（${scopedQuestions.length}題）</button>
      </div>
    </div>

    <div class="section-heading">
      <h4 class="serif-title" style="color:var(--gold-light);font-size:1.08rem;">📜 貓貓的翰林 ${book.bookId} 段考文法秘笈</h4>
    </div>
    <div class="grammar-scrolls-grid">${scrollsHtml}</div>

    <div class="section-heading">
      <h4 class="serif-title" style="color:var(--gold-light);font-size:1.08rem;">📖 翰林 ${book.bookId} 必背高頻單字（共 ${book.vocab.length} 詞）</h4>
      <button class="btn-secondary" style="font-size:0.82rem;" onclick="matchSource='${book.bookId}';arcadeSubTab='match';switchTab('arcade', true);initMatchWave();renderMainView();">🧩 用本冊單字玩消消樂</button>
    </div>
    <div class="vocab-grid">${vocabHtml}</div>
  `;
}

function startHanlinExam(bookId) {
  SoundSystem.playClick();
  const book = HANLIN_BOOKS.find(b => b.bookId === bookId) || getActiveHanlinBook();
  const sourceList = hlExamScope === "all"
    ? book.questions
    : book.questions.filter(q => String(q.exam) === hlExamScope);
  const picked = (sourceList.length > 0 ? sourceList : book.questions).slice();
  for (let i = picked.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [picked[i], picked[j]] = [picked[j], picked[i]];
  }

  hlExamQuestions = picked.map(q => prepareShuffledQuestion(q));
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
          <span class="chapter-tag" style="margin-right:8px;">${escapeHtml(book.shortName)} 段考試煉</span>
          <strong style="color:var(--gold-light);">第 ${hlExamIdx + 1} / ${hlExamQuestions.length} 題 ・ 得分：${hlExamScore}</strong>
        </div>
        <button class="btn-secondary" onclick="openConfirmModal('確定要中斷本次段考測驗嗎？', ()=>{hlSubMode='overview';renderMainView();})">↩ 返回秘笈</button>
      </div>

      <div class="question-box">
        <div class="q-meta">
          <span class="q-type-badge">📌 ${escapeHtml(q.unitTag)}</span>
          <button class="tts-btn" data-tts="${escapeHtml(q.promptEn)}">🔊 朗讀考題</button>
        </div>
        <p class="q-prompt-en en-text">${escapeHtml(q.promptEn)}</p>
        <p class="q-prompt-zh">${escapeHtml(q.promptZh)}</p>
        <div class="options-list">${optsHtml}</div>

        ${hlExamAnswered ? `
          <div class="explain-box">
            <h5>${q.userChoice === q.shuffledAnswer ? "✨ 答對了！段考穩拿分！" : "🐱 小心段考陷阱！已自動收進錯題本："}</h5>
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
    SoundSystem.playCorrect(hlExamScore + 1);
    FX.burst(null, null, 16);
    hlExamScore++;
    state.totalCorrect++;
    markWordLearned(q.vocabWord);
    trackDailyProgress("correct", 1);
    onCorrectEnglishAnswerHook();
  } else {
    SoundSystem.playWrong();
    recordMistake(q);
  }

  SoundSystem.speak(SoundSystem.buildSpokenAnswer(q));
  saveState();
  renderMainView();
  if (!isRight) FX.shake(".question-box");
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
  const ratio = total > 0 ? hlExamScore / total : 0;
  const stars = ratio >= 1 ? 3 : ratio >= 0.7 ? 2 : ratio >= 0.4 ? 1 : 0;

  if (hlExamScope === "all") {
    const prevStars = state.hanlinStars[book.bookId] || 0;
    if (stars > prevStars) state.hanlinStars[book.bookId] = stars;
  }

  const scaleFactor = hlExamScope === "all" ? 1 : 0.6;
  const earnedExp = applyExpBonus(Math.round(book.bossReward.exp * scaleFactor * (0.35 + 0.65 * ratio)));
  const earnedSilver = applySilverBonus(Math.round(book.bossReward.silver * scaleFactor * (0.35 + 0.65 * ratio)));
  state.exp += earnedExp;
  state.silver += earnedSilver;
  window._lastHlReward = { stars, earnedExp, earnedSilver, total };

  saveState();
  if (stars === 3) {
    FX.fireworks();
    FX.showStamp("段考三星狀元！", `${hlExamScore} / ${total}`);
  } else {
    SoundSystem.playFanfare();
    FX.showStamp("段考結算完成", "⭐".repeat(stars || 1));
  }
  hlSubMode = "exam_result";
  renderMainView();
}

function renderHanlinExamResult(book) {
  const r = window._lastHlReward || { stars: 3, earnedExp: 100, earnedSilver: 80, total: 6 };
  const starDisplay = "⭐".repeat(r.stars) + "☆".repeat(3 - r.stars);
  const msg = r.stars === 3
    ? "御賜特優金印！這組段考範圍全部秒殺，學校考試穩拿高分啦！"
    : r.stars === 2
      ? "尚藥局優等印！答錯的題目已收進錯題本，複習一下就能拚滿分三星！"
      : "貓貓鼓勵印！先看過本冊 3 張「文法秘笈卡」，再挑戰一次一定突飛猛進！";

  return `
    <div class="case-stage-shell" style="text-align:center;padding:34px 20px;">
      <div style="font-size:2.6rem;margin-bottom:8px;">${starDisplay}</div>
      <h3 class="serif-title" style="font-size:1.5rem;color:var(--gold-light);margin-bottom:8px;">
        ${escapeHtml(book.shortName)} 結算：答對 ${hlExamScore} / ${r.total} 題
      </h3>
      <p style="color:var(--text-muted);max-width:540px;margin:0 auto 14px;">${msg}</p>
      <div class="stat-pill" style="margin-bottom:22px;font-size:0.95rem;">
        🎁 獲得經驗 <strong>+${r.earnedExp}</strong> ・ 賞銀 <strong>+${r.earnedSilver}</strong>
      </div>
      <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;">
        <button class="btn-secondary" onclick="hlSubMode='overview';renderMainView();">📜 溫習本冊秘笈</button>
        ${hlExamScore < r.total ? `<button class="btn-primary" onclick="switchTab('notebook', true)">📓 查看錯題解析</button>` : ""}
        <button class="btn-gold" onclick="startHanlinExam('${book.bookId}')">🔄 再挑戰一次拚三星</button>
      </div>
    </div>
  `;
}

// --- 翰林／自訂單字聽寫拼字抽考（洗牌佇列不重複 ＋ 防連點洗分鎖） ---
function startHanlinSpell(bookId, source = "book") {
  SoundSystem.playClick();
  hlSpellSource = source;
  hlSpellQueue = [];
  hlSpellLocked = false;
  if (source === "book" && bookId) state.hanlinBook = bookId;
  pickNextHanlinSpellWord();
  hlSubMode = "spell";
  renderMainView();
}

function pickNextHanlinSpellWord() {
  hlSpellLocked = false;
  let sourceList = [];
  if (hlSpellSource === "custom") {
    sourceList = (state.customWords || [])
      .filter(w => /^[a-zA-Z]+$/.test(w.word))
      .map(w => ({
        word: w.word,
        pos: w.pos || "自訂",
        zh: w.zh,
        exEn: `Type the English word for "${w.zh}": ${w.word}.`,
        exZh: `【學校自訂單字】${w.zh}`
      }));
  }
  if (sourceList.length === 0) {
    hlSpellSource = "book";
    sourceList = getActiveHanlinBook().vocab.slice();
  }

  if (hlSpellQueue.length === 0) {
    hlSpellQueue = sourceList.slice().sort(() => Math.random() - 0.5);
    if (hlSpellWordObj && hlSpellQueue.length > 1 && hlSpellQueue[hlSpellQueue.length - 1].word === hlSpellWordObj.word) {
      [hlSpellQueue[0], hlSpellQueue[hlSpellQueue.length - 1]] = [hlSpellQueue[hlSpellQueue.length - 1], hlSpellQueue[0]];
    }
  }

  const chosen = hlSpellQueue.pop();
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
  SoundSystem.speak(chosen.word);
}

function renderHanlinSpellDrill(book) {
  const v = hlSpellWordObj;
  const len = v.word.length;

  const slotsHtml = Array.from({ length: len }).map((_, i) => {
    const item = hlSpellInput[i];
    return `<button class="letter-slot en-text" ${hlSpellLocked ? "disabled" : ""} onclick="removeHlSpellLetter(${i})">${item ? item.char : ""}</button>`;
  }).join("");

  const tilesHtml = hlSpellTiles.map(t => `
    <button class="letter-tile en-text" ${t.used || hlSpellLocked ? "disabled" : ""} onclick="tapHlSpellTile(${t.idx})">${t.char}</button>
  `).join("");

  const maskRe = buildWordMaskRegex(v.word, v.matchPattern);
  const maskedEx = v.exEn.replace(maskRe, "______");

  return `
    <div class="case-stage-shell">
      <div class="stage-topbar">
        <strong class="serif-title" style="color:var(--gold-light);font-size:1.12rem;">
          ✍️ ${hlSpellSource === "custom" ? "自訂段考單字本" : `翰林 ${book.bookId}`} 聽寫拼字特訓
        </strong>
        <button class="btn-secondary" onclick="hlSubMode='overview';renderMainView();">↩ 返回秘笈</button>
      </div>

      <div class="question-box">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px;">
          <span class="q-type-badge">詞性：${escapeHtml(v.pos)} ・ 中文：${escapeHtml(v.zh)}</span>
          <div style="display:flex;gap:8px;">
            <button class="tts-btn" data-tts="${escapeHtml(v.word)}">🔊 聽單字發音</button>
            <button class="btn-secondary" style="padding:4px 10px;font-size:0.8rem;" ${hlSpellLocked ? "disabled" : ""} onclick="clearHlSpell()">清空重拼</button>
          </div>
        </div>

        <p class="q-prompt-en en-text">${escapeHtml(maskedEx)}</p>
        <p class="q-prompt-zh">${escapeHtml(v.exZh)}</p>

        <div class="spell-answer-slots">${slotsHtml}</div>
        <div class="letter-tiles-pool">${tilesHtml}</div>

        <div style="margin-top:18px;display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;">
          <button class="btn-secondary" ${hlSpellLocked ? "disabled" : ""} onclick="pickNextHanlinSpellWord();renderMainView();">🎲 換下一個單字</button>
          <button class="btn-gold" ${hlSpellLocked ? "disabled" : ""} onclick="checkHlSpell()">
            ${hlSpellLocked ? "✨ 準備下一題……" : "✨ 送出拼字檢查"}
          </button>
        </div>
      </div>
    </div>
  `;
}

function tapHlSpellTile(idx) {
  if (hlSpellLocked) return;
  const tile = hlSpellTiles.find(t => t.idx === idx);
  if (!tile || tile.used) return;
  SoundSystem.playClick();
  tile.used = true;
  hlSpellInput.push({ char: tile.char, tileIdx: tile.idx });
  renderMainView();
}

function removeHlSpellLetter(slotIdx) {
  if (hlSpellLocked || slotIdx < 0 || slotIdx >= hlSpellInput.length) return;
  SoundSystem.playClick();
  const [removed] = hlSpellInput.splice(slotIdx, 1);
  const tile = hlSpellTiles.find(t => t.idx === removed.tileIdx);
  if (tile) tile.used = false;
  renderMainView();
}

function clearHlSpell() {
  if (hlSpellLocked) return;
  SoundSystem.playClick();
  hlSpellTiles.forEach(t => { t.used = false; });
  hlSpellInput = [];
  renderMainView();
}

function checkHlSpell() {
  if (hlSpellLocked || !hlSpellWordObj) return;
  const userStr = hlSpellInput.map(x => x.char).join("");
  const target = hlSpellWordObj.word.toUpperCase();
  if (userStr !== target) {
    SoundSystem.playWrong();
    SoundSystem.speak(hlSpellWordObj.word);
    FX.shake(".question-box");
    showToast("還差一點點喔！仔細聽發音再調整字母順序！");
    return;
  }

  hlSpellLocked = true; // 鎖定按鈕防止連點洗分！
  SoundSystem.playCorrect(3);
  FX.burst(null, null, 20);
  FX.floatText(`✨ ${hlSpellWordObj.word} +15賞銀！`, "gold");
  SoundSystem.speak(`${hlSpellWordObj.word}. ${hlSpellWordObj.exEn}`);
  markWordLearned(hlSpellWordObj.word);
  const spellExp = applyExpBonus(18);
  const spellSilver = applySilverBonus(15);
  state.exp += spellExp;
  state.silver += spellSilver;
  trackDailyProgress("spell", 1);
  trackDailyProgress("correct", 1);
  onCorrectEnglishAnswerHook();
  saveState();
  showToast(`🎉 拼字完全正確！${hlSpellWordObj.word} (${hlSpellWordObj.zh})！經驗 +${spellExp}、賞銀 +${spellSilver}！`);
  renderMainView();

  setTimeout(() => {
    if (currentTab === "hanlin" && hlSubMode === "spell") {
      pickNextHanlinSpellWord();
      renderMainView();
    }
  }, 1150);
}

document.addEventListener("keydown", e => {
  if (currentTab !== "hanlin" || hlSubMode !== "spell" || hlSpellLocked) return;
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

// ============================================================================
// 分頁 4：百草無盡試煉場（支援翰林 B1～B6 篩選、洗牌佇列防連抽、真聽力模式）
// ============================================================================
function buildDynamicVocabQuestions() {
  return VOCAB_DICTIONARY.map(v => {
    const distractors = VOCAB_DICTIONARY
      .filter(other => other.id !== v.id && other.pos === v.pos)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    while (distractors.length < 3) {
      const rand = VOCAB_DICTIONARY[Math.floor(Math.random() * VOCAB_DICTIONARY.length)];
      if (rand.id !== v.id && !distractors.includes(rand)) distractors.push(rand);
    }

    const maskRe = buildWordMaskRegex(v.word, v.matchPattern);
    const blankedSentence = v.exampleEn.replace(maskRe, "______");
    return {
      id: `dyn_${v.id}`,
      grade: v.grade,
      book: v.book || "B1",
      type: "listening",
      speaker: "貓貓",
      listenWord: v.word,
      promptEn: blankedSentence !== v.exampleEn ? blankedSentence : `Listen carefully and choose the correct word for: ${v.exampleEn}`,
      promptZh: `【中文提示】${v.exampleZh}（${v.zh}）`,
      options: [v.word, ...distractors.map(d => d.word)],
      answer: 0,
      vocabWord: v.word,
      explain: `【核心單字】${v.word} (${v.pos}) ${v.zh}。例句：${v.exampleEn}`
    };
  });
}

function getFilteredPracticePool() {
  const hanlinMapped = HANLIN_BOOKS.flatMap(b => {
    const g = (b.bookId === "B1" || b.bookId === "B2") ? 7 : (b.bookId === "B3" || b.bookId === "B4") ? 8 : 9;
    return b.questions.map(q => ({
      ...q,
      grade: g,
      book: b.bookId,
      type: "grammar",
      speaker: "高順"
    }));
  });

  let pool = [...PRACTICE_BANK, ...hanlinMapped, ...buildDynamicVocabQuestions()];
  if (practiceBookFilter !== "all") {
    pool = pool.filter(q => q.book === practiceBookFilter);
  } else if (practiceGradeFilter !== "all") {
    pool = pool.filter(q => q.grade === Number(practiceGradeFilter));
  }
  if (practiceTypeFilter !== "all") {
    pool = pool.filter(q => q.type === practiceTypeFilter);
  }
  return pool;
}

function pickNextPracticeQuestion() {
  practiceAnswered = false;
  showPracticeListenZh = false;

  if (practiceMistakeMode) {
    if (state.mistakes.length === 0) {
      practiceMistakeMode = false;
      showToast("🎉 太厲害了！錯題本已經全部清零！");
    } else {
      const candidates = state.mistakes.length > 1 && currentPracticeQ
        ? state.mistakes.filter(m => m.key !== currentPracticeQ.id)
        : state.mistakes;
      const rawM = candidates[Math.floor(Math.random() * candidates.length)];
      currentPracticeQ = prepareShuffledQuestion({
        ...rawM,
        id: rawM.key,
        type: "mistake",
        speaker: "貓貓"
      });
      return;
    }
  }

  if (practiceQueue.length === 0) {
    let pool = getFilteredPracticePool();
    if (pool.length === 0) {
      showToast("目前篩選條件組合無對應題目，已切換為綜合出題。");
      practiceBookFilter = "all";
      practiceGradeFilter = "all";
      practiceTypeFilter = "all";
      pool = getFilteredPracticePool();
    }
    practiceQueue = pool.slice().sort(() => Math.random() - 0.5);
    if (currentPracticeQ && practiceQueue.length > 1 && practiceQueue[practiceQueue.length - 1].id === currentPracticeQ.id) {
      [practiceQueue[0], practiceQueue[practiceQueue.length - 1]] = [practiceQueue[practiceQueue.length - 1], practiceQueue[0]];
    }
  }

  const chosen = practiceQueue.pop();
  currentPracticeQ = prepareShuffledQuestion(chosen);
  if (currentPracticeQ.listenWord) {
    SoundSystem.speak(currentPracticeQ.listenWord);
  }
}

function renderPracticeTab(container) {
  if (!currentPracticeQ) pickNextPracticeQuestion();

  const q = currentPracticeQ;
  const charObj = getCharacterBySpeaker(q.speaker || "貓貓");
  const letters = ["A", "B", "C", "D"];
  const typeNames = {
    vocab: "單字辨析",
    grammar: "會考文法",
    reading: "短篇閱讀",
    listening: "🎧 聽音辨字",
    mistake: "📓 錯題清零特訓"
  };

  const optsHtml = q.shuffledOptions.map((opt, idx) => {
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

  const isListeningMode = q.type === "listening";
  const feverTag = practiceStreak >= 3 ? `<span class="fever-badge">🔥 狂熱 COMBO x${practiceStreak}</span>` : `<span style="font-size:0.86rem;color:var(--jade);">🔥 連對：${practiceStreak} 題</span>`;

  container.innerHTML = `
    <div class="section-heading">
      <h3 class="serif-title">⚗️ 百草無盡試煉場 ${feverTag}</h3>
      ${practiceMistakeMode
        ? `<button class="btn-secondary" onclick="exitMistakeMode()">↩ 結束錯題特訓（剩 ${state.mistakes.length} 題）</button>`
        : (state.mistakes.length > 0 ? `<button class="btn-gold" onclick="startMistakePractice()">⚔️ 挑戰錯題清零 (${state.mistakes.length})</button>` : "")}
    </div>

    ${!practiceMistakeMode ? `
      <div class="filter-bar">
        <div class="pill-group">
          <span style="font-size:0.8rem;color:var(--gold-light);align-self:center;">翰林冊次：</span>
          ${[["all", "全部"], ["B1", "📘B1國一上"], ["B3", "📗B3國二上"], ["B2", "B2"], ["B4", "B4"], ["B5", "B5"], ["B6", "B6"]].map(([val, lbl]) =>
            `<button class="filter-pill ${practiceBookFilter === val ? "active" : ""}" onclick="setPracticeBook('${val}')">${lbl}</button>`
          ).join("")}
        </div>
        <div class="pill-group">
          <span style="font-size:0.8rem;color:var(--gold-light);align-self:center;">題型：</span>
          ${[["all", "綜合"], ["vocab", "單字"], ["grammar", "文法"], ["reading", "閱讀"], ["listening", "🎧聽音辨字"]].map(([val, lbl]) =>
            `<button class="filter-pill ${practiceTypeFilter === val ? "active" : ""}" onclick="setPracticeType('${val}')">${lbl}</button>`
          ).join("")}
        </div>
      </div>
    ` : ""}

    <div class="question-box">
      <div class="q-meta">
        <div style="display:flex;align-items:center;gap:10px;min-width:0;">
          <div class="q-speaker-avatar">${renderAvatarHTML(charObj)}</div>
          <div style="display:flex;flex-direction:column;gap:2px;">
            <span style="font-size:0.74rem;color:var(--gold-light);font-weight:700;">${escapeHtml(charObj.name)}出題</span>
            <span class="q-type-badge">${typeNames[q.type] || "綜合試煉"} ${q.book ? `・ 翰林 ${q.book}` : ""}</span>
          </div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="tts-btn" data-tts="${escapeHtml(q.listenWord || q.passageEn || q.promptEn)}">
            🔊 ${q.listenWord ? "播放單字發音" : "朗讀英文"}
          </button>
          ${isListeningMode && !practiceAnswered ? `
            <button class="btn-secondary" style="padding:4px 10px;font-size:0.78rem;" onclick="togglePracticeListenZh()">
              ${showPracticeListenZh ? "🙈 隱藏中文" : "💡 偷看中文提示"}
            </button>
          ` : ""}
        </div>
      </div>

      ${q.passageEn ? `
        <div class="parchment-scroll" style="margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <strong style="color:#6b2437;font-size:0.9rem;">📜 英文短文線索：</strong>
            <button class="tts-btn" style="background:#6b2437;color:#fff;" data-tts="${escapeHtml(q.passageEn)}">🔊 朗讀短文</button>
          </div>
          <p class="scroll-en en-text" style="margin-bottom:0;font-size:1rem;">${escapeHtml(q.passageEn)}</p>
        </div>
      ` : ""}

      <p class="q-prompt-en en-text">${escapeHtml(q.promptEn)}</p>
      ${(!isListeningMode || showPracticeListenZh || practiceAnswered)
        ? `<p class="q-prompt-zh">${escapeHtml(q.promptZh)}</p>`
        : `<p class="q-prompt-zh" style="color:var(--jade);">🎧 聽力挑戰模式：請先點上方「播放單字發音」聽音選字（卡關可點「偷看中文提示」）</p>`}

      <div class="options-list">${optsHtml}</div>

      ${practiceAnswered ? `
        <div class="explain-box">
          <h5>${q.userChoice === q.shuffledAnswer
            ? `🎉 答對了！賞銀 +${lastPracticeSilverGain}${practiceStreak >= 2 ? `（含 ${practiceStreak} 連擊加成！）` : ""}、藥師經驗 +15！`
            : "💡 已收進貓貓的毒物錯題本，看看解析吧："}</h5>
          <p>${escapeHtml(q.explain)}</p>
          <div style="margin-top:12px;display:flex;justify-content:flex-end;">
            <button class="btn-gold" onclick="nextPracticeQ()">下一題試煉 ▶</button>
          </div>
        </div>
      ` : ""}
    </div>
  `;
}

function setPracticeBook(val) {
  SoundSystem.playClick();
  practiceBookFilter = val;
  practiceGradeFilter = "all";
  practiceQueue = [];
  pickNextPracticeQuestion();
  renderMainView();
}

function setPracticeType(val) {
  SoundSystem.playClick();
  practiceTypeFilter = val;
  practiceQueue = [];
  pickNextPracticeQuestion();
  renderMainView();
}

function togglePracticeListenZh() {
  SoundSystem.playClick();
  showPracticeListenZh = !showPracticeListenZh;
  renderMainView();
}

function answerPracticeQ(choiceIdx) {
  if (practiceAnswered) return;
  practiceAnswered = true;
  currentPracticeQ.userChoice = choiceIdx;
  state.totalAnswered++;

  const isCorrect = choiceIdx === currentPracticeQ.shuffledAnswer;
  if (isCorrect) {
    state.totalCorrect++;
    practiceStreak++;
    updateBestCombo(practiceStreak);
    trackDailyProgress("correct", 1);
    onCorrectEnglishAnswerHook();

    lastPracticeSilverGain = applySilverBonus(12 + Math.min(16, practiceStreak * 2));
    state.silver += lastPracticeSilverGain;
    state.exp += applyExpBonus(15);
    markWordLearned(currentPracticeQ.vocabWord);

    if (practiceStreak === 3 || practiceStreak === 5 || practiceStreak === 10) {
      SoundSystem.playFever();
      FX.setFever(true);
      FX.burst(null, null, 28);
      FX.floatText(`🔥 狂熱 COMBO x${practiceStreak}！`, "fever");
    } else {
      SoundSystem.playCorrect(practiceStreak);
      FX.burst(null, null, 14);
      FX.floatText(`+${lastPracticeSilverGain} 賞銀 ✨`, "gold");
    }

    if (practiceMistakeMode) {
      removeMistake(currentPracticeQ.key || currentPracticeQ.id);
      showToast("✨ 成功破解一道錯題！已從錯題本移除！");
    }
  } else {
    SoundSystem.playWrong();
    practiceStreak = 0;
    FX.setFever(false);
    recordMistake(currentPracticeQ);
  }

  SoundSystem.speak(SoundSystem.buildSpokenAnswer(currentPracticeQ));
  saveState();
  renderMainView();
  if (!isCorrect) FX.shake(".question-box");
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
  practiceQueue = [];
  pickNextPracticeQuestion();
  renderMainView();
}

// ============================================================================
// 分頁 5：毒物錯題本 ＆ 全單字寶典 ＆ 📝 自訂段考單字本
// ============================================================================
function renderNotebookTab(container) {
  const allWords = getMergedVocabulary();

  let html = `
    <div class="filter-bar">
      <div class="pill-group">
        <button class="filter-pill ${notebookSubTab === "mistakes" ? "active" : ""}" onclick="setNotebookSub('mistakes')">
          📓 毒物錯題本 (${state.mistakes.length})
        </button>
        <button class="filter-pill ${notebookSubTab === "dictionary" ? "active" : ""}" onclick="setNotebookSub('dictionary')">
          📖 國中＋翰林全單字 (${allWords.length})
        </button>
        <button class="filter-pill ${notebookSubTab === "custom" ? "active" : ""}" onclick="setNotebookSub('custom')">
          📝 自訂段考單字本 (${(state.customWords || []).length})
        </button>
      </div>
      ${notebookSubTab === "mistakes" && state.mistakes.length > 0 ? `
        <button class="btn-gold" onclick="startMistakePractice()">⚔️ 一鍵錯題清零特訓</button>
      ` : ""}
    </div>
  `;

  if (notebookSubTab === "mistakes") {
    if (state.mistakes.length === 0) {
      const maomaoChar = CHARACTERS[0];
      html += `
        <div class="case-stage-shell empty-palace-card">
          <div class="empty-palace-avatar">${renderAvatarHTML(maomaoChar)}</div>
          <span class="chapter-tag" style="margin-bottom:8px;">尚藥局零失誤紀錄</span>
          <h4 class="serif-title" style="font-size:1.35rem;color:var(--gold-light);margin-bottom:6px;">目前毒物錯題本空空如也！</h4>
          <p class="en-text" style="color:#efe6d4;font-size:0.9rem;margin-bottom:4px;">"No mistakes yet—your apothecary senses are sharp!"</p>
          <p style="color:var(--text-muted);margin-bottom:18px;">在懸案調查、翰林段考館或試煉場答錯的題目會自動收錄於此，方便考前快速複習。</p>
          <button class="btn-primary" onclick="switchTab('practice', true)">前往百草試煉場挑戰</button>
        </div>
      `;
    } else {
      html += `<div class="mistake-grid">`;
      state.mistakes.forEach(m => {
        const ansText = m.options[m.answer];
        const spoken = SoundSystem.buildSpokenAnswer(m);
        html += `
          <div class="vocab-card">
            <div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;gap:6px;flex-wrap:wrap;">
                <span class="rarity-badge rarity-epic">正解：${escapeHtml(ansText)}</span>
                <span style="font-size:0.74rem;color:#ff9bb3;">累計錯 ${m.wrongCount || 1} 次</span>
                <button class="tts-btn" data-tts="${escapeHtml(spoken)}">🔊 聽正解</button>
              </div>
              <p class="en-text" style="font-weight:700;color:#fff;margin-bottom:4px;">${escapeHtml(m.promptEn)}</p>
              <p style="font-size:0.84rem;color:var(--text-muted);margin-bottom:8px;">${escapeHtml(m.promptZh)}</p>
              <p class="word-ex">💡 ${escapeHtml(m.explain)}</p>
            </div>
            <button class="btn-secondary" style="font-size:0.78rem;padding:5px 10px;align-self:flex-end;" data-remove-mistake="${escapeHtml(m.key)}" onclick="manualRemoveMistake(this.getAttribute('data-remove-mistake'))">✓ 已學會，移除此題</button>
          </div>
        `;
      });
      html += `</div>`;
    }
  } else if (notebookSubTab === "dictionary") {
    let filtered = allWords;
    if (dictBookFilter !== "all") filtered = filtered.filter(v => v.book === dictBookFilter);
    if (dictOnlyUnlearned) filtered = filtered.filter(v => !state.learnedWords.includes(v.word.toLowerCase()));
    if (dictSearchQuery.trim()) {
      const kw = dictSearchQuery.trim().toLowerCase();
      filtered = filtered.filter(v => v.word.toLowerCase().includes(kw) || v.zh.toLowerCase().includes(kw));
    }

    html += `
      <div class="filter-bar" style="margin-bottom:14px;">
        <input id="dict-search-input" type="text" class="palace-input" placeholder="🔍 搜尋英文單字或中文意思…" value="${escapeHtml(dictSearchQuery)}" oninput="onDictSearchInput(this.value)" />
        <div class="pill-group">
          ${[["all", "全部"], ["B1", "B1"], ["B2", "B2"], ["B3", "B3"], ["B4", "B4"], ["B5", "B5"], ["B6", "B6"], ["CUSTOM", "自訂"]].map(([b, lbl]) =>
            `<button class="filter-pill ${dictBookFilter === b ? "active" : ""}" onclick="setDictBook('${b}')">${lbl}</button>`
          ).join("")}
          <button class="filter-pill ${dictOnlyUnlearned ? "active" : ""}" onclick="toggleDictUnlearned()">只看未掌握</button>
        </div>
      </div>
      <div class="vocab-grid">
    `;

    if (filtered.length === 0) {
      html += `<div style="grid-column:1/-1;text-align:center;color:var(--text-muted);padding:32px;">沒有符合條件的單字。</div>`;
    } else {
      filtered.forEach(v => {
        const learned = state.learnedWords.includes(v.word.toLowerCase());
        html += `
          <div class="vocab-card" style="${learned ? "border-color:rgba(62,207,142,0.55);" : ""}">
            <div>
              <div class="word-head">
                <div>
                  <span class="word-en en-text">${escapeHtml(v.word)}</span>
                  <span class="word-pos en-text">${escapeHtml(v.pos)}</span>
                </div>
                <button class="tts-btn" data-tts="${escapeHtml(v.word)}">🔊 單字</button>
              </div>
              <div style="display:flex;align-items:center;justify-content:space-between;margin:4px 0 6px;">
                <span class="word-zh">${escapeHtml(v.zh)}</span>
                <span class="grade-tag">${v.book === "CUSTOM" ? "📝自訂" : `翰林 ${v.book}`} ${learned ? "✓" : ""}</span>
              </div>
              <div class="word-ex">
                <div class="en-text" style="color:#e9f4ef;margin-bottom:3px;">"${escapeHtml(v.exampleEn)}"</div>
                <div>${escapeHtml(v.exampleZh)}</div>
              </div>
            </div>
            <button class="tts-btn" style="align-self:flex-start;" data-tts="${escapeHtml(v.exampleEn)}">🔊 朗讀例句</button>
          </div>
        `;
      });
    }
    html += `</div>`;
  } else {
    // 📝 自訂段考單字本
    const customList = state.customWords || [];
    html += `
      <div class="case-stage-shell" style="margin-bottom:16px;">
        <h4 class="serif-title" style="color:var(--gold-light);font-size:1.15rem;margin-bottom:6px;">📝 貼上學校段考單字表（立即生成專屬消消樂與聽寫拼字！）</h4>
        <p style="font-size:0.86rem;color:var(--text-muted);margin-bottom:10px;">
          每行輸入一個單字與中文，支援空白、逗號、冒號或 Tab 分隔（例如：<code>stomach 胃</code>、<code>borrow, 借入</code>、<code>convenient - 方便的</code>）：
        </p>
        <textarea id="custom-words-input" class="palace-textarea" rows="5" placeholder="apple 蘋果&#10;stomach, 胃&#10;medicine - 藥&#10;convenient 方便的"></textarea>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:12px;flex-wrap:wrap;">
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn-gold" onclick="importCustomWords()">➕ 匯入至我的單字本</button>
            ${customList.length >= 4 ? `<button class="btn-primary" onclick="matchSource='CUSTOM';arcadeSubTab='match';switchTab('arcade', true);initMatchWave();renderMainView();">🧩 玩自訂單字消消樂</button>` : ""}
            ${customList.length >= 1 ? `<button class="btn-secondary" onclick="currentTab='hanlin';document.querySelectorAll('.nav-tab').forEach(b=>b.classList.toggle('active',b.dataset.tab==='hanlin'));startHanlinSpell(null, 'custom');">✍️ 自訂單字拼字抽考</button>` : ""}
          </div>
          ${customList.length > 0 ? `<button class="btn-secondary" style="font-size:0.8rem;color:#ff9bb3;" onclick="openConfirmModal('確定要清空全部自訂單字嗎？', clearAllCustomWords)">🗑️ 清空自訂本</button>` : ""}
        </div>
      </div>

      <div class="vocab-grid">
        ${customList.length === 0
          ? `<div style="grid-column:1/-1;text-align:center;color:var(--text-muted);padding:26px;">尚未新增自訂單字。貼上幾組學校課本單字試試看吧！</div>`
          : customList.map((cw, idx) => `
              <div class="vocab-card">
                <div class="word-head">
                  <span class="word-en en-text">${escapeHtml(cw.word)}</span>
                  <button class="tts-btn" data-tts="${escapeHtml(cw.word)}">🔊</button>
                </div>
                <div class="word-zh">${escapeHtml(cw.zh)}</div>
                <button class="btn-secondary" style="font-size:0.75rem;padding:4px 9px;align-self:flex-end;" onclick="deleteCustomWord(${idx})">移除</button>
              </div>
            `).join("")}
      </div>
    `;
  }

  container.innerHTML = html;
}

function setNotebookSub(sub) {
  SoundSystem.playClick();
  notebookSubTab = sub;
  renderMainView();
}

function setDictBook(b) {
  SoundSystem.playClick();
  dictBookFilter = b;
  renderMainView();
}

function toggleDictUnlearned() {
  SoundSystem.playClick();
  dictOnlyUnlearned = !dictOnlyUnlearned;
  renderMainView();
}

function onDictSearchInput(val) {
  dictSearchQuery = val;
  renderMainView();
  const inp = document.getElementById("dict-search-input");
  if (inp) {
    inp.focus();
    inp.setSelectionRange(val.length, val.length);
  }
}

function manualRemoveMistake(key) {
  SoundSystem.playClick();
  removeMistake(key);
  saveState();
  renderMainView();
}

function importCustomWords() {
  const ta = document.getElementById("custom-words-input");
  if (!ta) return;
  const lines = ta.value.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  if (lines.length === 0) {
    SoundSystem.playWrong();
    showToast("請先在上方輸入框貼上至少一行單字（格式：英文 中文）！");
    return;
  }

  if (!state.customWords) state.customWords = [];
  let added = 0;
  let skipped = 0;
  lines.forEach(line => {
    // 支援 Tab / 逗號 / 冒號 / 連字號 / 空白分隔
    const m = line.match(/^([a-zA-Z][a-zA-Z\s'-]*?)\s*(?:[\t,，:：\-—]+|\s+)\s*(.+)$/);
    if (!m) {
      skipped++;
      return;
    }
    const word = m[1].trim();
    const zh = m[2].trim();
    if (!word || !zh) {
      skipped++;
      return;
    }
    const existsIdx = state.customWords.findIndex(w => w.word.toLowerCase() === word.toLowerCase());
    if (existsIdx >= 0) {
      state.customWords[existsIdx].zh = zh;
    } else {
      state.customWords.unshift({ word, zh });
      added++;
    }
  });

  if (added === 0 && skipped > 0) {
    SoundSystem.playWrong();
    showToast("格式無法辨識！請每行輸入「英文單字 中文解釋」，例如：stomach 胃");
    return;
  }

  SoundSystem.playCorrect(3);
  FX.burst(null, null, 18);
  saveState();
  showToast(`✨ 成功匯入 ${added} 個單字！${skipped > 0 ? `（略過 ${skipped} 行無法辨識格式）` : ""}`);
  renderMainView();
}

function deleteCustomWord(idx) {
  SoundSystem.playClick();
  state.customWords.splice(idx, 1);
  saveState();
  renderMainView();
}

function clearAllCustomWords() {
  state.customWords = [];
  saveState();
  showToast("已清空自訂單字本。");
  renderMainView();
}

// ============================================================================
// 分頁 6：後宮人物錄・羈絆小劇場 ＆ 百草藥典市集（合併成整潔子分頁，讓手機導覽剛好 2×3 六格！）
// ============================================================================
let socialSubTab = "characters"; // characters | herbs | garden

function setSocialSubTab(sub) {
  SoundSystem.playClick();
  socialSubTab = sub;
  renderMainView();
}

function renderCharactersAndHerbsTab(container) {
  ensureMobileState(state);
  const readyPlots = (state.gardenPlots || []).filter(p => p && getPlotProgress(p)?.ready).length;
  const toggleHtml = `
    <div class="filter-bar" style="margin-bottom:16px;">
      <div class="pill-group">
        <button class="filter-pill ${socialSubTab === "characters" ? "active" : ""}" onclick="setSocialSubTab('characters')">
          💝 後宮人物與小劇場
        </button>
        <button class="filter-pill ${socialSubTab === "garden" ? "active" : ""}" onclick="setSocialSubTab('garden')">
          🌱 翡翠宮藥圃 ${readyPlots > 0 ? `(✨${readyPlots}熟)` : ""}
        </button>
        <button class="filter-pill ${socialSubTab === "herbs" ? "active" : ""}" onclick="setSocialSubTab('herbs')">
          🌿 百草藥典市集 (${state.unlockedHerbs.length}/${HERB_COMPENDIUM.length})
        </button>
      </div>
      <span class="stat-pill">💰 賞銀：<strong>${state.silver}</strong></span>
    </div>
  `;

  if (socialSubTab === "herbs") {
    container.innerHTML = toggleHtml + buildHerbsSectionHtml();
  } else if (socialSubTab === "garden") {
    container.innerHTML = toggleHtml + buildGardenSectionHtml();
  } else {
    container.innerHTML = toggleHtml + buildCharactersSectionHtml();
  }
}

function buildHerbsSectionHtml() {
  const rarityLabel = { common: "常見良藥", rare: "宮廷上品", epic: "稀世珍藥", legendary: "傳說至寶" };
  let html = `<div class="herbs-grid">`;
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
            <span style="font-size:2.2rem;">${h.icon}</span>
            <div>
              <h4 class="serif-title" style="color:#fff;font-size:1.08rem;">${escapeHtml(h.nameZh)}</h4>
              <div class="en-text" style="color:var(--jade);font-weight:700;font-size:0.88rem;">${escapeHtml(h.nameEn)}</div>
            </div>
            <button class="tts-btn" style="margin-left:auto;" data-tts="${escapeHtml(h.nameEn + ". " + h.descEn)}">🔊</button>
          </div>
          <p class="en-text" style="font-size:0.84rem;color:#e6f2ed;margin-bottom:6px;">${escapeHtml(h.descEn)}</p>
          <p style="font-size:0.8rem;color:var(--text-muted);">${unlocked ? escapeHtml(h.descZh) : "🔒 偵破對應懸案或於市集採買即可解鎖私房藥理筆記！"}</p>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;padding-top:10px;border-top:1px dashed rgba(229,185,92,0.2);">
          <span style="font-size:0.82rem;color:var(--gold-light);">💝 好感 +${h.affinityPoints}</span>
          <button class="btn-primary" style="padding:6px 13px;font-size:0.84rem;" onclick="buyHerb('${h.id}')">💰 ${h.price} 採買</button>
        </div>
      </div>
    `;
  });
  html += `</div>`;
  return html;
}

function buyHerb(herbId) {
  const herb = HERB_COMPENDIUM.find(h => h.id === herbId);
  if (!herb) return;
  if (state.silver < herb.price) {
    SoundSystem.playWrong();
    showToast(`賞銀不足喔！還差 ${herb.price - state.silver} 賞銀！`);
    return;
  }
  SoundSystem.playCorrect(2);
  SoundSystem.speak(herb.nameEn);
  state.silver -= herb.price;
  state.inventory[herbId] = (state.inventory[herbId] || 0) + 1;
  if (!state.unlockedHerbs.includes(herbId)) state.unlockedHerbs.push(herbId);
  saveState();
  showToast(`✨ 成功採買 ${herb.icon} ${herb.nameZh} (${herb.nameEn}) ×1！`);
  renderMainView();
}

function buildCharactersSectionHtml() {
  let html = `<div class="characters-grid">`;
  CHARACTERS.forEach(c => {
    const aff = Math.min(100, state.affinity[c.id] || 0);
    const isMaxed = aff >= 100;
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
          <div style="flex:1;min-width:0;">
            <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;">
              <h4 class="serif-title" style="font-size:1.12rem;color:var(--gold-light);line-height:1.3;min-width:0;">${escapeHtml(c.name)} <span class="en-text" style="font-size:0.8rem;color:var(--text-muted);display:inline-block;">${escapeHtml(c.nameEn)}</span></h4>
              <button class="tts-btn btn-nowrap" data-tts="${escapeHtml(c.quoteEn)}" data-tts-char="${c.id}">🔊 台詞</button>
            </div>
            <div style="font-size:0.8rem;color:var(--jade);margin-bottom:6px;">${escapeHtml(c.role)}</div>
            <div style="display:flex;justify-content:space-between;font-size:0.78rem;">
              <span>❤️ 羈絆好感度</span>
              <strong style="color:var(--gold-light);">${aff} / 100 ${isMaxed ? "(滿級)" : ""}</strong>
            </div>
            <div class="affinity-bar"><div class="affinity-fill" style="width:${aff}%"></div></div>
          </div>
        </div>

        <div style="background:rgba(0,0,0,0.25);padding:10px 12px;border-radius:10px;font-size:0.84rem;">
          <div class="en-text" style="color:#fff;font-weight:600;">"${escapeHtml(c.quoteEn)}"</div>
          <div style="color:var(--text-muted);font-size:0.8rem;margin-top:2px;">${escapeHtml(c.quoteZh)}</div>
        </div>

        <p style="font-size:0.84rem;color:var(--text-muted);">${escapeHtml(c.bio)}</p>
        <div style="font-size:0.78rem;color:var(--gold-light);">⭐ 最愛贈禮（雙倍好感）：${favIcons}</div>
        <div class="story-unlock-list">${storiesHtml}</div>

        <button class="btn-primary" ${isMaxed ? "disabled" : ""} onclick="openGiftModal('${c.id}')">
          ${isMaxed ? "❤️ 羈絆已滿級（所有小劇場已解鎖）" : "🎁 贈送藥草／點心提升好感"}
        </button>
      </div>
    `;
  });
  html += `</div>`;
  return html;
}

function openGiftModal(charId) {
  SoundSystem.playClick();
  const c = CHARACTERS.find(x => x.id === charId);
  if (!c) return;
  const aff = Math.min(100, state.affinity[c.id] || 0);
  if (aff >= 100) {
    showToast(`${c.name}的羈絆已經滿級（100/100），不需再消耗藥材囉！`);
    return;
  }

  const ownedHerbs = HERB_COMPENDIUM.filter(h => (state.inventory[h.id] || 0) > 0);
  const modal = document.getElementById("modal-overlay");
  const box = document.getElementById("modal-box");

  let itemsHtml = "";
  if (ownedHerbs.length === 0) {
    itemsHtml = `
      <div style="text-align:center;padding:20px 0;">
        <p style="color:var(--text-muted);margin-bottom:14px;">背包裡目前沒有藥材或點心，先去「百草市集」用賞銀採買吧！</p>
        <button class="btn-gold" onclick="closeModal();setSocialSubTab('herbs');">前往百草市集採買</button>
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
            <div style="font-size:0.76rem;color:${isFav ? "#ff9bb3" : "var(--jade)"};">${isFav ? `❤️ 最愛！好感 +${pts}` : `好感 +${pts}`}</div>
          </div>
        </button>
      `;
    }).join("") + `</div>`;
  }

  box.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
      <h3 class="serif-title" style="color:var(--gold-light);">🎁 送給「${escapeHtml(c.name)}」的禮物</h3>
      <button class="btn-secondary" onclick="closeModal()">✕ 關閉</button>
    </div>
    <p style="font-size:0.88rem;color:var(--text-muted);margin-bottom:10px;">目前好感度：<strong style="color:var(--gold-light);">${aff}</strong> / 100</p>
    ${itemsHtml}
  `;
  modal.classList.remove("hidden");
}

function giveGiftToChar(charId, herbId) {
  const c = CHARACTERS.find(x => x.id === charId);
  const h = HERB_COMPENDIUM.find(x => x.id === herbId);
  if (!c || !h || (state.inventory[herbId] || 0) <= 0) return;

  const prev = Math.min(100, state.affinity[charId] || 0);
  if (prev >= 100) return;

  const isFav = c.favHerbs.includes(herbId);
  const gain = isFav ? h.affinityPoints * 2 : h.affinityPoints;
  state.inventory[herbId]--;
  state.affinity[charId] = Math.min(100, prev + gain);
  SoundSystem.playBrew();
  FX.burst(null, null, isFav ? 26 : 16);
  saveState();

  showToast(`${isFav ? "❤️ 雙倍驚喜！" : "✨"} 送出 ${h.nameZh}，${c.name}好感度提升至 ${state.affinity[charId]}/100！`);
  closeModal(true);
  SoundSystem.speak(h.nameEn, { charId });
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
          <button class="tts-btn" data-tts="${escapeHtml(l.en)}" data-tts-char="${spChar.id}">🔊 朗讀台詞</button>
        </div>
        <div class="en-text" style="font-weight:700;color:#fff;font-size:1rem;margin-bottom:3px;">${escapeHtml(l.en)}</div>
        <div style="font-size:0.86rem;color:var(--text-muted);">${escapeHtml(l.zh)}</div>
      </div>
    `;
  }).join("");

  const qPrep = prepareShuffledQuestion({ options: st.quiz.options, answer: st.quiz.ans });
  window._activeStoryQuiz = { charId, storyIdx, qPrep, note: st.quiz.note, done: false };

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
      <div style="font-weight:700;color:var(--gold-light);margin-bottom:10px;">💡 貓貓隨堂小考驗（答對即可領首通獎勵）：${escapeHtml(st.quiz.q)}</div>
      <div style="display:grid;gap:8px;">${quizOptsHtml}</div>
      <div id="story-quiz-feedback"></div>
    </div>
  `;
  modal.classList.remove("hidden");
}

function answerStoryQuiz(idx) {
  const ctx = window._activeStoryQuiz;
  if (!ctx || ctx.done) return;

  const isRight = idx === ctx.qPrep.shuffledAnswer;
  const btn = document.getElementById(`st-opt-${idx}`);
  const fb = document.getElementById("story-quiz-feedback");

  if (!isRight) {
    SoundSystem.playWrong();
    if (btn) btn.classList.add("wrong");
    FX.shake("#modal-box");
    if (fb) {
      fb.innerHTML = `
        <div class="explain-box" style="margin-top:10px;border-color:var(--danger);">
          <h5>🐱 這個選項不太對喔，再看看對話再選一次吧！</h5>
        </div>
      `;
    }
    return;
  }

  ctx.done = true;
  if (btn) btn.classList.add("correct");
  SoundSystem.playCorrect(3);
  FX.burst(null, null, 20);

  const storyKey = `${ctx.charId}_${ctx.storyIdx}`;
  let rewardText = "";
  if (!state.completedStories.includes(storyKey)) {
    state.completedStories.push(storyKey);
    state.exp += 25;
    state.silver += 20;
    saveState();
    rewardText = "（首次通關小劇場：獲得 25 經驗 ＋ 20 賞銀！）";
  }

  if (fb) {
    fb.innerHTML = `
      <div class="explain-box" style="margin-top:10px;">
        <h5>✨ 答對囉！${rewardText}</h5>
        <p>${escapeHtml(ctx.note)}</p>
      </div>
    `;
  }
  renderMainView();
}

// ============================================================================
// ⚙️ 成就徽章牆・頭像外框更換・存檔備份匯出/匯入・重設進度彈窗
// ============================================================================
function openProfileModal(tab = "achievements") {
  SoundSystem.playClick();
  profileModalTab = tab;
  resetArmed = false;
  renderProfileModal();
  document.getElementById("modal-overlay").classList.remove("hidden");
}

function renderProfileModal() {
  const box = document.getElementById("modal-box");
  if (!box) return;

  const tabsHtml = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;gap:8px;">
      <h3 class="serif-title" style="color:var(--gold-light);">🏆 藥師名冊・成就・存檔設定</h3>
      <button class="btn-secondary" onclick="closeModal()">✕ 關閉</button>
    </div>
    <div class="pill-group" style="margin-bottom:16px;">
      <button class="filter-pill ${profileModalTab === "achievements" ? "active" : ""}" onclick="profileModalTab='achievements';renderProfileModal();">
        🏆 成就徽章 (${(state.claimedAchievements || []).length}/${ACHIEVEMENTS.length})
      </button>
      <button class="filter-pill ${profileModalTab === "frames" ? "active" : ""}" onclick="profileModalTab='frames';renderProfileModal();">
        🖼️ 頭像外框
      </button>
      <button class="filter-pill ${profileModalTab === "themes" ? "active" : ""}" onclick="profileModalTab='themes';renderProfileModal();">
        🎭 夥伴與主題
      </button>
      <button class="filter-pill ${profileModalTab === "save" ? "active" : ""}" onclick="profileModalTab='save';resetArmed=false;renderProfileModal();">
        💾 存檔備份
      </button>
      <button class="filter-pill ${profileModalTab === "audio" ? "active" : ""}" onclick="profileModalTab='audio';renderProfileModal();">
        🔊 語音診斷
      </button>
    </div>
  `;

  let body = "";
  if (profileModalTab === "achievements") {
    body = `<div style="display:grid;gap:10px;">` + ACHIEVEMENTS.map(a => {
      const done = a.check(state);
      const claimed = (state.claimedAchievements || []).includes(a.id);
      return `
        <div class="daily-quest-item ${claimed ? "claimed" : done ? "ready" : ""}">
          <div style="display:flex;gap:10px;align-items:center;">
            <span style="font-size:1.6rem;">${a.icon}</span>
            <div>
              <div style="font-weight:700;color:#fff;font-size:0.92rem;">${escapeHtml(a.title)}</div>
              <div style="font-size:0.78rem;color:var(--text-muted);">${escapeHtml(a.desc)}</div>
            </div>
          </div>
          <div>
            ${claimed
              ? `<span style="color:var(--success);font-size:0.8rem;font-weight:700;">✅ 已領</span>`
              : done
                ? `<button class="btn-gold" style="padding:5px 11px;font-size:0.78rem;" onclick="claimAchievement('${a.id}')">領 +${a.silver}銀 +${a.tickets}🎟️</button>`
                : `<span style="font-size:0.76rem;color:var(--text-muted);">未達成 (+${a.silver}銀 +${a.tickets}🎟️)</span>`}
          </div>
        </div>
      `;
    }).join("") + `</div>`;
  } else if (profileModalTab === "frames") {
    body = `<div class="frames-grid">` + AVATAR_FRAMES.map(f => {
      const unlocked = f.check(state);
      const equipped = state.equippedFrame === f.id;
      return `
        <div class="frame-option-card ${equipped ? "equipped" : ""}">
          <div class="hero-avatar-wrap ${f.cssClass}" style="width:68px;height:68px;margin:0 auto 8px;">
            ${renderAvatarHTML(CHARACTERS[0])}
          </div>
          <div style="font-weight:700;color:#fff;font-size:0.9rem;">${escapeHtml(f.name)}</div>
          <div style="font-size:0.74rem;color:var(--text-muted);margin:3px 0 8px;">${escapeHtml(f.unlockDesc)}</div>
          <button class="${equipped ? "btn-secondary" : "btn-primary"}" style="padding:5px 12px;font-size:0.78rem;width:100%;" ${!unlocked || equipped ? "disabled" : ""} onclick="equipAvatarFrame('${f.id}')">
            ${equipped ? "✓ 裝備中" : unlocked ? "套用外框" : "🔒 未解鎖"}
          </button>
        </div>
      `;
    }).join("") + `</div>`;
  } else if (profileModalTab === "themes") {
    ensureMobileState(state);
    const partnerHtml = CHARACTERS.map(c => {
      const isAct = state.activePartner === c.id;
      return `
        <div class="frame-option-card ${isAct ? "equipped" : ""}">
          <div class="hero-avatar-wrap" style="width:60px;height:60px;margin:0 auto 6px;">${renderAvatarHTML(c)}</div>
          <div style="font-weight:700;color:#fff;font-size:0.88rem;">${escapeHtml(c.name)}</div>
          <button class="${isAct ? "btn-secondary" : "btn-primary"}" style="padding:4px 10px;font-size:0.76rem;width:100%;margin-top:6px;" ${isAct ? "disabled" : ""} onclick="selectActivePartner('${c.id}')">
            ${isAct ? "✓ 陪伴中" : "切換夥伴"}
          </button>
        </div>
      `;
    }).join("");

    const themesHtml = PALACE_THEMES.map(t => {
      const owned = state.unlockedThemes.includes(t.id);
      const isAct = state.activeTheme === t.id;
      return `
        <div class="frame-option-card ${isAct ? "equipped" : ""}">
          <div style="font-size:2rem;margin-bottom:4px;">${t.icon}</div>
          <div style="font-weight:700;color:#fff;font-size:0.9rem;">${escapeHtml(t.name)}</div>
          <div style="font-size:0.72rem;color:var(--text-muted);margin:3px 0 8px;">${escapeHtml(t.desc)}</div>
          <button class="${isAct ? "btn-secondary" : owned ? "btn-primary" : "btn-gold"}" style="padding:5px 10px;font-size:0.76rem;width:100%;" ${isAct ? "disabled" : ""} onclick="buyOrEquipTheme('${t.id}')">
            ${isAct ? "✓ 套用中" : owned ? "切換主題" : `💰 ${t.price} 解鎖`}
          </button>
        </div>
      `;
    }).join("");

    body = `
      <h4 class="serif-title" style="color:var(--gold-light);margin-bottom:8px;">🎭 切換首頁互動看板夥伴（點頭像會講雙語台詞！）</h4>
      <div class="frames-grid" style="margin-bottom:16px;">${partnerHtml}</div>
      <h4 class="serif-title" style="color:var(--gold-light);margin-bottom:8px;">🎨 宮廷季節場景主題（目前賞銀：${state.silver}）</h4>
      <div class="frames-grid">${themesHtml}</div>
    `;
  } else if (profileModalTab === "audio") {
    const diag = SoundSystem.getDiagnostics();
    body = `
      <div style="display:grid;gap:14px;">
        <div style="background:rgba(255,255,255,0.05);padding:14px;border-radius:12px;border:1px solid var(--gold-border);">
          <h4 class="serif-title" style="color:var(--gold-light);margin-bottom:8px;">🔊 即時語音與音效測試（點一下確認手機有聲音）</h4>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
            <button class="btn-primary" onclick="testCharacterAudio('maomao')">🔊 測試貓貓女聲</button>
            <button class="btn-gold" onclick="testCharacterAudio('jinshi')">🔊 測試壬氏男聲</button>
            <button class="btn-secondary" onclick="SoundSystem.playFanfare();showToast('🔔 已播放古箏音效測試！');">🔔 測試古箏音效</button>
          </div>
          <div style="font-size:0.8rem;color:var(--text-muted);line-height:1.65;">
            <div>・ 瀏覽器語音介面：<strong>${diag.supported ? "✅ 支援 SpeechSynthesis" : "❌ 不支援"}</strong> ${diag.inAppName ? `<span style="color:#ff9bb3;">（⚠️ 偵測到 ${escapeHtml(diag.inAppName)}）</span>` : ""}</div>
            <div>・ 偵測到英文語音數：<strong>${diag.enVoicesCount}</strong> 組（總語音 ${diag.totalVoices} 組）</div>
            <div>・ 女聲角色選用（貓貓／玉葉妃／小蘭）：<code>${escapeHtml(diag.femaleVoiceName)}</code></div>
            <div>・ 男聲角色選用（壬氏／高順）：<code>${escapeHtml(diag.maleVoiceName)}</code></div>
            <div>・ 語音引擎狀態：<strong>${escapeHtml(diag.lastStatus)}</strong></div>
            ${diag.lastError ? `<div style="color:#ff9bb3;">・ 最近錯誤：${escapeHtml(diag.lastError)}</div>` : ""}
          </div>
        </div>
        <div style="background:rgba(255,255,255,0.04);padding:14px;border-radius:12px;border:1px solid rgba(229,185,92,0.22);font-size:0.82rem;color:var(--text-muted);line-height:1.65;">
          <h4 style="color:var(--gold-light);margin-bottom:6px;">📱 手機聽不到語音的 3 個常見原因</h4>
          <p>1. <strong>iPhone / iPad Safari</strong>：請關閉機身側邊靜音開關並調高媒體音量；若英文發音為 0 組，請至「設定 → 輔助使用 → 朗讀內容 → 聲音 → 英文」下載任一英文語音。</p>
          <p style="margin-top:4px;">2. <strong>Android Chrome</strong>：請至手機「設定 → 系統／協助工具 → 文字轉語音輸出」，確認已選用「Google 語音服務」並安裝英文語音資料。</p>
          <p style="margin-top:4px;">3. <strong>LINE / IG / FB 內建瀏覽器</strong>：這類 App 內建視窗會封鎖網頁語音，請點右上角「⋯」選擇<strong>「以預設瀏覽器（Safari／Chrome）開啟」</strong>。</p>
        </div>
      </div>
    `;
  } else {
    const encoded = exportSaveCode();
    body = `
      <div style="display:grid;gap:16px;">
        <div style="background:rgba(255,255,255,0.05);padding:14px;border-radius:12px;border:1px solid var(--gold-border);">
          <h4 style="color:var(--gold-light);margin-bottom:6px;">📤 匯出存檔碼（換手機／iPad 同步進度用）</h4>
          <p style="font-size:0.8rem;color:var(--text-muted);margin-bottom:8px;">複製下方存檔碼傳到另一台裝置貼上匯入，即可完整移轉官階、閃卡、錯題本與自訂單字本。</p>
          <textarea id="export-save-code" class="palace-textarea" rows="3" readonly>${escapeHtml(encoded)}</textarea>
          <button class="btn-primary" style="margin-top:8px;font-size:0.84rem;" onclick="copySaveCode()">📋 一鍵複製存檔碼</button>
        </div>

        <div style="background:rgba(255,255,255,0.05);padding:14px;border-radius:12px;border:1px solid var(--gold-border);">
          <h4 style="color:var(--gold-light);margin-bottom:6px;">📥 匯入存檔碼</h4>
          <textarea id="import-save-code" class="palace-textarea" rows="3" placeholder="在此貼上先前備份的存檔碼…"></textarea>
          <button class="btn-gold" style="margin-top:8px;font-size:0.84rem;" onclick="importSaveCode()">✨ 讀取並覆寫目前進度</button>
        </div>

        <div style="background:rgba(239,100,97,0.1);padding:14px;border-radius:12px;border:1px solid rgba(239,100,97,0.4);">
          <h4 style="color:#ff9bb3;margin-bottom:6px;">⚠️ 重設全部遊戲進度</h4>
          <p style="font-size:0.8rem;color:var(--text-muted);margin-bottom:10px;">若想從頭開始遊玩（例如換另一位孩子使用），請點兩次確認重設。</p>
          ${resetArmed
            ? `<div style="display:flex;gap:8px;flex-wrap:wrap;">
                 <button class="btn-gold" style="background:var(--danger);color:#fff;border-color:#ff9bb3;" onclick="confirmResetAllProgress()">⚠️ 確定清除所有紀錄（無法復原）</button>
                 <button class="btn-secondary" onclick="resetArmed=false;renderProfileModal();">取消</button>
               </div>`
            : `<button class="btn-secondary" style="color:#ff9bb3;border-color:rgba(239,100,97,0.5);" onclick="resetArmed=true;renderProfileModal();">🗑️ 重設遊戲存檔</button>`}
        </div>
      </div>
    `;
  }

  box.innerHTML = tabsHtml + body;
}

function claimAchievement(achId) {
  const a = ACHIEVEMENTS.find(x => x.id === achId);
  if (!a || !a.check(state)) return;
  if (!state.claimedAchievements) state.claimedAchievements = [];
  if (state.claimedAchievements.includes(achId)) return;

  state.claimedAchievements.push(achId);
  state.silver += a.silver;
  state.gachaTickets = (state.gachaTickets || 0) + a.tickets;
  state.exp += 30;
  saveState();

  SoundSystem.playBrewJackpot();
  FX.fireworks();
  showToast(`🏆 成就「${a.title}」領獎成功：+${a.silver}賞銀、+${a.tickets}張尋寶券！`);
  renderProfileModal();
  renderMainView();
}

function equipAvatarFrame(frameId) {
  const f = AVATAR_FRAMES.find(x => x.id === frameId);
  if (!f || !f.check(state)) return;
  SoundSystem.playCorrect(2);
  state.equippedFrame = frameId;
  saveState();
  showToast(`🖼️ 已換上「${f.name}」頭像外框！`);
  renderProfileModal();
  renderMainView();
}

function exportSaveCode() {
  try {
    const json = JSON.stringify(state);
    return btoa(unescape(encodeURIComponent(json)));
  } catch (_) {
    return JSON.stringify(state);
  }
}

function copySaveCode() {
  const el = document.getElementById("export-save-code");
  if (!el) return;
  el.select();
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(el.value).then(() => showToast("📋 存檔碼已複製到剪貼簿！")).catch(() => showToast("請手動全選上方存檔碼複製。"));
  } else {
    try {
      document.execCommand("copy");
      showToast("📋 存檔碼已複製！");
    } catch (_) {
      showToast("請手動長按全選複製。");
    }
  }
}

function importSaveCode() {
  const el = document.getElementById("import-save-code");
  if (!el || !el.value.trim()) {
    SoundSystem.playWrong();
    showToast("請先貼上存檔碼！");
    return;
  }
  try {
    const raw = el.value.trim();
    const jsonStr = raw.startsWith("{") ? raw : decodeURIComponent(escape(atob(raw)));
    const parsed = JSON.parse(jsonStr);
    if (typeof parsed !== "object" || parsed === null || typeof parsed.exp !== "number" || typeof parsed.silver !== "number") {
      throw new Error("Invalid schema");
    }
    state = ensureMobileState(ensureDailyQuests({
      ...structuredCloneFallback(DEFAULT_STATE),
      ...parsed,
      inventory: { ...DEFAULT_STATE.inventory, ...(parsed.inventory || {}) },
      affinity: { ...DEFAULT_STATE.affinity, ...(parsed.affinity || {}) },
      hanlinStars: { ...(parsed.hanlinStars || {}) },
      caseStars: { ...(parsed.caseStars || {}) }
    }));
    applyActiveTheme();
    saveState();
    SoundSystem.playBrewJackpot();
    FX.burst(null, null, 24);
    showToast("✨ 存檔匯入成功！進度已同步完成！");
    closeModal();
    renderMainView();
  } catch (_) {
    SoundSystem.playWrong();
    showToast("❌ 存檔碼格式錯誤或損毀，請確認是否完整複製！");
  }
}

function confirmResetAllProgress() {
  try { localStorage.removeItem(SAVE_KEY); } catch (_) {}
  state = ensureMobileState(ensureDailyQuests(structuredCloneFallback(DEFAULT_STATE)));
  practiceStreak = 0;
  practiceQueue = [];
  partnerBubble = null;
  applyActiveTheme();
  saveState();
  SoundSystem.playClick();
  closeModal();
  switchTab("cases", true);
  showToast("已重設全部遊戲進度，重新開始藥師冒險！");
}

// 通用確認彈窗（取代醜醜的原生 window.confirm，在 iOS WebApp 體驗更好！）
let _confirmCallback = null;
function openConfirmModal(message, onConfirm) {
  _confirmCallback = onConfirm;
  const modal = document.getElementById("modal-overlay");
  const box = document.getElementById("modal-box");
  box.innerHTML = `
    <h3 class="serif-title" style="color:var(--gold-light);margin-bottom:10px;">⚠️ 確認離開</h3>
    <p style="color:var(--text-main);margin-bottom:18px;">${escapeHtml(message)}</p>
    <div style="display:flex;justify-content:flex-end;gap:10px;">
      <button class="btn-secondary" onclick="closeModal()">繼續留下</button>
      <button class="btn-gold" onclick="executeConfirmModal()">確定離開</button>
    </div>
  `;
  modal.classList.remove("hidden");
}

function executeConfirmModal() {
  const fn = _confirmCallback;
  _confirmCallback = null;
  closeModal();
  if (typeof fn === "function") fn();
}

function testCharacterAudio(charId) {
  const sample = charId === "jinshi"
    ? "Good day! Beat the midterm boss and I will reward you with rare herbs!"
    : "Poison and medicine are two sides of the same coin!";
  SoundSystem.speak(sample, { charId, forceAlert: true });
  setTimeout(() => {
    if (profileModalTab === "audio" && !document.getElementById("modal-overlay").classList.contains("hidden")) {
      renderProfileModal();
    }
  }, 320);
}

function closeModal(keepSpeech = false) {
  if (!keepSpeech) SoundSystem.stopSpeak();
  document.getElementById("modal-overlay").classList.add("hidden");
}

// ============================================================================
// 語速、音效與古箏 BGM 控制
// ============================================================================
function toggleTtsSpeed() {
  state.slowTts = !state.slowTts;
  SoundSystem.setRate(state.slowTts ? 0.84 : 1.0);
  saveState();
  showToast(state.slowTts ? "🐢 已切換為「慢速清晰發音 (0.84x)」" : "🐇 已切換為「自然母語語速 (1.0x)」");
}

function toggleSfx() {
  state.sfxOn = !state.sfxOn;
  SoundSystem.setSfx(state.sfxOn);
  if (state.sfxOn) SoundSystem.playClick();
  saveState();
}

function toggleBgm() {
  state.bgmOn = !state.bgmOn;
  SoundSystem.setBgm(state.bgmOn);
  saveState();
  showToast(state.bgmOn ? "🎵 已開啟古風五聲古箏輕音樂" : "🎵 已關閉背景古箏輕音樂");
}

// ============================================================================
// 啟動初始化
// ============================================================================
window.addEventListener("DOMContentLoaded", () => {
  ensureMobileState(state);
  applyActiveTheme();
  SoundSystem.setSfx(state.sfxOn);
  SoundSystem.setRate(state.slowTts ? 0.84 : 1.0);
  state.bgmOn = false;
  updateHeaderUI();
  renderMainView();
  FX.init();
});
