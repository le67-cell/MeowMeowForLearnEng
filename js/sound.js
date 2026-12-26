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
  let preferredFemaleVoice = null;
  let preferredMaleVoice = null;
  let activeUtterance = null;
  let pendingSpeakTimer = null;
  let speakSeq = 0;
  let activeTriggerEl = null;
  let lastSpeakStatus = "待命";
  let lastSpeakError = "";
  let audioUnlocked = false;
  let warnedUnsupported = false;

  const NOVELTY_VOICE_RE = /Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley|Kathy|Princess|Ralph|Junior/i;

  const CHAR_VOICE_PROFILES = {
    maomao:   { gender: "female", pitch: 1.06, rateMul: 1.00 },
    gyokuyou: { gender: "female", pitch: 1.02, rateMul: 0.96 },
    xiaolan:  { gender: "female", pitch: 1.16, rateMul: 1.04 },
    jinshi:   { gender: "male",   pitch: 0.92, rateMul: 0.97 },
    gaoshun:  { gender: "male",   pitch: 0.82, rateMul: 0.92 }
  };

  function normLang(lang) {
    return String(lang || "").replace(/_/g, "-").toLowerCase();
  }

  function detectInAppBrowser() {
    const ua = navigator.userAgent || "";
    if (/\bLine\//i.test(ua)) return "LINE 內建瀏覽器";
    if (/FBAN|FBAV/i.test(ua)) return "Facebook 內建瀏覽器";
    if (/Instagram/i.test(ua)) return "Instagram 內建瀏覽器";
    if (/MicroMessenger/i.test(ua)) return "WeChat 內建瀏覽器";
    return "";
  }

  function initAudio() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
  }

  // 首次使用者觸控／點擊時預先喚醒行動端音訊與語音清單
  function unlockAudioOnFirstGesture() {
    if (audioUnlocked) return;
    audioUnlocked = true;
    initAudio();
    loadVoices();
  }
  if (typeof document !== "undefined") {
    document.addEventListener("pointerdown", unlockAudioOnFirstGesture, { once: true, passive: true });
    document.addEventListener("touchstart", unlockAudioOnFirstGesture, { once: true, passive: true });
  }

  function loadVoices() {
    if (!("speechSynthesis" in window)) return [];
    let voices = [];
    try {
      voices = window.speechSynthesis.getVoices() || [];
    } catch (_) {
      return [];
    }
    if (!voices.length) return [];

    const enVoices = voices.filter(v => /^en\b/i.test(normLang(v.lang)) && !NOVELTY_VOICE_RE.test(v.name || ""));
    if (!enVoices.length) return voices;

    // 優先本機離線語音 (localService === true)，避免行動端遠端雲端語音靜默失敗
    const localEn = enVoices.filter(v => v.localService !== false);
    const pool = localEn.length ? localEn : enVoices;

    const femaleMatchers = [
      v => normLang(v.lang) === "en-us" && /Samantha|Ava|Allison|Nicky|Zoe|Susan|Vicki|Google US English|Microsoft (Jenny|Aria|Zira)/i.test(v.name),
      v => /^en-(us|gb|au|ca)/i.test(normLang(v.lang)) && /Samantha|Karen|Moira|Tessa|Serena|Kate|Martha|Female|Google UK English Female/i.test(v.name),
      v => normLang(v.lang) === "en-us" && !/Compact|Male|Daniel|Alex|Aaron|Arthur|Fred|Martin|Gordon|Rishi/i.test(v.name),
      v => /^en-(us|gb)/i.test(normLang(v.lang)) && !/Compact/i.test(v.name),
      v => /^en/i.test(normLang(v.lang))
    ];
    for (const m of femaleMatchers) {
      const hit = pool.find(m) || enVoices.find(m);
      if (hit) { preferredFemaleVoice = hit; break; }
    }

    const maleMatchers = [
      v => /^en-(us|gb|au)/i.test(normLang(v.lang)) && /Daniel|Aaron|Arthur|Alex|Oliver|Gordon|Martin|Fred|Google UK English Male|Microsoft (Guy|Ryan|David|George)/i.test(v.name),
      v => /^en/i.test(normLang(v.lang)) && /\bMale\b/i.test(v.name)
    ];
    for (const m of maleMatchers) {
      const hit = pool.find(m) || enVoices.find(m);
      if (hit) { preferredMaleVoice = hit; break; }
    }
    return voices;
  }

  if ("speechSynthesis" in window) {
    loadVoices();
    try {
      if (typeof window.speechSynthesis.addEventListener === "function") {
        window.speechSynthesis.addEventListener("voiceschanged", loadVoices);
      } else {
        window.speechSynthesis.onvoiceschanged = loadVoices;
      }
    } catch (_) {}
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

  function clearTriggerHighlight() {
    if (activeTriggerEl) {
      activeTriggerEl.classList.remove("tts-speaking");
      activeTriggerEl = null;
    }
  }

  function notifyAudioIssue(msg) {
    lastSpeakError = msg;
    if (typeof showToast === "function") {
      showToast(msg);
    }
  }

  // 跨平台強化語音朗讀：相容 iPhone Safari / Android Chrome / 桌機，含男女角色音色與失敗自動回退
  function speak(text, optsOrRate = null) {
    const opts = (optsOrRate && typeof optsOrRate === "object")
      ? optsOrRate
      : { rate: typeof optsOrRate === "number" ? optsOrRate : null };

    if (!text) return;
    const cleanText = sanitizeEnglishForTts(text);
    if (!cleanText) return;

    const inApp = detectInAppBrowser();
    if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
      lastSpeakStatus = "瀏覽器不支援語音合成";
      notifyAudioIssue(inApp
        ? `⚠️ ${inApp}不支援系統語音，請點右上角改用 Safari 或 Chrome 開啟！`
        : "⚠️ 此瀏覽器不支援英語語音合成（SpeechSynthesis）。");
      return;
    }

    // 懶加載：若初載時手機還沒回傳語音清單，每次發音前再抓一次
    if (!preferredFemaleVoice && !preferredMaleVoice) {
      loadVoices();
    }

    const synth = window.speechSynthesis;
    const seq = ++speakSeq;
    clearTimeout(pendingSpeakTimer);
    clearTriggerHighlight();

    if (opts.triggerEl && opts.triggerEl.classList) {
      activeTriggerEl = opts.triggerEl;
      activeTriggerEl.classList.add("tts-speaking");
    }

    const profile = (opts.charId && CHAR_VOICE_PROFILES[opts.charId]) || null;
    const baseRate = typeof opts.rate === "number" ? opts.rate : ttsRate;
    const finalRate = Math.min(1.4, Math.max(0.55, baseRate * (profile ? profile.rateMul : 1.0)));
    const finalPitch = Math.min(1.35, Math.max(0.75, profile ? profile.pitch : 1.02));
    const chosenVoice = profile && profile.gender === "male"
      ? (preferredMaleVoice || preferredFemaleVoice)
      : preferredFemaleVoice;

    function dispatchUtterance(useVoiceObj, allowRetry) {
      if (seq !== speakSeq) return;
      try {
        if (synth.paused) synth.resume();
      } catch (_) {}

      const utter = new SpeechSynthesisUtterance(cleanText);
      activeUtterance = utter; // 防止 Chrome GC 提早回收中斷語音
      utter.volume = 1.0;
      utter.rate = finalRate;
      utter.pitch = finalPitch;

      if (useVoiceObj) {
        utter.voice = useVoiceObj;
        // 語系必須與選定語音一致，避免跨 en-US / en-GB 造成 Safari 或 Android 拒播
        utter.lang = normLang(useVoiceObj.lang).startsWith("en") ? useVoiceObj.lang.replace("_", "-") : "en-US";
      } else {
        utter.lang = "en-US";
      }

      let started = false;
      utter.onstart = () => {
        if (seq !== speakSeq) return;
        started = true;
        lastSpeakStatus = `播放中 (${useVoiceObj ? useVoiceObj.name : "系統預設 en-US"})`;
        lastSpeakError = "";
      };

      utter.onend = () => {
        if (seq !== speakSeq) return;
        activeUtterance = null;
        lastSpeakStatus = "上次播放正常";
        clearTriggerHighlight();
      };

      utter.onerror = (ev) => {
        if (seq !== speakSeq) return;
        const errCode = (ev && ev.error) || "unknown";
        if (errCode === "canceled" || errCode === "interrupted") return;
        // 若指定特定 voice 在 iOS / Android 失敗，自動回退為不指定 voice 的原生 en-US 再播一次
        if (allowRetry && useVoiceObj && errCode !== "not-allowed") {
          lastSpeakStatus = `語音 ${useVoiceObj.name} 失敗(${errCode})，改用系統預設重試`;
          try { synth.cancel(); } catch (_) {}
          pendingSpeakTimer = setTimeout(() => dispatchUtterance(null, false), 60);
          return;
        }
        activeUtterance = null;
        clearTriggerHighlight();
        lastSpeakStatus = `播放失敗 (${errCode})`;
        if (!warnedUnsupported || opts.forceAlert) {
          warnedUnsupported = true;
          notifyAudioIssue(inApp
            ? `⚠️ ${inApp}常會封鎖系統語音，請改用 Safari / Chrome 開啟！`
            : "⚠️ 手機無法發聲：請確認未開靜音鍵、提高媒體音量，或至「⚙️名冊 → 🔊語音診斷」檢查。");
        }
      };

      try {
        synth.speak(utter);
      } catch (err) {
        if (allowRetry && useVoiceObj) {
          pendingSpeakTimer = setTimeout(() => dispatchUtterance(null, false), 60);
          return;
        }
        clearTriggerHighlight();
        lastSpeakStatus = "呼叫失敗";
        return;
      }

      // iPhone Safari 保護：若指定了特定語音但 500ms 內未啟動且未在播，自動回退系統預設 en-US
      if (allowRetry && useVoiceObj) {
        setTimeout(() => {
          if (seq !== speakSeq || started) return;
          if (!synth.speaking && !synth.pending) {
            dispatchUtterance(null, false);
          }
        }, 520);
      }

      // 若為內建 WebView 且 900ms 後仍完全無反應，主動提醒改用外部瀏覽器
      if (inApp && !warnedUnsupported) {
        setTimeout(() => {
          if (seq === speakSeq && !started && !synth.speaking) {
            warnedUnsupported = true;
            notifyAudioIssue(`⚠️ 偵測到「${inApp}」，系統語音可能被封鎖；請點右上角「以 Safari / Chrome 開啟」！`);
          }
        }, 900);
      }
    }

    try {
      const wasBusy = synth.speaking || synth.pending;
      if (wasBusy) {
        synth.cancel();
        // 避免 Chrome / Android / Safari 同幀 cancel()+speak() 吞音
        pendingSpeakTimer = setTimeout(() => dispatchUtterance(chosenVoice, true), 65);
      } else {
        // 首次／閒置狀態必須同步呼叫 speak()，完整保留 iOS Safari 的使用者手勢授權
        dispatchUtterance(chosenVoice, true);
      }
    } catch (_) {
      clearTriggerHighlight();
    }
  }

  function stopSpeak() {
    speakSeq++;
    clearTimeout(pendingSpeakTimer);
    clearTriggerHighlight();
    activeUtterance = null;
    if ("speechSynthesis" in window) {
      try {
        if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
          window.speechSynthesis.cancel();
        }
      } catch (_) {}
    }
  }

  function getDiagnostics() {
    const supported = ("speechSynthesis" in window) && typeof SpeechSynthesisUtterance !== "undefined";
    const voices = supported ? loadVoices() : [];
    const enVoices = voices.filter(v => /^en\b/i.test(normLang(v.lang)) && !NOVELTY_VOICE_RE.test(v.name || ""));
    const inAppName = detectInAppBrowser();
    return {
      supported,
      inAppName,
      totalVoices: voices.length,
      enVoicesCount: enVoices.length,
      femaleVoiceName: preferredFemaleVoice ? `${preferredFemaleVoice.name} (${preferredFemaleVoice.lang})` : "系統預設 en-US",
      maleVoiceName: preferredMaleVoice ? `${preferredMaleVoice.name} (${preferredMaleVoice.lang})` : "系統預設 en-US（降音調模擬）",
      audioCtxState: audioCtx ? audioCtx.state : "尚未喚醒",
      lastStatus: lastSpeakStatus,
      lastError: lastSpeakError
    };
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
    getDiagnostics,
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
