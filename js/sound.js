// ============================================================================
// 藥師少女的英語獨語 — 語音朗讀 (Web Speech API) 與古風音效合成 (Web Audio API)
// ============================================================================

const SoundSystem = (() => {
  let audioCtx = null;
  let sfxEnabled = true;
  let ttsRate = 0.9; // 適合國中生聽清楚發音的預設語速
  let preferredVoice = null;

  function initAudio() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
  }

  function loadVoices() {
    if (!('speechSynthesis' in window)) return;
    const voices = window.speechSynthesis.getVoices();
    if (!voices || !voices.length) return;
    // 優先挑選自然清晰的英語語音 (macOS/iOS Samantha, Karen, Daniel, Google US English 等)
    const priorities = [
      v => v.lang === 'en-US' && /Samantha|Ava|Allison|Google US English|Microsoft Jenny|Microsoft Aria/i.test(v.name),
      v => v.lang === 'en-GB' && /Daniel|Serena|Kate|Google UK/i.test(v.name),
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

  if ('speechSynthesis' in window) {
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }

  function speak(text, customRate = null) {
    if (!('speechSynthesis' in window) || !text) return;
    window.speechSynthesis.cancel();
    // 過濾掉底線填空符號，讀起來更自然
    const cleanText = text.replace(/_{2,}/g, ' blank ').replace(/[*#]/g, '');
    const utter = new SpeechSynthesisUtterance(cleanText);
    utter.lang = 'en-US';
    if (preferredVoice) utter.voice = preferredVoice;
    utter.rate = customRate || ttsRate;
    utter.pitch = 1.03;
    window.speechSynthesis.speak(utter);
  }

  function stopSpeak() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  // 古風五聲音階 (宮商角徵羽: C, D, E, G, A) 合成音效
  function playNote(freq, duration = 0.18, type = 'sine', volume = 0.12, delay = 0) {
    if (!sfxEnabled) return;
    try {
      initAudio();
      if (!audioCtx) return;
      const now = audioCtx.currentTime + delay;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch (_) {
      // 忽略自動播放限制錯誤
    }
  }

  function playClick() {
    playNote(587.33, 0.1, 'triangle', 0.08, 0); // D5 清脆玉石聲
  }

  function playCorrect() {
    // 五聲音階上行：C5 -> E5 -> G5 -> C6
    playNote(523.25, 0.16, 'triangle', 0.11, 0);
    playNote(659.25, 0.16, 'triangle', 0.11, 0.07);
    playNote(783.99, 0.2, 'triangle', 0.12, 0.14);
    playNote(1046.5, 0.32, 'sine', 0.13, 0.22);
  }

  function playWrong() {
    playNote(246.94, 0.18, 'sawtooth', 0.06, 0);
    playNote(220.0, 0.25, 'sawtooth', 0.06, 0.12);
  }

  function playBrew() {
    // 煉藥釜冒泡與靈藥完成音效
    playNote(392.0, 0.14, 'sine', 0.1, 0);
    playNote(440.0, 0.14, 'sine', 0.1, 0.09);
    playNote(587.33, 0.18, 'triangle', 0.11, 0.18);
    playNote(659.25, 0.22, 'triangle', 0.12, 0.27);
    playNote(880.0, 0.4, 'sine', 0.14, 0.36);
  }

  function playFanfare() {
    // 破案結案古箏琶音
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    scale.forEach((f, idx) => {
      playNote(f, 0.35, 'triangle', 0.11, idx * 0.075);
    });
  }

  function setSfx(enabled) {
    sfxEnabled = !!enabled;
  }

  function getSfx() {
    return sfxEnabled;
  }

  function setRate(rate) {
    ttsRate = rate;
  }

  function getRate() {
    return ttsRate;
  }

  return {
    speak,
    stopSpeak,
    playClick,
    playCorrect,
    playWrong,
    playBrew,
    playFanfare,
    setSfx,
    getSfx,
    setRate,
    getRate
  };
})();
