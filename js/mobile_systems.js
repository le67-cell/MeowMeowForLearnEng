// ============================================================================
// 藥師少女的英語獨語 — M1 翡翠宮藥圃 ｜ M3 閃卡護身符升星 ｜ M4 簽到轉盤 ｜ M5 看板主題
// ============================================================================

let partnerBubble = null; // { mood, en, zh }
let partnerPokeIdx = 0;
let wheelSpinning = false;
let wheelRotationDeg = 0;

// ----------------------------------------------------------------------------
// 狀態預設補齊（確保舊存檔升級零錯誤）
// ----------------------------------------------------------------------------
function ensureMobileState(st) {
  if (!st.equippedCards) st.equippedCards = [];
  if (!st.cardStars) st.cardStars = {};
  if (!st.cardShards) st.cardShards = {};
  if (!st.seedBag) st.seedBag = { seed_mint: 2, seed_ginger: 1 };
  if (!Array.isArray(st.gardenPlots) || st.gardenPlots.length !== 4) {
    st.gardenPlots = [null, null, null, null];
  }
  if (typeof st.dewDrops !== "number") st.dewDrops = 3; // 答題獲得靈露，可手動澆水催熟
  if (typeof st.gardenHarvests !== "number") st.gardenHarvests = 0;
  if (!st.defeatedBosses) st.defeatedBosses = [];
  if (typeof st.loginStreak !== "number") st.loginStreak = 0;
  if (typeof st.checkinDayCount !== "number") st.checkinDayCount = 0;
  if (!st.lastCheckinDate) st.lastCheckinDate = "";
  if (!st.lastWheelDate) st.lastWheelDate = "";

  const today = getLocalDateKey();
  if (st.todayStatDate !== today) {
    st.todayStatDate = today;
    st.todayCorrectCount = 0;
  }
  if (typeof st.todayCorrectCount !== "number") st.todayCorrectCount = 0;

  if (!st.activePartner) st.activePartner = "maomao";
  if (!st.activeTheme) st.activeTheme = "theme_night";
  if (!Array.isArray(st.unlockedThemes) || st.unlockedThemes.length === 0) {
    st.unlockedThemes = ["theme_night"];
  }
  return st;
}

// ============================================================================
// 🃏 M3：閃卡「護身符」裝備、升星與全遊戲被動數值計算
// ============================================================================
function getCardStarLevel(cardId) {
  return Math.min(5, Math.max(1, (state.cardStars && state.cardStars[cardId]) || 1));
}

function getCardUpgradeCost(cardId) {
  const star = getCardStarLevel(cardId);
  if (star >= 5) return null;
  return star; // ★1->★2 需1片, ★2->★3 需2片...
}

function getCardEffectText(cardId) {
  const eff = CARD_TALISMAN_EFFECTS[cardId];
  if (!eff) return "珍貴收藏閃卡";
  const star = getCardStarLevel(cardId);
  const val = eff.base + eff.step * (star - 1);
  if (eff.type === "survivalHeart") {
    const atk = (eff.extraAtk || 15) + (star - 1) * 5;
    return `【傳說】試毒生存開場 +1❤️ 且 BOSS 攻擊 +${atk}%`;
  }
  if (eff.type === "battleShield") {
    const exp = (eff.extraExp || 15) + (star - 1) * 5;
    return `【傳說】BOSS 戰免疫首擊 🛡️ 且全模式經驗 +${exp}%`;
  }
  return eff.label.replace("{v}", String(val));
}

function getTalismanBuffs() {
  ensureMobileState(state);
  const buffs = {
    silverPct: 0,
    expPct: 0,
    bossAtkPct: 0,
    survivalHeart: 0,
    battleShield: 0,
    matchTimeSec: 0,
    gardenBonusPct: 0
  };
  (state.equippedCards || []).forEach(cid => {
    if (!(state.unlockedCards || []).includes(cid)) return;
    const eff = CARD_TALISMAN_EFFECTS[cid];
    if (!eff) return;
    const star = getCardStarLevel(cid);
    const val = eff.base + eff.step * (star - 1);
    if (eff.type === "silverPct") buffs.silverPct += val;
    else if (eff.type === "expPct") buffs.expPct += val;
    else if (eff.type === "bossAtkPct") buffs.bossAtkPct += val;
    else if (eff.type === "matchTimeSec") buffs.matchTimeSec += val;
    else if (eff.type === "gardenWaterBonus") buffs.gardenBonusPct += val * 15;
    else if (eff.type === "survivalHeart") {
      buffs.survivalHeart = Math.min(1, buffs.survivalHeart + 1);
      buffs.bossAtkPct += (eff.extraAtk || 15) + (star - 1) * 5;
    } else if (eff.type === "battleShield") {
      buffs.battleShield = Math.min(1, buffs.battleShield + 1);
      buffs.expPct += (eff.extraExp || 15) + (star - 1) * 5;
    }
  });
  return buffs;
}

function applySilverBonus(base) {
  const b = getTalismanBuffs();
  return Math.round(base * (1 + b.silverPct / 100));
}

function applyExpBonus(base) {
  const b = getTalismanBuffs();
  return Math.round(base * (1 + b.expPct / 100));
}

function toggleEquipCard(cardId) {
  ensureMobileState(state);
  if (!(state.unlockedCards || []).includes(cardId)) return;
  const idx = state.equippedCards.indexOf(cardId);
  if (idx >= 0) {
    state.equippedCards.splice(idx, 1);
    SoundSystem.playClick();
    showToast("已卸下該張護身符閃卡。");
  } else {
    if (state.equippedCards.length >= 3) {
      SoundSystem.playWrong();
      showToast("護身符欄位最多裝備 3 張！請先卸下其中一張再換裝。");
      return;
    }
    state.equippedCards.push(cardId);
    SoundSystem.playCorrect(3);
    FX.burst(null, null, 18);
    const c = TREASURE_CARDS.find(x => x.id === cardId);
    showToast(`✨ 已裝備「${c ? c.nameZh : cardId}」！技能即時生效！`);
  }
  saveState();
  renderMainView();
}

function upgradeCardStar(cardId) {
  ensureMobileState(state);
  const cost = getCardUpgradeCost(cardId);
  const shards = (state.cardShards && state.cardShards[cardId]) || 0;
  if (cost === null) {
    showToast("這張閃卡已達最高 ★5 滿星！");
    return;
  }
  if (shards < cost) {
    SoundSystem.playWrong();
    showToast(`碎片不足（目前 ${shards}/${cost} 片），抽盲盒抽到重複卡即可獲得碎片！`);
    return;
  }
  state.cardShards[cardId] = shards - cost;
  const newStar = getCardStarLevel(cardId) + 1;
  state.cardStars[cardId] = newStar;
  saveState();
  SoundSystem.playBrewJackpot();
  FX.fireworks();
  FX.showStamp(`閃卡突破 ★${newStar}！`, "護身符戰力上升");
  renderMainView();
}

// ============================================================================
// 🌱 M1：翡翠宮藥圃（放置生長 ＋ 答題自動澆水加速 ＋ 閃光變異收成）
// ============================================================================
function getPlotProgress(plot) {
  if (!plot) return null;
  const seed = GARDEN_SEEDS.find(s => s.id === plot.seedId);
  if (!seed) return null;
  const elapsedMin = Math.max(0, (Date.now() - plot.plantedAt) / 60000);
  const timePct = Math.min(100, (elapsedMin / seed.growMinutes) * 100);
  const waterPct = Math.min(100, ((plot.watered || 0) / seed.waterNeeded) * 100);
  // 時間生長與答題澆水相加，滿 100% 即成熟可收成！
  const totalPct = Math.min(100, Math.round(timePct + waterPct));
  const ready = totalPct >= 100;
  const stageIcon = ready ? seed.icon : totalPct >= 55 ? "🪴" : totalPct >= 20 ? "🌱" : "🫘";
  return { seed, totalPct, ready, stageIcon, elapsedMin: Math.floor(elapsedMin) };
}

function onCorrectEnglishAnswerHook() {
  ensureMobileState(state);
  state.todayCorrectCount = (state.todayCorrectCount || 0) + 1;
  state.dewDrops = Math.min(30, (state.dewDrops || 0) + 1);

  let newlyReady = false;
  state.gardenPlots.forEach(plot => {
    if (!plot) return;
    const before = getPlotProgress(plot);
    if (before && !before.ready) {
      plot.watered = (plot.watered || 0) + 1;
      const after = getPlotProgress(plot);
      if (after && after.ready) newlyReady = true;
    }
  });

  if (newlyReady) {
    showToast("🌿 翡翠宮藥圃的靈草成熟發光了！快去「人物與藥典 → 藥圃」收成！");
  } else if (state.todayCorrectCount === 3 && state.lastWheelDate !== getLocalDateKey()) {
    showToast("🎡 今日已答對 3 題！「每日幸運大轉盤」已解鎖，快回首頁轉大獎！");
  }
}

function buyGardenSeed(seedId) {
  ensureMobileState(state);
  const seed = GARDEN_SEEDS.find(s => s.id === seedId);
  if (!seed) return;
  if (state.silver < seed.price) {
    SoundSystem.playWrong();
    showToast(`賞銀不足！購買${seed.nameZh}還差 ${seed.price - state.silver} 賞銀。`);
    return;
  }
  state.silver -= seed.price;
  state.seedBag[seedId] = (state.seedBag[seedId] || 0) + 1;
  SoundSystem.playCorrect(2);
  saveState();
  showToast(`🌱 購入 ${seed.icon} ${seed.nameZh} ×1！快種進空花盆吧！`);
  renderMainView();
}

function openPlantSeedModal(plotIdx) {
  ensureMobileState(state);
  SoundSystem.playClick();
  const owned = GARDEN_SEEDS.filter(s => (state.seedBag[s.id] || 0) > 0);
  const modal = document.getElementById("modal-overlay");
  const box = document.getElementById("modal-box");

  const listHtml = owned.length === 0
    ? `<p style="color:var(--text-muted);text-align:center;padding:16px 0;">種子袋目前空空的，請先在下方種子商店用賞銀購買幼苗喔！</p>`
    : `<div class="herb-select-grid">` + owned.map(s => `
        <button class="herb-pick-btn" onclick="plantSeedInPlot(${plotIdx}, '${s.id}')">
          <span class="herb-icon-lg">${s.icon}</span>
          <div>
            <div style="font-weight:700;color:var(--gold-light);">${escapeHtml(s.nameZh)} ×${state.seedBag[s.id]}</div>
            <div style="font-size:0.75rem;color:var(--jade);">答對 ${s.waterNeeded} 題催熟 ・ 賞銀 +${s.harvestSilver}</div>
          </div>
        </button>
      `).join("") + `</div>`;

  box.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
      <h3 class="serif-title" style="color:var(--gold-light);">🪴 第 ${plotIdx + 1} 號花盆：選擇要種植的藥草苗</h3>
      <button class="btn-secondary" onclick="closeModal()">✕ 關閉</button>
    </div>
    ${listHtml}
  `;
  modal.classList.remove("hidden");
}

function plantSeedInPlot(plotIdx, seedId) {
  ensureMobileState(state);
  if ((state.seedBag[seedId] || 0) <= 0 || state.gardenPlots[plotIdx]) return;
  state.seedBag[seedId]--;
  state.gardenPlots[plotIdx] = { seedId, plantedAt: Date.now(), watered: 0 };
  SoundSystem.playHerbDrop();
  FX.burst(null, null, 14);
  saveState();
  closeModal();
  showToast("🌱 種下靈草幼苗！答對英文題或用靈露澆水即可加速成長！");
  renderMainView();
}

function waterPlotWithDew(plotIdx) {
  ensureMobileState(state);
  const plot = state.gardenPlots[plotIdx];
  if (!plot) return;
  const prog = getPlotProgress(plot);
  if (prog.ready) return;
  if ((state.dewDrops || 0) <= 0) {
    SoundSystem.playWrong();
    showToast("💧 靈露用完囉！去答對幾題英文題就能自動收集靈露＋幫全部盆栽澆水！");
    return;
  }
  state.dewDrops--;
  plot.watered = (plot.watered || 0) + 1;
  SoundSystem.playHerbDrop();
  FX.burst(null, null, 14, ["#6cf0c2", "#9ad8ff", "#ffffff"]);
  saveState();
  const after = getPlotProgress(plot);
  if (after.ready) {
    SoundSystem.playBrew();
    showToast(`✨ ${after.seed.nameZh} 吸飽靈露已經成熟啦！快點收成！`);
  }
  renderMainView();
}

function harvestGardenPlot(plotIdx) {
  ensureMobileState(state);
  const plot = state.gardenPlots[plotIdx];
  if (!plot) return;
  const prog = getPlotProgress(plot);
  if (!prog || !prog.ready) return;

  const seed = prog.seed;
  const isShiny = Math.random() < seed.shinyChance;
  const buffs = getTalismanBuffs();
  const gardenMult = (isShiny ? 2 : 1) * (1 + (buffs.gardenBonusPct || 0) / 100);
  const silverGain = applySilverBonus(Math.round(seed.harvestSilver * gardenMult));
  const expGain = applyExpBonus(seed.harvestExp);

  state.silver += silverGain;
  state.exp += expGain;
  state.gardenHarvests = (state.gardenHarvests || 0) + 1;
  state.gardenPlots[plotIdx] = null;

  if (seed.rewardHerbId) {
    if (!state.unlockedHerbs.includes(seed.rewardHerbId)) state.unlockedHerbs.push(seed.rewardHerbId);
    state.inventory[seed.rewardHerbId] = (state.inventory[seed.rewardHerbId] || 0) + 1;
  }

  let ticketDrop = 0;
  if (seed.id === "seed_bezoar" || (seed.id === "seed_datura" && (isShiny || Math.random() < 0.45))) {
    ticketDrop = 1;
    state.gachaTickets = (state.gachaTickets || 0) + 1;
  }

  saveState();
  if (isShiny || ticketDrop > 0) {
    SoundSystem.playBrewJackpot();
    FX.fireworks();
    FX.showStamp(isShiny ? "閃光金草大豐收！" : "稀世靈草收成！", `+${silverGain} 賞銀${ticketDrop ? " +1🎟️" : ""}`);
  } else {
    SoundSystem.playBrew();
    FX.burst(null, null, 24);
    FX.floatText(`🌿 收成 +${silverGain}賞銀 +${expGain}經驗`, "gold");
  }
  showToast(`✨ 收成 ${seed.icon} ${seed.nameZh}${isShiny ? "（閃光雙倍！）" : ""}：賞銀 +${silverGain}、經驗 +${expGain}${ticketDrop ? "、尋寶券 +1🎟️" : ""}！`);
  renderMainView();
}

function buildGardenSectionHtml() {
  ensureMobileState(state);
  const plotsHtml = state.gardenPlots.map((plot, idx) => {
    if (!plot) {
      return `
        <div class="garden-plot empty">
          ${SvgArt.gardenPot(-1, "", false)}
          <div style="font-weight:700;color:var(--text-muted);font-size:0.9rem;">第 ${idx + 1} 號青花瓷空盆</div>
          <button class="btn-primary" style="padding:6px 12px;font-size:0.82rem;" onclick="openPlantSeedModal(${idx})">🌱 播種幼苗</button>
        </div>
      `;
    }
    const p = getPlotProgress(plot);
    return `
      <div class="garden-plot ${p.ready ? "ready" : "growing"}">
        ${SvgArt.gardenPot(p.totalPct, plot.seedId, p.ready)}
        <div class="serif-title" style="font-weight:700;color:${p.ready ? "var(--gold-light)" : "#fff"};font-size:0.98rem;">
          ${escapeHtml(p.seed.nameZh)}
        </div>
        <div class="exp-track" style="width:100%;max-width:none;height:8px;margin:4px 0;">
          <div class="exp-fill" style="width:${p.totalPct}%"></div>
        </div>
        <div style="font-size:0.76rem;color:var(--text-muted);">
          ${p.ready ? "✨ 已完全成熟！有機會閃光雙倍！" : `成長度 ${p.totalPct}%（澆水 ${plot.watered}/${p.seed.waterNeeded}）`}
        </div>
        <div style="margin-top:6px;">
          ${p.ready
            ? `<button class="btn-gold" style="padding:6px 14px;font-size:0.84rem;" onclick="harvestGardenPlot(${idx})">✨ 立刻收成！</button>`
            : `<button class="btn-secondary" style="padding:5px 11px;font-size:0.8rem;" onclick="waterPlotWithDew(${idx})">💧 用靈露催熟 (餘 ${state.dewDrops || 0})</button>`}
        </div>
      </div>
    `;
  }).join("");

  const shopHtml = GARDEN_SEEDS.map(s => `
    <div class="herb-card">
      <div>
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:8px;">
          ${s.art
            ? `<div class="seed-art-thumb"><img src="${s.art}" alt="${escapeHtml(s.nameZh)}" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='grid';" /><span style="display:none;font-size:1.8rem;">${s.icon}</span></div>`
            : `<span style="font-size:2rem;">${s.icon}</span>`}
          <div style="min-width:0;">
            <h4 class="serif-title" style="color:#fff;font-size:1.02rem;">${escapeHtml(s.nameZh)}</h4>
            <div class="en-text" style="color:var(--jade);font-size:0.8rem;">${escapeHtml(s.nameEn)} ・ 持有 ${state.seedBag[s.id] || 0}</div>
          </div>
        </div>
        <p style="font-size:0.8rem;color:var(--text-muted);">${escapeHtml(s.desc)}</p>
        <div style="font-size:0.78rem;color:var(--gold-light);margin-top:6px;">
          🎁 收成賞銀 +${s.harvestSilver} ・ 經驗 +${s.harvestExp} ・ 答對 ${s.waterNeeded} 題催熟
        </div>
      </div>
      <button class="btn-primary" style="padding:7px 12px;font-size:0.82rem;margin-top:10px;" onclick="buyGardenSeed('${s.id}')">
        💰 ${s.price} 賞銀買幼苗
      </button>
    </div>
  `).join("");

  return `
    <div class="hl-hero-card" style="margin-bottom:16px;">
      <div>
        <h3 class="serif-title" style="color:var(--gold-light);font-size:1.25rem;margin-bottom:4px;">🌱 貓貓的翡翠宮秘密藥圃</h3>
        <p style="font-size:0.86rem;color:var(--text-muted);">
          每答對 1 題英文會<strong>自動幫所有生長中的盆栽澆水加速</strong>，並累積 <strong>💧 靈露 ×1</strong>！成熟收成有機會變異為「閃光金草（雙倍賞銀）」或掉落免費尋寶券！
        </p>
      </div>
      <div class="stat-pill" style="font-size:0.9rem;">💧 持有靈露：<strong>${state.dewDrops || 0}</strong> ・ 已收成 <strong>${state.gardenHarvests || 0}</strong> 次</div>
    </div>

    <div class="garden-grid">${plotsHtml}</div>

    <div class="section-heading" style="margin-top:20px;">
      <h4 class="serif-title" style="color:var(--gold-light);">🛒 尚藥局珍稀幼苗鋪</h4>
    </div>
    <div class="herbs-grid">${shopHtml}</div>
  `;
}

// ============================================================================
// 📆 M4：七日宮廷簽到簿 ＋ 🎡 答題解鎖每日幸運轉盤
// ============================================================================
function hasUnclaimedCheckinToday() {
  ensureMobileState(state);
  return state.lastCheckinDate !== getLocalDateKey();
}

function openCheckinModal() {
  ensureMobileState(state);
  SoundSystem.playClick();
  const today = getLocalDateKey();
  const claimedToday = state.lastCheckinDate === today;
  const currentCycleDay = claimedToday
    ? ((state.checkinDayCount - 1) % 7) + 1
    : (state.checkinDayCount % 7) + 1;

  const cardsHtml = LOGIN_7DAY_REWARDS.map(r => {
    const isPast = claimedToday ? r.day <= currentCycleDay : r.day < currentCycleDay;
    const isToday = r.day === currentCycleDay;
    return `
      <div class="checkin-day-card ${isToday ? "today" : ""} ${isPast ? "claimed" : ""}">
        <div style="font-size:0.74rem;font-weight:700;color:${isToday ? "var(--gold-light)" : "var(--text-muted)"};">第 ${r.day} 天</div>
        <div style="font-size:1.75rem;margin:4px 0;">${r.icon}</div>
        <div style="font-weight:700;font-size:0.82rem;color:#fff;">${escapeHtml(r.title)}</div>
        <div style="font-size:0.72rem;color:var(--jade);">${escapeHtml(r.desc)}</div>
        <div style="font-size:0.72rem;margin-top:4px;color:${isPast ? "var(--success)" : isToday ? "#fae09e" : "var(--text-muted)"};">
          ${isPast ? "✅ 已領" : isToday ? "🎁 今日領取" : "待解鎖"}
        </div>
      </div>
    `;
  }).join("");

  const box = document.getElementById("modal-box");
  box.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
      <h3 class="serif-title" style="color:var(--gold-light);">📆 翡翠宮七日簽到簿（累計簽到 ${state.checkinDayCount} 天 🔥）</h3>
      <button class="btn-secondary" onclick="closeModal()">✕ 關閉</button>
    </div>
    <p style="font-size:0.85rem;color:var(--text-muted);margin-bottom:14px;">
      每天登入都能領取宮廷賞賜，第 7 天直接送「免費尋寶券 ×2 ＋ 傳說牛黃菌苗」！
    </p>
    <div class="checkin-grid">${cardsHtml}</div>
    <div style="text-align:center;margin-top:18px;">
      ${claimedToday
        ? `<button class="btn-secondary" disabled>✅ 今日已簽到完成，明天再來領第 ${(currentCycleDay % 7) + 1} 天大禮！</button>`
        : `<button class="btn-gold" style="padding:11px 28px;font-size:1rem;" onclick="claimTodayCheckin()">🎁 領取今日第 ${currentCycleDay} 天大禮！</button>`}
    </div>
  `;
  document.getElementById("modal-overlay").classList.remove("hidden");
}

function claimTodayCheckin() {
  ensureMobileState(state);
  const today = getLocalDateKey();
  if (state.lastCheckinDate === today) return;

  const dayNum = (state.checkinDayCount % 7) + 1;
  const reward = LOGIN_7DAY_REWARDS[dayNum - 1];
  state.lastCheckinDate = today;
  state.checkinDayCount++;
  state.loginStreak = (state.loginStreak || 0) + 1;
  state.silver += reward.silver;
  state.gachaTickets = (state.gachaTickets || 0) + (reward.tickets || 0);
  if (reward.seedId) {
    state.seedBag[reward.seedId] = (state.seedBag[reward.seedId] || 0) + 1;
  }

  saveState();
  SoundSystem.playBrewJackpot();
  FX.fireworks();
  FX.showStamp(`第 ${dayNum} 天簽到成功！`, reward.desc);
  showToast(`🎉 簽到領取成功：${reward.desc}！`);
  openCheckinModal();
  renderMainView();
}

function canSpinWheelToday() {
  ensureMobileState(state);
  return state.lastWheelDate !== getLocalDateKey() && (state.todayCorrectCount || 0) >= 3;
}

function openLuckyWheelModal() {
  ensureMobileState(state);
  SoundSystem.playClick();
  const today = getLocalDateKey();
  const spunToday = state.lastWheelDate === today;
  const cnt = Math.min(3, state.todayCorrectCount || 0);
  const unlocked = cnt >= 3;

  const sliceLegendHtml = LUCKY_WHEEL_SLICES.map((s, idx) => `
    <span class="wheel-legend-chip" style="border-color:${s.color};">${idx + 1}. ${escapeHtml(s.label)}</span>
  `).join("");

  const box = document.getElementById("modal-box");
  box.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
      <h3 class="serif-title" style="color:var(--gold-light);">🎡 尚藥局每日幸運大轉盤</h3>
      <button class="btn-secondary" onclick="closeModal()">✕ 關閉</button>
    </div>
    <p style="font-size:0.85rem;color:var(--text-muted);margin-bottom:14px;">
      每日只要答對 <strong>3 題英文</strong> 即可解鎖免費轉盤 1 次！（今日答對進度：<strong style="color:var(--gold-light);">${cnt} / 3 題</strong>）
    </p>

    <div class="wheel-stage">
      <div class="wheel-pointer">▼</div>
      <div id="lucky-wheel-disc" class="wheel-disc" style="transform:rotate(${wheelRotationDeg}deg);">
        ${LUCKY_WHEEL_SLICES.map((s, idx) => `
          <div class="wheel-label" style="transform:rotate(${idx * 60 + 30}deg);">
            <span>${escapeHtml(s.label.split(" ")[0])}</span>
          </div>
        `).join("")}
      </div>
    </div>

    <div class="wheel-legend">${sliceLegendHtml}</div>

    <div id="wheel-result-box" style="text-align:center;margin-top:16px;">
      ${spunToday
        ? `<button class="btn-secondary" disabled>✅ 今日已轉過幸運轉盤，明天答對 3 題再來抽！</button>`
        : unlocked
          ? `<button id="btn-spin-wheel" class="btn-gold" style="padding:11px 28px;font-size:1.02rem;" onclick="spinLuckyWheel()">🎡 轉動幸運轉盤！</button>`
          : `<button class="btn-primary" onclick="closeModal();switchTab('arcade', true);">⚡ 再答對 ${3 - cnt} 題立即解鎖！</button>`}
    </div>
  `;
  document.getElementById("modal-overlay").classList.remove("hidden");
}

function spinLuckyWheel() {
  ensureMobileState(state);
  if (wheelSpinning || !canSpinWheelToday()) return;
  wheelSpinning = true;

  const winIdx = Math.floor(Math.random() * LUCKY_WHEEL_SLICES.length);
  const prize = LUCKY_WHEEL_SLICES[winIdx];

  // 讓選中的扇區中心對準正上方指針 (0deg)
  const targetCenter = winIdx * 60 + 30;
  const extraSpins = 360 * 5;
  const finalDeg = wheelRotationDeg + extraSpins + ((360 - targetCenter - (wheelRotationDeg % 360) + 360) % 360);
  wheelRotationDeg = finalDeg;

  const disc = document.getElementById("lucky-wheel-disc");
  const btn = document.getElementById("btn-spin-wheel");
  if (btn) btn.disabled = true;
  if (disc) disc.style.transform = `rotate(${finalDeg}deg)`;
  SoundSystem.playGachaSpin();

  setTimeout(() => {
    wheelSpinning = false;
    state.lastWheelDate = getLocalDateKey();
    state.silver += prize.silver;
    state.exp += prize.exp;
    state.gachaTickets = (state.gachaTickets || 0) + (prize.tickets || 0);
    if (prize.seedId) {
      state.seedBag[prize.seedId] = (state.seedBag[prize.seedId] || 0) + 1;
    }
    saveState();

    SoundSystem.playBrewJackpot();
    FX.fireworks();
    FX.showStamp("轉盤大獎！", prize.label);
    const resBox = document.getElementById("wheel-result-box");
    if (resBox) {
      resBox.innerHTML = `<div class="explain-box"><h5>🎉 恭喜轉中：${escapeHtml(prize.label)}！（已直接發放至帳號）</h5></div>`;
    }
    renderMainView();
  }, 2100);
}

// ============================================================================
// 🎭 M5：互動看板夥伴戳戳語音 ＋ 4 套宮廷季節場景主題
// ============================================================================
function getActivePartnerChar() {
  ensureMobileState(state);
  return CHARACTERS.find(c => c.id === state.activePartner) || CHARACTERS[0];
}

function pokePartnerCharacter() {
  const partner = getActivePartnerChar();
  const lines = PARTNER_INTERACTIONS[partner.id] || PARTNER_INTERACTIONS.maomao;
  const line = lines[partnerPokeIdx % lines.length];
  partnerPokeIdx++;
  partnerBubble = line;

  SoundSystem.playClick();
  SoundSystem.speak(line.en);
  FX.burst(null, null, 12);
  renderMainView();
}

function selectActivePartner(charId) {
  ensureMobileState(state);
  state.activePartner = charId;
  partnerBubble = null;
  SoundSystem.playCorrect(2);
  saveState();
  const c = getActivePartnerChar();
  showToast(`🎭 已切換首頁陪伴夥伴為「${c.name}」！點擊頭像可觸發雙語互動！`);
  if (!document.getElementById("modal-overlay").classList.contains("hidden")) {
    renderProfileModal();
  }
  renderMainView();
}

function applyActiveTheme() {
  ensureMobileState(state);
  PALACE_THEMES.forEach(t => document.body.classList.remove(t.cssClass));
  const active = PALACE_THEMES.find(t => t.id === state.activeTheme) || PALACE_THEMES[0];
  document.body.classList.add(active.cssClass);
  if (typeof FX !== "undefined" && FX.setTheme) {
    FX.setTheme(active.id);
  }
}

function buyOrEquipTheme(themeId) {
  ensureMobileState(state);
  const t = PALACE_THEMES.find(x => x.id === themeId);
  if (!t) return;
  const owned = state.unlockedThemes.includes(themeId);
  if (!owned) {
    if (state.silver < t.price) {
      SoundSystem.playWrong();
      showToast(`賞銀不足！解鎖「${t.name}」還差 ${t.price - state.silver} 賞銀！`);
      return;
    }
    state.silver -= t.price;
    state.unlockedThemes.push(themeId);
    SoundSystem.playBrewJackpot();
    FX.fireworks();
    showToast(`🎨 成功解鎖並換上「${t.icon} ${t.name}」宮廷場景主題！`);
  } else {
    SoundSystem.playClick();
    showToast(`🎨 已切換為「${t.icon} ${t.name}」主題！`);
  }
  state.activeTheme = themeId;
  applyActiveTheme();
  saveState();
  renderProfileModal();
  renderMainView();
}
