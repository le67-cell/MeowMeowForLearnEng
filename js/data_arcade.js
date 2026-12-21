// ============================================================================
// 藥師少女的英語獨語 — 趣玩挑戰館資料
// 包含：60 秒御膳試毒生存題庫（重點補強 B1/B3）、盲盒閃卡圖鑑、頭像框、每日密令與成就牆
// ============================================================================

// ⚡ 60 秒御膳試毒生存戰題庫 (mode: "judge" 安全/有毒判斷 | "choice" 2選1秒解毒)
const POISON_SURVIVAL_DECK = [
  // --- 翰林 B1 國一上重點 ---
  {
    id: "ps01", book: "B1", mode: "judge", dish: "🍵 翡翠薄荷茶",
    statementEn: "There have three jars of dried mint on the shelf.",
    isPoison: true,
    fixNote: "☠️ 有毒！「某處有…」絕不可寫 There have，正確應為 There are three jars!"
  },
  {
    id: "ps02", book: "B1", mode: "judge", dish: "🥣 暖胃生薑粥",
    statementEn: "There is some warm ginger soup in the kitchen.",
    isPoison: false,
    fixNote: "🍵 安全無毒！soup 不可數配單數 There is，文法完全正確！"
  },
  {
    id: "ps03", book: "B1", mode: "judge", dish: "🧁 可可宮廷糕",
    statementEn: "Don't eating the strange powder on the table!",
    isPoison: true,
    fixNote: "☠️ 有毒！否定祈使句 Don't 後面必須接原形動詞 eat，不可加 -ing！"
  },
  {
    id: "ps04", book: "B1", mode: "judge", dish: "🍡 小蘭的紅豆糰子",
    statementEn: "Please be quiet! The baby princess is sleeping now.",
    isPoison: false,
    fixNote: "🍵 安全無毒！形容詞 quiet 在祈使句前正確補了原形 be，now 配現在進行式 is sleeping！"
  },
  {
    id: "ps05", book: "B1", mode: "judge", dish: "🍮 桂花蜜奶酪",
    statementEn: "A: Are those maids your friends?  B: Yes, they're.",
    isPoison: true,
    fixNote: "☠️ 有毒！肯定簡答絕對不可以縮寫！必須寫 Yes, they are."
  },
  {
    id: "ps06", book: "B1", mode: "judge", dish: "🍵 清火甘草飲",
    statementEn: "The medicine shop is between the garden and the kitchen.",
    isPoison: false,
    fixNote: "🍵 安全無毒！between A and B 表「在兩者之間」，完全正確！"
  },
  {
    id: "ps07", book: "B1", mode: "judge", dish: "🥟 鮮蝦翡翠餃",
    statementEn: "Look! Maomao is makeing sweet tea for Lady Gyokuyou.",
    isPoison: true,
    fixNote: "☠️ 有毒！make 字尾有不發音的 e，改現在分詞必須去 e 加 -ing → making！"
  },
  {
    id: "ps08", book: "B1", mode: "judge", dish: "🥮 蓮蓉月餅",
    statementEn: "Let's visit Master Luomen's shop on Saturday afternoon.",
    isPoison: false,
    fixNote: "🍵 安全無毒！星期幾及特定某天的下午介系詞用 on，Let's 接原形動詞 visit！"
  },
  {
    id: "ps09", book: "B1", mode: "choice", dish: "🧪 疑問詞快篩",
    promptEn: "______ silver hairpin is this? It's Maomao's!",
    options: ["Whose", "Who's"], answer: 0,
    fixNote: "問「誰的＋名詞 (silver hairpin)」用所有格疑問詞 Whose！"
  },
  {
    id: "ps10", book: "B1", mode: "choice", dish: "🧪 所有格解藥",
    promptEn: "Lord Jinshi is busy. Gaoshun is ______ loyal assistant.",
    options: ["his", "him"], answer: 0,
    fixNote: "名詞 assistant 前面要用所有格 his（他的）！"
  },
  {
    id: "ps11", book: "B1", mode: "choice", dish: "🧪 單複數檢驗",
    promptEn: "______ green leaves in my hand smell like fresh mint.",
    options: ["These", "This"], answer: 0,
    fixNote: "leaves（葉子）是複數名詞，指示形容詞選複數 These！"
  },
  {
    id: "ps12", book: "B1", mode: "choice", dish: "🧪 正在進行速配",
    promptEn: "Listen! Someone ______ softly behind the wall.",
    options: ["is singing", "are singing"], answer: 0,
    fixNote: "Someone（某人）永遠視為單數，搭配 is singing！"
  },
  {
    id: "ps13", book: "B1", mode: "judge", dish: "🍲 養生紅棗湯",
    statementEn: "He is my cousin, and his favorite subject is English.",
    isPoison: false,
    fixNote: "🍵 安全無毒！主格 he 與所有格 my / his 用法皆正確！"
  },
  {
    id: "ps14", book: "B1", mode: "judge", dish: "🍵 冰糖雪梨茶",
    statementEn: "Is there any sweet snacks in your red bag?",
    isPoison: true,
    fixNote: "☠️ 有毒！snacks 是複數可數名詞，問句應該用 Are there!"
  },

  // --- 翰林 B3 國二上重點 ---
  {
    id: "ps15", book: "B3", mode: "judge", dish: "🍲 冬日海月冷湯",
    statementEn: "How was the weather like during the winter banquet?",
    isPoison: true,
    fixNote: "☠️ 有毒！句尾已經有介系詞 like，開頭必須用 What（What was the weather like?）！"
  },
  {
    id: "ps16", book: "B3", mode: "judge", dish: "🍵 暖身桂皮茶",
    statementEn: "Maomao cooked warm ginger soup for Lady Gyokuyou.",
    isPoison: false,
    fixNote: "🍵 安全無毒！cook + 物 + for + 人，授與動詞介系詞完全正確！"
  },
  {
    id: "ps17", book: "B3", mode: "judge", dish: "🍶 菊花蜜露",
    statementEn: "Did the sick official took the bitter medicine this morning?",
    isPoison: true,
    fixNote: "☠️ 有毒！句首已有過去式助動詞 Did，後面動詞必須還原原形 take！"
  },
  {
    id: "ps18", book: "B3", mode: "judge", dish: "🥣 蓮子銀耳羹",
    statementEn: "Maomao spent two hours drying wild herbs in the sun.",
    isPoison: false,
    fixNote: "🍵 安全無毒！人 + spent + 時間 + V-ing (drying)，花費句型無懈可擊！"
  },
  {
    id: "ps19", book: "B3", mode: "judge", dish: "🥮 核桃酥餅",
    statementEn: "It took Maomao ten minutes finding the secret note.",
    isPoison: true,
    fixNote: "☠️ 有毒！It takes/took + 人 + 時間 後方必須接不定詞「to V (to find)」，不可接 V-ing！"
  },
  {
    id: "ps20", book: "B3", mode: "judge", dish: "🍵 茉莉香片",
    statementEn: "Xiaolan enjoys practicing writing new words with Maomao.",
    isPoison: false,
    fixNote: "🍵 安全無毒！enjoy 與 practice 後方都正確接了動名詞 V-ing！"
  },
  {
    id: "ps21", book: "B3", mode: "judge", dish: "🍲 人參雞湯",
    statementEn: "Growing fresh mint behind the kitchen are very convenient.",
    isPoison: true,
    fixNote: "☠️ 有毒！動名詞片語 Growing fresh mint 當主詞視為單數，動詞要用 is！"
  },
  {
    id: "ps22", book: "B3", mode: "judge", dish: "🍮 杏仁豆腐",
    statementEn: "When Master Luomen comes back tomorrow, I will ask him.",
    isPoison: false,
    fixNote: "🍵 安全無毒！when 時間副詞子句正確使用現在式 comes 代替未來式！"
  },
  {
    id: "ps23", book: "B3", mode: "choice", dish: "🧪 授與動詞秒判",
    promptEn: "Gaoshun lent his silver lantern ______ Maomao.",
    options: ["to", "for"], answer: 0,
    fixNote: "lend / give / show / send / teach 物品放前面時搭配介系詞 to！"
  },
  {
    id: "ps24", book: "B3", mode: "choice", dish: "🧪 花費動詞快篩",
    promptEn: "That rare medicine box ______ Jinshi 200 silver coins.",
    options: ["cost", "spent"], answer: 0,
    fixNote: "主詞為「物品 (That rare medicine box)」表花費金錢必用 cost！"
  },
  {
    id: "ps25", book: "B3", mode: "choice", dish: "🧪 吃藥搭配詞",
    promptEn: "Remember to ______ the herbal medicine after dinner!",
    options: ["take", "eat"], answer: 0,
    fixNote: "英文「吃藥」固定搭配動詞是 take medicine（不用 eat）！"
  },
  {
    id: "ps26", book: "B3", mode: "choice", dish: "🧪 不定詞 vs 動名詞",
    promptEn: "Maomao decided ______ a secret warning on the cloth.",
    options: ["to write", "writing"], answer: 0,
    fixNote: "decide / plan / want / hope 後方一律接不定詞 to V！"
  },
  {
    id: "ps27", book: "B3", mode: "choice", dish: "🧪 借入 vs 借出",
    promptEn: "She ______ an old medical book from the palace doctor.",
    options: ["borrowed", "lent"], answer: 0,
    fixNote: "後方有介系詞 from（向某人借入）必選 borrow 的過去式 borrowed！"
  },
  {
    id: "ps28", book: "B3", mode: "judge", dish: "🍵 烏龍茶凍",
    statementEn: "Everyone in the hall were watching the winter dance.",
    isPoison: true,
    fixNote: "☠️ 有毒！Everyone 永遠視為單數，過去進行式必用 was watching！"
  },

  // --- B2 / B4 / B5 / B6 跨冊精華 ---
  {
    id: "ps29", book: "ALL", mode: "judge", dish: "🍯 百花蜜茶",
    statementEn: "How many white powder is in that small box?",
    isPoison: true,
    fixNote: "☠️ 有毒！powder 不可數，詢問不可數名詞數量必用 How much！"
  },
  {
    id: "ps30", book: "ALL", mode: "judge", dish: "🍑 水蜜桃果露",
    statementEn: "This cocoa snack smells like sweet honey and warm flowers.",
    isPoison: false,
    fixNote: "🍵 安全無毒！感官連綴動詞 smell + like + 名詞，完全正確！"
  },
  {
    id: "ps31", book: "ALL", mode: "judge", dish: "🍶 醉梅釀",
    statementEn: "Lord Jinshi made Maomao to explain the mystery at once.",
    isPoison: true,
    fixNote: "☠️ 有毒！使役動詞 make + 受詞 + 原形動詞 explain，絕對不能加 to！"
  },
  {
    id: "ps32", book: "ALL", mode: "judge", dish: "🍲 十全大補湯",
    statementEn: "Although the soup was bitter, but the princess drank it all.",
    isPoison: true,
    fixNote: "☠️ 有毒！Although（雖然）與 but（但是）不可同時出現在同一個句子！"
  },
  {
    id: "ps33", book: "ALL", mode: "judge", dish: "🍵 頂級龍井",
    statementEn: "One of the palace artisans was poisoned by the metal cup.",
    isPoison: false,
    fixNote: "🍵 安全無毒！One of the + 複數名詞，主詞是 One（單數）配單數 was！"
  },
  {
    id: "ps34", book: "ALL", mode: "judge", dish: "🥮 秘製酥餅",
    statementEn: "What was happened in the storehouse last night?",
    isPoison: true,
    fixNote: "☠️ 有毒！happen（發生）無被動語態！正確為 What happened...?"
  },
  {
    id: "ps35", book: "ALL", mode: "choice", dish: "🧪 間接問句解毒",
    promptEn: "Do you know where ______ the burnt silk ribbon?",
    options: ["she found", "did she find"], answer: 0,
    fixNote: "間接問句語序要還原為「疑問詞 + 主詞 + 動詞 (where she found)」！"
  },
  {
    id: "ps36", book: "ALL", mode: "choice", dish: "🧪 比較級修飾語",
    promptEn: "Ox bezoar is ______ more valuable than gold to Maomao.",
    options: ["much", "very"], answer: 0,
    fixNote: "修飾比較級表示「…得多」必用 much / even / a lot，不可用 very！"
  },
  {
    id: "ps37", book: "ALL", mode: "choice", dish: "🧪 enough 詞序",
    promptEn: "The tiny baby is not ______ to eat raw honey.",
    options: ["old enough", "enough old"], answer: 0,
    fixNote: "enough 修飾形容詞時必放形容詞後面：old enough to V！"
  },
  {
    id: "ps38", book: "ALL", mode: "choice", dish: "🧪 就近原則檢驗",
    promptEn: "Not only the maids but also Lord Jinshi ______ surprised!",
    options: ["was", "were"], answer: 0,
    fixNote: "Not only A but also B 動詞看靠近它的 B（Lord Jinshi 單數）→ was！"
  },
  {
    id: "ps39", book: "ALL", mode: "judge", dish: "🍵 清心牛黃飲",
    statementEn: "Lady Gyokuyou has felt much better since yesterday.",
    isPoison: false,
    fixNote: "🍵 安全無毒！since + 過去時間點搭配現在完成式 has felt，完全正確！"
  },
  {
    id: "ps40", book: "ALL", mode: "choice", dish: "🧪 動名詞防毒",
    promptEn: "Pregnant consorts should avoid ______ icy crab dishes.",
    options: ["eating", "to eat"], answer: 0,
    fixNote: "avoid（避免）後方一律接動名詞 V-ing (eating)！"
  }
];

// 🎲 尚藥局神秘尋寶盲盒：18 張 N / R / SR / SSR 收藏閃卡
const TREASURE_CARDS = [
  // N (普通卡 6 張 - 機率 50%)
  { id: "tc_01", rarity: "N", icon: "🍵", art: "assets/card_tc_01.jpg", nameZh: "翡翠宮暖胃茶", nameEn: "Jade Pavilion Warm Tea", quoteEn: "A warm cup of tea keeps every servant healthy.", quoteZh: "一杯熱茶讓每位侍女都保持健康。", dust: 15 },
  { id: "tc_02", rarity: "N", icon: "🪨", art: "assets/card_tc_02.jpg", nameZh: "貓貓的藥臼與藥杵", nameEn: "Maomao's Mortar & Pestle", quoteEn: "Grind the dried leaves carefully into fine powder.", quoteZh: "把乾燥藥葉仔細研磨成細粉。", dust: 15 },
  { id: "tc_03", rarity: "N", icon: "🍡", art: "assets/card_tc_03.jpg", nameZh: "小蘭的八卦甜糰子", nameEn: "Xiaolan's Rumor Dango", quoteEn: "Sweet snacks always bring the freshest palace news!", quoteZh: "甜甜的點心總能換來最新鮮的後宮消息！", dust: 15 },
  { id: "tc_04", rarity: "N", icon: "📜", art: "assets/card_tc_04.jpg", nameZh: "羅門的手抄百草筆記", nameEn: "Luomen's Herbal Notes", quoteEn: "Never guess without clear medical evidence.", quoteZh: "沒有明確醫學證據，絕不輕易猜測。", dust: 15 },
  { id: "tc_05", rarity: "N", icon: "🕯️", art: "assets/card_tc_05.jpg", nameZh: "高順的夜巡銅燈籠", nameEn: "Gaoshun's Night Lantern", quoteEn: "Truth hides quietly in the darkest corner.", quoteZh: "真相往往靜靜藏在最暗的角落裡。", dust: 15 },
  { id: "tc_06", rarity: "N", icon: "🌿", art: "assets/card_tc_06.jpg", nameZh: "後院野生薄荷叢", nameEn: "Wild Garden Mint", quoteEn: "Fresh mint cools both headaches and busy minds.", quoteZh: "新鮮薄荷既能緩解頭痛，又能讓忙碌的頭腦冷靜。", dust: 15 },

  // R (精良卡 5 張 - 機率 30%)
  { id: "tc_07", rarity: "R", icon: "🥮", art: "assets/card_tc_07.jpg", nameZh: "酒心可可秘製糕", nameEn: "Spiced Cocoa Confection", quoteEn: "It tastes sweet like honey, yet makes maids dizzy!", quoteZh: "嚐起來像蜂蜜一樣香甜，卻能讓侍女醉倒！", dust: 30 },
  { id: "tc_08", rarity: "R", icon: "🥈", art: "assets/card_tc_08.jpg", nameZh: "試毒變色銀湯匙", nameEn: "Poison-Testing Silver Spoon", quoteEn: "Silver reacts to sulfur, but real apothecaries check more!", quoteZh: "銀匙只會與硫化物變色，真正的藥師會檢查得更仔細！", dust: 30 },
  { id: "tc_09", rarity: "R", icon: "🎀", art: "assets/card_tc_09.jpg", nameZh: "翡翠宮侍女髮帶", nameEn: "Jade Pavilion Ribbon", quoteEn: "Serving Lady Gyokuyou means free rare herbs every week.", quoteZh: "侍奉玉葉妃代表每週都有免費珍稀藥草可以研究。", dust: 30 },
  { id: "tc_10", rarity: "R", icon: "🌺", art: "assets/card_tc_10.jpg", nameZh: "異國曼陀羅乾燥標本", nameEn: "Dried Datura Specimen", quoteEn: "Too much is poison; just enough saves lives in surgery.", quoteZh: "過量是劇毒，剛剛好則是手術救命良藥。", dust: 30 },
  { id: "tc_11", rarity: "R", icon: "🐾", art: "assets/card_tc_11.jpg", nameZh: "藥櫃底下的毛毛小貓", nameEn: "Little Kitten Maomao", quoteEn: "Even serious Sir Gaoshun smiles softly at a tiny kitten.", quoteZh: "就連嚴肅的高順大人看見小貓也會露出溫柔微笑。", dust: 30 },

  // SR (史詩閃卡 4 張 - 機率 15%)
  { id: "tc_12", rarity: "SR", icon: "🐌", art: "assets/card_tc_12.jpg", nameZh: "貓貓名場面・看蛞蝓眼神", nameEn: "Maomao's Legendary Slug Stare", quoteEn: "He looks like a shiny insect bringing troublesome cases...", quoteZh: "他看起來就像會帶來麻煩案件的閃亮昆蟲……", dust: 60 },
  { id: "tc_13", rarity: "SR", icon: "🪭", art: "assets/card_tc_13.jpg", nameZh: "壬氏的天仙銀紋摺扇", nameEn: "Jinshi's Moonlit Folding Fan", quoteEn: "A single smile from him makes half the palace swoon.", quoteZh: "他輕輕一笑，半個後宮的侍女都暈頭轉向。", dust: 60 },
  { id: "tc_14", rarity: "SR", icon: "🌸", art: "assets/card_tc_14.jpg", nameZh: "玉葉妃的牡丹金步搖", nameEn: "Gyokuyou's Peony Hairpin", quoteEn: "Kindness and sharp wisdom rule the Jade Pavilion.", quoteZh: "溫柔與敏銳的智慧守護著整座翡翠宮。", dust: 60 },
  { id: "tc_15", rarity: "SR", icon: "🍄", art: "assets/card_tc_15.jpg", nameZh: "御賜紫檀盒・冬蟲夏草", nameEn: "Royal Box of Cordyceps", quoteEn: "Worth more than ten silk dresses to a true apothecary!", quoteZh: "在真正藥師眼裡，勝過十件絲綢華服！", dust: 60 },

  // SSR (傳說彩卡 3 張 - 機率 5%，10抽保底必出！)
  { id: "tc_16", rarity: "SSR", icon: "🔮", art: "assets/ssr_bezoar.jpg", nameZh: "【SSR】極品帝王牛黃", nameEn: "Imperial Golden Ox Bezoar", quoteEn: "OH!! Real ox bezoar! I will solve ten mysteries for this!!", quoteZh: "哦哦！！是貨真價實的極品牛黃！為了它我連破十案都願意！！", dust: 120 },
  { id: "tc_17", rarity: "SSR", icon: "✨", art: "assets/ssr_maomao_poison.jpg", nameZh: "【SSR】園遊會・試毒狂喜貓貓", nameEn: "Ecstatic Poison-Tasting Maomao", quoteEn: "THIS IS POISON!! What an unforgettable tingling taste!!", quoteZh: "這、這是劇毒！！多麼令人難忘的酥麻滋味啊！！", dust: 120 },
  { id: "tc_18", rarity: "SSR", icon: "🌙", art: "assets/ssr_hairpin.jpg", nameZh: "【SSR】壬氏的銀葉定情髮簪", nameEn: "Jinshi's Silver Blossom Hairpin", quoteEn: "Wear this hairpin so nobody dares bother my little apothecary.", quoteZh: "戴上這支髮簪，就沒人敢為難我的小藥師了。", dust: 120 }
];

// 🖼️ 可解鎖頭像外框（套用在首頁貓貓頭像上）
const AVATAR_FRAMES = [
  { id: "frame_jade", name: "翡翠玉環", cssClass: "frame-jade", unlockDesc: "初始預設", check: () => true },
  { id: "frame_plum", name: "紅梅宮燈", cssClass: "frame-plum", unlockDesc: "偵破任 2 卷懸案", check: s => (s.solvedCases || []).length >= 2 },
  { id: "frame_violet", name: "月華壬氏紫", cssClass: "frame-violet", unlockDesc: "試毒生存達 80 分以上", check: s => (s.survivalBest || 0) >= 80 },
  { id: "frame_toxic", name: "劇毒螢光綠", cssClass: "frame-toxic", unlockDesc: "達成單次 8 連擊狂熱", check: s => (s.bestCombo || 0) >= 8 },
  { id: "frame_gold", name: "御賜三星金印", cssClass: "frame-gold", unlockDesc: "任一翰林冊別拿滿三星", check: s => Object.values(s.hanlinStars || {}).some(v => v >= 3) },
  { id: "frame_ssr", name: "傳說牛黃彩虹框", cssClass: "frame-ssr", unlockDesc: "盲盒抽中任一張 SSR 傳說卡", check: s => (s.unlockedCards || []).some(id => ["tc_16", "tc_17", "tc_18"].includes(id)) }
];

// 🏆 成就徽章牆 (達成可手動領獎：賞銀 + 免費尋寶券)
const ACHIEVEMENTS = [
  { id: "ach_first_case", icon: "🔍", title: "初試身手", desc: "首次偵破任一卷後宮懸案", silver: 50, tickets: 1, check: s => (s.solvedCases || []).length >= 1 },
  { id: "ach_all_cases", icon: "📜", title: "後宮神探", desc: "偵破全部 6 卷後宮懸案", silver: 180, tickets: 3, check: s => (s.solvedCases || []).length >= 6 },
  { id: "ach_combo5", icon: "🔥", title: "試毒狂熱者", desc: "任一模式達成 5 連擊以上", silver: 60, tickets: 1, check: s => (s.bestCombo || 0) >= 5 },
  { id: "ach_combo12", icon: "⚡", title: "一滴不漏神舌", desc: "任一模式達成 12 連擊以上", silver: 150, tickets: 2, check: s => (s.bestCombo || 0) >= 12 },
  { id: "ach_hanlin_star", icon: "⭐", title: "段考三星狀元", desc: "任一翰林冊別段考拿滿三星", silver: 90, tickets: 2, check: s => Object.values(s.hanlinStars || {}).some(v => v >= 3) },
  { id: "ach_survival100", icon: "🍽️", title: "御膳房存活王", desc: "60 秒御膳試毒生存戰達 120 分", silver: 100, tickets: 2, check: s => (s.survivalBest || 0) >= 120 },
  { id: "ach_match3", icon: "🧩", title: "百草閃電配對手", desc: "累積完成 3 局百草單字消消樂", silver: 80, tickets: 1, check: s => (s.matchWins || 0) >= 3 },
  { id: "ach_gacha_ssr", icon: "🔮", title: "牛黃歐皇降臨", desc: "於神秘尋寶盲盒抽中 SSR 閃卡", silver: 120, tickets: 2, check: s => (s.unlockedCards || []).some(id => ["tc_16", "tc_17", "tc_18"].includes(id)) },
  { id: "ach_cards10", icon: "🃏", title: "尚藥局大收藏家", desc: "收集 10 種以上不同尋寶閃卡", silver: 120, tickets: 2, check: s => (s.unlockedCards || []).length >= 10 },
  { id: "ach_custom_words", icon: "📝", title: "專屬段考密卷", desc: "在自訂單字本建立至少 5 個學校單字", silver: 70, tickets: 1, check: s => (s.customWords || []).length >= 5 },
  { id: "ach_words30", icon: "📖", title: "博學小藥師", desc: "累積掌握 30 個以上國中核心單字", silver: 100, tickets: 2, check: s => (s.learnedWords || []).length >= 30 },
  { id: "ach_story3", icon: "🎭", title: "後宮人氣王", desc: "讀完 3 篇以上角色雙語番外小劇場", silver: 90, tickets: 1, check: s => (s.completedStories || []).length >= 3 }
];

// 📅 每日宮廷密令模板 (每天依本地日期自動抽出 3 項，完成可領賞銀與免費尋寶券！)
const DAILY_QUEST_TEMPLATES = [
  { id: "dq_answer", title: "每日試毒練習", desc: "今日在任一模式答對 5 題英文題", metric: "correct", target: 5, silver: 45, tickets: 1 },
  { id: "dq_survival", title: "御膳試毒挑戰", desc: "今日完成 1 場「60 秒御膳試毒生存戰」", metric: "survival", target: 1, silver: 55, tickets: 1 },
  { id: "dq_match", title: "百草牌組消消樂", desc: "今日完成 1 局「百草單字配對消消樂」", metric: "match", target: 1, silver: 50, tickets: 1 },
  { id: "dq_spell", title: "聽寫拼字特訓", desc: "今日在翰林／自訂拼字抽考答對 3 個字", metric: "spell", target: 3, silver: 55, tickets: 1 },
  { id: "dq_gacha", title: "尚藥局手氣測試", desc: "今日開啟 1 次神秘尋寶盲盒", metric: "gacha", target: 1, silver: 35, tickets: 1 },
  { id: "dq_combo", title: "貓貓狂熱連擊", desc: "今日達成 1 次 4 連擊（Combo x4）", metric: "combo4", target: 1, silver: 60, tickets: 1 }
];
