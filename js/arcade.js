// ============================================================================
// 藥師少女的英語獨語 — 🎮 趣玩挑戰館引擎
// 1. ⚡ 60 秒御膳試毒生存戰  2. 🧩 百草單字配對消消樂  3. 🎲 尚藥局神秘尋寶盲盒
// ============================================================================

let arcadeSubTab = "boss"; // boss | survival | match | gacha

// --- 1. ⚡ 60 秒御膳試毒生存戰狀態 ---
let svFilter = "B1B3"; // B1 | B3 | B1B3 | ALL
let svRunning = false;
let svFinished = false;
let svTimeLeft = 60;
let svTimerId = null;
let svLives = 3;
let svScore = 0;
let svCombo = 0;
let svMaxCombo = 0;
let svCorrectCount = 0;
let svQueue = [];
let svCurrent = null;
let svLastFeedback = null; // { ok, text }

// --- 2. 🧩 百草單字配對消消樂狀態 ---
let matchSource = "B1"; // B1..B6 | CUSTOM | ALL
let matchTiles = []; // { uid, pairId, text, side: 'en'|'zh', matched }
let matchSelected = []; // [uid]
let matchCombo = 0;
let matchMoves = 0;
let matchStartTime = 0;
let matchElapsedSec = 0;
let matchTimerId = null;
let matchWaveDone = false;
let matchLock = false;

// --- 3. 🎲 神秘尋寶盲盒狀態 ---
let gachaDrawing = false;
let gachaLastResults = []; // [{ card, isNew, dustRefund }]

function stopArcadeTimers() {
  if (svTimerId) {
    clearInterval(svTimerId);
    svTimerId = null;
  }
  if (matchTimerId) {
    clearInterval(matchTimerId);
    matchTimerId = null;
  }
  svRunning = false;
  FX.setFever(false);
}

function setArcadeSubTab(sub) {
  SoundSystem.playClick();
  stopArcadeTimers();
  if (sub !== "boss" && typeof bossState !== "undefined" && bossState !== "select") {
    bossState = "select";
    bossActive = null;
  }
  arcadeSubTab = sub;
  svFinished = false;
  if (sub === "match") {
    initMatchWave();
  }
  renderMainView();
}

function renderArcadeTab(container) {
  const subTabsHtml = `
    <div class="filter-bar" style="margin-bottom:16px;">
      <div class="pill-group">
        <button class="filter-pill ${arcadeSubTab === "boss" ? "active" : ""}" onclick="setArcadeSubTab('boss')">
          ⚔️ 毒理 BOSS 討伐
        </button>
        <button class="filter-pill ${arcadeSubTab === "survival" ? "active" : ""}" onclick="setArcadeSubTab('survival')">
          ⚡ 60秒試毒生存
        </button>
        <button class="filter-pill ${arcadeSubTab === "match" ? "active" : ""}" onclick="setArcadeSubTab('match')">
          🧩 百草單字消消樂
        </button>
        <button class="filter-pill ${arcadeSubTab === "gacha" ? "active" : ""}" onclick="setArcadeSubTab('gacha')">
          🎲 盲盒與護身符 ${(state.gachaTickets || 0) > 0 ? `(🎟️${state.gachaTickets})` : ""}
        </button>
      </div>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:0.84rem;color:var(--gold-light);">
        <span>🎟️ 尋寶券：<strong>${state.gachaTickets || 0}</strong></span>
        <span>🃏 護身符：<strong>${(state.equippedCards || []).length}/3</strong></span>
      </div>
    </div>
  `;

  let body = "";
  if (arcadeSubTab === "boss") {
    body = renderBossBattleView();
  } else if (arcadeSubTab === "survival") {
    body = renderSurvivalView();
  } else if (arcadeSubTab === "match") {
    body = renderMatchView();
  } else {
    body = renderGachaView();
  }

  container.innerHTML = subTabsHtml + body;
}

// ============================================================================
// 玩法 1：⚡ 60 秒御膳試毒生存戰
// ============================================================================
function setSurvivalFilter(f) {
  SoundSystem.playClick();
  svFilter = f;
  renderMainView();
}

function buildSurvivalQueue() {
  let pool = POISON_SURVIVAL_DECK.slice();
  if (svFilter === "B1") pool = pool.filter(x => x.book === "B1");
  else if (svFilter === "B3") pool = pool.filter(x => x.book === "B3");
  else if (svFilter === "B1B3") pool = pool.filter(x => x.book === "B1" || x.book === "B3");

  // Fisher-Yates 洗牌防連抽
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool;
}

function drawNextSurvivalCard() {
  if (svQueue.length === 0) {
    svQueue = buildSurvivalQueue();
  }
  const raw = svQueue.pop();
  if (raw.mode === "choice") {
    svCurrent = prepareShuffledQuestion(raw);
  } else {
    svCurrent = { ...raw };
  }
}

function startSurvivalRun() {
  SoundSystem.playClick();
  stopArcadeTimers();
  const buffs = getTalismanBuffs();
  svRunning = true;
  svFinished = false;
  svTimeLeft = 60;
  svLives = 3 + (buffs.survivalHeart || 0);
  svScore = 0;
  svCombo = 0;
  svMaxCombo = 0;
  svCorrectCount = 0;
  svLastFeedback = null;
  svQueue = buildSurvivalQueue();
  drawNextSurvivalCard();

  svTimerId = setInterval(() => {
    if (!svRunning) return;
    svTimeLeft--;
    if (svTimeLeft <= 10 && svTimeLeft > 0) {
      SoundSystem.playTick();
    }
    const timerEl = document.getElementById("sv-timer-val");
    if (timerEl) {
      timerEl.textContent = `${svTimeLeft}s`;
      timerEl.classList.toggle("danger-pulse", svTimeLeft <= 10);
    }
    if (svTimeLeft <= 0) {
      endSurvivalRun("時間到！御膳試毒結束！");
    }
  }, 1000);

  renderMainView();
}

function answerSurvivalJudge(playerSaysPoison) {
  if (!svRunning || !svCurrent || svCurrent.mode !== "judge") return;
  const ok = playerSaysPoison === svCurrent.isPoison;
  handleSurvivalOutcome(ok, svCurrent.fixNote);
}

function answerSurvivalChoice(idx) {
  if (!svRunning || !svCurrent || svCurrent.mode !== "choice") return;
  const ok = idx === svCurrent.shuffledAnswer;
  handleSurvivalOutcome(ok, svCurrent.fixNote);
}

function handleSurvivalOutcome(ok, note) {
  state.totalAnswered++;
  if (ok) {
    state.totalCorrect++;
    svCorrectCount++;
    svCombo++;
    if (svCombo > svMaxCombo) svMaxCombo = svCombo;
    updateBestCombo(svCombo);
    trackDailyProgress("correct", 1);
    onCorrectEnglishAnswerHook();

    const feverMult = svCombo >= 3 ? 2 : 1;
    const pts = (10 + Math.min(15, svCombo * 2)) * feverMult;
    svScore += pts;
    svLastFeedback = { ok: true, text: `✨ +${pts} 分${feverMult > 1 ? " (狂熱×2!)" : ""}｜${note}` };

    if (svCombo === 3 || svCombo === 5 || svCombo === 10) {
      SoundSystem.playFever();
      FX.setFever(true);
      FX.floatText(`🔥 貓貓試毒狂熱 COMBO x${svCombo}！`, "fever");
      FX.burst(null, null, 28);
    } else {
      SoundSystem.playCorrect(svCombo);
      FX.floatText(`+${pts} 分${svCombo >= 2 ? ` (${svCombo}連擊!)` : ""}`, "gold");
      FX.burst(null, null, 12);
    }
  } else {
    svLives--;
    svCombo = 0;
    FX.setFever(false);
    SoundSystem.playWrong();
    svLastFeedback = { ok: false, text: `💥 踩到陷阱！扣 1 顆心｜${note}` };
    FX.floatText("💔 試毒失誤！", "danger");
    if (svLives <= 0) {
      endSurvivalRun("三顆心已耗盡，貓貓被壬氏強制送去休息了！");
      return;
    }
  }

  drawNextSurvivalCard();
  saveState();
  renderMainView();
  if (!ok) FX.shake("#sv-dish-card");
}

function endSurvivalRun(reasonText) {
  stopArcadeTimers();
  svFinished = true;

  const isNewRecord = svScore > (state.survivalBest || 0);
  if (isNewRecord) state.survivalBest = svScore;

  const silverEarned = applySilverBonus(Math.max(15, Math.round(svScore * 0.45)));
  const expEarned = applyExpBonus(Math.max(20, Math.round(svScore * 0.55)));
  state.silver += silverEarned;
  state.exp += expEarned;
  trackDailyProgress("survival", 1);
  window._lastSvSummary = { reasonText, isNewRecord, silverEarned, expEarned };

  saveState();
  if (svScore >= 100 || isNewRecord) {
    FX.fireworks();
    FX.showStamp(isNewRecord ? "刷新紀錄！" : "御膳試毒王", `${svScore} 分`);
  } else {
    SoundSystem.playFanfare();
  }
  renderMainView();
}

function renderSurvivalView() {
  if (!svRunning && !svFinished) {
    return `
      <div class="case-stage-shell" style="text-align:center;padding:28px 20px;">
        <div style="font-size:2.8rem;margin-bottom:6px;">⚡🍽️🧪</div>
        <h3 class="serif-title" style="font-size:1.5rem;color:var(--gold-light);margin-bottom:8px;">60 秒御膳試毒生存戰</h3>
        <p style="color:var(--text-muted);max-width:560px;margin:0 auto 16px;">
          皇宮晚宴不斷端上英文佳餚！妳只有 <strong>60 秒</strong> 與 <strong>3 顆心 ❤️❤️❤️</strong>：<br/>
          快速揪出<strong>「☠️ 文法有毒」</strong>或<strong>「🍵 安全無毒」</strong>，以及 2 選 1 閃電解藥！<br/>
          連續答對 3 題啟動 <strong>🔥 貓貓狂熱模式（分數 ×2）</strong>，拚出最高紀錄拿大量賞銀！
        </p>

        <div class="pill-group" style="justify-content:center;margin-bottom:20px;">
          ${[
            ["B1B3", "🌟 國一 B1 ＋ 國二 B3 精選（推薦）"],
            ["B1", "📘 只考國一上 B1"],
            ["B3", "📗 只考國二上 B3"],
            ["ALL", "🔥 全六冊混合地獄級"]
          ].map(([k, lbl]) =>
            `<button class="filter-pill ${svFilter === k ? "active" : ""}" onclick="setSurvivalFilter('${k}')">${lbl}</button>`
          ).join("")}
        </div>

        <button class="btn-gold" style="font-size:1.05rem;padding:12px 28px;" onclick="startSurvivalRun()">
          🔥 開始 60 秒御膳試毒！
        </button>
      </div>
    `;
  }

  if (svFinished) {
    const sum = window._lastSvSummary || { reasonText: "", isNewRecord: false, silverEarned: 20, expEarned: 25 };
    return `
      <div class="case-stage-shell" style="text-align:center;padding:30px 20px;">
        <div style="font-size:2.6rem;margin-bottom:6px;">${sum.isNewRecord ? "🏆✨🎉" : "🍽️✨"}</div>
        <h3 class="serif-title" style="font-size:1.55rem;color:var(--gold-light);margin-bottom:6px;">
          ${sum.isNewRecord ? "新紀錄誕生！" : "試毒任務結算"} — ${svScore} 分
        </h3>
        <p style="color:var(--text-muted);margin-bottom:14px;">${escapeHtml(sum.reasonText)}</p>
        <div class="hero-stats-box" style="max-width:480px;margin:0 auto 18px;grid-template-columns:repeat(3,1fr);">
          <div class="mini-metric"><span class="num">${svCorrectCount}</span><span class="lbl">成功驗菜</span></div>
          <div class="mini-metric"><span class="num">${svMaxCombo}</span><span class="lbl">最高連擊</span></div>
          <div class="mini-metric"><span class="num">${state.survivalBest || 0}</span><span class="lbl">歷史最高分</span></div>
        </div>
        <div class="stat-pill" style="margin-bottom:20px;font-size:0.95rem;">
          🎁 獲得賞銀 <strong>+${sum.silverEarned}</strong> ・ 經驗 <strong>+${sum.expEarned}</strong>
        </div>
        <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;">
          <button class="btn-gold" onclick="startSurvivalRun()">⚡ 再來一局刷高分！</button>
          <button class="btn-secondary" onclick="setArcadeSubTab('gacha')">🎲 去抽尋寶盲盒</button>
        </div>
      </div>
    `;
  }

  const c = svCurrent;
  const maxHearts = 3 + (getTalismanBuffs().survivalHeart || 0);
  const hearts = "❤️".repeat(svLives) + "🖤".repeat(Math.max(0, maxHearts - svLives));
  const feverTag = svCombo >= 3 ? `<span class="fever-badge">🔥 狂熱 ×2 (COMBO ${svCombo})</span>` : (svCombo >= 2 ? `<span class="grade-tag">✨ ${svCombo} 連擊</span>` : "");

  return `
    <div class="case-stage-shell">
      <div class="survival-hud">
        <div class="sv-hud-item"><span>剩餘時間</span><strong id="sv-timer-val" class="${svTimeLeft <= 10 ? "danger-pulse" : ""}">${svTimeLeft}s</strong></div>
        <div class="sv-hud-item"><span>生命</span><strong>${hearts}</strong></div>
        <div class="sv-hud-item"><span>得分</span><strong style="color:var(--gold-light);">${svScore}</strong></div>
        <div>${feverTag}</div>
        <button class="btn-secondary" style="padding:5px 11px;font-size:0.8rem;" onclick="endSurvivalRun('主動結束試毒')">結束</button>
      </div>

      ${svLastFeedback ? `
        <div class="sv-feedback ${svLastFeedback.ok ? "ok" : "bad"}">${escapeHtml(svLastFeedback.text)}</div>
      ` : ""}

      <div id="sv-dish-card" class="question-box" style="text-align:center;padding:24px 18px;">
        <div style="display:flex;justify-content:center;align-items:center;gap:10px;margin-bottom:12px;flex-wrap:wrap;">
          <span class="chapter-tag">${escapeHtml(c.dish)}</span>
          <span class="grade-tag">${c.book === "ALL" ? "綜合試毒" : `翰林 ${c.book}`}</span>
          <button class="tts-btn" data-tts="${escapeHtml(c.statementEn || c.promptEn)}">🔊 朗讀</button>
        </div>

        ${c.mode === "judge" ? `
          <p class="en-text" style="font-size:1.25rem;font-weight:800;color:#fff;margin-bottom:10px;line-height:1.5;">
            "${escapeHtml(c.statementEn)}"
          </p>
          <p style="font-size:0.88rem;color:var(--text-muted);margin-bottom:20px;">這句英文的文法與用字是否完全正確？</p>
          <div class="survival-btn-row">
            <button class="sv-action-btn safe" onclick="answerSurvivalJudge(false)">
              <span style="font-size:1.5rem;">🍵</span>
              <div><strong>安全無毒！</strong><small>英文完全正確</small></div>
            </button>
            <button class="sv-action-btn poison" onclick="answerSurvivalJudge(true)">
              <span style="font-size:1.5rem;">☠️</span>
              <div><strong>有毒快吐掉！</strong><small>藏有文法／拼字錯誤</small></div>
            </button>
          </div>
        ` : `
          <p class="en-text" style="font-size:1.25rem;font-weight:800;color:#fff;margin-bottom:18px;line-height:1.5;">
            ${escapeHtml(c.promptEn)}
          </p>
          <div class="survival-btn-row">
            ${c.shuffledOptions.map((opt, idx) => `
              <button class="sv-action-btn choice en-text" onclick="answerSurvivalChoice(${idx})">
                <span class="opt-letter">${idx === 0 ? "A" : "B"}</span>
                <strong style="font-size:1.12rem;">${escapeHtml(opt)}</strong>
              </button>
            `).join("")}
          </div>
        `}
      </div>
    </div>
  `;
}

// ============================================================================
// 玩法 2：🧩 百草單字配對消消樂
// ============================================================================
function getMatchWordPool(source) {
  if (source === "CUSTOM") {
    return (state.customWords || []).map(w => ({ en: w.word, zh: w.zh }));
  }
  if (source === "ALL") {
    return getMergedVocabulary().map(w => ({ en: w.word, zh: w.zh }));
  }
  const book = HANLIN_BOOKS.find(b => b.bookId === source);
  const fromBook = book ? book.vocab.map(v => ({ en: v.word, zh: v.zh })) : [];
  const fromDict = VOCAB_DICTIONARY.filter(v => v.book === source).map(v => ({ en: v.word, zh: v.zh }));
  const seen = new Set();
  const merged = [];
  for (const item of [...fromBook, ...fromDict]) {
    const k = item.en.toLowerCase();
    if (!seen.has(k)) {
      seen.add(k);
      merged.push(item);
    }
  }
  return merged;
}

function setMatchSource(src) {
  SoundSystem.playClick();
  matchSource = src;
  initMatchWave();
  renderMainView();
}

function initMatchWave() {
  if (matchTimerId) {
    clearInterval(matchTimerId);
    matchTimerId = null;
  }
  let pool = getMatchWordPool(matchSource);
  if (pool.length < 4) {
    if (matchSource === "CUSTOM") {
      matchTiles = [];
      matchWaveDone = false;
      return;
    }
    pool = getMatchWordPool("ALL");
  }

  // 洗牌後取最多 6 組（12 張牌）
  const shuffled = pool.slice().sort(() => Math.random() - 0.5).slice(0, Math.min(6, pool.length));
  const tiles = [];
  shuffled.forEach((pair, idx) => {
    // 簡短化中文以利牌面美觀
    const shortZh = pair.zh.replace(/（[^）]*）/g, "").split("；")[0].trim();
    tiles.push({ uid: `e_${idx}`, pairId: idx, text: pair.en, side: "en", matched: false });
    tiles.push({ uid: `z_${idx}`, pairId: idx, text: shortZh, side: "zh", matched: false });
  });
  for (let i = tiles.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
  }

  matchTiles = tiles;
  matchSelected = [];
  matchCombo = 0;
  matchMoves = 0;
  matchWaveDone = false;
  matchLock = false;
  matchStartTime = Date.now();
  matchElapsedSec = 0;

  matchTimerId = setInterval(() => {
    if (matchWaveDone || currentTab !== "arcade" || arcadeSubTab !== "match") return;
    matchElapsedSec = Math.floor((Date.now() - matchStartTime) / 1000);
    const el = document.getElementById("match-timer-val");
    if (el) el.textContent = `${matchElapsedSec}s`;
  }, 1000);
}

function tapMatchTile(uid) {
  if (matchLock || matchWaveDone) return;
  const tile = matchTiles.find(t => t.uid === uid);
  if (!tile || tile.matched) return;
  if (matchSelected.includes(uid)) {
    matchSelected = matchSelected.filter(x => x !== uid);
    renderMainView();
    return;
  }

  SoundSystem.playClick();
  if (tile.side === "en") SoundSystem.speak(tile.text);
  matchSelected.push(uid);

  if (matchSelected.length < 2) {
    renderMainView();
    return;
  }

  matchMoves++;
  const [t1, t2] = matchSelected.map(id => matchTiles.find(t => t.uid === id));
  if (t1.pairId === t2.pairId && t1.side !== t2.side) {
    // 配對成功！
    t1.matched = true;
    t2.matched = true;
    matchSelected = [];
    matchCombo++;
    updateBestCombo(matchCombo);
    trackDailyProgress("correct", 1);
    onCorrectEnglishAnswerHook();

    const enWord = t1.side === "en" ? t1.text : t2.text;
    markWordLearned(enWord);
    SoundSystem.playMatch(matchCombo);
    FX.burst(null, null, 14);
    if (matchCombo >= 3) {
      FX.setFever(true);
      FX.floatText(`🧩 ${matchCombo} 連消！`, "fever");
    } else {
      FX.floatText(`✨ 配對成功！`, "gold");
    }

    if (matchTiles.every(t => t.matched)) {
      finishMatchWave();
    } else {
      saveState();
      renderMainView();
    }
  } else {
    // 配對錯誤
    matchLock = true;
    matchCombo = 0;
    FX.setFever(false);
    SoundSystem.playWrong();
    renderMainView();
    FX.shake(".match-grid");
    setTimeout(() => {
      matchSelected = [];
      matchLock = false;
      if (currentTab === "arcade" && arcadeSubTab === "match") renderMainView();
    }, 460);
  }
}

function finishMatchWave() {
  matchWaveDone = true;
  if (matchTimerId) {
    clearInterval(matchTimerId);
    matchTimerId = null;
  }
  matchElapsedSec = Math.max(1, Math.floor((Date.now() - matchStartTime) / 1000));
  state.matchWins = (state.matchWins || 0) + 1;

  const buffs = getTalismanBuffs();
  const fastLimit = 25 + (buffs.matchTimeSec || 0);
  const medLimit = 45 + (buffs.matchTimeSec || 0);
  const speedBonus = matchElapsedSec <= fastLimit ? 20 : matchElapsedSec <= medLimit ? 10 : 0;
  const silverGain = applySilverBonus(30 + speedBonus);
  const expGain = applyExpBonus(35 + speedBonus);
  state.silver += silverGain;
  state.exp += expGain;
  trackDailyProgress("match", 1);
  window._lastMatchReward = { silverGain, expGain, speedBonus };

  saveState();
  FX.fireworks();
  FX.showStamp("清盤大成功！", `${matchElapsedSec} 秒`);
  renderMainView();
}

function renderMatchView() {
  const srcPills = [
    ["B1", "📘 翰林 B1 (國一上)"],
    ["B3", "📗 翰林 B3 (國二上)"],
    ["B2", "B2"],
    ["B4", "B4"],
    ["B5", "B5"],
    ["B6", "B6"],
    ["CUSTOM", `📝 我的自訂單字 (${(state.customWords || []).length})`],
    ["ALL", "全冊混搭"]
  ].map(([k, lbl]) =>
    `<button class="filter-pill ${matchSource === k ? "active" : ""}" onclick="setMatchSource('${k}')">${lbl}</button>`
  ).join("");

  if (matchSource === "CUSTOM" && (state.customWords || []).length < 4) {
    return `
      <div class="case-stage-shell" style="text-align:center;padding:30px 20px;">
        <div class="pill-group" style="justify-content:center;margin-bottom:18px;">${srcPills}</div>
        <div style="font-size:2.4rem;margin-bottom:8px;">📝</div>
        <h4 class="serif-title" style="color:var(--gold-light);margin-bottom:8px;">自訂單字本至少需要 4 個單字才能開局消消樂！</h4>
        <p style="color:var(--text-muted);margin-bottom:16px;">把學校發的段考單字表貼進「自訂單字本」，就能用自己的課本範圍玩配對消消樂囉！</p>
        <button class="btn-gold" onclick="openCustomWordbookTab()">前往建立自訂單字本 ▶</button>
      </div>
    `;
  }

  const tilesHtml = matchTiles.map(t => {
    const isSel = matchSelected.includes(t.uid);
    const isErr = matchLock && isSel;
    return `
      <button class="match-tile ${t.side === "en" ? "tile-en en-text" : "tile-zh"} ${isSel ? "selected" : ""} ${isErr ? "wrong" : ""} ${t.matched ? "matched" : ""}"
        ${t.matched ? "disabled" : ""} onclick="tapMatchTile('${t.uid}')">
        <span>${escapeHtml(t.text)}</span>
      </button>
    `;
  }).join("");

  const r = window._lastMatchReward || { silverGain: 30, expGain: 35, speedBonus: 0 };

  return `
    <div class="case-stage-shell">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px;">
        <div class="pill-group">${srcPills}</div>
        <div style="display:flex;gap:10px;align-items:center;font-size:0.88rem;">
          <span>⏱️ <strong id="match-timer-val">${matchElapsedSec}s</strong></span>
          <span>🔥 連消：<strong style="color:var(--gold-light);">${matchCombo}</strong></span>
          <button class="btn-secondary" style="padding:5px 10px;font-size:0.8rem;" onclick="initMatchWave();renderMainView();">🔄 重洗牌組</button>
        </div>
      </div>

      ${matchWaveDone ? `
        <div style="text-align:center;padding:24px 12px;">
          <div style="font-size:2.5rem;">🎉🧩✨</div>
          <h4 class="serif-title" style="font-size:1.4rem;color:var(--gold-light);margin:6px 0;">
            ${matchElapsedSec} 秒清盤！（共 ${matchMoves} 次配對）
          </h4>
          <p style="color:var(--text-muted);margin-bottom:16px;">
            獲得賞銀 <strong style="color:var(--gold-light);">+${r.silverGain}</strong>${r.speedBonus > 0 ? `（含神速加成 +${r.speedBonus}）` : ""} ・ 經驗 <strong>+${r.expGain}</strong>
          </p>
          <button class="btn-gold" onclick="initMatchWave();renderMainView();">⚡ 發下一波新牌組 ▶</button>
        </div>
      ` : `
        <p style="font-size:0.85rem;color:var(--text-muted);margin-bottom:12px;">
          點選一張「英文牌（翠綠邊）」與對應的「中文牌（金邊）」配對消除！點英文牌會同步朗讀發音 🔊
        </p>
        <div class="match-grid">${tilesHtml}</div>
      `}
    </div>
  `;
}

// ============================================================================
// 玩法 3：🎲 尚藥局神秘尋寶盲盒 (含 5 抽 SR+ 保底 & 10 抽 SSR 保底)
// ============================================================================
function rollSingleGachaCard() {
  state.gachaPitySr = (state.gachaPitySr || 0) + 1;
  state.gachaPitySsr = (state.gachaPitySsr || 0) + 1;

  let rarity = "N";
  if (state.gachaPitySsr >= 10) {
    rarity = "SSR";
  } else if (state.gachaPitySr >= 5) {
    rarity = Math.random() < 0.25 ? "SSR" : "SR";
  } else {
    const roll = Math.random();
    if (roll < 0.06) rarity = "SSR";
    else if (roll < 0.22) rarity = "SR";
    else if (roll < 0.54) rarity = "R";
    else rarity = "N";
  }

  if (rarity === "SSR") {
    state.gachaPitySsr = 0;
    state.gachaPitySr = 0;
  } else if (rarity === "SR") {
    state.gachaPitySr = 0;
  }

  const candidates = TREASURE_CARDS.filter(c => c.rarity === rarity);
  const unowned = candidates.filter(c => !(state.unlockedCards || []).includes(c.id));
  const pool = unowned.length > 0 ? unowned : candidates;
  const card = pool[Math.floor(Math.random() * pool.length)];

  if (!state.unlockedCards) state.unlockedCards = [];
  if (!state.cardShards) state.cardShards = {};
  const isNew = !state.unlockedCards.includes(card.id);
  let dustRefund = 0;
  if (isNew) {
    state.unlockedCards.push(card.id);
  } else {
    dustRefund = card.dust;
    state.silver += dustRefund;
    state.cardShards[card.id] = (state.cardShards[card.id] || 0) + 1;
  }
  return { card, isNew, dustRefund };
}

function drawGacha(count, useTicket = false) {
  if (gachaDrawing) return;

  if (useTicket) {
    if ((state.gachaTickets || 0) < count) {
      SoundSystem.playWrong();
      showToast("尋寶券不足！完成每日密令或成就徽章就能免費領取尋寶券！");
      return;
    }
    state.gachaTickets -= count;
  } else {
    const cost = count === 5 ? 220 : 50;
    if (state.silver < cost) {
      SoundSystem.playWrong();
      showToast(`賞銀不足！還差 ${cost - state.silver} 賞銀，去試毒生存或消消樂賺一下吧！`);
      return;
    }
    state.silver -= cost;
  }

  gachaDrawing = true;
  gachaLastResults = [];
  SoundSystem.playGachaSpin();
  renderMainView();

  setTimeout(() => {
    const results = [];
    for (let i = 0; i < count; i++) {
      results.push(rollSingleGachaCard());
    }
    gachaLastResults = results;
    gachaDrawing = false;
    trackDailyProgress("gacha", count);
    saveState();

    const bestRarity = results.some(r => r.card.rarity === "SSR")
      ? "SSR"
      : results.some(r => r.card.rarity === "SR") ? "SR" : "R";
    SoundSystem.playGachaReveal(bestRarity);
    if (bestRarity === "SSR") {
      FX.fireworks();
      FX.showStamp("SSR 傳說降臨！", "牛黃歐皇運勢");
    } else if (bestRarity === "SR") {
      FX.burst(null, null, 34);
    } else {
      FX.burst(null, null, 18);
    }
    renderMainView();
  }, 560);
}

function renderGachaView() {
  ensureMobileState(state);
  const tickets = state.gachaTickets || 0;
  const srLeft = Math.max(1, 5 - (state.gachaPitySr || 0));
  const ssrLeft = Math.max(1, 10 - (state.gachaPitySsr || 0));
  const ownedCount = (state.unlockedCards || []).length;
  const equippedIds = state.equippedCards || [];

  const equippedBarHtml = [0, 1, 2].map(slotIdx => {
    const cid = equippedIds[slotIdx];
    const card = cid ? TREASURE_CARDS.find(x => x.id === cid) : null;
    if (!card) {
      return `<div class="talisman-slot empty"><span>護身符欄 ${slotIdx + 1}</span><small>點下方閃卡裝備</small></div>`;
    }
    const thumbHtml = card.art
      ? `<div class="talisman-slot-thumb"><img src="${card.art}" alt="${escapeHtml(card.nameZh)}" onerror="this.style.display='none';this.nextElementSibling.style.display='grid';" /><span style="display:none;">${card.icon}</span></div>`
      : `<div style="font-size:1.45rem;">${card.icon}</div>`;
    return `
      <div class="talisman-slot filled rarity-card-${card.rarity}" onclick="toggleEquipCard('${card.id}')" title="點擊卸下">
        ${thumbHtml}
        <div>
          <div style="font-weight:700;font-size:0.82rem;color:#fff;">${escapeHtml(card.nameZh)} ★${getCardStarLevel(card.id)}</div>
          <div style="font-size:0.72rem;color:var(--gold-light);">${escapeHtml(getCardEffectText(card.id))}</div>
        </div>
      </div>
    `;
  }).join("");

  const renderCardArt = (card, unlocked) => {
    if (!unlocked) return SvgArt.cardMedallion("❓", "N");
    if (card.art) {
      const wrapCls = card.rarity === "SSR"
        ? "ssr-card-art-wrap"
        : `card-art-wrap card-art-${card.rarity}`;
      return `
        <div class="${wrapCls}">
          <img src="${card.art}" alt="${escapeHtml(card.nameZh)}" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='grid';" />
          <div class="avatar-fallback" style="display:none;">${card.icon}</div>
        </div>
      `;
    }
    return SvgArt.cardMedallion(card.icon, card.rarity);
  };

  const resultsHtml = gachaDrawing
    ? `<div class="gacha-stage-loading">${SvgArt.gachaChest(true)}<p style="color:var(--gold-light);font-weight:700;">尚藥局朱漆鑲金錦盒開啟中……</p></div>`
    : (gachaLastResults.length > 0 ? `
        <div style="margin-bottom:20px;">
          <h4 class="serif-title" style="color:var(--gold-light);margin-bottom:10px;">✨ 本次尋寶開箱結果：</h4>
          <div class="gacha-results-grid">
            ${gachaLastResults.map((r, idx) => `
              <div class="treasure-card rarity-card-${r.card.rarity} gacha-pop" style="animation-delay:${idx * 0.09}s;">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <span class="tc-rarity tc-${r.card.rarity}">${r.card.rarity}</span>
                  <span style="font-size:0.73rem;color:${r.isNew ? "#6cf0c2" : "var(--gold-light)"};font-weight:700;">
                    ${r.isNew ? "🆕 新收藏！" : `碎片+1 / +${r.dustRefund}銀`}
                  </span>
                </div>
                ${renderCardArt(r.card, true)}
                <div class="serif-title" style="font-weight:700;color:#fff;font-size:0.96rem;">${escapeHtml(r.card.nameZh)}</div>
                <div style="font-size:0.75rem;color:var(--gold-light);font-weight:600;margin:3px 0;">🃏 ${escapeHtml(getCardEffectText(r.card.id))}</div>
                <p class="en-text" style="font-size:0.76rem;color:#ece7db;margin-top:4px;">"${escapeHtml(r.card.quoteEn)}"</p>
                <button class="tts-btn" style="margin-top:6px;align-self:center;" data-tts="${escapeHtml(r.card.quoteEn)}">🔊 語錄</button>
              </div>
            `).join("")}
          </div>
        </div>
      ` : "");

  const albumHtml = TREASURE_CARDS.map(card => {
    const owned = (state.unlockedCards || []).includes(card.id);
    const isEq = equippedIds.includes(card.id);
    const star = getCardStarLevel(card.id);
    const shards = (state.cardShards && state.cardShards[card.id]) || 0;
    const upCost = getCardUpgradeCost(card.id);
    return `
      <div class="treasure-card rarity-card-${owned ? card.rarity : "locked"} ${isEq ? "talisman-equipped" : ""}">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span class="tc-rarity tc-${card.rarity}">${card.rarity}</span>
          <span style="font-size:0.73rem;color:${isEq ? "#6cf0c2" : "var(--gold-light)"};font-weight:700;">
            ${owned ? (isEq ? `✓ 裝備中 ★${star}` : `★${star}`) : "🔒 未獲得"}
          </span>
        </div>
        ${renderCardArt(card, owned)}
        <div class="serif-title" style="font-weight:700;color:${owned ? "#fff" : "var(--text-muted)"};font-size:0.94rem;">
          ${owned ? escapeHtml(card.nameZh) : "未知宮廷珍藏"}
        </div>
        <div style="font-size:0.75rem;color:var(--gold-light);margin:3px 0;">
          🃏 ${escapeHtml(getCardEffectText(card.id))}
        </div>
        ${owned ? `
          <p class="en-text" style="font-size:0.74rem;color:#e8e3d6;margin-top:2px;">"${escapeHtml(card.quoteEn)}"</p>
          <div style="display:flex;gap:5px;justify-content:center;flex-wrap:wrap;margin-top:6px;">
            <button class="${isEq ? "btn-secondary" : "btn-primary"}" style="padding:4px 9px;font-size:0.75rem;" onclick="toggleEquipCard('${card.id}')">
              ${isEq ? "卸下" : "裝備上場"}
            </button>
            ${upCost !== null
              ? `<button class="btn-gold" style="padding:4px 8px;font-size:0.74rem;${shards < upCost ? "opacity:0.45;" : ""}" onclick="upgradeCardStar('${card.id}')">⬆️升星(${shards}/${upCost})</button>`
              : `<span style="font-size:0.72rem;color:var(--gold-light);align-self:center;">👑滿星</span>`}
            <button class="tts-btn" style="padding:3px 7px;" data-tts="${escapeHtml(card.quoteEn)}">🔊</button>
          </div>
        ` : `<p style="font-size:0.74rem;color:var(--text-muted);margin-top:6px;">抽盲盒解鎖並裝備此護身符技能！</p>`}
      </div>
    `;
  }).join("");

  return `
    <div class="hl-hero-card" style="margin-bottom:16px;">
      <div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:6px;">
          <span class="chapter-tag">10抽必中 SSR 保底</span>
          <span class="grade-tag">距 SR+：${srLeft} 抽</span>
          <span class="grade-tag">距 SSR：${ssrLeft} 抽</span>
        </div>
        <h3 class="serif-title" style="font-size:1.28rem;color:var(--gold-light);margin-bottom:4px;">🎲 尚藥局神秘尋寶盲盒 ＆ 護身符升星</h3>
        <p style="font-size:0.84rem;color:var(--text-muted);">
          抽到閃卡可裝備至下方 <strong>3 格護身符欄位</strong> 在全模式生效！重複抽到會給 <strong>賞銀＋升星碎片</strong>，最高突破至 ★5！
        </p>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        ${tickets > 0 ? `<button class="btn-primary" onclick="drawGacha(1, true)">🎟️ 免費抽 1 次 (餘 ${tickets})</button>` : ""}
        <button class="btn-secondary" onclick="drawGacha(1, false)">🎁 單抽 (50銀)</button>
        <button class="btn-gold" onclick="drawGacha(5, false)">✨ 五連抽 (220銀・必SR+)</button>
      </div>
    </div>

    <div class="talisman-loadout-bar">
      <div style="font-size:0.84rem;font-weight:700;color:var(--gold-light);margin-bottom:8px;">🃏 當前出戰護身符（${equippedIds.length} / 3 ・ 點擊已裝備卡片可卸下）</div>
      <div class="talisman-slots-grid">${equippedBarHtml}</div>
    </div>

    ${resultsHtml}

    <div class="section-heading">
      <h4 class="serif-title" style="color:var(--gold-light);">🃏 尚藥局閃卡圖鑑（已收集 ${ownedCount} / ${TREASURE_CARDS.length}）</h4>
      <button class="btn-secondary" style="font-size:0.82rem;" onclick="openProfileModal('frames')">🖼️ 更換貓貓頭像框</button>
    </div>
    <div class="gacha-album-grid">${albumHtml}</div>
  `;
}
