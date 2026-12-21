// ============================================================================
// 藥師少女的英語獨語 — 進階古風音效、可開關古箏輕音樂 (BGM) 與 iOS 相容英語朗讀
// ============================================================================

const SoundSystem = (() => {
  let audioCtx = null;
  let sfxEnabled = true;
  let bgmEnabled = false;
  let bgmTimer = null;
  let bgmStep = 0;
  let ttsRate = 0.86;
  let preferredVoice = null;

  function initAudio() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
  }

  function loadVoices() {
    if (!("speechSynthesis" in window)) return;
    const voices = window.speechSynthesis.getVoices();
    if (!voices || !voices.length) return;
    const priorities = [
      v => v.lang === "en-US" && /Samantha|Ava|Allison|Google US English|Microsoft Jenny|Microsoft Aria/i.test(v.name),
      v => v.lang === "en-GB" && /Daniel|Serena|Kate|Google UK/i.test(v.name),
      v => /^en[-_](US|GB)/i.test(v.lang) && !/Compact/i.test(v.name),
      v => /^en/i.test(v.lang)
    ];
    for (const matcher of priorities) {
      const found = voices.find(matcher);
      if (found) {
        preferredVoice = found;
        break;
      }
    }
  }

  if ("speechSynthesis" in window) {
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }

  // 清除英文中夾雜的中文括號註記與特殊字元
  function sanitizeEnglishForTts(text) {
    if (!text) return "";
    return String(text)
      .replace(/×\s*\([^)]*\)/g, "")
      .replace(/\([^)]*[\u4e00-\u9fff]+[^)]*\)/g, "")
      .replace(/（[^）]*[\u4e00-\u9fff]+[^）]*）/g, "")
      .replace(/_{2,}/g, " blank ")
      .replace(/[*#]/g, "")
      .replace(/\s{2,}/g, " ")
      .trim();
  }

  // 統一產生答題後朗讀的完整英文句（相容雙空格 "too ; to"、不填詞 "×" 與閱讀理解題）
  function buildSpokenAnswer(qObj) {
    if (!qObj) return "";
    const promptEn = qObj.promptEn || "";
    const rawAns = qObj.correctText !== undefined
      ? qObj.correctText
      : (qObj.options && qObj.options[qObj.answer]) || "";

    // 閱讀理解題（題幹沒有底線空格）：直接朗讀正確答案選項
    if (!/_{2,}/.test(promptEn)) {
      return sanitizeEnglishForTts(rawAns);
    }

    // 不填詞選項（如 "× (不填詞)"）：直接移除空格與多餘空白
    if (/^×/.test(rawAns.trim())) {
      return sanitizeEnglishForTts(promptEn.replace(/_{2,}/g, ""));
    }

    // 雙空格選項（如 "too ; to"）：依序填入各個空格
    if (rawAns.includes(";")) {
      const parts = rawAns.split(";").map(s => s.trim());
      let idx = 0;
      const filled = promptEn.replace(/_{2,}/g, () => parts[idx++] || "");
      return sanitizeEnglishForTts(filled);
    }

    return sanitizeEnglishForTts(promptEn.replace(/_{2,}/g, rawAns));
  }

  function speak(text, customRate = null) {
    if (!("speechSynthesis" in window) || !text) return;
    const cleanText = sanitizeEnglishForTts(text);
    if (!cleanText) return;
    try {
      // iOS Safari 避免在未朗讀時頻繁呼叫 cancel() 造成佇列卡死
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
      }
      const utter = new SpeechSynthesisUtterance(cleanText);
      utter.lang = "en-US";
      if (preferredVoice) utter.voice = preferredVoice;
      utter.rate = customRate || ttsRate;
      utter.pitch = 1.02;
      window.speechSynthesis.speak(utter);
    } catch (_) {}
  }

  function stopSpeak() {
    if ("speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (_) {}
    }
  }

  // 五聲音階音符合成器
  function playNote(freq, duration = 0.18, type = "sine", volume = 0.12, delay = 0, ignoreSfxToggle = false) {
    if (!ignoreSfxToggle && !sfxEnabled) return;
    try {
      initAudio();
      if (!audioCtx) return;
      const now = audioCtx.currentTime + delay;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0008, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0006, now + duration);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.03);
    } catch (_) {}
  }

  // 古箏撥弦質感音色 (基頻 + 二倍泛音快速衰減)
  function playGuzhengPluck(freq, duration = 0.85, volume = 0.045, delay = 0, ignoreSfx = false) {
    playNote(freq, duration, "triangle", volume, delay, ignoreSfx);
    playNote(freq * 2, duration * 0.45, "sine", volume * 0.35, delay, ignoreSfx);
  }

  function playClick() {
    playNote(659.25, 0.08, "triangle", 0.07, 0);
  }

  // 答對音效隨連擊數 (combo) 升高音階，營造街機爽感！
  function playCorrect(combo = 1) {
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];
    const baseIdx = Math.min(scale.length - 3, Math.max(0, combo - 1));
    playGuzhengPluck(scale[baseIdx], 0.24, 0.1, 0);
    playGuzhengPluck(scale[baseIdx + 1], 0.26, 0.11, 0.065);
    playGuzhengPluck(scale[baseIdx + 2], 0.42, 0.12, 0.13);
  }

  function playFever() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
    notes.forEach((f, i) => playGuzhengPluck(f, 0.38, 0.1, i * 0.055));
  }

  function playWrong() {
    playNote(233.08, 0.18, "sawtooth", 0.055, 0);
    playNote(196.0, 0.28, "sawtooth", 0.055, 0.11);
  }

  function playHerbDrop() {
    // 藥材投入煉藥釜的清脆水滴聲
    if (!sfxEnabled) return;
    try {
      initAudio();
      if (!audioCtx) return;
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.12);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.11, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.18);
    } catch (_) {}
  }

  function playBrewStart() {
    // 1.1 秒煉藥升溫氣泡漸強
    [392, 440, 523.25, 587.33, 659.25, 783.99].forEach((f, idx) => {
      playNote(f, 0.18, "sine", 0.075, idx * 0.14);
    });
  }

  function playBrew() {
    playGuzhengPluck(523.25, 0.35, 0.11, 0);
    playGuzhengPluck(659.25, 0.35, 0.11, 0.08);
    playGuzhengPluck(783.99, 0.45, 0.12, 0.16);
    playGuzhengPluck(1046.5, 0.65, 0.13, 0.24);
  }

  function playBrewJackpot() {
    const notes = [523.25, 659.25, 783.99, 880, 1046.5, 1318.51, 1567.98];
    notes.forEach((f, idx) => playGuzhengPluck(f, 0.5, 0.11, idx * 0.065));
  }

  function playStamp() {
    // 御賜印章重重蓋下：低沉鼓點＋玉鐘餘韻
    playNote(110, 0.18, "triangle", 0.18, 0);
    playNote(82.4, 0.22, "sine", 0.16, 0.02);
    playGuzhengPluck(880, 0.55, 0.1, 0.08);
  }

  function playMatch(combo = 1) {
    const pent = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66];
    const f = pent[Math.min(pent.length - 1, Math.max(0, combo - 1))];
    playGuzhengPluck(f, 0.26, 0.11, 0);
    playGuzhengPluck(f * 1.5, 0.3, 0.08, 0.05);
  }

  function playGachaSpin() {
    for (let i = 0; i < 6; i++) {
      playNote(440 + i * 70, 0.07, "triangle", 0.07, i * 0.085);
    }
  }

  function playGachaReveal(rarity) {
    if (rarity === "SSR") {
      playBrewJackpot();
      setTimeout(() => playStamp(), 420);
    } else if (rarity === "SR") {
      playFever();
    } else {
      playCorrect(2);
    }
  }

  function playTick() {
    playNote(987.77, 0.05, "sine", 0.06, 0);
  }

  function playFanfare() {
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    scale.forEach((f, idx) => playGuzhengPluck(f, 0.45, 0.11, idx * 0.075));
  }

  // 舒緩東方五聲古箏環境背景音 (D 大調五聲音階，極低音量不干擾英語發音)
  const BGM_MELODY = [
    587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 440.0,
    523.25, 587.33, 659.25, 880.0, 987.77, 880.0, 659.25, 587.33
  ];

  function scheduleBgmTick() {
    if (!bgmEnabled || document.hidden) return;
    const freq = BGM_MELODY[bgmStep % BGM_MELODY.length];
    bgmStep++;
    playGuzhengPluck(freq, 1.45, 0.028, 0, true);
    if (bgmStep % 4 === 1) {
      playGuzhengPluck(freq * 0.5, 1.9, 0.022, 0.05, true);
    }
    bgmTimer = setTimeout(scheduleBgmTick, 1350 + (bgmStep % 3) * 200);
  }

  function setBgm(enabled) {
    bgmEnabled = !!enabled;
    clearTimeout(bgmTimer);
    if (bgmEnabled) {
      initAudio();
      scheduleBgmTick();
    }
  }

  function getBgm() {
    return bgmEnabled;
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      clearTimeout(bgmTimer);
    } else if (bgmEnabled) {
      clearTimeout(bgmTimer);
      scheduleBgmTick();
    }
  });

  function setSfx(enabled) { sfxEnabled = !!enabled; }
  function getSfx() { return sfxEnabled; }
  function setRate(rate) { ttsRate = rate; }
  function getRate() { return ttsRate; }

  return {
    speak,
    stopSpeak,
    buildSpokenAnswer,
    sanitizeEnglishForTts,
    playClick,
    playCorrect,
    playFever,
    playWrong,
    playHerbDrop,
    playBrewStart,
    playBrew,
    playBrewJackpot,
    playStamp,
    playMatch,
    playGachaSpin,
    playGachaReveal,
    playTick,
    playFanfare,
    setSfx,
    getSfx,
    setBgm,
    getBgm,
    setRate,
    getRate
  };
})();
