// ============================================================================
// 藥師少女的英語獨語 — M2 ⚔️ RPG 毒理試煉 BOSS 討伐戰引擎
// 具備：BOSS／玩家動態血條、連擊怒氣必殺技（300%暴擊）、護身符被動與護盾、討伐獎勵
// ============================================================================

let bossActive = null; // BOSS_ROSTER 項目
let bossState = "select"; // select | fighting | victory | defeat
let bossHp = 0;
let playerHp = 100;
let playerMaxHp = 100;
let bossRage = 0; // 0 ~ 100
let bossCombo = 0;
let bossShieldLeft = 0;
let bossQueue = [];
let bossCurrentQ = null;
let bossAnswered = false;
let bossLog = "";
let bossLastReward = null;

function buildBossQuestionPool(source) {
  const hlAll = HANLIN_BOOKS.flatMap(b => b.questions.map(q => ({ ...q, book: b.bookId })));
  const prAll = PRACTICE_BANK.slice();
  const combined = [...hlAll, ...prAll];

  let pool = combined;
  if (source === "B1") pool = combined.filter(q => q.book === "B1");
  else if (source === "B3") pool = combined.filter(q => q.book === "B3");
  else if (source === "B1B3") pool = combined.filter(q => q.book === "B1" || q.book === "B3");

  if (pool.length === 0) pool = combined;
  const arr = pool.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function drawNextBossQuestion() {
  bossAnswered = false;
  if (bossQueue.length === 0) {
    bossQueue = buildBossQuestionPool(bossActive.questionSource);
  }
  bossCurrentQ = prepareShuffledQuestion(bossQueue.pop());
}

function startBossBattle(bossId) {
  SoundSystem.playClick();
  const b = BOSS_ROSTER.find(x => x.id === bossId);
  if (!b) return;
  const buffs = getTalismanBuffs();

  bossActive = b;
  bossState = "fighting";
  bossHp = b.maxHp;
  playerMaxHp = b.playerHp;
  playerHp = b.playerHp;
  bossRage = 0;
  bossCombo = 0;
  bossShieldLeft = buffs.battleShield || 0;
  bossQueue = buildBossQuestionPool(b.questionSource);
  bossLog = b.introQuote;
  bossLastReward = null;
  drawNextBossQuestion();

  SoundSystem.playFever();
  renderMainView();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function exitBossBattle() {
  SoundSystem.playClick();
  SoundSystem.stopSpeak();
  bossActive = null;
  bossState = "select";
  FX.setFever(false);
  renderMainView();
}

function castBossUltimate() {
  if (bossState !== "fighting" || bossRage < 100 || !bossActive) return;
  const buffs = getTalismanBuffs();
  const ultDmg = Math.round(185 * (1 + (buffs.bossAtkPct || 0) / 100));
  bossRage = 0;
  bossHp = Math.max(0, bossHp - ultDmg);
  bossLog = `🔥 貓貓施放必殺技【牛黃極毒解析】！造成 ${ultDmg} 點超級暴擊傷害！！`;

  const partner = getActivePartnerChar();
  SoundSystem.playBrewJackpot();
  FX.fireworks();
  FX.showUltimateCutin(partner, "牛黃極毒解析・奧義連斬！", `💥 暴擊 -${ultDmg} 傷害！`);
  FX.floatText(`💥 必殺技暴擊 -${ultDmg}！`, "fever");

  if (bossHp <= 0) {
    winBossBattle();
    return;
  }
  renderMainView();
  FX.shake("#boss-sprite-panel");
}

function answerBossQuestion(choiceIdx) {
  if (bossState !== "fighting" || bossAnswered || !bossCurrentQ) return;
  bossAnswered = true;
  bossCurrentQ.userChoice = choiceIdx;
  state.totalAnswered++;

  const buffs = getTalismanBuffs();
  const isRight = choiceIdx === bossCurrentQ.shuffledAnswer;

  if (isRight) {
    state.totalCorrect++;
    bossCombo++;
    updateBestCombo(bossCombo);
    trackDailyProgress("correct", 1);
    onCorrectEnglishAnswerHook();
    markWordLearned(bossCurrentQ.vocabWord);

    const isCrit = bossCombo >= 3;
    const rawDmg = (58 + Math.min(36, bossCombo * 9)) * (isCrit ? 1.25 : 1) * (1 + (buffs.bossAtkPct || 0) / 100);
    const dmg = Math.round(rawDmg);
    bossHp = Math.max(0, bossHp - dmg);
    bossRage = Math.min(100, bossRage + 35);
    bossLog = `⚔️ 貓貓精準識破！對「${bossActive.name}」造成 ${dmg} 點${isCrit ? "暴擊" : ""}傷害！${bossRage >= 100 ? "（🔥 必殺技已就緒！）" : ""}`;

    if (isCrit) {
      SoundSystem.playFever();
      FX.setFever(true);
      FX.burst(null, null, 24);
      FX.floatText(`💥 暴擊 -${dmg}！`, "fever");
    } else {
      SoundSystem.playCorrect(bossCombo);
      FX.burst(null, null, 14);
      FX.floatText(`⚔️ -${dmg} 傷害！`, "gold");
    }

    SoundSystem.speak(SoundSystem.buildSpokenAnswer(bossCurrentQ));
    saveState();

    if (bossHp <= 0) {
      winBossBattle();
      return;
    }
    renderMainView();
    FX.shake("#boss-sprite-panel");
  } else {
    bossCombo = 0;
    FX.setFever(false);
    recordMistake(bossCurrentQ);
    SoundSystem.speak(SoundSystem.buildSpokenAnswer(bossCurrentQ));

    if (bossShieldLeft > 0) {
      bossShieldLeft--;
      SoundSystem.playHerbDrop();
      bossLog = `🛡️ 護身符「壬氏的銀葉髮簪」發動護盾！完美擋下「${bossActive.name}」的毒氣反擊！（錯題已收錄）`;
      FX.floatText("🛡️ 銀髮簪護盾擋下傷害！", "gold");
    } else {
      playerHp = Math.max(0, playerHp - bossActive.atkDamage);
      SoundSystem.playWrong();
      bossLog = `☠️ 「${bossActive.name}」反擊命中！我方受到 ${bossActive.atkDamage} 點傷害！（錯題已收進錯題本）`;
      FX.floatText(`💔 -${bossActive.atkDamage} HP`, "danger");
    }

    saveState();
    if (playerHp <= 0) {
      bossState = "defeat";
      FX.setFever(false);
      renderMainView();
      return;
    }
    renderMainView();
    FX.shake(".question-box");
  }
}

function nextBossTurn() {
  SoundSystem.playClick();
  drawNextBossQuestion();
  renderMainView();
}

function winBossBattle() {
  ensureMobileState(state);
  bossState = "victory";
  FX.setFever(false);

  const isFirst = !state.defeatedBosses.includes(bossActive.id);
  if (isFirst) state.defeatedBosses.push(bossActive.id);

  const mult = isFirst ? 1 : 0.5;
  const silverGain = applySilverBonus(Math.round(bossActive.rewardSilver * mult));
  const expGain = applyExpBonus(Math.round(bossActive.rewardExp * mult));
  const ticketGain = isFirst ? bossActive.rewardTickets : (Math.random() < 0.35 ? 1 : 0);

  state.silver += silverGain;
  state.exp += expGain;
  state.gachaTickets = (state.gachaTickets || 0) + ticketGain;
  bossLastReward = { isFirst, silverGain, expGain, ticketGain };

  saveState();
  SoundSystem.playBrewJackpot();
  FX.fireworks();
  FX.showStamp("頭目討伐成功！", bossActive.name);
  renderMainView();
}

function renderBossBattleView() {
  ensureMobileState(state);
  const buffs = getTalismanBuffs();

  if (bossState === "select" || !bossActive) {
    const buffSummary = [
      buffs.bossAtkPct > 0 ? `⚔️ 攻擊 +${buffs.bossAtkPct}%` : null,
      buffs.battleShield > 0 ? "🛡️ 免疫首擊護盾" : null,
      buffs.silverPct > 0 ? `💰 賞銀 +${buffs.silverPct}%` : null,
      buffs.expPct > 0 ? `✨ 經驗 +${buffs.expPct}%` : null
    ].filter(Boolean).join(" ・ ") || "尚未裝備護身符（去盲盒圖鑑裝備可獲強力加成！）";

    const listHtml = BOSS_ROSTER.map(b => {
      const cleared = state.defeatedBosses.includes(b.id);
      return `
        <article class="case-card ${cleared ? "solved" : ""}">
          <div>
            <div class="case-top-tags">
              <span class="chapter-tag">${escapeHtml(b.badge)}</span>
              ${cleared ? `<span class="solved-stamp">🏆 已討伐</span>` : `<span class="grade-tag">HP ${b.maxHp}</span>`}
            </div>
            <div style="display:flex;align-items:center;gap:12px;margin:12px 0 8px;">
              <div class="boss-art-portrait">
                <img src="${b.art}" alt="${escapeHtml(b.name)}" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='grid';" />
                <div class="avatar-fallback" style="display:none;">${b.icon}</div>
              </div>
              <div>
                <h4 class="serif-title" style="margin:0;">${escapeHtml(b.name)}</h4>
                <div class="en-sub en-text" style="margin:0;">${escapeHtml(b.nameEn)}</div>
              </div>
            </div>
            <p class="summary">${escapeHtml(b.introQuote)}</p>
          </div>
          <div class="case-footer">
            <div class="reward-preview">🎁 賞銀 +${b.rewardSilver} ・ 經驗 +${b.rewardExp} ・ 🎟️×${b.rewardTickets}</div>
            <button class="btn-gold btn-nowrap" onclick="startBossBattle('${b.id}')">⚔️ 開始討伐</button>
          </div>
        </article>
      `;
    }).join("");

    return `
      <div class="hl-hero-card" style="margin-bottom:16px;">
        <div>
          <h3 class="serif-title" style="color:var(--gold-light);font-size:1.28rem;margin-bottom:4px;">⚔️ 毒理試煉・宮廷頭目討伐戰</h3>
          <p style="font-size:0.86rem;color:var(--text-muted);">答對英文攻擊頭目、答錯承受反擊！連對集滿 100% 怒氣可施放<strong>「🔥 必殺技：牛黃極毒解析」</strong>造成 300% 暴擊傷害！</p>
          <div style="font-size:0.8rem;color:var(--jade);margin-top:6px;">🃏 當前護身符加成：${buffSummary}</div>
        </div>
        <button class="btn-secondary" onclick="setArcadeSubTab('gacha')">🃏 調整護身符裝備</button>
      </div>
      <div class="cases-grid">${listHtml}</div>
    `;
  }

  if (bossState === "victory") {
    const r = bossLastReward || { isFirst: true, silverGain: 100, expGain: 100, ticketGain: 1 };
    return `
      <div class="case-stage-shell" style="text-align:center;padding:32px 20px;">
        <div style="font-size:3rem;margin-bottom:6px;">🏆⚔️✨</div>
        <h3 class="serif-title" style="font-size:1.55rem;color:var(--gold-light);margin-bottom:6px;">
          成功討伐「${escapeHtml(bossActive.name)}」！
        </h3>
        <p style="color:var(--text-muted);margin-bottom:14px;">${escapeHtml(bossActive.victoryQuote)}</p>
        <div class="stat-pill" style="margin-bottom:20px;font-size:0.95rem;">
          🎁 ${r.isFirst ? "首殺獎勵" : "再次討伐"}：賞銀 <strong>+${r.silverGain}</strong> ・ 經驗 <strong>+${r.expGain}</strong> ${r.ticketGain > 0 ? `・ 尋寶券 <strong>+${r.ticketGain}🎟️</strong>` : ""}
        </div>
        <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;">
          <button class="btn-gold" onclick="startBossBattle('${bossActive.id}')">⚔️ 再戰一場</button>
          <button class="btn-secondary" onclick="exitBossBattle()">↩ 選擇其他強敵</button>
        </div>
      </div>
    `;
  }

  if (bossState === "defeat") {
    return `
      <div class="case-stage-shell" style="text-align:center;padding:32px 20px;">
        <div style="font-size:3rem;margin-bottom:6px;">😵‍💫🧪</div>
        <h3 class="serif-title" style="font-size:1.45rem;color:#ff9bb3;margin-bottom:8px;">
          我方體力歸零，暫時撤退回翡翠宮休養！
        </h3>
        <p style="color:var(--text-muted);margin-bottom:18px;">剛才答錯的題目已全部收錄至「毒物錯題本」，裝備護身符閃卡再戰勝算會大增！</p>
        <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;">
          <button class="btn-primary" onclick="switchTab('notebook', true)">📓 複習剛才錯題</button>
          <button class="btn-gold" onclick="startBossBattle('${bossActive.id}')">🔄 重新挑戰 ${escapeHtml(bossActive.name)}</button>
          <button class="btn-secondary" onclick="exitBossBattle()">↩ 返回強敵列表</button>
        </div>
      </div>
    `;
  }

  // 戰鬥進行中畫面
  const bossPct = Math.round((bossHp / bossActive.maxHp) * 100);
  const playerPct = Math.round((playerHp / playerMaxHp) * 100);
  const q = bossCurrentQ;
  const letters = ["A", "B", "C", "D"];
  const partner = getActivePartnerChar();

  const optsHtml = q.shuffledOptions.map((opt, idx) => {
    let cls = "option-btn en-text";
    if (bossAnswered) {
      if (idx === q.shuffledAnswer) cls += " correct";
      else if (idx === q.userChoice) cls += " wrong";
    }
    return `
      <button class="${cls}" ${bossAnswered ? "disabled" : ""} onclick="answerBossQuestion(${idx})">
        <span class="opt-letter">${letters[idx]}</span>
        <span>${escapeHtml(opt)}</span>
      </button>
    `;
  }).join("");

  return `
    <div class="case-stage-shell">
      <div class="stage-topbar" style="margin-bottom:12px;">
        <strong class="serif-title" style="color:var(--gold-light);font-size:1.1rem;">⚔️ 頭目討伐戰：${escapeHtml(bossActive.name)}</strong>
        <button class="btn-secondary" style="padding:5px 11px;font-size:0.8rem;" onclick="openConfirmModal('確定要撤退結束這場 BOSS 戰嗎？', exitBossBattle)">↩ 撤退</button>
      </div>

      <div class="boss-arena">
        <!-- BOSS 血條面板 -->
        <div id="boss-sprite-panel" class="boss-panel enemy">
          <div style="display:flex;align-items:center;gap:12px;">
            <div class="boss-battle-portrait">
              <img src="${bossActive.art}" alt="${escapeHtml(bossActive.name)}" onerror="this.style.display='none';this.nextElementSibling.style.display='grid';" />
              <div class="avatar-fallback" style="display:none;">${bossActive.icon}</div>
            </div>
            <div style="flex:1;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong class="serif-title" style="color:#ffd3d2;">${escapeHtml(bossActive.name)}</strong>
                <span style="font-size:0.84rem;color:#ff9bb3;font-weight:700;">HP ${bossHp} / ${bossActive.maxHp}</span>
              </div>
              <div class="hp-track"><div class="hp-fill enemy" style="width:${bossPct}%"></div></div>
            </div>
          </div>
        </div>

        <!-- 我方血條＋怒氣必殺條 -->
        <div class="boss-panel player">
          <div style="display:flex;align-items:center;gap:12px;">
            <div class="vn-avatar" style="width:56px;height:56px;border-radius:12px;">${renderAvatarHTML(partner)}</div>
            <div style="flex:1;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
                <strong style="color:#b7ffdf;">${escapeHtml(partner.name)}小隊 ${bossShieldLeft > 0 ? "🛡️護盾中" : ""}</strong>
                <span style="font-size:0.82rem;color:#6cf0c2;font-weight:700;">HP ${playerHp}/${playerMaxHp} ・ 連擊 ${bossCombo}</span>
              </div>
              <div class="hp-track"><div class="hp-fill player" style="width:${playerPct}%"></div></div>
              <div style="display:flex;align-items:center;gap:8px;margin-top:6px;">
                <span style="font-size:0.74rem;color:var(--gold-light);white-space:nowrap;">🔥 必殺怒氣 ${bossRage}%</span>
                <div class="hp-track" style="height:7px;flex:1;"><div class="hp-fill rage" style="width:${bossRage}%"></div></div>
                <button class="btn-ult ${bossRage >= 100 ? "ready" : ""}" ${bossRage < 100 ? "disabled" : ""} onclick="castBossUltimate()">
                  🔥 釋放必殺技
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="sv-feedback ${bossLog.includes("反擊命中") ? "bad" : "ok"}" style="margin:12px 0;">
        ${escapeHtml(bossLog)}
      </div>

      <div class="question-box">
        <div class="q-meta">
          <span class="q-type-badge">⚔️ 回合攻防 ・ ${escapeHtml(q.unitTag || (q.book ? `翰林 ${q.book}` : "綜合題"))}</span>
          <button class="tts-btn" data-tts="${escapeHtml(q.promptEn)}">🔊 朗讀英文</button>
        </div>
        ${q.passageEn ? `<div class="parchment-scroll" style="margin-bottom:12px;"><p class="scroll-en en-text" style="margin:0;font-size:0.96rem;">${escapeHtml(q.passageEn)}</p></div>` : ""}
        <p class="q-prompt-en en-text">${escapeHtml(q.promptEn)}</p>
        <p class="q-prompt-zh">${escapeHtml(q.promptZh)}</p>
        <div class="options-list">${optsHtml}</div>

        ${bossAnswered ? `
          <div class="explain-box">
            <h5>${q.userChoice === q.shuffledAnswer ? "✨ 攻擊命中！" : "💡 看完解析準備下一回合反攻："}</h5>
            <p>${escapeHtml(q.explain)}</p>
            <div style="margin-top:12px;display:flex;justify-content:flex-end;">
              <button class="btn-gold" onclick="nextBossTurn()">下一回合攻防 ▶</button>
            </div>
          </div>
        ` : ""}
      </div>
    </div>
  `;
}
