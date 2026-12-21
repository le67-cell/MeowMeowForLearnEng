// ============================================================================
// 藥師少女的英語獨語 — 六大後宮懸案卷宗、百草藥典與角色羈絆小劇場
// ============================================================================

const APOTHECARY_RANKS = [
  { minExp: 0, title: "洗衫處見習侍女", titleEn: "Apprentice Maid", badge: "🌿" },
  { minExp: 120, title: "翡翠宮貼身侍女", titleEn: "Jade Pavilion Maid", badge: "🍵" },
  { minExp: 280, title: "御前特命試毒官", titleEn: "Royal Poison Taster", badge: "🧪" },
  { minExp: 480, title: "尚藥局特聘醫佐", titleEn: "Medical Office Assistant", badge: "📜" },
  { minExp: 720, title: "後宮首席女藥師", titleEn: "Chief Palace Apothecary", badge: "⚗️" },
  { minExp: 1050, title: "太醫院名譽醫官", titleEn: "Honorary Court Physician", badge: "🏛️" },
  { minExp: 1450, title: "百草毒理大師", titleEn: "Master of Toxicology", badge: "🐍" },
  { minExp: 1950, title: "宮廷神探藥仙", titleEn: "Imperial Detective Sage", badge: "🔮" },
  { minExp: 2550, title: "皇城無雙毒聖", titleEn: "Peerless Poison Saint", badge: "💎" },
  { minExp: 3200, title: "傳說牛黃大宗師", titleEn: "Legendary Ox Bezoar Grandmaster", badge: "👑" }
];

const HERB_COMPENDIUM = [
  {
    id: "h_ginger",
    nameZh: "暖胃生薑",
    nameEn: "Ginger",
    rarity: "common",
    icon: "🫚",
    price: 25,
    affinityPoints: 15,
    descEn: "A warm root that helps with stomach pain and winter colds.",
    descZh: "性溫驅寒的根莖藥材，能緩解胃痛與風寒，熬湯加一點最舒服了。"
  },
  {
    id: "h_mint",
    nameZh: "清涼薄荷",
    nameEn: "Mint",
    rarity: "common",
    icon: "🌿",
    price: 25,
    affinityPoints: 15,
    descEn: "Fresh green leaves that cool a headache and wake up a tired mind.",
    descZh: "清香醒腦的綠葉，能舒緩頭痛與疲倦，很適合拿給熬夜批公文的人。"
  },
  {
    id: "h_honey",
    nameZh: "百花純蜜",
    nameEn: "Sweet Honey",
    rarity: "common",
    icon: "🍯",
    price: 30,
    affinityPoints: 18,
    descEn: "Golden sweet liquid used to make bitter medicine easier to drink (unsafe for tiny babies!).",
    descZh: "甜美的金色花蜜，能調和苦藥、做成茶點（但絕對不能給未滿一歲的嬰兒吃喔！）。"
  },
  {
    id: "h_snack",
    nameZh: "可可甜糕",
    nameEn: "Cocoa Snack",
    rarity: "common",
    icon: "🥮",
    price: 35,
    affinityPoints: 20,
    descEn: "A rich, sweet palace dessert that maids love sharing with rumors.",
    descZh: "香氣濃郁的宮廷甜糕，只要拿出一塊，小蘭就會把整個後宮的八卦都告訴妳。"
  },
  {
    id: "h_charcoal",
    nameZh: "淨毒木炭粉",
    nameEn: "Medicinal Charcoal",
    rarity: "rare",
    icon: "🪨",
    price: 45,
    affinityPoints: 25,
    descEn: "Fine black powder that absorbs poison inside the stomach immediately.",
    descZh: "研磨極細的藥用木炭粉，誤食毒物時能迅速吸附胃中毒素，是試毒官必備良藥！"
  },
  {
    id: "h_licorice",
    nameZh: "甘草根",
    nameEn: "Licorice Root",
    rarity: "rare",
    icon: "🎋",
    price: 45,
    affinityPoints: 25,
    descEn: "Known as the peacemaker of herbs; it softens harsh ingredients.",
    descZh: "被譽為「百藥之王」的調和藥材，能緩和猛藥的毒性並保護喉嚨。"
  },
  {
    id: "h_mugwort",
    nameZh: "驅邪艾草",
    nameEn: "Mugwort",
    rarity: "rare",
    icon: "🌾",
    price: 55,
    affinityPoints: 28,
    descEn: "Fragrant herb burned as incense to keep insects away and warm the body.",
    descZh: "氣味獨特的芳香藥草，點燃薰香能驅蟲安神，也是婦科調養的重要草藥。"
  },
  {
    id: "h_cinnamon",
    nameZh: "南國桂皮",
    nameEn: "Cinnamon Bark",
    rarity: "rare",
    icon: "🪵",
    price: 60,
    affinityPoints: 30,
    descEn: "Spicy, fragrant tree bark that improves blood flow in icy weather.",
    descZh: "香氣辛甜的樹皮香料，在寒冬園遊會的熱飲中加入少許，全身都會暖起來。"
  },
  {
    id: "h_ginseng",
    nameZh: "長白山人參",
    nameEn: "Royal Ginseng",
    rarity: "epic",
    icon: "🥕",
    price: 90,
    affinityPoints: 45,
    descEn: "A valuable root that helps weak patients recover their strength.",
    descZh: "極為名貴的大補元氣藥材，能幫助大病初癒的患者迅速恢復體力。"
  },
  {
    id: "h_cordyceps",
    nameZh: "冬蟲夏草",
    nameEn: "Winter Cordyceps",
    rarity: "epic",
    icon: "🍄",
    price: 110,
    affinityPoints: 55,
    descEn: "A rare treasure promised by Lord Jinshi; Maomao dreams about it day and night!",
    descZh: "壬氏答應賞賜的稀世珍品！貓貓光是想到能拿它來做實驗，嘴角就忍不住上揚。"
  },
  {
    id: "h_datura",
    nameZh: "曼陀羅華",
    nameEn: "Datura Flower",
    rarity: "epic",
    icon: "🌺",
    price: 120,
    affinityPoints: 55,
    descEn: "Both a dangerous poison and a powerful sleeping medicine for surgery.",
    descZh: "既是危險的迷幻毒物，也是外科手術時不可或缺的麻沸散主藥——毒與藥本是一體兩面。"
  },
  {
    id: "h_bezoar",
    nameZh: "傳說至寶・牛黃",
    nameEn: "Legendary Ox Bezoar",
    rarity: "legendary",
    icon: "🔮",
    price: 180,
    affinityPoints: 90,
    descEn: "The rarest medicine in the empire! More valuable than a hundred gold coins to Maomao.",
    descZh: "千頭牛中難得其一的夢幻靈藥！清心解毒的至寶，能讓貓貓興奮到在地上跳舞！"
  }
];

const CHARACTERS = [
  {
    id: "maomao",
    name: "貓貓",
    nameEn: "Maomao",
    role: "翡翠宮試毒侍女・花街藥師",
    portrait: "assets/maomao.jpg",
    fallbackEmoji: "🐱",
    themeColor: "#2d8a6e",
    quoteEn: "Poison and medicine are two sides of the same coin!",
    quoteZh: "毒藥與良藥，本來就是一體兩面的東西啊！（雙眼發亮）",
    bio: "在花街長大的聰慧藥師少女，由養父羅門傳授淵博醫理。對珠寶與美男子毫無興趣，唯獨遇見罕見毒物、藥草與「牛黃」時會瞬間雙眼放光！",
    favHerbs: ["h_bezoar", "h_cordyceps", "h_datura", "h_charcoal"],
    stories: [
      {
        unlockAffinity: 40,
        title: "番外一：左臂上的試毒筆記",
        lines: [
          { speaker: "小蘭", en: "Maomao, why do you always wear a cloth around your left arm?", zh: "貓貓，為什麼妳左手臂總是纏著繃帶呀？" },
          { speaker: "貓貓", en: "Oh, I tested different plant poisons on myself to record the symptoms!", zh: "喔，我只是拿自己的手臂測試各種植物毒素，好記錄症狀而已！（語氣超興奮）" },
          { speaker: "壬氏", en: "Stop testing dangerous toxins on your own body immediately!", zh: "立刻給我停止拿自己的身體試毒！！（扶額崩潰）" }
        ],
        quiz: {
          q: "劇中「立刻停止做某事」用英文怎麼表達？",
          options: ["Stop testing ... immediately!", "Stop to test ... slowly!", "Avoid to test ... carefully!"],
          ans: 0,
          note: "stop + V-ing 代表「停止正在做／習慣做的事」；immediately 是「立刻、馬上」！"
        }
      },
      {
        unlockAffinity: 100,
        title: "番外二：比黃金還耀眼的牛黃",
        lines: [
          { speaker: "壬氏", en: "If you solve this mystery, I will give you gold hairpins or silk dresses.", zh: "只要妳解開這個謎團，無論是金髮簪還是絲綢華服我都賞給妳。（閃亮微笑）" },
          { speaker: "貓貓", en: "No thanks. Please give me rare ox bezoar instead of gold!", zh: "不用了謝謝（看蛞蝓眼神）。比起黃金，請賞我珍稀的牛黃吧！！✨" },
          { speaker: "高順", en: "Master Jinshi looks very surprised at her honest answer...", zh: "壬氏大人對她誠實的回答看起來非常驚訝呢……" }
        ],
        quiz: {
          q: "「以……代替／而不是黃金」在句中用了哪個片語？",
          options: ["instead of gold", "because of gold", "afraid of gold"],
          ans: 0,
          note: "instead of + 名詞 / V-ing = 代替……、而不是……（會考超高頻片語！）。"
        }
      }
    ]
  },
  {
    id: "jinshi",
    name: "壬氏",
    nameEn: "Jinshi",
    role: "管理後宮的美貌貴人",
    portrait: "assets/jinshi.jpg",
    fallbackEmoji: "🌙",
    themeColor: "#6e56cf",
    quoteEn: "Could you investigate this palace mystery for me, little apothecary?",
    quoteZh: "能替我調查這樁後宮謎案嗎，小藥師？",
    bio: "容貌傾國傾城、讓後宮不論男女都為之傾倒的神秘貴人。唯有貓貓總是用「看路邊蛞蝓」般的冷淡眼神看他，反而讓他對這位聰明絕頂的藥師越來越在意。",
    favHerbs: ["h_honey", "h_mint", "h_ginseng"],
    stories: [
      {
        unlockAffinity: 40,
        title: "番外一：失靈的天仙微笑",
        lines: [
          { speaker: "壬氏", en: "Good morning, ladies! Everyone is working so hard today.", zh: "早安啊各位！大家今天也這麼努力工作呢。（散發萬丈光芒✨）" },
          { speaker: "玉葉妃", en: "Look! Only Maomao isn't moved by his handsome smile at all.", zh: "妳們看！只有貓貓完全不為他俊美的笑容所動呢（掩嘴偷笑）。" },
          { speaker: "貓貓", en: "He looks like a shiny insect that brings troublesome work...", zh: "他看起來就像一隻會帶來麻煩差事的閃亮昆蟲……🐌" }
        ],
        quiz: {
          q: "句中「完全不…… (not ... at all)」是什麼意思？",
          options: ["一點也不、完全沒被感動", "總是非常感動", "偶爾有一點感動"],
          ans: 0,
          note: "not ... at all = 一點也不、完全不！而 be moved by 則是被動語態「被……所感動」。"
        }
      },
      {
        unlockAffinity: 100,
        title: "番外二：熬夜公文與薄荷蜂蜜茶",
        lines: [
          { speaker: "高順", en: "Master Jinshi has read palace reports for six hours without rest.", zh: "壬氏大人已經連續批閱宮廷報告六個小時沒休息了。" },
          { speaker: "貓貓", en: "Drink this warm mint tea with honey. It will ease your headache.", zh: "把這杯加了蜂蜜的熱薄荷茶喝掉吧，它能舒緩您的頭痛。" },
          { speaker: "壬氏", en: "This is the sweetest medicine I have ever tasted!", zh: "這是我嚐過最甜美的良藥了！（心情瞬間大好🌸）" }
        ],
        quiz: {
          q: "「這是我曾經嚐過最甜的藥」用了哪種會考重點句型？",
          options: ["最高級 (the sweetest) ＋ 現在完成式 (have ever tasted)", "比較級 ＋ 過去進行式", "祈使句 ＋ 未來式"],
          ans: 0,
          note: "the + 最高級 + 名詞 + (that) + 主詞 + have/has ever + Vpp = 某人曾經……過最……的！"
        }
      }
    ]
  },
  {
    id: "gyokuyou",
    name: "玉葉妃",
    nameEn: "Lady Gyokuyou",
    role: "翡翠宮主人・皇帝寵妃",
    portrait: "assets/gyokuyou.jpg",
    fallbackEmoji: "🌺",
    themeColor: "#d94e6a",
    quoteEn: "Your medical knowledge saved my daughter's life. Thank you, Maomao!",
    quoteZh: "妳的醫藥知識救了我女兒一命。謝謝妳，貓貓！",
    bio: "擁有異國珊瑚粉色秀髮與碧綠眼眸的明朗賢妃。聰慧體貼又愛聽八卦，將破解香粉之毒的貓貓提拔為翡翠宮貼身侍女，對貓貓疼愛有加。",
    favHerbs: ["h_ginger", "h_cinnamon", "h_honey", "h_ginseng"],
    stories: [
      {
        unlockAffinity: 40,
        title: "番外一：翡翠宮的午後茶會",
        lines: [
          { speaker: "玉葉妃", en: "Come sit with me, Maomao! Tell me what happened at the banquet.", zh: "快來陪我坐坐，貓貓！告訴我晚宴上發生了什麼有趣的事？" },
          { speaker: "貓貓", en: "First, let me taste your tea to make sure it is safe.", zh: "在那之前，請先讓我試喝您的茶，確認它是安全的。" },
          { speaker: "玉葉妃", en: "You always look happiest when you check for poison!", zh: "每次檢查有沒有毒的時候，妳看起來總是最開心呢！" }
        ],
        quiz: {
          q: "make sure 的中文意思是？",
          options: ["確認；確保", "假裝；編造", "放棄；拒絕"],
          ans: 0,
          note: "make sure + (that) 子句 = 確認、確保某件事！"
        }
      },
      {
        unlockAffinity: 100,
        title: "番外二：冬日裡的桂皮薑茶",
        lines: [
          { speaker: "貓貓", en: "Winter winds are cold. Please avoid eating icy fruit tonight, my Lady.", zh: "冬風寒涼，娘娘今晚請避免食用冰冷的水果。" },
          { speaker: "玉葉妃", en: "This cinnamon ginger tea smells wonderful and warms my hands.", zh: "這杯桂皮薑茶聞起來好香，連手都暖起來了。" }
        ],
        quiz: {
          q: "smells wonderful 中，感官動詞 smell 後面為什麼用形容詞 wonderful 而不是副詞 wonderfully？",
          options: ["感官動詞（聞起來／嚐起來）屬於連綴動詞，後方直接接形容詞修飾主詞", "因為 wonderful 是動詞", "因為前面有茶"],
          ans: 0,
          note: "感官動詞 look / smell / taste / sound / feel + 形容詞（不加 -ly 喔！）。"
        }
      }
    ]
  },
  {
    id: "xiaolan",
    name: "小蘭",
    nameEn: "Xiaolan",
    role: "活潑開朗的後宮侍女好友",
    portrait: "assets/xiaolan.jpg",
    fallbackEmoji: "🍡",
    themeColor: "#e58e26",
    quoteEn: "Let's study new words together while eating sweet snacks!",
    quoteZh: "我們一邊吃甜甜的點心，一邊一起背新單字吧！",
    bio: "貓貓在後宮最要好的平民侍女朋友！個性天真爛漫、消息靈通，只要給她一點甜食就能問出各種後宮傳聞，而且非常努力學習認字讀書。",
    favHerbs: ["h_snack", "h_honey", "h_mint"],
    stories: [
      {
        unlockAffinity: 40,
        title: "番外一：用點心交換後宮情報",
        lines: [
          { speaker: "貓貓", en: "Here are two sweet cocoa cakes. Did you hear any strange rumors lately?", zh: "給妳兩塊可可甜糕。妳最近有聽說什麼奇怪的傳聞嗎？" },
          { speaker: "小蘭", en: "Wow, delicious! People say a white ghost danced on the wall last night!", zh: "哇，太好吃了！大家都在傳昨晚有個白衣幽靈在宮牆上跳舞呢！" }
        ],
        quiz: {
          q: "句中的 lately 是什麼意思？（小心別跟 late 搞混！）",
          options: ["最近（= recently）", "遲到地", "最後一個"],
          ans: 0,
          note: "late 是「晚的、遲到」；加上 -ly 變成 lately 則是「最近（= recently）」喔！"
        }
      },
      {
        unlockAffinity: 100,
        title: "番外二：小蘭的認字特訓班",
        lines: [
          { speaker: "小蘭", en: "Learning to read is hard, but practicing with you makes it fun!", zh: "學認字雖然很難，但跟妳一起練習就變得超有趣！" },
          { speaker: "貓貓", en: "Knowledge is a treasure that nobody can steal from you.", zh: "知識是任何人都無法從妳身上偷走的寶藏。" }
        ],
        quiz: {
          q: "Learning to read is hard 中，為什麼用動名詞 Learning 開頭？",
          options: ["動詞當句子的「主詞」時，要改為動名詞 (V-ing) 或不定詞 (To V)，且視為單數", "因為是現在進行式", "因為後面有 hard"],
          ans: 0,
          note: "動名詞片語 Learning to read 當整個句子的主詞，視為「單數」，所以配單數動詞 is！"
        }
      }
    ]
  },
  {
    id: "gaoshun",
    name: "高順",
    nameEn: "Gaoshun",
    role: "壬氏的忠誠隨從・溫厚輔佐官",
    portrait: "assets/gaoshun.jpg",
    fallbackEmoji: "📋",
    themeColor: "#3b7a9e",
    quoteEn: "Read every clue carefully. The truth is hidden in the details.",
    quoteZh: "仔細閱讀每一條線索吧，真相就藏在細節之中。",
    bio: "隨侍在壬氏身旁、沉穩可靠的輔佐官。總是一臉淡定地替愛撒嬌胡鬧的壬氏收拾殘局，私底下其實很喜歡貓咪，並經常稱呼貓貓為「小貓」。",
    favHerbs: ["h_licorice", "h_mugwort", "h_ginger", "h_mint"],
    stories: [
      {
        unlockAffinity: 40,
        title: "番外一：高順大人的胃藥需求",
        lines: [
          { speaker: "高順", en: "Little Cat, do you have medicine for stomach pain caused by stress?", zh: "小貓姑娘，妳有治療因為壓力引起的胃痛藥嗎？（深深嘆氣）" },
          { speaker: "貓貓", en: "Serving that shiny master must be a very tiring job...", zh: "侍奉那位閃閃發亮的大人，一定是一份非常累人的工作吧……" }
        ],
        quiz: {
          q: "a very tiring job 中，為什麼用 tiring 而不是 tired？",
          options: ["工作（事物）「令人感到疲累」用 -ing (tiring)；人「感到疲累」才用 tired", "因為 job 是複數", "因為前面有 very"],
          ans: 0,
          note: "完全正確！tiring = 累人的（修飾事物 job）；tired = 感到累的（修飾人）。"
        }
      },
      {
        unlockAffinity: 100,
        title: "番外二：與真正小毛球毛毛的偶遇",
        lines: [
          { speaker: "高順", en: "Look at that little kitten sleeping under the medicine cabinet!", zh: "快看那隻睡在藥櫃底下的小貓咪！（眼神瞬間變得無比溫柔）" },
          { speaker: "貓貓", en: "Sir Gaoshun looks so serious at work, yet he loves cute kittens.", zh: "高順大人工作時看起來那麼嚴肅，沒想到卻這麼喜歡可愛的小貓咪。" }
        ],
        quiz: {
          q: "句中連接詞 yet 在此處的意思等同於哪個字？",
          options: ["but（然而、但是）", "so（所以）", "because（因為）"],
          ans: 0,
          note: "yet 當對等連接詞放在兩句之間時，意思就是「然而、但是（= but）」，會考閱讀很常出現喔！"
        }
      }
    ]
  }
];

// 六大後宮懸案卷宗 (Stage 1 現場英文搜證 -> Stage 2 尚藥局煉藥釜 -> Stage 3 破案賞賜)
const MYSTERY_CASES = [
  {
    id: "case_1",
    chapter: "第一卷",
    leadCharId: "gyokuyou",
    cover: "assets/case_cover_1.jpg",
    title: "尚藥局的香粉之謎",
    titleEn: "The Cursed White Face Powder",
    gradeLabel: "翰林 B1 (國一上)",
    location: "後宮・翡翠宮與水晶宮",
    summary: "皇子與小公主接連高燒腹痛，宮中謠傳這是「後宮的詛咒」。貓貓卻從侍女們擦在臉上的雪白香粉看出了端倪……",
    introDialogue: [
      { speaker: "小蘭", mood: "😰 緊張耳語", text: "貓貓妳聽說了嗎？兩位娘娘的寶寶都突然發高燒又肚子痛，大家都在傳是恐怖的『後宮詛咒』耶！" },
      { speaker: "貓貓", mood: "🧐 瞇眼思索", text: "詛咒？世上哪有那麼方便的詛咒。兩種完全一樣的症狀（symptoms），背後一定有共同的原因。" },
      { speaker: "貓貓", mood: "✨ 靈光一閃", text: "等等……水晶宮侍女臉上擦的那種亮白香粉（white face powder），該不會含有劇毒的鉛（lead）吧？！我得寫封秘密警告信，千萬不能被人認出筆跡！" }
    ],
    evidenceScroll: {
      title: "📜 證物卷宗：貓貓悄悄綁在花束上的英文警告布條",
      textEn: "URGENT WARNING: Your baby has a high fever and terrible stomach pain. It is NOT a curse! Don't use the white face powder near your child, because that powder is very dangerous poison!",
      textZh: "緊急警告：您的寶寶發高燒且嚴重腹痛。這不是詛咒！千萬別在孩子附近使用那盒白色香粉，因為那種香粉是非常危險的毒物！",
      keywords: [
        { en: "fever", zh: "發燒 (n.)" },
        { en: "stomach", zh: "胃；肚子 (n.)" },
        { en: "Don't use", zh: "千萬別使用（否定祈使句）" },
        { en: "dangerous", zh: "危險的 (adj.)" }
      ]
    },
    clues: [
      {
        type: "單字搜證",
        promptEn: "The little princess couldn't eat milk and cried from terrible ______ pain.",
        promptZh: "小公主喝不下奶，因為劇烈的「肚子／胃」痛而哭泣。",
        options: ["stomach", "kitchen", "garden", "pocket"],
        answer: 0,
        vocabWord: "stomach",
        gaoshunHint: "高順提示：回想卷宗第一行！胃痛／肚子痛是 ______ pain。",
        explain: "stomach (n.) 胃、肚子。stomach pain / stomachache 就是胃痛、腹痛！"
      },
      {
        type: "文法推理",
        promptEn: "Maomao wrote on the cloth: \"______ touch the white powder! It will hurt the baby!\"",
        promptZh: "貓貓在布條上寫道：「千萬別碰那盒白香粉！它會傷害寶寶！」",
        options: ["Don't", "Not", "Doesn't", "Aren't"],
        answer: 0,
        vocabWord: "careful",
        gaoshunHint: "高順提示：對別人發出警告「不要做某事」的否定祈使句，要用哪個字加原形動詞 touch？",
        explain: "【國一必考祈使句】否定祈使句一律用「Don't + 原形動詞」，用來表達警告、提醒或禁止！"
      },
      {
        type: "線索閱讀",
        promptEn: "According to Maomao's warning note, why did the baby get sick?",
        promptZh: "根據貓貓的英文警告布條，為什麼小寶寶會生病？",
        options: [
          "Because the white face powder is dangerous poison.",
          "Because there is an angry ghost in the garden.",
          "Because the room was too cold at night.",
          "Because the baby ate sweet snacks."
        ],
        answer: 0,
        vocabWord: "dangerous",
        gaoshunHint: "高順提示：看看卷宗最後一句 because 後面寫了什麼原因！",
        explain: "卷宗明確寫道：because that powder is very dangerous poison!（因為那種白色香粉是非常危險的毒物）。"
      }
    ],
    alchemy: {
      title: "尚藥局煉藥釜：排毒護體溫飲",
      descEn: "Choose the 3 safe ingredients to clear poison, soothe the throat, and warm the weak body!",
      descZh: "玉葉妃聽從了警告救回小公主！現在請根據英文藥效，投入 3 種正確藥材熬煮排毒溫養湯，並拼出核心單字「藥物」：",
      targetIds: ["h_charcoal", "h_licorice", "h_ginger"],
      poolIds: ["h_charcoal", "h_licorice", "h_ginger", "h_datura", "h_snack", "h_cinnamon"],
      hintsEn: [
        "1. Fine black powder that absorbs poison inside the stomach immediately.",
        "2. The peacemaker root that softens harsh herbs and protects the throat.",
        "3. A warm root that helps soothe stomach pain and winter colds."
      ],
      hintsZh: "貓貓提示：需要「淨毒木炭粉（吸附毒素）＋ 甘草根（調和護喉）＋ 暖胃生薑（溫熱止痛）」！",
      spellWord: "MEDICINE",
      spellHintZh: "請點擊字母牌（或用鍵盤輸入），拼出「藥物；醫學」的英文單字："
    },
    outroDialogue: [
      { speaker: "壬氏", mood: "🌸 優雅微笑", text: "整個後宮識字又能看穿含鉛毒香粉的洗衫侍女……抓到妳了。從今天起，妳就是翡翠宮玉葉妃的貼身試毒侍女！" },
      { speaker: "玉葉妃", mood: "😊 溫柔感激", text: "謝謝妳救了鈴麗公主，貓貓！以後翡翠宮就是妳的家了。" },
      { speaker: "貓貓", mood: "✨ 暗自竊喜", text: "（糟糕，本來想裝作不識字的……不過試毒侍女代表每天都能光明正大品嚐毒藥了嗎？！太划算了吧！）" }
    ],
    rewards: { exp: 130, silver: 80, herbId: "h_charcoal" }
  },

  {
    id: "case_2",
    chapter: "第二卷",
    leadCharId: "jinshi",
    cover: "assets/case_cover_2.jpg",
    title: "翡翠宮的可可媚藥騷動",
    titleEn: "The Sweet Snack Mystery",
    gradeLabel: "翰林 B2–B4 (國一下～二下)",
    location: "翡翠宮小廚房",
    summary: "壬氏委託貓貓用南方進口的珍貴食材製作「讓人精神百倍的秘藥」。沒想到侍女們誤食留在廚房的試作品後，竟然滿臉通紅、醉倒一片！",
    introDialogue: [
      { speaker: "壬氏", mood: "✨ 閃亮拜託", text: "小藥師，能幫我調製一種『吃了會讓人心跳加速、精力充沛』的秘藥嗎？材料費隨妳開！" },
      { speaker: "貓貓", mood: "🐱 認真研磨", text: "用珍貴的可可豆（cocoa）、牛奶、糖、蜂蜜與烈酒做成了香濃甜糕……咦？我放在廚房桌上的半盤試作品怎麼不見了？！" },
      { speaker: "小蘭", mood: "😵 臉紅傻笑", text: "呼呼……那個茶色的甜糕聞起來像蜂蜜一樣香，嚐起來又甜又濃……整個人都飄起來啦～" }
    ],
    evidenceScroll: {
      title: "📜 證物卷宗：貓貓的廚房調配紀錄表",
      textEn: "RECIPE NOTE: I mixed cocoa powder with butter, sugar, sweet honey, and strong wine. It looks dark brown, smells like warm flowers, and tastes delicious. Keep it away from maids who cannot drink alcohol!",
      textZh: "配方紀錄：我將可可粉混入奶油、糖、甜蜂蜜與烈酒。它外觀呈深褐色，聞起來像溫暖的花香，嚐起來十分美味。請遠離不會喝酒的侍女們！",
      keywords: [
        { en: "smells like", zh: "聞起來像… (+ 名詞)" },
        { en: "tastes delicious", zh: "嚐起來美味 (+ 形容詞)" },
        { en: "sweet", zh: "甜的 (adj.)" },
        { en: "secret", zh: "秘密 (n.)" }
      ]
    },
    clues: [
      {
        type: "感官動詞文法",
        promptEn: "The brown cocoa snack tastes very ______, so the maids ate all of it!",
        promptZh: "這塊褐色的可可點心嚐起來非常香甜，所以侍女們把它全吃光了！",
        options: ["sweet", "sweetly", "sweetness", "sweets"],
        answer: 0,
        vocabWord: "sweet",
        gaoshunHint: "高順提示：感官動詞 taste（嚐起來）後面要直接接「形容詞」，不能加 -ly 喔！",
        explain: "【國二感官動詞必考】look / smell / taste / sound / feel 後面直接加「形容詞 (sweet)」，不可用副詞 sweetly！"
      },
      {
        type: "感官動詞進階",
        promptEn: "When Maomao opened the jar, the cocoa mixture smelled ______ warm flowers.",
        promptZh: "當貓貓打開罐子時，可可調合物聞起來「像」溫暖的花朵一樣。",
        options: ["like", "as", "with", "about"],
        answer: 0,
        vocabWord: "smell",
        gaoshunHint: "高順提示：warm flowers 是「名詞」！感官動詞後面要接名詞時，中間一定要加哪個介系詞？",
        explain: "【會考黃金公式】感官動詞 + 形容詞；感官動詞 + like + 名詞（聞起來像…一樣 = smell like + N.）！"
      },
      {
        type: "線索閱讀",
        promptEn: "Why did the palace maids get red faces and feel dizzy after eating the snack?",
        promptZh: "為什麼侍女們吃完點心後會滿臉通紅、頭暈醉倒？",
        options: [
          "Because the snack contained strong wine (alcohol).",
          "Because someone put lead powder in the flour.",
          "Because the milk was cold and sour.",
          "Because they ran around the palace ten times."
        ],
        answer: 0,
        vocabWord: "snacks",
        gaoshunHint: "高順提示：讀讀配方表！貓貓除了放可可粉、奶油、糖和蜂蜜，最後還加了什麼？",
        explain: "配方寫著 mixed cocoa powder with ... strong wine（摻入了烈酒），不勝酒力的侍女吃下酒心巧克力自然就醉倒啦！"
      }
    ],
    alchemy: {
      title: "尚藥局煉藥釜：醒酒清腦薄荷蜜茶",
      descEn: "Brew a refreshing tea to wake up the drunk maids and soothe their headaches!",
      descZh: "快替醉倒的侍女們熬一壺醒酒解頭痛的清涼花草茶！請根據英文提示選出 3 種藥材，並拼出「頭痛」的英文：",
      targetIds: ["h_mint", "h_honey", "h_licorice"],
      poolIds: ["h_mint", "h_honey", "h_licorice", "h_datura", "h_bezoar", "h_mugwort"],
      hintsEn: [
        "1. Fresh green leaves that cool a headache and wake up a tired mind.",
        "2. Golden sweet liquid that softens bitter herbs and relieves dizziness.",
        "3. Gentle peacemaker root that calms the stomach and throat."
      ],
      hintsZh: "貓貓提示：需要「清涼薄荷（醒腦解頭痛）＋ 百花純蜜（解酒調和）＋ 甘草根（護喉舒胃）」！",
      spellWord: "HEADACHE",
      spellHintZh: "請拼出宿醉最常見的症狀「頭痛」(head + ache)："
    },
    outroDialogue: [
      { speaker: "高順", mood: "😅 無奈扶額", text: "幸好壬氏大人沒有吃下去……不然今晚的公文就沒人批閱了。" },
      { speaker: "壬氏", mood: "😳 耳根微紅", text: "咳、咳嗯！原來只是加了烈酒的可可點心……不過味道確實很特別。賞銀照付！" },
      { speaker: "貓貓", mood: "🍵 淡定收錢", text: "多謝大人賞賜！剩下的可可粉我就拿去跟小蘭換後宮情報囉。" }
    ],
    rewards: { exp: 140, silver: 95, herbId: "h_mint" }
  },

  {
    id: "case_3",
    chapter: "第三卷",
    leadCharId: "maomao",
    cover: "assets/case_cover_3.jpg",
    title: "冬日園遊會的毒湯懸案",
    titleEn: "Poison at the Winter Garden Banquet",
    gradeLabel: "翰林 B3 (國二上)",
    location: "皇宮中央大庭園",
    summary: "寒冬盛大的園遊會上，四夫人齊聚一堂。當侍女端上鮮美的海月（水母）冷湯時，試毒的貓貓喝下一口，臉上竟浮現陶醉又警覺的神情……",
    introDialogue: [
      { speaker: "玉葉妃", mood: "❄️ 裹緊披肩", text: "外面下著雪真冷呢……咦？這道湯怎麼已經完全涼掉了？貓貓，妳先試一口看看。" },
      { speaker: "貓貓", mood: "🤩 舌尖微麻", text: "（舌頭瞬間麻痺了……這股熟悉的刺激感，是附子／烏頭毒 poison！雖然幸福得想再喝一口，但再吞下去會出人命的！）" },
      { speaker: "貓貓", mood: "⚡ 果斷吐湯", text: "娘娘千萬別碰這碗湯！！這碗湯裡被下了劇毒——請立刻傳喚太醫與高順大人！" }
    ],
    evidenceScroll: {
      title: "📜 證物卷宗：園遊會現場目擊證詞紀錄",
      textEn: "WITNESS REPORT: At 6:00 PM, while the dancers were performing on the stage, a nervous maid swapped Lady Lishu's soup bowl with Lady Gyokuyou's bowl. When Maomao tasted the cold soup, her lips felt numb immediately!",
      textZh: "目擊報告：傍晚六點，當舞者們正在舞台上表演時，一名神色緊張的侍女把里樹妃的湯碗與玉葉妃的湯碗調包了。當貓貓試喝冷湯時，她的嘴唇立刻感到麻痺！",
      keywords: [
        { en: "were performing", zh: "正在表演（過去進行式）" },
        { en: "poison", zh: "毒藥 (n.)" },
        { en: "immediately", zh: "立刻；馬上 (adv.)" },
        { en: "discover", zh: "發現 (v.)" }
      ]
    },
    clues: [
      {
        type: "時態推理",
        promptEn: "While everyone ______ the dance on stage, someone secretly changed the soup bowls.",
        promptZh: "當所有人「正在觀看」舞台上的舞蹈時，某人偷偷調換了湯碗。",
        options: ["was watching", "watches", "will watch", "is watching"],
        answer: 0,
        vocabWord: "notice",
        gaoshunHint: "高順提示：while 引導「過去正在持續進行的背景動作」，且注意 everyone（每個人）在英文中視為「單數」！",
        explain: "【國二雙重考點】1. 過去某時刻正在持續進行的動作用過去進行式；2. everyone / everybody 永遠視為「單數」，因此配 was watching（不是 were 喔）！"
      },
      {
        type: "關鍵副詞",
        promptEn: "Maomao spat out the soup ______ and warned everyone at the banquet!",
        promptZh: "貓貓「立刻」把湯吐了出來，並警告宴會上的所有人！",
        options: ["immediately", "comfortably", "lazily", "slowly"],
        answer: 0,
        vocabWord: "immediately",
        gaoshunHint: "高順提示：試出劇毒分秒必爭！「立刻、馬上」是哪個 i 開頭的副詞？",
        explain: "immediately (adv.) 立刻、馬上（= right away / at once），是國中閱讀與聽力極重要的高頻字！"
      },
      {
        type: "案情推論",
        promptEn: "Based on the witness report, whose bowl was the poisoned soup originally (原本) placed at?",
        promptZh: "根據目擊報告，那碗毒湯「原本」是被放在哪位娘娘的座位前？",
        options: [
          "Lady Lishu's seat (before the maid swapped the bowls).",
          "Maomao's own table in the kitchen.",
          "Lord Jinshi's desk in the office.",
          "Xiaolan's room."
        ],
        answer: 0,
        vocabWord: "truth",
        gaoshunHint: "高順提示：報告說侍女把里樹妃 (Lady Lishu) 與玉葉妃的碗調包了，結果玉葉妃桌上的碗有毒，代表毒湯原本在哪裡？",
        explain: "精彩推理！因為兩碗湯被調包後玉葉妃拿到毒湯，代表下毒者原本針對的目標其實是年幼的里樹妃（Lady Lishu）！"
      }
    ],
    alchemy: {
      title: "尚藥局煉藥釜：催吐吸附急救散",
      descEn: "Maomao's tongue is still numb! Brew an emergency detox drink and warm her freezing body!",
      descZh: "貓貓雖然立刻吐掉毒湯，嘴唇仍有些發麻受寒！快選對 3 種藥材調配急救驅寒解毒飲，並拼出「毒藥」的英文：",
      targetIds: ["h_charcoal", "h_ginger", "h_cinnamon"],
      poolIds: ["h_charcoal", "h_ginger", "h_cinnamon", "h_snack", "h_datura", "h_cordyceps"],
      hintsEn: [
        "1. Fine black powder that absorbs remaining toxin inside the stomach.",
        "2. A warm root that drives away winter cold and stomach pain.",
        "3. Spicy, fragrant tree bark that improves blood flow in icy weather."
      ],
      hintsZh: "貓貓提示：需要「淨毒木炭粉（吸毒）＋ 暖胃生薑（驅寒）＋ 南國桂皮（活血暖身）」！",
      spellWord: "POISON",
      spellHintZh: "請拼出讓貓貓雙眼發亮的核心單字「毒藥」："
    },
    outroDialogue: [
      { speaker: "壬氏", mood: "😠 心急如焚", text: "妳這傢伙明明知道湯裡有劇毒，為什麼剛才臉上還露出那麼開心的表情？！快讓太醫檢查！" },
      { speaker: "貓貓", mood: "🤤 意猶未盡", text: "因為難得能在宮宴上嚐到調配得這麼精妙的附子毒嘛……而且大人答應賞我的冬蟲夏草（Cordyceps）什麼時候發下來呢？" },
      { speaker: "高順", mood: "📋 默默紀錄", text: "（看來這世上能讓壬氏大人如此失態的人，也只有這位小貓姑娘了。）" }
    ],
    rewards: { exp: 165, silver: 115, herbId: "h_cordyceps" }
  },

  {
    id: "case_4",
    chapter: "第四卷",
    leadCharId: "gaoshun",
    cover: "assets/case_cover_4.jpg",
    title: "東宮城牆的午夜夢遊幽靈",
    titleEn: "The Midnight Ghost on the Palace Wall",
    gradeLabel: "翰林 B3–B5 (國二～三上)",
    location: "後宮東側高牆與林間荷花池",
    summary: "每逢滿月深夜，高聳的後宮城牆上就會出現一名翩翩起舞的絕美白衣幽靈！侍衛們嚇得魂飛魄散，高順只好請貓貓在午夜出動調查……",
    introDialogue: [
      { speaker: "小蘭", mood: "👻 壓低聲音", text: "真的有鬼啦！侍衛們親眼看見白衣仙女在水面上跟城牆上跳舞，大家現在都不敢在晚上巡邏了！" },
      { speaker: "高順", mood: "🌙 提燈引路", text: "小貓姑娘，壬氏大人對這樁鬧鬼傳聞很傷腦筋。妳能找出背後的科學真相嗎？" },
      { speaker: "貓貓", mood: "🔍 蹲下驗土", text: "幽靈才不會留下濕腳印跟特殊薰香的味道呢。瞧，這位『幽靈小姐』其實是在夢遊（sleepwalking）！" }
    ],
    evidenceScroll: {
      title: "📜 證物卷宗：高順與貓貓的深夜巡查筆錄",
      textEn: "NIGHT LOG: All the guards were frightened by the dancing white figure on the wall. However, Maomao was interested in the sweet smoke coming from Consort Fuyou's room. It took Maomao only ten minutes to discover the secret: the nervous princess walked in her sleep before her wedding!",
      textZh: "夜巡筆錄：所有侍衛都被城牆上跳舞的白衣身影嚇壞了。然而，貓貓卻對芙蓉妃房裡飄出的甜香煙霧很感興趣。貓貓只花了十分鐘就發現了秘密：緊張的公主在婚前夢遊了！",
      keywords: [
        { en: "interested in", zh: "對…感興趣（人當主詞）" },
        { en: "It took ... to discover", zh: "花費某人多少時間去發現…" },
        { en: "explain", zh: "解釋 (v.)" },
        { en: "reason", zh: "原因 (n.)" }
      ]
    },
    clues: [
      {
        type: "情緒分詞文法",
        promptEn: "The palace guards felt frightened, because the midnight ghost story sounded so ______!",
        promptZh: "宮廷侍衛們感到很害怕，因為午夜鬼故事聽起來太「嚇人」了！",
        options: ["frightening", "frightened", "frighten", "frightens"],
        answer: 0,
        vocabWord: "surprised",
        gaoshunHint: "高順提示：主詞是 the midnight ghost story（鬼故事＝事物）！「令人感到害怕的」要用 -ing 還是 -ed？",
        explain: "【會考必考情緒分詞】人「感到害怕」用 frightened；事物（ghost story）「令人害怕」用 frightening！"
      },
      {
        type: "花費時間句型",
        promptEn: "It took Maomao only ten minutes ______ the truth behind the dancing ghost.",
        promptZh: "貓貓只花了十分鐘就發現了跳舞幽靈背後的真相。",
        options: ["to discover", "discovering", "discovered", "discovers"],
        answer: 0,
        vocabWord: "discover",
        gaoshunHint: "高順提示：看到虛主詞 It took + 人 + 時間，後面一律接哪一種動詞形式？",
        explain: "【必背句型】It takes / took + 人 + 時間 + to V（原形不定詞）！所以選 to discover。"
      },
      {
        type: "線索閱讀",
        promptEn: "Who was the \"white ghost\" dancing on the palace wall at midnight?",
        promptZh: "午夜在宮牆上跳舞的「白衣幽靈」真實身分是誰？",
        options: [
          "Consort Fuyou, who was walking in her sleep.",
          "Xiaolan, who was looking for midnight snacks.",
          "Lord Jinshi practicing sword dancing.",
          "A real spirit from the lotus lake."
        ],
        answer: 0,
        vocabWord: "mystery",
        gaoshunHint: "高順提示：看看筆錄後半段，甜煙從哪位妃子的房間飄出來？誰在婚前夢遊？",
        explain: "正是擅長舞蹈的芙蓉妃（Consort Fuyou）藉由夢遊在城牆上起舞，只為了讓心上人侍衛再看她跳最後一支舞，既浪漫又聰明的佈局！"
      }
    ],
    alchemy: {
      title: "尚藥局煉藥釜：安神驅蟲助眠香囊",
      descEn: "Prepare a calming herbal tea & incense pouch so Consort Fuyou can sleep peacefully!",
      descZh: "為了讓芙蓉妃不再假借夢遊涉險，請調配一帖安神寧心草本方，並拼出「秘密」的英文：",
      targetIds: ["h_mugwort", "h_honey", "h_licorice"],
      poolIds: ["h_mugwort", "h_honey", "h_licorice", "h_charcoal", "h_datura", "h_ginger"],
      hintsEn: [
        "1. Fragrant herb burned as calming incense to keep insects away.",
        "2. Golden sweet liquid that relaxes a tired mind before sleep.",
        "3. Gentle peacemaker root that softens harsh herbs for peaceful rest."
      ],
      hintsZh: "貓貓提示：需要「驅邪艾草（安神薰香）＋ 百花純蜜（放鬆助眠）＋ 甘草根（溫和安神）」！",
      spellWord: "SECRET",
      spellHintZh: "貓貓替芙蓉妃保守了這段浪漫的「秘密」，請拼出英文單字："
    },
    outroDialogue: [
      { speaker: "高順", mood: "😌 欣慰點頭", text: "多虧小貓姑娘點破夢遊之說，芙蓉妃最終如願被賜婚給那位青梅竹馬的武官了。" },
      { speaker: "貓貓", mood: "🌾 整理藥袋", text: "戀愛腦真是深奧難懂啊……比起愛情故事，城牆邊長的那叢野生艾草品質真不錯，全採回去曬乾吧！" }
    ],
    rewards: { exp: 185, silver: 130, herbId: "h_mugwort" }
  },

  {
    id: "case_5",
    chapter: "第五卷",
    leadCharId: "xiaolan",
    cover: "assets/case_cover_5.jpg",
    title: "花街綠青館的秘方救援",
    titleEn: "Secret Treatment at Verdigris House",
    gradeLabel: "翰林 B5 (國三上)",
    location: "京城花街・綠青館與羅門藥鋪",
    summary: "貓貓難得獲准休假回到花街探望養父羅門，卻遇上綠青館名妓因誤用外國商人帶來的劣質薰香而呼吸急促、高燒不退！",
    introDialogue: [
      { speaker: "貓貓", mood: "🏠 熟悉街景", text: "好久沒回花街跟老爹（羅門）一起曬藥草了……咦？綠青館的學徒怎麼跑得滿頭大汗？" },
      { speaker: "高順", mood: "🕵️ 便服隨行", text: "糟糕，館裡有兩位姑娘吸入異國藍色薰香後昏迷不醒，外頭的庸醫全都束手無策！" },
      { speaker: "貓貓", mood: "🧪 挽起袖子", text: "把窗戶全部打開通風！這是老爹教過的揮發性植物毒素中毒——只要對症下藥，絕對救得回來！" }
    ],
    evidenceScroll: {
      title: "📜 證物卷宗：養父羅門留下的英文醫案手札",
      textEn: "MASTER LUOMEN'S MEDICAL RECORD: This blue incense was brought from a foreign ship three months ago. Patients who breathe its smoke in a closed room have suffered high fever and weak breathing since yesterday. Windows must be opened at once! Also, patients should avoid drinking alcohol during treatment.",
      textZh: "羅門醫案手札：這種藍色薰香是三個月前從外國商船帶進來的。在密閉房間吸入煙霧的病患自昨天起便飽受高燒與呼吸微弱之苦。窗戶必須立刻打開！此外，病患在治療期間應避免飲酒。",
      keywords: [
        { en: "was brought", zh: "被帶來（過去式被動語態）" },
        { en: "have suffered ... since", zh: "自從…以來一直受苦（現在完成式）" },
        { en: "avoid drinking", zh: "避免飲用 (avoid + V-ing)" },
        { en: "treatment", zh: "治療；療法 (n.)" }
      ]
    },
    clues: [
      {
        type: "被動語態必考",
        promptEn: "All the windows in the room ______ by Maomao right away to let fresh air in.",
        promptZh: "房間裡所有的窗戶立刻「被」貓貓打開，好讓新鮮空氣流通進來。",
        options: ["were opened", "opened", "have opening", "are openning"],
        answer: 0,
        vocabWord: "treatment",
        gaoshunHint: "高順提示：主詞是 All the windows（複數物品），窗戶是「被貓貓打開 (by Maomao)」的，要用 be + Vpp 被動語態！",
        explain: "【國三被動語態必考】主詞 windows 是複數，且動作發生在過去並有 by Maomao，因此用過去式複數被動 were opened！"
      },
      {
        type: "現在完成式必考",
        promptEn: "The patient ______ much better since she drank Master Luomen's herbal soup.",
        promptZh: "自從喝下羅門大夫的藥草湯以來，那位病患已經感覺好多了。",
        options: ["has felt", "felt", "is feeling", "will feel"],
        answer: 0,
        vocabWord: "recover",
        gaoshunHint: "高順提示：看到關鍵字 since + 過去式子句（自從…以來），主要子句一定要用哪個時態？",
        explain: "【會考必拿分題】主要子句（現在完成式 have/has + Vpp）+ since + 過去簡單式子句！主詞 The patient 為單數，故選 has felt。"
      },
      {
        type: "動名詞用法",
        promptEn: "During medical treatment, weak patients must avoid ______ cold wine.",
        promptZh: "在醫療期間，虛弱的病患必須「避免飲用」冰冷的酒。",
        options: ["drinking", "to drink", "drank", "drinks"],
        answer: 0,
        vocabWord: "avoid",
        gaoshunHint: "高順提示：動詞 avoid（避免）後面遇到另一個動詞時，只能接 to V 還是 V-ing？",
        explain: "【會考動名詞口訣】enjoy, practice, finish, avoid, keep, mind 後方一律接「V-ing (drinking)」！"
      }
    ],
    alchemy: {
      title: "尚藥局煉藥釜：羅門傳授・元氣復原大補湯",
      descEn: "Brew Master Luomen's famous recovery tonic to restore the patients' strength!",
      descZh: "毒煙散去後，病患元氣大傷。請投入 3 種珍貴滋補與調和藥材熬製復原湯，並拼出「康復」的英文單字：",
      targetIds: ["h_ginseng", "h_licorice", "h_honey"],
      poolIds: ["h_ginseng", "h_licorice", "h_honey", "h_charcoal", "h_datura", "h_snack"],
      hintsEn: [
        "1. A valuable root that helps weak patients recover their lost strength.",
        "2. The peacemaker root that protects the lungs and throat.",
        "3. Natural golden sweet liquid used to make bitter medicine easier to drink."
      ],
      hintsZh: "貓貓提示：需要「長白山人參（大補元氣）＋ 甘草根（護肺潤喉）＋ 百花純蜜（調和苦味）」！",
      spellWord: "RECOVER",
      spellHintZh: "經過妥善治療，姑娘們終於順利「康復；恢復健康」，請拼出這個國三核心動詞："
    },
    outroDialogue: [
      { speaker: "高順", mood: "🙏 由衷佩服", text: "羅門大夫與小貓姑娘的醫術真是令人嘆為觀止，怪不得壬氏大人如此器重妳。" },
      { speaker: "貓貓", mood: "😊 難得柔和", text: "跟老爹比起來我還差得遠呢。不過綠青館婆婆看在我救了搖錢樹的份上，今晚總算不會唸我亂種毒菇了吧！" }
    ],
    rewards: { exp: 210, silver: 150, herbId: "h_ginseng" }
  },

  {
    id: "case_6",
    chapter: "最終卷",
    leadCharId: "jinshi",
    cover: "assets/case_cover_6.jpg",
    title: "祭祀大典的墜柱陰謀與傳說牛黃",
    titleEn: "The Grand Ritual Conspiracy & Ox Bezoar",
    gradeLabel: "翰林 B5–B6 (國三會考壓軸)",
    location: "皇城祭壇大殿",
    summary: "失竊的倉庫金屬祭器、離奇中毒的雕金工匠、被毒死的御膳官……貓貓將所有看似無關的英語線索拼湊在一起，驚覺祭祀大典當天將有一場針對高貴皇族的致命暗殺！",
    introDialogue: [
      { speaker: "貓貓", mood: "⚡ 瞳孔驟縮", text: "慢著……倉庫失竊的金屬祭器、中了低熔點合金毒的工匠、還有精通海藻毒的嫌犯……這三件事根本不是巧合（accident）！" },
      { speaker: "高順", mood: "😨 神色凝重", text: "小貓姑娘，祭祀大典已經開始了！負責主持大典的那位大人……正是壬氏大人啊！" },
      { speaker: "貓貓", mood: "🔥 全力奔跑", text: "如果祭壇上方的金屬繩索一遇火高溫熔斷，整根巨柱就會砸下來！！快帶我衝進祭壇大殿——他還沒把答應我的『牛黃』賞給我，絕對不准死在那裡！！" }
    ],
    evidenceScroll: {
      title: "📜 證物卷宗：貓貓拼湊出的四大懸案關聯推理圖",
      textEn: "FINAL DEDUCTION: The metal ring which holds the heavy pillar above the altar was replaced with soft lead alloy! If the ritual fire heats the metal ring, it will melt and drop the heavy pillar on the royal leader who stands below! This is not an accident—we must stop the ritual before the fire grows stronger!",
      textZh: "最終推理：祭壇上方用來固定沉重巨柱的金屬環，被掉包成了低熔點的鉛錫合金！如果祭祀火焰加熱金屬環，它就會熔化並讓巨柱砸向站在下方的皇族主祭官！這不是意外——我們必須在火勢變強前阻止儀式！",
      keywords: [
        { en: "which holds", zh: "用來固定的…（關係代名詞修飾物）" },
        { en: "who stands", zh: "站在下方的…（關係代名詞修飾人）" },
        { en: "If ... heats, it will melt", zh: "如果加熱，就會熔化（條件句）" },
        { en: "accident", zh: "意外；事故 (n.)" }
      ]
    },
    clues: [
      {
        type: "關係代名詞必考",
        promptEn: "The royal official ______ is standing under the heavy pillar is in great danger!",
        promptZh: "正站在沉重巨柱下方的那位皇族官員處於極大的危險之中！",
        options: ["who", "which", "whose", "where"],
        answer: 0,
        vocabWord: "suspect",
        gaoshunHint: "高順提示：先行詞 The royal official 是「人」，且在關係子句中當主詞（後接 is standing），該選哪個關係代名詞？",
        explain: "【國三關係代名詞必考】先行詞為「人 (The royal official)」，並在子句中作主詞時，使用關係代名詞 who（或 that）！"
      },
      {
        type: "條件句時態必考",
        promptEn: "If the ritual fire ______ hotter, the fake metal ring will melt and break!",
        promptZh: "如果祭祀火焰變得更熱，那個假金屬環就會熔化斷裂！",
        options: ["gets", "will get", "got", "getting"],
        answer: 0,
        vocabWord: "condition",
        gaoshunHint: "高順提示：If 引導「條件副詞子句」時，就算是指即將發生的事，也要用「現在簡單式」代替未來式喔！主詞 fire 是第三人稱單數！",
        explain: "【會考超愛考陷阱】If 條件句「現在式代替未來式」！主詞 the ritual fire 為單數，故選現在簡單式 gets（千萬不能選 will get！）。"
      },
      {
        type: "壓軸閱讀綜合推理",
        promptEn: "How did the criminal plan to make the murder look like an accident?",
        promptZh: "犯人計畫如何讓這場暗殺看起來像是一場「意外」？",
        options: [
          "By using ritual fire heat to melt a soft metal ring holding the pillar.",
          "By putting white face powder into the ceremonial wine.",
          "By sending a sleepwalking ghost onto the palace wall.",
          "By hiding poisonous snakes inside cocoa snacks."
        ],
        answer: 0,
        vocabWord: "evidence",
        gaoshunHint: "高順提示：仔細看最終推理第一、二句：金屬環被換成了軟合金，祭火加熱後會發生什麼事？",
        explain: "太精彩了！犯人利用低熔點合金環在祭火烘烤下自然熔斷、使巨柱墜落，企圖製造「天罰意外」的假象，卻被貓貓靠著跨案證據一舉識破！"
      }
    ],
    alchemy: {
      title: "尚藥局煉藥釜：麻沸止痛與皇室療傷靈藥",
      descEn: "Maomao pushed Lord Jinshi away from the falling pillar, scraping her leg! Brew the legendary royal healing potion!",
      descZh: "千鈞一髮之際，貓貓撲上前推開了壬氏，小腿卻受了傷！現在連傳說中的「牛黃」都賞下來了——請選齊 3 種頂級藥材煉製止痛癒合靈藥，並拼出「珍貴的」英文單字：",
      targetIds: ["h_bezoar", "h_datura", "h_ginseng"],
      poolIds: ["h_bezoar", "h_datura", "h_ginseng", "h_snack", "h_cinnamon", "h_mint"],
      hintsEn: [
        "1. The rarest legendary treasure in the empire, more valuable than gold!",
        "2. A powerful flower used as sleeping medicine to stop pain during surgery.",
        "3. A royal valuable root that helps injured patients recover their strength."
      ],
      hintsZh: "貓貓提示：需要「傳說至寶・牛黃（解毒鎮心）＋ 曼陀羅華（麻沸止痛）＋ 長白山人參（補氣復原）」！",
      spellWord: "VALUABLE",
      spellHintZh: "對貓貓而言，牛黃與醫學知識比黃金還要「珍貴的；有價值的」，請拼出這個會考核心形容詞："
    },
    outroDialogue: [
      { speaker: "壬氏", mood: "🥺 緊緊抱住（被嫌棄）", text: "幸好趕上了……要是妳有個萬一，我該怎麼賠罪才好。這錦盒裡是最頂級的『牛黃（Ox Bezoar）』，全都歸妳！" },
      { speaker: "貓貓", mood: "🤩✨ 狂喜亂舞", text: "牛、牛黃！！是貨真價實、香氣撲鼻的極品牛黃啊啊啊！！（抱著錦盒雙眼冒出星星，完全無視旁邊深情款款的貴人）" },
      { speaker: "玉葉妃", mood: "🌸 燦爛鼓掌", text: "恭喜我們翡翠宮的小藥師連破六大奇案！看來整個皇宮沒有貓貓解不開的謎團，也沒有背不起來的英文單字呢！" }
    ],
    rewards: { exp: 280, silver: 250, herbId: "h_bezoar" }
  }
];
