// ============================================================================
// 藥師少女的英語獨語 — V3/V4 聲光特效引擎
// 支援：四季主題粒子（夜燈螢火／春櫻花瓣／冬雪紛飛／月夜紫金星塵）、煙火、狂熱、BOSS 必殺技 Cut-in
// ============================================================================

const FX = (() => {
  let canvas = null;
  let ctx = null;
  let w = 0;
  let h = 0;
  let ambientParticles = [];
  let burstParticles = [];
  let feverActive = false;
  let currentTheme = "theme_night";

  function init() {
    canvas = document.getElementById("petal-canvas");
    if (!canvas) return;
    ctx = canvas.getContext("2d");
    resize();
    window.addEventListener("resize", resize);

    ambientParticles = Array.from({ length: 30 }).map(() => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 2 + Math.random() * 3.5,
      vx: -0.35 + Math.random() * 0.7,
      vy: 0.35 + Math.random() * 0.75,
      isFirefly: Math.random() > 0.48,
      phase: Math.random() * Math.PI * 2
    }));

    requestAnimationFrame(loop);
  }

  function resize() {
    if (!canvas) return;
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }

  function setTheme(themeId) {
    currentTheme = themeId || "theme_night";
  }

  function drawAmbientParticle(p) {
    ctx.beginPath();
    if (currentTheme === "theme_sakura") {
      // 🌸 翡翠春櫻：柔粉櫻花瓣旋轉飄落
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.phase);
      ctx.fillStyle = feverActive ? "rgba(255, 195, 220, 0.72)" : "rgba(255, 175, 205, 0.52)";
      ctx.ellipse(0, 0, p.r * 1.8, p.r * 0.9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    if (currentTheme === "theme_snow") {
      // ❄️ 冬雪園遊會：柔光雪花飄落
      const alpha = 0.42 + 0.3 * Math.sin(p.phase);
      ctx.fillStyle = `rgba(225, 245, 255, ${alpha})`;
      ctx.arc(p.x, p.y, p.r * 0.95, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    if (currentTheme === "theme_moon") {
      // 🌙 月夜紫宸殿：紫金星塵閃爍
      const alpha = 0.35 + 0.4 * Math.abs(Math.sin(p.phase * 1.4));
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.fillStyle = p.isFirefly ? `rgba(250, 224, 158, ${alpha})` : `rgba(196, 168, 255, ${alpha})`;
      ctx.fillRect(-p.r, -0.8, p.r * 2, 1.6);
      ctx.fillRect(-0.8, -p.r, 1.6, p.r * 2);
      ctx.restore();
      return;
    }

    // 🏮 預設尚藥夜燈：翡翠螢火＋淡淡紅梅瓣
    if (p.isFirefly) {
      const alpha = (feverActive ? 0.48 : 0.25) + 0.25 * Math.sin(p.phase * 1.5);
      ctx.fillStyle = feverActive
        ? `rgba(250, 224, 158, ${alpha})`
        : `rgba(110, 240, 194, ${alpha})`;
      ctx.arc(p.x, p.y, p.r * (feverActive ? 1.15 : 0.88), 0, Math.PI * 2);
    } else {
      ctx.fillStyle = feverActive ? "rgba(255, 165, 198, 0.48)" : "rgba(242, 162, 184, 0.3)";
      ctx.ellipse(p.x, p.y, p.r * 1.35, p.r * 0.78, p.phase, 0, Math.PI * 2);
    }
    ctx.fill();
  }

  function loop() {
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);
    const speedMult = feverActive ? 2.1 : 1.0;

    for (let i = 0; i < ambientParticles.length; i++) {
      const p = ambientParticles[i];
      const windX = currentTheme === "theme_snow" ? -0.45 : currentTheme === "theme_sakura" ? 0.55 : 0;
      p.x += (p.vx + windX + Math.sin(p.phase) * 0.3) * speedMult;
      p.y += p.vy * (currentTheme === "theme_moon" ? 0.45 : 1.0) * speedMult;
      p.phase += 0.024 * speedMult;

      if (p.y > h + 14) { p.y = -14; p.x = Math.random() * w; }
      if (p.x < -14) p.x = w + 14;
      if (p.x > w + 14) p.x = -14;

      drawAmbientParticle(p);
    }

    for (let i = burstParticles.length - 1; i >= 0; i--) {
      const b = burstParticles[i];
      b.x += b.vx;
      b.y += b.vy;
      b.vy += b.gravity;
      b.vx *= 0.985;
      b.life -= b.decay;
      if (b.life <= 0) {
        burstParticles.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.max(0, b.life);
      ctx.fillStyle = b.color;
      ctx.beginPath();
      if (b.shape === "star") {
        ctx.translate(b.x, b.y);
        ctx.rotate(b.life * 6);
        ctx.fillRect(-b.r, -b.r * 0.45, b.r * 2, b.r * 0.9);
        ctx.fillRect(-b.r * 0.45, -b.r, b.r * 0.9, b.r * 2);
      } else {
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    requestAnimationFrame(loop);
  }

  function burst(x = null, y = null, count = 24, palette = null) {
    const cx = x !== null ? x : w * 0.5;
    const cy = y !== null ? y : h * 0.42;
    const colors = palette || ["#3ecf8e", "#fae09e", "#6cf0c2", "#ff9bb3", "#ffffff"];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const spd = 2.2 + Math.random() * 5.8;
      burstParticles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 1.5,
        gravity: 0.11,
        r: 2.5 + Math.random() * 3.8,
        color: colors[i % colors.length],
        shape: Math.random() > 0.45 ? "star" : "dot",
        life: 1.0,
        decay: 0.018 + Math.random() * 0.015
      });
    }
  }

  function fireworks() {
    const golds = ["#fae09e", "#e5b95c", "#ff9bb3", "#6cf0c2", "#c8b6ff", "#ffffff"];
    burst(w * 0.28, h * 0.32, 34, golds);
    setTimeout(() => burst(w * 0.72, h * 0.3, 36, golds), 180);
    setTimeout(() => burst(w * 0.5, h * 0.24, 42, golds), 360);
  }

  function setFever(on) {
    feverActive = !!on;
    document.body.classList.toggle("fever-mode", feverActive);
  }

  function floatText(text, type = "gold") {
    const el = document.createElement("div");
    el.className = `fx-float-text fx-${type}`;
    el.textContent = text;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1150);
  }

  function shake(selector = ".question-box") {
    const el = document.querySelector(selector);
    if (!el) return;
    el.classList.remove("fx-shake");
    void el.offsetWidth;
    el.classList.add("fx-shake");
    setTimeout(() => el.classList.remove("fx-shake"), 480);
  }

  function showStamp(title, sub = "") {
    const existing = document.getElementById("fx-stamp-overlay");
    if (existing) existing.remove();
    const wrap = document.createElement("div");
    wrap.id = "fx-stamp-overlay";
    wrap.className = "fx-stamp-overlay";
    wrap.innerHTML = `
      <div class="fx-stamp-seal serif-title">
        <div class="fx-stamp-main">${title}</div>
        ${sub ? `<div class="fx-stamp-sub">${sub}</div>` : ""}
      </div>
    `;
    document.body.appendChild(wrap);
    SoundSystem.playStamp();
    setTimeout(() => wrap.remove(), 1450);
  }

  // V4：BOSS 必殺技角色特寫切入 (Anime Cut-in Banner + Diagonal Slash)
  function showUltimateCutin(charObj, skillTitle, dmgText) {
    const existing = document.getElementById("fx-cutin-overlay");
    if (existing) existing.remove();
    const wrap = document.createElement("div");
    wrap.id = "fx-cutin-overlay";
    wrap.className = "fx-cutin-overlay";
    wrap.onclick = () => wrap.remove();
    wrap.innerHTML = `
      <div class="fx-cutin-slash"></div>
      <div class="fx-cutin-banner">
        <img class="fx-cutin-portrait" src="${charObj.portrait}" alt="${charObj.name}" />
        <div class="fx-cutin-copy">
          <div class="fx-cutin-tag">🔥 ULTIMATE SKILL ・ 必殺奧義</div>
          <div class="fx-cutin-title serif-title">${skillTitle}</div>
          <div class="fx-cutin-dmg">${dmgText}</div>
        </div>
      </div>
    `;
    document.body.appendChild(wrap);
    setTimeout(() => { if (wrap.parentNode) wrap.remove(); }, 1150);
  }

  return {
    init,
    setTheme,
    burst,
    fireworks,
    setFever,
    floatText,
    shake,
    showStamp,
    showUltimateCutin
  };
})();
