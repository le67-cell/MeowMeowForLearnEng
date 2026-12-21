// ============================================================================
// 藥師少女的英語獨語 — M1～M5 手遊化系統資料表
// M1 翡翠宮藥圃 ｜ M2 毒理 BOSS 戰 ｜ M3 閃卡護身符升星 ｜ M4 簽到轉盤 ｜ M5 看板與主題
// ============================================================================

// 🌱 M1：翡翠宮藥圃種子清單（每答對 1 題英文加速 1 格成熟，或隨現實時間自然生長）
const GARDEN_SEEDS = [
  {
    id: "seed_mint",
    nameZh: "清涼薄荷苗",
    nameEn: "Mint Sprout",
    icon: "🌿",
    art: "assets/card_tc_06.jpg",
    price: 20,
    growMinutes: 15,
    waterNeeded: 3, // 每答對 1 題自動減少 1 次澆水需求（或加快成熟）
    harvestSilver: 45,
    harvestExp: 30,
    rewardHerbId: "h_mint",
    shinyChance: 0.2,
    desc: "生長迅速，答對 3 題英文就能立刻澆水催熟收成！"
  },
  {
    id: "seed_ginger",
    nameZh: "暖胃老薑苗",
    nameEn: "Ginger Rootling",
    icon: "🫚",
    art: "assets/card_tc_01.jpg",
    price: 30,
    growMinutes: 25,
    waterNeeded: 5,
    harvestSilver: 70,
    harvestExp: 45,
    rewardHerbId: "h_ginger",
    shinyChance: 0.22,
    desc: "香氣溫熱，收成附贈暖胃生薑與豐厚賞銀。"
  },
  {
    id: "seed_datura",
    nameZh: "異國曼陀羅苗",
    nameEn: "Datura Bud",
    icon: "🌺",
    art: "assets/card_tc_10.jpg",
    price: 55,
    growMinutes: 40,
    waterNeeded: 7,
    harvestSilver: 125,
    harvestExp: 75,
    rewardHerbId: "h_datura",
    shinyChance: 0.28,
    desc: "貓貓最愛的珍稀毒草！收成有機率額外掉出免費尋寶券！"
  },
  {
    id: "seed_bezoar",
    nameZh: "傳說靈芝牛黃菌",
    nameEn: "Mystic Bezoar Bloom",
    icon: "🔮",
    art: "assets/ssr_bezoar.jpg",
    price: 90,
    growMinutes: 60,
    waterNeeded: 10,
    harvestSilver: 210,
    harvestExp: 120,
    rewardHerbId: "h_bezoar",
    shinyChance: 0.35,
    desc: "超稀有宮廷秘培靈草！成熟必掉尋寶券 ×1，閃光變異再送雙倍賞銀！"
  }
];

// ⚔️ M2：毒理試煉 BOSS 討伐清單（針對國一 B1、國二 B3 與經典原作強敵）
const BOSS_ROSTER = [
  {
    id: "boss_b1",
    name: "含鉛白粉幽影",
    nameEn: "Lead Powder Phantom",
    badge: "📘 翰林 B1 國一上頭目",
    icon: "🌫️",
    art: "assets/boss_b1.jpg",
    maxHp: 320,
    playerHp: 100,
    atkDamage: 24,
    questionSource: "B1",
    introQuote: "「嘻嘻……不懂 Be 動詞、祈使句和 There is/are 的見習侍女，全都中我的白粉毒吧！」",
    victoryQuote: "「唔啊——竟然連所有格跟現在進行式都識破了！」",
    rewardSilver: 95,
    rewardExp: 110,
    rewardTickets: 1
  },
  {
    id: "boss_b3",
    name: "寒冬附子劇毒鍋",
    nameEn: "Aconite Banquet Cauldron",
    badge: "📗 翰林 B3 國二上頭目",
    icon: "🍲",
    art: "assets/boss_b3.jpg",
    maxHp: 420,
    playerHp: 100,
    atkDamage: 26,
    questionSource: "B3",
    introQuote: "「園遊會的冷湯裡混入了 spend/take/cost 與授與動詞陷阱，看妳撐不撐得過！」",
    victoryQuote: "「可惡！竟然靠牛黃必殺技把附子毒全部中和了！」",
    rewardSilver: 130,
    rewardExp: 150,
    rewardTickets: 1
  },
  {
    id: "boss_ghost",
    name: "東宮月夜迷煙靈",
    nameEn: "Midnight Incense Wraith",
    badge: "🌙 B1＋B3 雙冊聯考強敵",
    icon: "👻",
    art: "assets/boss_ghost.jpg",
    maxHp: 500,
    playerHp: 100,
    atkDamage: 28,
    questionSource: "B1B3",
    introQuote: "「國一與國二的核心考點交織成迷霧，唯有真正的翡翠宮試毒官才能斬破幻象！」",
    victoryQuote: "「迷煙散去……妳的雙眼果然跟貓貓一樣銳利！」",
    rewardSilver: 165,
    rewardExp: 190,
    rewardTickets: 2
  },
  {
    id: "boss_ritual",
    name: "祭壇墜柱黑幕王",
    nameEn: "Grand Ritual Mastermind",
    badge: "🔥 全六冊會考終極魔王",
    icon: "🐉",
    art: "assets/boss_ritual.jpg",
    maxHp: 620,
    playerHp: 120,
    atkDamage: 30,
    questionSource: "ALL",
    introQuote: "「集結國中六冊所有高頻文法與會考陷阱——接下皇城最強的英語試煉吧！」",
    victoryQuote: "「不可思議……整個皇宮已無人能敵妳的英語毒理實力！」",
    rewardSilver: 240,
    rewardExp: 260,
    rewardTickets: 2
  }
];

// 🃏 M3：閃卡「護身符」實戰技能（每升 1 星效果強化！最高 ★5）
// effectType: silverPct | expPct | bossAtkPct | survivalHeart | battleShield | matchTimeSec | gardenWaterBonus
const CARD_TALISMAN_EFFECTS = {
  // N 卡（實惠日常加成）
  tc_01: { type: "expPct", base: 5, step: 3, label: "全模式經驗 +{v}%" },
  tc_02: { type: "bossAtkPct", base: 6, step: 4, label: "BOSS 戰攻擊力 +{v}%" },
  tc_03: { type: "silverPct", base: 5, step: 3, label: "全模式賞銀 +{v}%" },
  tc_04: { type: "expPct", base: 6, step: 3, label: "全模式經驗 +{v}%" },
  tc_05: { type: "bossAtkPct", base: 7, step: 4, label: "BOSS 戰攻擊力 +{v}%" },
  tc_06: { type: "matchTimeSec", base: 3, step: 2, label: "消消樂神速門檻 +{v} 秒" },

  // R 卡（進階實用加成）
  tc_07: { type: "silverPct", base: 10, step: 4, label: "全模式賞銀 +{v}%" },
  tc_08: { type: "bossAtkPct", base: 12, step: 5, label: "BOSS 戰攻擊力 +{v}%" },
  tc_09: { type: "expPct", base: 12, step: 4, label: "全模式經驗 +{v}%" },
  tc_10: { type: "bossAtkPct", base: 14, step: 5, label: "BOSS 戰攻擊力 +{v}%" },
  tc_11: { type: "gardenWaterBonus", base: 1, step: 0, label: "藥圃收成賞銀 +{v}5%" },

  // SR 卡（強力特色技）
  tc_12: { type: "matchTimeSec", base: 10, step: 3, label: "消消樂神速門檻 +{v} 秒" },
  tc_13: { type: "silverPct", base: 16, step: 5, label: "全模式賞銀 +{v}%" },
  tc_14: { type: "expPct", base: 18, step: 5, label: "全模式經驗 +{v}%" },
  tc_15: { type: "bossAtkPct", base: 20, step: 6, label: "BOSS 戰攻擊力 +{v}%" },

  // SSR 卡（傳說神技！重複升星超有感）
  tc_16: { type: "silverPct", base: 25, step: 7, label: "【傳說】全模式賞銀 +{v}%" },
  tc_17: { type: "survivalHeart", base: 1, step: 0, extraAtk: 15, label: "【傳說】試毒生存開場 +1❤️ 且攻擊 +15%" },
  tc_18: { type: "battleShield", base: 1, step: 0, extraExp: 15, label: "【傳說】BOSS 戰每場免費免疫 1 次扣血 🛡️ 且經驗 +15%" }
};

// 📆 M4：七日宮廷簽到獎勵表
const LOGIN_7DAY_REWARDS = [
  { day: 1, title: "見面賞銀", icon: "💰", silver: 60, tickets: 0, seedId: null, desc: "賞銀 +60" },
  { day: 2, title: "薄荷幼苗", icon: "🌿", silver: 40, tickets: 0, seedId: "seed_mint", desc: "賞銀 +40 ＋ 薄荷苗 ×1" },
  { day: 3, title: "尋寶好手氣", icon: "🎟️", silver: 50, tickets: 1, seedId: null, desc: "免費尋寶券 ×1 ＋ 賞銀 +50" },
  { day: 4, title: "翡翠宮補貼", icon: "🥮", silver: 100, tickets: 0, seedId: null, desc: "賞銀 +100" },
  { day: 5, title: "珍稀毒草苗", icon: "🌺", silver: 60, tickets: 1, seedId: "seed_datura", desc: "曼陀羅苗 ×1 ＋ 尋寶券 ×1" },
  { day: 6, title: "尚藥局特賞", icon: "✨", silver: 140, tickets: 1, seedId: null, desc: "賞銀 +140 ＋ 尋寶券 ×1" },
  { day: 7, title: "御賜牛黃大禮", icon: "👑", silver: 200, tickets: 2, seedId: "seed_bezoar", desc: "尋寶券 ×2 ＋ 牛黃菌苗 ×1 ＋ 賞銀 +200" }
];

// 🎡 M4：每日幸運轉盤（今日答對滿 3 題解鎖轉動一次！）
const LUCKY_WHEEL_SLICES = [
  { id: "w1", label: "💰 賞銀 +50", color: "#2d8a6e", silver: 50, tickets: 0, exp: 20, seedId: null },
  { id: "w2", label: "🎟️ 尋寶券 ×1", color: "#8e2943", silver: 20, tickets: 1, exp: 15, seedId: null },
  { id: "w3", label: "🌿 薄荷苗 ×1", color: "#3b7a9e", silver: 30, tickets: 0, exp: 25, seedId: "seed_mint" },
  { id: "w4", label: "💰 賞銀 +120", color: "#b98728", silver: 120, tickets: 0, exp: 30, seedId: null },
  { id: "w5", label: "🌺 曼陀羅苗", color: "#6e56cf", silver: 30, tickets: 0, exp: 35, seedId: "seed_datura" },
  { id: "w6", label: "👑 頭獎！2券+150銀", color: "#c94a6a", silver: 150, tickets: 2, exp: 60, seedId: null }
];

// 🎭 M5：5 位看板夥伴「戳戳互動」雙語台詞＋表情氣泡
const PARTNER_INTERACTIONS = {
  maomao: [
    { mood: "✨ 星星眼", en: "Ooh! Is that rare ox bezoar in your pocket?!", zh: "哦哦！妳口袋裡藏著罕見的牛黃嗎？！" },
    { mood: "🐌 看蛞蝓臉", en: "Stop poking me like Lord Jinshi does...", zh: "別像壬氏大人一樣一直戳我啦……" },
    { mood: "🧪 試毒模式", en: "Answer one more English question to water our herbs!", zh: "再答對一題英文就能幫我們的藥草澆水囉！" },
    { mood: "🐱 淡定鼓勵", en: "Knowledge is the strongest antidote in the palace.", zh: "知識就是後宮裡最強的解毒劑。" }
  ],
  jinshi: [
    { mood: "🌸 天仙微笑", en: "Good day! You look sharper than ever today.", zh: "日安！妳今天看起來比平常更聰明伶俐呢。" },
    { mood: "😳 微微慌張", en: "W-why are you looking at me like a garden slug?!", zh: "為、為什麼妳也用看蛞蝓的眼神看我？！" },
    { mood: "🌙 溫柔打氣", en: "Beat the midterm boss and I will reward you with rare herbs!", zh: "打贏段考大魔王，我就賞妳珍稀藥草！" }
  ],
  gyokuyou: [
    { mood: "🌺 明朗笑聲", en: "Come have some warm ginger tea before your next quiz!", zh: "下一關之前，先來喝杯溫熱薑茶歇息一下吧！" },
    { mood: "😊 溫柔稱讚", en: "My little apothecary is getting smarter every single day!", zh: "我們翡翠宮的小藥師每天都越來越厲害了呢！" },
    { mood: "🍵 愛聽八卦", en: "Did you pull any shiny SSR cards from the mystery box?", zh: "妳在神秘盲盒裡抽到閃亮亮的 SSR 卡片了嗎？" }
  ],
  xiaolan: [
    { mood: "🍡 舉起甜糕", en: "Yay! Let's play Word Match together and beat the clock!", zh: "耶！我們一起玩單字消消樂挑戰神速紀錄吧！" },
    { mood: "😄 活力滿滿", en: "Learning new words with you makes palace life so much fun!", zh: "跟妳一起背新單字，後宮生活變得超有趣！" },
    { mood: "👀 悄悄話", en: "Psst! Don't forget to spin the Lucky Wheel after 3 correct answers!", zh: "噓！答對 3 題後別忘了去轉每日幸運大轉盤喔！" }
  ],
  gaoshun: [
    { mood: "📋 沉穩叮嚀", en: "Check your Mistake Notebook before the school exam, Little Cat.", zh: "學校段考前別忘了溫習一下毒物錯題本喔，小貓姑娘。" },
    { mood: "🐱 偷笑摸貓", en: "Ahem... I am only inspecting the kitten under the shelf.", zh: "咳嗯……在下只是在巡查藥櫃底下的小貓而已。" },
    { mood: "🛡️ 溫厚守護", en: "Equip your strongest talisman cards before challenging a Boss!", zh: "挑戰強敵頭目前，記得先裝備最強的護身符閃卡！" }
  ]
};

// 🎨 M5：4 套宮廷季節場景主題
const PALACE_THEMES = [
  { id: "theme_night", name: "尚藥夜燈", icon: "🏮", price: 0, desc: "經典翡翠暖燈古風（預設免費）", cssClass: "theme-night" },
  { id: "theme_sakura", name: "翡翠春櫻", icon: "🌸", price: 90, desc: "柔粉梅櫻與暖緋宮廷春色", cssClass: "theme-sakura" },
  { id: "theme_snow", name: "冬雪園遊會", icon: "❄️", price: 110, desc: "冰晶雪藍與寒梅暖燭氛圍", cssClass: "theme-snow" },
  { id: "theme_moon", name: "月夜紫宸殿", icon: "🌙", price: 140, desc: "壬氏專屬月華紫金華麗宮殿", cssClass: "theme-moon" }
];
