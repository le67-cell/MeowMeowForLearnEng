// ============================================================================
// 藥師少女的英語獨語 — V2 訂製古風 SVG 器物與紋章美術模組
// 取代陽春系統 Emoji：青銅浮雕煉藥鼎、四階段青花瓷藥盆、朱漆鑲金錦盒、百草古風紋章
// ============================================================================

const SvgArt = (() => {
  // 1. 青銅浮雕煉藥鼎 (Flow 實繪古風圖優先，原 SVG 保留作離線載入失敗備援)
  function _cauldronSvg(herbCount = 0, isBrewing = false) {
    const liquidColorA = isBrewing ? "#ff9f43" : herbCount >= 3 ? "#fae09e" : herbCount >= 1 ? "#8c74f7" : "#27a97e";
    const liquidColorB = isBrewing ? "#ff5252" : herbCount >= 3 ? "#6cf0c2" : herbCount >= 1 ? "#38b28b" : "#6cf0c2";
    const flameOpacity = isBrewing ? "1" : herbCount >= 3 ? "0.85" : "0.45";
    const steamOpacity = isBrewing ? "0.95" : herbCount >= 1 ? "0.6" : "0.25";

    return `
      <svg class="svg-cauldron ${isBrewing ? "pot-brewing" : ""}" viewBox="0 0 180 170" xmlns="http://www.w3.org/2000/svg" aria-label="尚藥局青銅煉藥鼎">
        <defs>
          <linearGradient id="bronzeBody" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#4e625b"/>
            <stop offset="48%" stop-color="#263631"/>
            <stop offset="100%" stop-color="#141e1b"/>
          </linearGradient>
          <linearGradient id="goldRim" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#a87924"/>
            <stop offset="50%" stop-color="#fae09e"/>
            <stop offset="100%" stop-color="#a87924"/>
          </linearGradient>
          <linearGradient id="potionGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="${liquidColorA}"/>
            <stop offset="50%" stop-color="${liquidColorB}"/>
            <stop offset="100%" stop-color="${liquidColorA}"/>
          </linearGradient>
          <radialGradient id="fireGlow" cx="50%" cy="60%" r="50%">
            <stop offset="0%" stop-color="#ffe082"/>
            <stop offset="55%" stop-color="#ff7043"/>
            <stop offset="100%" stop-color="rgba(255,82,82,0)"/>
          </radialGradient>
        </defs>

        <!-- 爐底火焰 -->
        <g opacity="${flameOpacity}" class="svg-flame">
          <ellipse cx="90" cy="150" rx="46" ry="14" fill="url(#fireGlow)"/>
          <path d="M72 152 Q78 128 90 138 Q98 118 106 142 Q114 132 112 152 Z" fill="#ff8a50"/>
          <path d="M80 152 Q86 135 92 142 Q97 132 102 152 Z" fill="#ffeaa7"/>
        </g>

        <!-- 升騰靈氣蒸汽 -->
        <g opacity="${steamOpacity}" class="svg-steam">
          <path d="M68 48 Q60 32 70 18" fill="none" stroke="${liquidColorB}" stroke-width="3" stroke-linecap="round"/>
          <path d="M90 44 Q98 26 88 10" fill="none" stroke="#fae09e" stroke-width="3.5" stroke-linecap="round"/>
          <path d="M112 48 Q120 34 110 20" fill="none" stroke="${liquidColorB}" stroke-width="3" stroke-linecap="round"/>
          <circle cx="76" cy="36" r="3.5" fill="#fae09e"/>
          <circle cx="104" cy="30" r="2.8" fill="${liquidColorB}"/>
        </g>

        <!-- 青銅三足 -->
        <path d="M52 126 L44 150 Q44 155 50 155 L58 155 L64 132 Z" fill="#202e2a" stroke="url(#goldRim)" stroke-width="2"/>
        <path d="M128 126 L136 150 Q136 155 130 155 L122 155 L116 132 Z" fill="#202e2a" stroke="url(#goldRim)" stroke-width="2"/>
        <path d="M84 134 L84 156 Q90 160 96 156 L96 134 Z" fill="#182420" stroke="url(#goldRim)" stroke-width="2"/>

        <!-- 雙立鼎耳 -->
        <path d="M40 60 C24 54, 24 88, 42 86" fill="none" stroke="url(#goldRim)" stroke-width="6" stroke-linecap="round"/>
        <path d="M140 60 C156 54, 156 88, 138 86" fill="none" stroke="url(#goldRim)" stroke-width="6" stroke-linecap="round"/>

        <!-- 藥鼎主體 -->
        <path d="M40 58 C34 108, 52 140, 90 140 C128 140, 146 108, 140 58 Z" fill="url(#bronzeBody)" stroke="url(#goldRim)" stroke-width="3"/>

        <!-- 中式燙金雲雷迴紋浮雕 -->
        <path d="M50 86 H130 M56 104 H124" stroke="url(#goldRim)" stroke-width="1.6" opacity="0.65"/>
        <path d="M62 95 Q70 88 78 95 T94 95 T110 95 T118 95" fill="none" stroke="#fae09e" stroke-width="2" opacity="0.75"/>
        <circle cx="90" cy="117" r="10" fill="rgba(229,185,92,0.18)" stroke="url(#goldRim)" stroke-width="1.8"/>
        <text x="90" y="121" text-anchor="middle" font-size="12" fill="#fae09e" font-family="serif" font-weight="700">藥</text>

        <!-- 鼎口與沸騰靈藥液面 -->
        <ellipse cx="90" cy="58" rx="52" ry="15" fill="#1b2924" stroke="url(#goldRim)" stroke-width="3"/>
        <ellipse cx="90" cy="58" rx="43" ry="10" fill="url(#potionGrad)"/>
        <circle cx="75" cy="57" r="3" fill="#fff" opacity="0.7"/>
        <circle cx="101" cy="59" r="4" fill="#fff" opacity="0.6"/>
        <circle cx="90" cy="55" r="2.5" fill="#fff" opacity="0.8"/>
      </svg>
    `;
  }

  function cauldron(herbCount = 0, isBrewing = false) {
    const useBrewArt = isBrewing || herbCount >= 3;
    const src = useBrewArt ? "assets/prop_cauldron_brew.jpg" : "assets/prop_cauldron_idle.jpg";
    const cls = isBrewing ? "pot-brewing" : (herbCount >= 3 ? "prop-ready-glow" : "");
    return `
      <div class="prop-art-frame prop-cauldron-frame ${cls}">
        <img class="prop-art-img" src="${src}" alt="尚藥局青銅煉藥鼎" onerror="this.style.display='none';this.nextElementSibling.style.display='block';" />
        <div class="prop-svg-fallback" style="display:none;">${_cauldronSvg(herbCount, isBrewing)}</div>
      </div>
    `;
  }

  // 2. 青花瓷四階段藥盆 (pct: -1=空盆, 0~100=成長進度, seedId)
  function _gardenPotSvg(pct = -1, seedId = "", isReady = false) {
    const bloomColors = {
      seed_mint: ["#38b28b", "#8cf0cf"],
      seed_ginger: ["#e5b95c", "#ffeaa7"],
      seed_datura: ["#c94a6a", "#ff9bb3"],
      seed_bezoar: ["#fae09e", "#8c74f7"]
    };
    const [c1, c2] = bloomColors[seedId] || ["#38b28b", "#fae09e"];

    let plantSvg = "";
    if (pct >= 0 && pct < 30) {
      // 剛發嫩芽
      plantSvg = `
        <path d="M60 72 Q60 56 60 52" stroke="#52c48c" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M60 56 Q46 48 48 40 Q58 42 60 54 Z" fill="#6cf0c2"/>
        <path d="M60 56 Q74 48 72 40 Q62 42 60 54 Z" fill="#38b28b"/>
      `;
    } else if (pct >= 30 && pct < 100) {
      // 茁壯含苞
      plantSvg = `
        <path d="M60 74 Q58 52 60 34" stroke="#38b28b" stroke-width="4" stroke-linecap="round"/>
        <path d="M60 60 Q40 52 42 40 Q54 44 60 56 Z" fill="#38b28b"/>
        <path d="M60 58 Q80 50 78 38 Q66 42 60 54 Z" fill="#6cf0c2"/>
        <path d="M60 44 Q46 34 50 24 Q58 30 60 40 Z" fill="#6cf0c2"/>
        <circle cx="60" cy="28" r="8" fill="${c1}" stroke="${c2}" stroke-width="2"/>
      `;
    } else if (isReady) {
      // 成熟發光盛開！
      plantSvg = `
        <circle cx="60" cy="30" r="24" fill="${c2}" opacity="0.22" class="svg-aura"/>
        <path d="M60 74 Q56 50 60 28" stroke="#3ecf8e" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M60 62 Q36 52 38 38 Q52 42 60 56 Z" fill="#2d8a6e"/>
        <path d="M60 60 Q84 50 82 36 Q68 40 60 54 Z" fill="#3ecf8e"/>
        <g transform="translate(60, 26)">
          <ellipse cx="0" cy="-12" rx="7" ry="12" fill="${c1}"/>
          <ellipse cx="11" cy="-3" rx="7" ry="12" transform="rotate(72)" fill="${c2}"/>
          <ellipse cx="7" cy="10" rx="7" ry="12" transform="rotate(144)" fill="${c1}"/>
          <ellipse cx="-7" cy="10" rx="7" ry="12" transform="rotate(216)" fill="${c2}"/>
          <ellipse cx="-11" cy="-3" rx="7" ry="12" transform="rotate(288)" fill="${c1}"/>
          <circle cx="0" cy="0" r="7" fill="#fff6d6" stroke="#e5b95c" stroke-width="2"/>
        </g>
        <circle cx="34" cy="24" r="2.5" fill="#fae09e"/>
        <circle cx="86" cy="22" r="3" fill="#fae09e"/>
        <circle cx="78" cy="40" r="2" fill="#6cf0c2"/>
      `;
    }

    return `
      <svg class="svg-garden-pot" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="porcelain" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#f6f9fc"/>
            <stop offset="55%" stop-color="#dbe6f2"/>
            <stop offset="100%" stop-color="#9cb5cc"/>
          </linearGradient>
        </defs>
        <!-- 土壤 -->
        <ellipse cx="60" cy="74" rx="30" ry="8" fill="#4e3622"/>
        ${plantSvg}
        <!-- 青花瓷花盆本體 -->
        <path d="M26 74 L35 108 Q60 115 85 108 L94 74 Z" fill="url(#porcelain)" stroke="#355d87" stroke-width="2.2"/>
        <ellipse cx="60" cy="74" rx="35" ry="7" fill="none" stroke="#355d87" stroke-width="2.6"/>
        <!-- 青花瓷紋飾 -->
        <path d="M35 88 Q48 82 60 88 T85 88" fill="none" stroke="#2d5f9a" stroke-width="2.2"/>
        <circle cx="60" cy="98" r="5" fill="none" stroke="#2d5f9a" stroke-width="1.8"/>
        <circle cx="44" cy="96" r="2.5" fill="#2d5f9a"/>
        <circle cx="76" cy="96" r="2.5" fill="#2d5f9a"/>
      </svg>
    `;
  }

  function gardenPot(pct = -1, seedId = "", isReady = false) {
    let stage = 0;
    if (isReady || pct >= 100) stage = 3;
    else if (pct >= 30) stage = 2;
    else if (pct >= 0) stage = 1;
    const src = `assets/prop_pot_${stage}.jpg`;
    return `
      <div class="prop-art-frame prop-pot-frame ${isReady ? "prop-ready-glow" : ""}">
        <img class="prop-art-img" src="${src}" alt="青花瓷藥盆" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='block';" />
        <div class="prop-svg-fallback" style="display:none;">${_gardenPotSvg(pct, seedId, isReady)}</div>
      </div>
    `;
  }

  // 3. 朱漆鑲金尋寶錦盒 (盲盒開箱專用)
  function _gachaChestSvg(shaking = false) {
    return `
      <svg class="svg-gacha-chest ${shaking ? "gacha-chest-shake" : ""}" viewBox="0 0 160 130" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="lacquer" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#b8304f"/>
            <stop offset="100%" stop-color="#5e1125"/>
          </linearGradient>
          <linearGradient id="chestGold" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#c6932e"/>
            <stop offset="50%" stop-color="#fff0b8"/>
            <stop offset="100%" stop-color="#b88424"/>
          </linearGradient>
        </defs>
        <!-- 錦盒金光光環 -->
        <ellipse cx="80" cy="68" rx="68" ry="44" fill="rgba(250,224,158,0.16)"/>
        <!-- 盒身 -->
        <rect x="24" y="54" width="112" height="58" rx="10" fill="url(#lacquer)" stroke="url(#chestGold)" stroke-width="3.5"/>
        <!-- 盒蓋 -->
        <path d="M20 56 C20 30, 140 30, 140 56 Z" fill="#9a2340" stroke="url(#chestGold)" stroke-width="3.5"/>
        <!-- 金色鑲邊飾帶 -->
        <rect x="44" y="36" width="10" height="76" fill="url(#chestGold)" opacity="0.88"/>
        <rect x="106" y="36" width="10" height="76" fill="url(#chestGold)" opacity="0.88"/>
        <!-- 中央金鎖與發光縫隙 -->
        <line x1="24" y1="56" x2="136" y2="56" stroke="#fff6d6" stroke-width="3"/>
        <circle cx="80" cy="62" r="14" fill="url(#chestGold)" stroke="#5e1125" stroke-width="2"/>
        <text x="80" y="67" text-anchor="middle" font-size="14" fill="#5e1125" font-family="serif" font-weight="900">寶</text>
      </svg>
    `;
  }

  function gachaChest(shaking = false) {
    return `
      <div class="prop-art-frame prop-chest-frame ${shaking ? "gacha-chest-shake" : ""}">
        <img class="prop-art-img" src="assets/prop_gacha_chest.jpg" alt="朱漆鑲金尋寶錦盒" onerror="this.style.display='none';this.nextElementSibling.style.display='block';" />
        <div class="prop-svg-fallback" style="display:none;">${_gachaChestSvg(shaking)}</div>
      </div>
    `;
  }

  // 4. 古風燙金紋章框（用於尚未解鎖的未知閃卡，保留神秘感）
  function cardMedallion(icon, rarity = "N") {
    const ringMap = {
      N: ["#7fa89b", "#203d35"],
      R: ["#6bc5f8", "#16354a"],
      SR: ["#c4a7ff", "#341e54"],
      SSR: ["#fae09e", "#6e1a36"]
    };
    const [stroke, bg] = ringMap[rarity] || ringMap.N;
    return `
      <div class="svg-medallion-wrap">
        <svg viewBox="0 0 110 110" xmlns="http://www.w3.org/2000/svg">
          <circle cx="55" cy="55" r="48" fill="${bg}" stroke="${stroke}" stroke-width="2.5"/>
          <circle cx="55" cy="55" r="41" fill="none" stroke="${stroke}" stroke-width="1.2" stroke-dasharray="4 4" opacity="0.75"/>
          <path d="M55 7 L60 15 L50 15 Z M55 103 L60 95 L50 95 Z M7 55 L15 50 L15 60 Z M103 55 L95 50 L95 60 Z" fill="${stroke}" opacity="0.85"/>
        </svg>
        <span class="svg-medallion-icon">${icon}</span>
      </div>
    `;
  }

  // 5. 統一風格古風鎏金線條系統圖示（取代雜亂系統 Emoji）
  function uiIcon(name) {
    const paths = {
      scroll: `<path d="M5 4h11a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 1-1.73"/><path d="M8 8h6M8 12h6M8 15h4"/><circle cx="18" cy="6" r="1.5" fill="currentColor" stroke="none"/>`,
      book: `<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H19"/><path d="M9 7h6M9 10.5h4"/>`,
      lantern: `<path d="M12 2v3M9 5h6"/><rect x="6" y="5" width="12" height="12" rx="5"/><path d="M12 5v12M8.5 17h7M12 17v4"/>`,
      cauldron: `<path d="M6 9h12l-1 7a4 4 0 0 1-4 3h-2a4 4 0 0 1-4-3z"/><path d="M5 9a7 2.2 0 0 0 14 0"/><path d="M9 5c0-1.2 1-1.8 1-3M14 5c0-1.2 1-1.8 1-3M8 19l-1 2M16 19l1 2"/>`,
      quill: `<path d="M19 4c-5 0-9.5 3.5-11 9l-2 7 7-2c5.5-1.5 9-6 9-11z"/><path d="M9 15l5-5"/>`,
      jade: `<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.2"/><path d="M12 2v2M12 20v2"/>`,
      calendar: `<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M8 3v4M16 3v4M4 10h16"/><path d="M9 14l2 2 4-4"/>`,
      wheel: `<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2.2"/><path d="M12 3.5v6.3M12 14.2v6.3M3.5 12h6.3M14.2 12h6.3M6 6l4.4 4.4M13.6 13.6L18 18"/>`,
      sprout: `<path d="M12 20v-9"/><path d="M12 12C12 7.5 15.5 5 19.5 5c0 4-2.5 7-7.5 7z"/><path d="M12 14C12 10 8.5 8 4.5 8c0 3.8 2.5 6 7.5 6z"/><path d="M8 20h8"/>`,
      sword: `<path d="M19 5l-9.5 9.5M14.5 5H19v4.5"/><path d="M7.5 12.5l4 4M5 19l3.5-3.5"/>`,
      mask: `<path d="M5 6c2-1.5 5-2 7-2s5 .5 7 2v5c0 4.8-3 8-7 9-4-1-7-4.2-7-9z"/><path d="M8.5 10.5c.8-.7 1.8-.7 2.5 0M13 10.5c.8-.7 1.8-.7 2.5 0M9.5 14.8c1.4 1 3.6 1 5 0"/>`,
      edict: `<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 7h6M9 11h6M9 15h4"/><circle cx="15" cy="16" r="1.6" fill="currentColor" stroke="none"/>`,
      trophy: `<path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3"/><path d="M12 14v5M8 19h8"/>`
    };
    const p = paths[name] || paths.jade;
    return `<svg class="ui-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  }

  return {
    cauldron,
    gardenPot,
    gachaChest,
    cardMedallion,
    uiIcon
  };
})();
