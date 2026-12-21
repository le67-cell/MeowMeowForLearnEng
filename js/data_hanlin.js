// ============================================================================
// 藥師少女的英語獨語 — 108課綱【翰林版】國中英語 B1～B6 同步教材專區
// 重點加厚：第一冊 B1（國一上 12題＋14詞）＆ 第三冊 B3（國二上 12題＋14詞）
// 支援「全冊 / 一段 (U1-U2) / 二段 (U3-U4) / 三段 (U5-U6)」段考範圍切換
// ============================================================================

const HANLIN_BOOKS = [
  {
    bookId: "B1",
    shortName: "第一冊 (國一上) ★加厚",
    title: "翰林 B1：初入後宮・基礎句構篇（國一上加厚特訓）",
    subtitle: "一段：Be動詞・代名詞所有格・疑問詞 ｜ 二段：祈使句・位置介系詞・名詞單複數 ｜ 三段：There is/are・現在進行式・星期時間",
    bossReward: { exp: 140, silver: 110 },
    grammarScrolls: [
      {
        unit: "一段 U1–U2",
        topic: "Be 動詞 (am / is / are)、所有格與疑問詞 (Who / What / Whose)",
        formula: "I am / You are / He, She, It is + 名詞或形容詞；所有格 (my / your / his / her / its) 後方必接名詞！問「誰的＋名詞」用 Whose。",
        maomaoTip: "貓貓筆記：She is Lady Gyokuyou, and I am her food taster.（her 後面有名詞 food taster）。另外 Whose（誰的）常和 Who's（誰是）一起設陷阱！",
        exampleEn: "Whose wooden medicine box is this? It is my father's.",
        exampleZh: "這是誰的木製藥箱？這是我養父的。"
      },
      {
        unit: "二段 U3–U4",
        topic: "祈使句 (Don't / Let's)、位置介系詞與星期／時間",
        formula: "禁止警告用「Don't + 原V」；建議「Let's + 原V」；位置：in / on / under / next to / in front of / behind / between A and B；星期幾用 on！",
        maomaoTip: "貓貓筆記：看見毒香粉大喊 Don't touch it! 請人安靜說 Please be quiet!（quiet 是形容詞，祈使句一定要補原形 Be 動詞 be！）",
        exampleEn: "Please be careful! Don't put the bottle next to the baby's bed.",
        exampleZh: "請小心！別把瓶子放在小寶寶的床旁邊。"
      },
      {
        unit: "三段 U5–U6",
        topic: "There is / There are 存在句型 ＆ 現在進行式 (be + V-ing)",
        formula: "「某處有某物」必用 There is (單數/不可數) / There are (複數)，絕不可寫 There have！看到 Look! / Listen! / now 用 am/is/are + V-ing。",
        maomaoTip: "貓貓筆記：三段必考兩大陷阱：(1) 藥 medicine、水 water 不可數配 There is；(2) 去 e 加 ing（making, writing）與重複字尾（running, sitting）！",
        exampleEn: "Look! Maomao is making warm ginger tea in the kitchen right now.",
        exampleZh: "妳看！貓貓現在正在廚房裡煮溫熱的薑湯。"
      }
    ],
    vocab: [
      { word: "nurse", pos: "n.", zh: "護理師；醫護人員", exEn: "My adoptive father is a great doctor, and I help him like a nurse.", exZh: "我的養父是位好大夫，我像醫護人員一樣幫他。" },
      { word: "cousin", pos: "n.", zh: "堂／表兄弟姊妹", exEn: "That tall palace guard is Xiaolan's cousin.", exZh: "那位高挑的宮廷侍衛是小蘭的表哥。" },
      { word: "doctor", pos: "n.", zh: "醫生；大夫", exEn: "The palace doctor is very nice, yet he is afraid of poisons.", exZh: "宮廷太醫人很好，但他很怕毒藥。" },
      { word: "bedroom", pos: "n.", zh: "臥室；寢宮", exEn: "There is a white powder box in the consort's bedroom.", exZh: "娘娘的寢宮裡有一盒白色香粉。" },
      { word: "kitchen", pos: "n.", zh: "廚房", exEn: "Maomao is checking the soup in the kitchen.", exZh: "貓貓正在廚房裡檢查湯。" },
      { word: "between", pos: "prep.", zh: "在…（兩者）之間", exEn: "The medicine shop is between the tea house and the garden.", exZh: "藥鋪位於茶樓與花園之間。" },
      { word: "behind", pos: "prep.", zh: "在…後面", exEn: "Gaoshun is standing quietly behind Lord Jinshi.", exZh: "高順安靜地站在壬氏大人身後。" },
      { word: "quiet", pos: "adj.", zh: "安靜的", exEn: "Please be quiet in the palace library.", exZh: "在宮廷藏書閣裡請保持安靜。" },
      { word: "careful", pos: "adj.", zh: "小心的；仔細的", exEn: "Be careful with that blue glass bottle!", exZh: "拿那個藍色玻璃瓶時要小心！" },
      { word: "hungry", pos: "adj.", zh: "飢餓的", exEn: "Are you hungry? Let's eat warm steamed buns.", exZh: "妳餓了嗎？我們來吃熱騰騰的包子吧。" },
      { word: "together", pos: "adv.", zh: "一起", exEn: "Let's clean the Jade Pavilion together!", exZh: "我們一起打掃翡翠宮吧！" },
      { word: "weekend", pos: "n.", zh: "週末", exEn: "Maomao visits her father's shop on the weekend.", exZh: "貓貓週末會去探望養父的藥鋪。" },
      { word: "favorite", pos: "adj.", zh: "最喜愛的", exEn: "Rare ox bezoar is Maomao's favorite treasure.", exZh: "珍稀牛黃是貓貓最喜愛的寶物。" },
      { word: "different", pos: "adj.", zh: "不同的", exEn: "These two white herbs have very different smells.", exZh: "這兩種白色藥草有著非常不同的氣味。" }
    ],
    questions: [
      // 一段 U1-U2
      {
        id: "hl_b1_1", exam: 1, unitTag: "翰林 B1 一段・代名詞所有格",
        promptEn: "That handsome official is Lord Jinshi. Gaoshun is ______ loyal assistant.",
        promptZh: "那位俊美的官員是壬氏大人，高順是「他的」忠誠隨從。",
        options: ["his", "he", "him", "he's"], answer: 0, vocabWord: "",
        explain: "【翰林 B1 一段必考】後方有名詞 loyal assistant，前面必須放所有格 his（他的）。he 是主格，him 是受格，he's = he is。"
      },
      {
        id: "hl_b1_6", exam: 1, unitTag: "翰林 B1 一段・疑問詞 Whose",
        promptEn: "A: ______ silver hairpin is this on the floor?  B: Oh, it's Maomao's!",
        promptZh: "A：地板上這支是「誰的」銀髮簪？ B：喔，是貓貓的！",
        options: ["Whose", "Who's", "Who", "Where"], answer: 0, vocabWord: "",
        explain: "【翰林 B1 一段陷阱】問「誰的＋名詞 (silver hairpin)」必用所有格疑問詞 Whose（不可寫 Who's = Who is）。"
      },
      {
        id: "hl_b1_7", exam: 1, unitTag: "翰林 B1 一段・指示代名詞單複數",
        promptEn: "______ green herbs in my hand are fresh mint leaves, not poison.",
        promptZh: "我手上「這些」綠色藥草是新鮮薄荷葉，不是毒藥。",
        options: ["These", "This", "That", "It"], answer: 0, vocabWord: "",
        explain: "【翰林 B1 一段必考】後面接複數名詞 green herbs 且在手邊（近處），指示形容詞要用複數 These！"
      },
      {
        id: "hl_b1_8", exam: 1, unitTag: "翰林 B1 一段・Be 動詞簡答",
        promptEn: "A: Are those two girls in the kitchen your cousins?  B: Yes, ______.",
        promptZh: "A：廚房裡那兩個女孩是妳的表姊妹嗎？ B：是的，她們是。",
        options: ["they are", "they're", "those are", "she is"], answer: 0, vocabWord: "cousin",
        explain: "【翰林 B1 段考王牌陷阱】1. 簡答主詞要用代名詞 they 代替 those two girls；2. 肯定簡答「絕對不能縮寫」，所以選 they are（不可選 they're）！"
      },
      // 二段 U3-U4
      {
        id: "hl_b1_2", exam: 2, unitTag: "翰林 B1 二段・否定祈使句",
        promptEn: "______ open that red jar, Xiaolan! There are poisonous insects inside!",
        promptZh: "小蘭，千萬別打開那個紅罐子！裡面有毒蟲！",
        options: ["Don't", "Not", "Aren't", "Doesn't"], answer: 0, vocabWord: "",
        explain: "【翰林 B1 二段祈使句】否定祈使句一律以「Don't + 原形動詞 (open)」開頭！"
      },
      {
        id: "hl_b1_3", exam: 2, unitTag: "翰林 B1 二段・位置介系詞",
        promptEn: "The Jade Pavilion is ______ the Crystal Pavilion and the Imperial Garden.",
        promptZh: "翡翠宮位於水晶宮「與」御花園之間。",
        options: ["between", "under", "into", "during"], answer: 0, vocabWord: "between",
        explain: "【翰林 B1 二段介系詞】between A and B = 在 A 與 B 兩者之間，看到後方有 and 秒選 between！"
      },
      {
        id: "hl_b1_9", exam: 2, unitTag: "翰林 B1 二段・形容詞祈使句",
        promptEn: "The baby princess is sleeping in her bedroom. Please ______ quiet!",
        promptZh: "小公主正在寢宮裡睡覺，請保持安靜！",
        options: ["be", "is", "are", "don't"], answer: 0, vocabWord: "quiet",
        explain: "【翰林 B1 二段必考】quiet 是形容詞不是動詞！祈使句開頭必須補原形 Be 動詞：Please be quiet! / Be careful!"
      },
      {
        id: "hl_b1_10", exam: 2, unitTag: "翰林 B1 二段・星期介系詞",
        promptEn: "Let's visit Master Luomen's medicine shop ______ Saturday afternoon!",
        promptZh: "我們星期六下午一起去拜訪羅門大夫的藥鋪吧！",
        options: ["on", "in", "at", "to"], answer: 0, vocabWord: "medicine",
        explain: "【翰林 B1 二段時間介系詞】只要出現「星期幾 (Saturday)」或「星期幾的早午晚 (Saturday afternoon)」，介系詞一律用 on！"
      },
      // 三段 U5-U6
      {
        id: "hl_b1_4", exam: 3, unitTag: "翰林 B1 三段・There is/are",
        promptEn: "______ any rare medicine in that wooden box?",
        promptZh: "那個木盒裡有任何珍稀藥物嗎？（注意 medicine 為不可數名詞）",
        options: ["Is there", "Are there", "Have there", "Do there"], answer: 0, vocabWord: "medicine",
        explain: "【翰林 B1 三段必考】某處有…用 There is / There are；medicine 不可數視為單數，疑問句選 Is there...?"
      },
      {
        id: "hl_b1_5", exam: 3, unitTag: "翰林 B1 三段・現在進行式",
        promptEn: "Listen! Someone ______ softly behind the palace wall right now.",
        promptZh: "仔細聽！現在有人正在宮牆後面輕聲唱歌。",
        options: ["is singing", "sing", "sings", "are singing"], answer: 0, vocabWord: "behind",
        explain: "【翰林 B1 三段進行式】Listen! ＋ right now 表正在進行；Someone 視為單數，選 is singing！"
      },
      {
        id: "hl_b1_11", exam: 3, unitTag: "翰林 B1 三段・V-ing 拼字變化",
        promptEn: "Look! Maomao and Xiaolan are ______ sweet cocoa snacks together in the kitchen.",
        promptZh: "快看！貓貓和小蘭現在正在廚房裡一起做甜可可點心。",
        options: ["making", "makeing", "make", "makes"], answer: 0, vocabWord: "together",
        explain: "【翰林 B1 三段拼字陷阱】字尾為不發音 e 的動詞（make, write, come）改現在分詞時要「去 e 再加 -ing」→ making！"
      },
      {
        id: "hl_b1_12", exam: 3, unitTag: "翰林 B1 三段・There are 複數",
        promptEn: "There ______ two different jars of dried herbs on the desk.",
        promptZh: "書桌上有兩罐不同的乾燥藥草。",
        options: ["are", "is", "have", "has"], answer: 0, vocabWord: "different",
        explain: "【翰林 B1 三段鐵律】絕對不可用 There have！主詞 two different jars 是複數，選 are。"
      }
    ]
  },

  {
    bookId: "B2",
    shortName: "第二冊 (國一下)",
    title: "翰林 B2：翡翠宮日常・時間與數量篇",
    subtitle: "現在簡單式(三單)・頻率副詞・助動詞 Can・可數與不可數 (How many/much)・過去式 was/were",
    bossReward: { exp: 140, silver: 105 },
    grammarScrolls: [
      {
        unit: "一段 U1–U2",
        topic: "一般動詞現在簡單式 ＆ 頻率副詞位置",
        formula: "主詞為 He/She/It 時動詞加 -s/-es，否定疑問靠 doesn't / Does（後面動詞打回原形！）。頻率副詞口訣：「Be 後、動前」！",
        maomaoTip: "貓貓筆記：Jinshi is always busy, and Maomao always checks the food.（is 後面放 always；一般動詞 checks 前面放 always！）",
        exampleEn: "Does Maomao like gold? No, she never cares about jewels.",
        exampleZh: "貓貓喜歡黃金嗎？不，她從不在乎珠寶。"
      },
      {
        unit: "二段 U3–U4",
        topic: "可數 vs. 不可數名詞 (How many / How much)",
        formula: "How many + 複數可數名詞 (pills, bottles)；How much + 不可數名詞 (water, medicine, powder, money) 或問價錢！",
        maomaoTip: "貓貓筆記：藥粉 (powder)、蜂蜜 (honey)、茶水 (tea)、證據 (evidence) 都不能一顆顆數，全部用 How much！",
        exampleEn: "How much honey do we need? Just two spoons of honey.",
        exampleZh: "我們需要多少蜂蜜？只要兩湯匙蜂蜜。"
      },
      {
        unit: "三段 U5–U6",
        topic: "時間介系詞 (at / on / in) 與過去式 Be 動詞 (was / were)",
        formula: "at + 幾點鐘 / night / noon；on + 星期幾 / 特定某一天 (on May 5, on a cold morning)；in + 月份 / 季節 / 年份。過去狀態用 was / were！",
        maomaoTip: "貓貓筆記：只要是「特定某一天的早午晚」（例如 on a snowy night），介系詞就要從 in 換成 on 喔！",
        exampleEn: "Where were you yesterday evening? I was in the herb garden.",
        exampleZh: "妳昨天傍晚在哪裡？我在藥草園裡。"
      }
    ],
    vocab: [
      { word: "seldom", pos: "adv.", zh: "很少；不常（否定意味）", exEn: "Maomao seldom talks about her feelings.", exZh: "貓貓很少談論自己的心情。" },
      { word: "usually", pos: "adv.", zh: "通常", exEn: "Lady Gyokuyou usually drinks warm tea after lunch.", exZh: "玉葉妃通常在午飯後喝熱茶。" },
      { word: "thirsty", pos: "adj.", zh: "口渴的", exEn: "The guards were tired and thirsty after work.", exZh: "侍衛們收工後既疲累又口渴。" },
      { word: "spoon", pos: "n.", zh: "湯匙", exEn: "Add a spoon of sugar to the bitter medicine.", exZh: "在苦藥裡加一湯匙的糖。" },
      { word: "expensive", pos: "adj.", zh: "昂貴的", exEn: "Ox bezoar is very expensive in the capital.", exZh: "牛黃在京城裡非常昂貴。" },
      { word: "yesterday", pos: "adv./n.", zh: "昨天", exEn: "Two maids were sick yesterday afternoon.", exZh: "昨天下午有兩名侍女生病了。" }
    ],
    questions: [
      {
        id: "hl_b2_1", exam: 1, unitTag: "翰林 B2 一段・三單助動詞",
        promptEn: "Maomao ______ care about handsome men; she only loves rare herbs!",
        promptZh: "貓貓才不在乎美男子呢；她只愛珍稀藥草！",
        options: ["doesn't", "don't", "isn't", "aren't"], answer: 0, vocabWord: "rare",
        explain: "【翰林 B2 一般動詞】care 是原形一般動詞，不可用 isn't；主詞 Maomao 是第三人稱單數，選助動詞 doesn't！"
      },
      {
        id: "hl_b2_2", exam: 1, unitTag: "翰林 B2 一段・頻率副詞位置",
        promptEn: "Lord Jinshi ______ late for morning meetings. He works very hard.",
        promptZh: "壬氏大人早朝開會從不遲到，他工作非常認真。",
        options: ["is never", "never is", "doesn't never", "never does"], answer: 0, vocabWord: "",
        explain: "【翰林 B2 黃金口訣】頻率副詞位置在「Be 動詞之後、一般動詞之前」！late 是形容詞，配 Be 動詞 is → is never。"
      },
      {
        id: "hl_b2_3", exam: 2, unitTag: "翰林 B2 二段・數量疑問詞",
        promptEn: "______ white powder do you see on the dressing table?",
        promptZh: "妳在梳妝台上看到「多少」白色香粉？",
        options: ["How much", "How many", "How often", "How old"], answer: 0, vocabWord: "powder",
        explain: "【翰林 B2 可數與不可數】powder（粉末）不可數，問不可數名詞的數量必用 How much！"
      },
      {
        id: "hl_b2_6", exam: 2, unitTag: "翰林 B2 二段・頻率問句",
        promptEn: "A: ______ do you clean the medicine shelves?  B: Twice a week.",
        promptZh: "A：妳「多久一次」清理藥櫃？ B：一週兩次。",
        options: ["How often", "How long", "How many times", "What time"], answer: 0, vocabWord: "medicine",
        explain: "【翰林 B2 疑問詞】回答 Twice a week（一週兩次＝頻率），問「多久一次」選 How often！"
      },
      {
        id: "hl_b2_4", exam: 3, unitTag: "翰林 B2 三段・時間介系詞陷阱",
        promptEn: "The mysterious banquet accident happened ______ a cold winter evening.",
        promptZh: "那場神秘的宴會事件發生在「一個寒冷冬天的傍晚」。",
        options: ["on", "in", "at", "for"], answer: 0, vocabWord: "accident",
        explain: "【翰林 B2 段考必考】加上修飾語變成「特定某個寒冷冬夜 (a cold winter evening)」時，介系詞必用 on！"
      },
      {
        id: "hl_b2_5", exam: 3, unitTag: "翰林 B2 三段・過去式 Be 動詞",
        promptEn: "______ Lady Gyokuyou and her maids thirsty in the garden yesterday?",
        promptZh: "昨天玉葉妃和她的侍女們在花園裡口渴嗎？",
        options: ["Were", "Was", "Are", "Did"], answer: 0, vocabWord: "thirsty",
        explain: "【翰林 B2 過去式】有過去時間 yesterday，主詞為複數且表狀態 (thirsty)，用過去式複數 Be 動詞 Were！"
      }
    ]
  },

  {
    bookId: "B3",
    shortName: "第三冊 (國二上) ★加厚",
    title: "翰林 B3：園遊會風雲・時態與授與篇（國二上加厚特訓）",
    subtitle: "一段：過去簡單式・天氣問句・授與動詞(to/for) ｜ 二段：過去進行式(when/while)・動名詞與不定詞 ｜ 三段：未來式・問路交通・花費(spend/take/cost/pay)",
    bossReward: { exp: 190, silver: 145 },
    grammarScrolls: [
      {
        unit: "一段 U1–U2",
        topic: "過去簡單式、天氣問句 ＆ 授與動詞 (to vs. for)",
        formula: "How was the weather? = What was the weather like? 授與動詞：give/send/show/lend/teach + 物 + TO + 人；buy/make/cook/get + 物 + FOR + 人！",
        maomaoTip: "貓貓筆記：一段最容易掉分的是「天氣加 like 要改用 What」，還有「煮薑湯給娘娘 cooked soup FOR Lady Gyokuyou」vs「借燈籠給貓貓 lent a lantern TO Maomao」！",
        exampleEn: "What was the weather like yesterday? It rained heavily, so I made ginger soup for her.",
        exampleZh: "昨天天氣如何？下了大雨，所以我煮了薑湯給她喝。"
      },
      {
        unit: "二段 U3–U4",
        topic: "過去進行式 (when / while) ＆ 動名詞 (V-ing) vs. 不定詞 (to V)",
        formula: "過去某刻持續進行用 was/were + V-ing；瞬間發生用過去式。接 V-ing：enjoy, practice, keep, finish, mind；接 to V：want, need, plan, decide, hope！動名詞當主詞視為「單數」！",
        maomaoTip: "貓貓筆記：二段必考兩大招：(1) Everyone was watching...（everyone 是單數配 was！）；(2) Learning English IS fun!（動名詞當主詞配單數動詞 is！）。",
        exampleEn: "While Xiaolan was practicing writing, Maomao decided to test a new herb.",
        exampleZh: "當小蘭正在練習寫字時，貓貓決定測試一種新藥草。"
      },
      {
        unit: "三段 U5–U6",
        topic: "未來式 (will / be going to) ＆ 四大花費動詞 (spend / take / cost / pay)",
        formula: "條件／時間子句 (when/if/before/after) 用「現在式代替未來式」！花費：人 + spend + 時/錢 + V-ing/on N；It takes + 人 + 時間 + to V；物 + cost + 人 + 錢；人 + pay + 錢 + for 物！",
        maomaoTip: "貓貓筆記：三段壓軸大魔王就是四大花費動詞！先看「主詞是人還是物/It」，再看後面是「V-ing 還是 to V」，保證 100% 秒殺！",
        exampleEn: "Maomao spent two hours drying herbs, and the rare root cost her fifty silver coins.",
        exampleZh: "貓貓花了兩小時曬藥草，而那株珍稀藥根花了她五十枚賞銀。"
      }
    ],
    vocab: [
      { word: "weather", pos: "n.", zh: "天氣（不可數）", exEn: "What was the weather like during the winter banquet?", exZh: "冬日園遊會期間的天氣如何？" },
      { word: "season", pos: "n.", zh: "季節", exEn: "Winter is the coldest season in the imperial palace.", exZh: "冬天是皇宮裡最寒冷的季節。" },
      { word: "heavy", pos: "adj.", zh: "沉重的；大量的（雨雪）", matchPattern: "heav(y|ily)", exEn: "There was heavy snow outside the Jade Pavilion last night.", exZh: "昨晚翡翠宮外頭下起了一場大雪。" },
      { word: "medicine", pos: "n.", zh: "藥；醫學 (take medicine 吃藥)", exEn: "Remember to take the medicine three times a day.", exZh: "記得一天吃三次藥！（吃藥用 take 不用 eat！）" },
      { word: "gift", pos: "n.", zh: "禮物；天賦", exEn: "Jinshi bought an expensive gift for the consort.", exZh: "壬氏買了一份昂貴的禮物給娘娘。" },
      { word: "borrow", pos: "v.", zh: "借入 (borrow...from)", matchPattern: "borrow(s|ed|ing)?", exEn: "Maomao borrowed an old book from the imperial doctor.", exZh: "貓貓向太醫借了一本古書。" },
      { word: "lend", pos: "v.", zh: "借出 (lend...to，過去式 lent)", matchPattern: "len(d|ds|t|ding)", exEn: "Gaoshun lent his bright lantern to Maomao.", exZh: "高順把明亮的燈籠借給了貓貓。" },
      { word: "practice", pos: "v./n.", zh: "練習 (+ V-ing)", matchPattern: "practic(e|es|ed|ing)", exEn: "Xiaolan practices writing new words every night.", exZh: "小蘭每天晚上練習寫新單字。" },
      { word: "decide", pos: "v.", zh: "決定 (+ to V)", matchPattern: "decid(e|es|ed|ing)", exEn: "Maomao decided to write a secret warning note.", exZh: "貓貓決定寫一封秘密警告字條。" },
      { word: "quarter", pos: "n.", zh: "一刻鐘（15分鐘）；四分之一", exEn: "The winter party started at a quarter past six.", exZh: "冬日宴會在六點十五分開始。" },
      { word: "important", pos: "adj.", zh: "重要的", exEn: "Testing the consort's soup is a very important job.", exZh: "替娘娘試湯是一份非常重要的工作。" },
      { word: "spend", pos: "v.", zh: "花費時間或金錢 (過去式 spent)", matchPattern: "spen(d|ds|t|ding)", exEn: "She spent all her silver on rare poison books!", exZh: "她把所有賞銀都花在罕見毒物書籍上了！" },
      { word: "convenient", pos: "adj.", zh: "方便的", exEn: "Growing fresh herbs behind the kitchen is very convenient.", exZh: "在廚房後方種植新鮮藥草非常方便。" },
      { word: "foreign", pos: "adj.", zh: "外國的；異國的", exEn: "The blue incense came from a foreign ship.", exZh: "這種藍色薰香來自一艘外國商船。" }
    ],
    questions: [
      // 一段 U1-U2
      {
        id: "hl_b3_4", exam: 1, unitTag: "翰林 B3 一段・天氣問句",
        promptEn: "A: ______ was the weather like last night?  B: It was snowy and freezing!",
        promptZh: "A：昨晚天氣如何？ B：下著雪而且凍極了！",
        options: ["What", "How", "Which", "Where"], answer: 0, vocabWord: "weather",
        explain: "【翰林 B3 一段必考】句尾有 like（像什麼樣子）時開頭必用 What！（How was the weather? = What was the weather like?）"
      },
      {
        id: "hl_b3_1", exam: 1, unitTag: "翰林 B3 一段・授與動詞 for",
        promptEn: "Maomao cooked warm ginger soup ______ Lady Gyokuyou on a snowy night.",
        promptZh: "在下雪的夜晚，貓貓煮了熱騰騰的薑湯給玉葉妃。",
        options: ["for", "to", "with", "of"], answer: 0, vocabWord: "",
        explain: "【翰林 B3 一段必考】buy / make / cook / get（買與製作）把物品放前面時介系詞用 for！"
      },
      {
        id: "hl_b3_5", exam: 1, unitTag: "翰林 B3 一段・過去式與吃藥搭配",
        promptEn: "Did the sick official ______ the bitter medicine after breakfast?",
        promptZh: "那位生病的官員早餐後有「吃藥」嗎？",
        options: ["take", "took", "eat", "ate"], answer: 0, vocabWord: "medicine",
        explain: "【翰林 B3 雙重考點】1. 英文吃藥慣用 take medicine；2. 助動詞 Did 後面動詞必還原為原形 take！"
      },
      {
        id: "hl_b3_7", exam: 1, unitTag: "翰林 B3 一段・授與動詞 to 與借出",
        promptEn: "Gaoshun lent his bright silver lantern ______ Maomao so she could inspect the wall.",
        promptZh: "高順把明亮的銀燈籠借給了貓貓，讓她能檢查城牆。",
        options: ["to", "for", "from", "at"], answer: 0, vocabWord: "lend",
        explain: "【翰林 B3 一段必考】lend / give / show / send / teach + 物 + to + 人！若是借入 borrow 才搭配 from。"
      },
      // 二段 U3-U4
      {
        id: "hl_b3_2", exam: 2, unitTag: "翰林 B3 二段・動名詞搭配",
        promptEn: "Xiaolan kept ______ new characters until midnight because she wanted to read books.",
        promptZh: "小蘭一直持續練習寫新字直到午夜，因為她想看懂書。",
        options: ["practicing", "to practice", "practiced", "practices"], answer: 0, vocabWord: "practice",
        explain: "【翰林 B3 二段必考】keep / enjoy / practice / finish / mind 後方一律接動名詞 V-ing (practicing)！"
      },
      {
        id: "hl_b3_8", exam: 2, unitTag: "翰林 B3 二段・過去進行式",
        promptEn: "While the palace cooks ______ the soup, a strange servant walked past the kitchen.",
        promptZh: "當宮廷廚師們「正在準備」湯時，一名奇怪的僕人經過廚房。",
        options: ["were preparing", "was preparing", "prepared", "are preparing"], answer: 0, vocabWord: "prepare",
        explain: "【翰林 B3 二段時態】while 引導過去持續背景動作，主詞 the palace cooks 為複數，選過去進行式 were preparing！"
      },
      {
        id: "hl_b3_9", exam: 2, unitTag: "翰林 B3 二段・動名詞當主詞",
        promptEn: "Growing fresh mint behind the kitchen ______ very convenient for Maomao.",
        promptZh: "在廚房後方種植新鮮薄荷對貓貓來說非常方便。",
        options: ["is", "are", "were", "be"], answer: 0, vocabWord: "convenient",
        explain: "【翰林 B3 二段王牌陷阱】動名詞片語 Growing fresh mint 當主詞（指一件事），永遠視為「單數」，配單數動詞 is！"
      },
      {
        id: "hl_b3_10", exam: 2, unitTag: "翰林 B3 二段・不定詞搭配",
        promptEn: "After seeing the strange symptoms, Maomao decided ______ a secret warning note.",
        promptZh: "看見奇怪症狀後，貓貓決定寫一封秘密警告字條。",
        options: ["to write", "writing", "wrote", "writes"], answer: 0, vocabWord: "decide",
        explain: "【翰林 B3 二段動詞搭配】decide / plan / want / need / hope 後方接「不定詞 to V (to write)」！"
      },
      // 三段 U5-U6
      {
        id: "hl_b3_3", exam: 3, unitTag: "翰林 B3 三段・花費動詞 spend",
        promptEn: "Maomao ______ the whole afternoon looking for wild mugwort by the wall.",
        promptZh: "貓貓花了整個下午在城牆邊尋找野生艾草。",
        options: ["spent", "took", "cost", "paid"], answer: 0, vocabWord: "spend",
        explain: "【翰林 B3 三段必考】主詞為「人 (Maomao)」＋時間＋V-ing (looking for)，唯一正解為 spend 的過去式 spent！"
      },
      {
        id: "hl_b3_6", exam: 3, unitTag: "翰林 B3 三段・時間子句代替未來式",
        promptEn: "When Master Luomen ______ back tomorrow, Maomao will show him this foreign herb.",
        promptZh: "當羅門大夫明天回來時，貓貓會把這株異國藥草拿給他看。",
        options: ["comes", "will come", "came", "is coming"], answer: 0, vocabWord: "foreign",
        explain: "【翰林 B3 三段必考】when / if / before / after 引導副詞子句指未來時，必用「現在簡單式 (comes) 代替未來式」！"
      },
      {
        id: "hl_b3_11", exam: 3, unitTag: "翰林 B3 三段・花費動詞 cost",
        promptEn: "That box of rare winter cordyceps ______ Lord Jinshi a lot of silver coins!",
        promptZh: "那盒珍稀的冬蟲夏草花了壬氏大人一大筆賞銀！",
        options: ["cost", "spent", "paid", "took"], answer: 0, vocabWord: "rare",
        explain: "【翰林 B3 三段花費比較】主詞為「物 (That box...)」，後方接人＋金錢，必用 cost（三態同形 cost-cost-cost）！"
      },
      {
        id: "hl_b3_12", exam: 3, unitTag: "翰林 B3 三段・花費動詞 pay",
        promptEn: "How much did Maomao ______ for those two bottles of dried ginger?",
        promptZh: "貓貓為那兩瓶乾燥生薑付了多少錢？",
        options: ["pay", "cost", "take", "spend"], answer: 0, vocabWord: "",
        explain: "【翰林 B3 三段搭配介系詞】主詞是人且後方出現介系詞「for＋物品」→ 人 + pay + 錢 + for + 物！（spend 要配 on 喔！）"
      }
    ]
  },

  {
    bookId: "B4",
    shortName: "第四冊 (國二下)",
    title: "翰林 B4：後宮暗流・比較與感官使役篇",
    subtitle: "比較級與最高級・連綴感官動詞・感官動詞(see/hear+原V/V-ing)・使役動詞(make/have/let)・不定代名詞(one of)・反身代名詞",
    bossReward: { exp: 185, silver: 135 },
    grammarScrolls: [
      {
        unit: "一段 U1–U2",
        topic: "形容詞／副詞的比較級 (-er / more) 與最高級 (the -est / the most)",
        formula: "兩者比較用 A is 比較級 than B（可用 much / even / a lot 修飾比較級，不可用 very！）；三者以上用 the + 最高級 + of all / in + 單數範圍。",
        maomaoTip: "貓貓筆記：To Maomao, ox bezoar is MUCH more valuable than gold!（修飾比較級要用 much / even，千萬不能寫 very more valuable ❌！）",
        exampleEn: "Maomao is the smartest apothecary in the whole palace.",
        exampleZh: "貓貓是整座皇宮裡最聰明的藥師。"
      },
      {
        unit: "二段 U3–U4",
        topic: "感官動詞 (see / hear / watch / feel) ＋ 使役動詞 (make / have / let)",
        formula: "感官動詞 + 受詞 + 原V（全貌）或 V-ing（正在進行）；使役動詞 make / have / let + 受詞 + 原形動詞！（ask/tell/want + 受詞 + to V）",
        maomaoTip: "貓貓筆記：段考最愛把 make（使役：原V）跟 ask / tell / want（一般：to V）混考！Jinshi made Maomao taste the soup!（不加 to！）",
        exampleEn: "Gaoshun saw a white figure dancing on the high wall.",
        exampleZh: "高順看見一道白衣身影正在高牆上跳舞。"
      },
      {
        unit: "三段 U5–U6",
        topic: "不定代名詞 (One / Some / All / Both of...) ＆ 附加問句",
        formula: "One of the + 複數名詞 + 單數動詞！（其中之一是單數！）附加問句：「前肯後否、前否後肯」，注意 seldom / never 表否定！",
        maomaoTip: "貓貓筆記：One of the maids IS sick.（真正主詞是 One，所以動詞一定用單數 is / was！）",
        exampleEn: "You didn't touch that blue bottle, did you?",
        exampleZh: "妳沒有碰那個藍瓶子，對吧？"
      }
    ],
    vocab: [
      { word: "carefully", pos: "adv.", zh: "仔細地；小心地", exEn: "Maomao checked every bowl more carefully than the doctor.", exZh: "貓貓比太醫更仔細地檢查每一個碗。" },
      { word: "comfortable", pos: "adj.", zh: "舒適的；舒服的", exEn: "The warm herbal bath made the consort feel comfortable.", exZh: "溫熱的藥草浴讓娘娘覺得很舒服。" },
      { word: "himself", pos: "pron.", zh: "他自己（反身代名詞）", exEn: "Jinshi poured a cup of tea for himself.", exZh: "壬氏替他自己倒了一杯茶。" },
      { word: "although", pos: "conj.", zh: "雖然（不可與 but 連用！）", exEn: "Although the medicine was bitter, the princess drank it all.", exZh: "雖然藥很苦，小公主還是把它全喝完了。" },
      { word: "voice", pos: "n.", zh: "（人的）嗓音", exEn: "We heard a soft voice coming from the lotus pond.", exZh: "我們聽見荷花池傳來輕柔的嗓音。" },
      { word: "brightly", pos: "adv.", zh: "明亮地；燦爛地", exEn: "Maomao's eyes shone brightly when she saw the poison!", exZh: "當貓貓看見毒藥時，雙眼閃閃發亮！" }
    ],
    questions: [
      {
        id: "hl_b4_1", exam: 1, unitTag: "翰林 B4 一段・比較級修飾語",
        promptEn: "Ox bezoar is ______ more expensive than ginger in the medicine market.",
        promptZh: "在藥材市場裡，牛黃比生薑昂貴「得多」了。",
        options: ["much", "very", "so", "too"], answer: 0, vocabWord: "expensive",
        explain: "【翰林 B4 段考必考】修飾比較級 (more expensive) 須用 much / even / a lot / far，不可用 very / so / too！"
      },
      {
        id: "hl_b4_2", exam: 2, unitTag: "翰林 B4 二段・使役動詞必考",
        promptEn: "Lord Jinshi made Maomao ______ why the silver spoon turned black.",
        promptZh: "壬氏大人要貓貓解釋為什麼銀湯匙變黑了。",
        options: ["explain", "to explain", "explaining", "explained"], answer: 0, vocabWord: "explain",
        explain: "【翰林 B4 使役動詞】make / have / let + 受詞 + 原形動詞 (explain)，絕不加 to！"
      },
      {
        id: "hl_b4_3", exam: 2, unitTag: "翰林 B4 二段・感官動詞",
        promptEn: "During the night patrol, the guards heard a soft voice ______ near the wall.",
        promptZh: "夜巡期間，侍衛們聽見宮牆附近傳來輕柔的嗓音正在唱歌。",
        options: ["singing", "to sing", "sang", "sings"], answer: 0, vocabWord: "voice",
        explain: "【翰林 B4 感官動詞】see / watch / hear + 受詞 + 原形動詞或 V-ing（正在進行），不可接 to V！"
      },
      {
        id: "hl_b4_4", exam: 3, unitTag: "翰林 B4 三段・不定代名詞單複數",
        promptEn: "One of the palace artisans ______ poisoned by the toxic metal cup yesterday.",
        promptZh: "昨天宮廷工匠中的「其中一人」因有毒金屬杯而中毒了。",
        options: ["was", "were", "are", "have"], answer: 0, vocabWord: "",
        explain: "【翰林 B4 超高頻陷阱】One of the + 複數名詞，真正主詞是 One（單數！），配合 yesterday 選 was！"
      },
      {
        id: "hl_b4_5", exam: 3, unitTag: "翰林 B4 三段・連接詞 although",
        promptEn: "Although the herbal soup smelled terrible, ______ it cured the maid's fever quickly.",
        promptZh: "雖然那碗藥草湯聞起來很可怕，但它很快就治好了侍女的高燒。",
        options: ["× (不填詞)", "but", "so", "and"], answer: 0, vocabWord: "although",
        explain: "【翰林 B4 連接詞鐵律】英文中 Although / Though（雖然）與 but（但是）不可同時出現在同一個句子裡，因此空格不填詞！"
      },
      {
        id: "hl_b4_6", exam: 3, unitTag: "翰林 B4 三段・否定副詞附加問句",
        promptEn: "Maomao seldom wears expensive jewelry at work, ______?",
        promptZh: "貓貓工作時很少配戴昂貴珠寶，對吧？（注意 seldom！）",
        options: ["does she", "doesn't she", "is she", "isn't she"], answer: 0, vocabWord: "seldom",
        explain: "【翰林 B4 段考殺手題】seldom / never / hardly 帶否定意味（前否後肯），wears 為一般動詞現在式，附加問句用肯定 does she！"
      }
    ]
  },

  {
    bookId: "B5",
    shortName: "第五冊 (國三上)",
    title: "翰林 B5：花街秘卷・完成被動與關代篇",
    subtitle: "現在完成式(since/for)・被動語態(be+Vpp)・情緒分詞(-ing/-ed)・間接問句(名詞子句)・關係代名詞(who/which/that/whose)",
    bossReward: { exp: 215, silver: 155 },
    grammarScrolls: [
      {
        unit: "一段 U1–U2",
        topic: "現在完成式 (have/has + Vpp) ＆ 被動語態 (be + Vpp)",
        formula: "for + 一段時間；since + 過去時間點／過去式子句。被動語態隨時間換 Be 動詞：was/were + Vpp、will be + Vpp、has been + Vpp！",
        maomaoTip: "貓貓筆記：has gone to（去了還沒回）vs has been to（去過已回來）。另外 happen、appear、belong to 無被動語態！",
        exampleEn: "The secret prescription was written by Master Luomen.",
        exampleZh: "這張秘密處方是由羅門大夫所寫下的。"
      },
      {
        unit: "二段 U3–U4",
        topic: "間接問句（名詞子句：疑問詞 ＋ 主詞 ＋ 動詞）",
        formula: "將 Wh- 問句放進 Do you know / Tell me... 後方時，消掉 do/does/did（動詞還原三單或過去式），be 動詞與助動詞移回主詞後面！if / whether = 是否。",
        maomaoTip: "貓貓筆記：不能寫 Do you know where IS the herb? ❌，一定要還原語序成 Do you know where the herb IS! ✅",
        exampleEn: "Nobody knows whether the white powder is safe or not.",
        exampleZh: "沒有人知道那盒白粉是否安全。"
      },
      {
        unit: "三段 U5–U6",
        topic: "關係代名詞 (who / which / that / whose) ＆ 介系詞片語後位修飾",
        formula: "人用 who/that；物用 which/that；所有格（後接名詞）用 whose；同時含「人＋物」或最高級／序數時用 that！穿著用 in，特徵配件用 with。",
        maomaoTip: "貓貓筆記：the girl IN a pink dress（穿粉紅衣）；the guard WITH a silver hairpin（配戴銀髮簪）！",
        exampleEn: "The girl who has cute freckles is a brilliant apothecary.",
        exampleZh: "臉上有著可愛雀斑的那名女孩是位天才藥師。"
      }
    ],
    vocab: [
      { word: "already", pos: "adv.", zh: "已經（常搭現在完成式肯定句）", exEn: "Maomao has already solved three mysteries this month.", exZh: "貓貓這個月已經破解三樁謎案了。" },
      { word: "whether", pos: "conj.", zh: "是否 (whether ... or not)", exEn: "Let me test whether this cold soup contains poison.", exZh: "讓我測試看看這碗冷湯是否含有毒藥。" },
      { word: "knowledge", pos: "n.", zh: "知識（不可數名詞）", exEn: "Medical knowledge is power in the inner palace.", exZh: "在後宮裡，醫學知識就是力量。" },
      { word: "stranger", pos: "n.", zh: "陌生人", exEn: "A stranger who wore a black coat left that box.", exZh: "一名穿著黑大衣的陌生人留下了那個盒子。" },
      { word: "appear", pos: "v.", zh: "出現；似乎（無被動語態！）", matchPattern: "appear(s|ed|ing)?", exEn: "Red spots appeared on the soldier's hands.", exZh: "士兵的手上出現了紅斑。" },
      { word: "proud", pos: "adj.", zh: "驕傲的；自豪的 (be proud of)", exEn: "Master Luomen is very proud of Maomao.", exZh: "羅門大夫以貓貓為榮。" }
    ],
    questions: [
      {
        id: "hl_b5_1", exam: 1, unitTag: "翰林 B5 一段・現在完成式 for",
        promptEn: "Master Luomen ______ medicine in the flower street for more than twenty years.",
        promptZh: "羅門大夫已經在花街行醫超過二十年了。",
        options: ["has practiced", "practiced", "is practicing", "practices"], answer: 0, vocabWord: "medicine",
        explain: "【翰林 B5 現在完成式】句尾有「for + 一段時間」，表從過去持續至今，必用現在完成式 has practiced！"
      },
      {
        id: "hl_b5_2", exam: 1, unitTag: "翰林 B5 一段・無被動語態陷阱",
        promptEn: "Wait! What ______ in the palace warehouse last night? Why is the door broken?",
        promptZh: "慢著！昨晚宮廷倉庫裡「發生」了什麼事？為什麼門壞了？",
        options: ["happened", "was happened", "has happened", "is happening"], answer: 0, vocabWord: "",
        explain: "【翰林 B5 段考必考陷阱】happen（發生）、appear（出現）是不及物動詞，絕無被動語態！配 last night 直接選 happened！"
      },
      {
        id: "hl_b5_3", exam: 2, unitTag: "翰林 B5 二段・間接問句語序",
        promptEn: "Could you tell Lord Jinshi where ______ the burnt silk ribbon?",
        promptZh: "妳能告訴壬氏大人妳是在哪裡找到那條燒焦絲帶的嗎？",
        options: ["you found", "did you find", "you find", "do you find"], answer: 0, vocabWord: "",
        explain: "【翰林 B5 間接問句】疑問句作受詞須還原為「疑問詞 (where) + 主詞 (you) + 動詞 (found)」，消掉助動詞 did！"
      },
      {
        id: "hl_b5_4", exam: 3, unitTag: "翰林 B5 三段・關代所有格",
        promptEn: "Maomao is helping a palace maid ______ younger brother fell ill yesterday.",
        promptZh: "貓貓正在幫助一名「她的弟弟」昨天生病的宮廷侍女。",
        options: ["whose", "who", "which", "whom"], answer: 0, vocabWord: "",
        explain: "【翰林 B5 關係代名詞】後方緊接名詞 younger brother（侍女的弟弟），表「…的」所有格關代必選 whose！"
      },
      {
        id: "hl_b5_5", exam: 3, unitTag: "翰林 B5 三段・人＋動物先行詞",
        promptEn: "Look at the official and his cute cat ______ are resting under the plum tree!",
        promptZh: "快看正在梅樹下休息的那位官員和他的可愛小貓！",
        options: ["that", "who", "which", "whom"], answer: 0, vocabWord: "",
        explain: "【翰林 B5 關代特殊規則】先行詞同時含「人＋動物／事物」時，who 與 which 皆不適用，必選 that！"
      },
      {
        id: "hl_b5_6", exam: 3, unitTag: "翰林 B5 三段・介系詞後位修飾",
        promptEn: "The graceful consort ______ a coral-pink dress is Lady Gyokuyou.",
        promptZh: "那位「身穿」珊瑚粉色華服的優雅妃子就是玉葉妃。",
        options: ["in", "with", "on", "by"], answer: 0, vocabWord: "",
        explain: "【翰林 B5 必考介系詞】修飾人「身穿衣服／顏色」用 in；配戴配件或身體特徵才用 with！"
      }
    ]
  },

  {
    bookId: "B6",
    shortName: "第六冊 (國三下・會考)",
    title: "翰林 B6：祭壇大典・會考滿分壓軸篇",
    subtitle: "過去完成式(had+Vpp)・對等連接詞(not only...but also / neither...nor)・too...to 與 enough to・附和句(so/neither)",
    bossReward: { exp: 260, silver: 200 },
    grammarScrolls: [
      {
        unit: "一段 U1–U2",
        topic: "對等連接詞組 (both...and / not only...but also / either...or / neither...nor)",
        formula: "both A and B 動詞永遠用複數；not only A but also B / either A or B / neither A nor B 動詞一律看靠近動詞的 B（就近原則）！",
        maomaoTip: "貓貓筆記：看離動詞最近的那個主詞決定單複數，別被前面一大串複數主詞騙了！",
        exampleEn: "Not only Xiaolan but also Maomao loves sweet cocoa snacks.",
        exampleZh: "不只小蘭，連貓貓也很喜歡甜可可點心。"
      },
      {
        unit: "二段 U3",
        topic: "程度副詞 (too + adj. + to V vs. adj. + enough + to V vs. so...that)",
        formula: "too...to V = 太…而不能…（自帶否定不加 not）；形容詞 + enough + to V（enough 放形容詞「後面」、名詞「前面」！）。",
        maomaoTip: "貓貓筆記：The soup is too hot to drink. = The soup is so hot that I cannot drink it.",
        exampleEn: "Maomao was smart enough to connect all four mysteries.",
        exampleZh: "貓貓聰明到足以將四樁謎案全部串聯起來。"
      },
      {
        unit: "三段 U4 & 會考",
        topic: "過去完成式 (had + Vpp) ＆ 肯定／否定附和句 (So / Neither)",
        formula: "「過去的過去」用 had + Vpp！前句肯定倒裝用 So + 助動詞/Be + 主詞；前句否定倒裝用 Neither + 助動詞/Be + 主詞！",
        maomaoTip: "貓貓筆記：Lady Gyokuyou didn't drink the cold soup, and NEITHER did Maomao.",
        exampleEn: "By the time Maomao arrived, the maids had already eaten all the snacks.",
        exampleZh: "在貓貓抵達之前，侍女們早就把點心全吃光了。"
      }
    ],
    vocab: [
      { word: "neither", pos: "conj./adv.", zh: "既不…也不… (neither...nor)；也不", exEn: "Neither gold nor silk can make Maomao as happy as ox bezoar!", exZh: "黃金和絲綢都無法像牛黃一樣讓貓貓開心！" },
      { word: "enough", pos: "adv./adj.", zh: "足夠地；足夠的", exEn: "The little baby isn't old enough to eat honey.", exZh: "小嬰兒年紀還不夠大，不能吃蜂蜜。" },
      { word: "connect", pos: "v.", zh: "連接；串聯", matchPattern: "connect(s|ed|ing)?", exEn: "Every small clue connects to the ritual accident.", exZh: "每條小線索都與祭典意外緊密相連。" },
      { word: "prevent", pos: "v.", zh: "預防；阻止 (prevent ... from V-ing)", matchPattern: "prevent(s|ed|ing)?", exEn: "Maomao's quick action prevented a terrible tragedy.", exZh: "貓貓迅速的行動阻止了一場可怕的悲劇。" },
      { word: "valuable", pos: "adj.", zh: "珍貴的；有價值的", exEn: "Experience is the most valuable lesson for an apothecary.", exZh: "對藥師而言，經驗是最珍貴的一課。" },
      { word: "succeed", pos: "v.", zh: "成功 (succeed in V-ing)", matchPattern: "succeed(s|ed|ing)?", exEn: "She finally succeeded in saving the royal leader!", exZh: "她最終成功救下了皇族主祭官！" }
    ],
    questions: [
      {
        id: "hl_b6_1", exam: 1, unitTag: "翰林 B6 一段・對等連接詞就近原則",
        promptEn: "Not only the palace guards but also Lord Jinshi ______ surprised at Maomao's deduction!",
        promptZh: "不只是宮廷侍衛們，就連壬氏大人也對貓貓的推理感到驚訝！",
        options: ["was", "were", "are", "have"], answer: 0, vocabWord: "surprised",
        explain: "【翰林 B6 就近原則】Not only A but also B 動詞看靠近它的 B (Lord Jinshi = 單數)，故選 was！"
      },
      {
        id: "hl_b6_2", exam: 2, unitTag: "翰林 B6 二段・enough 詞序",
        promptEn: "That tiny princess is only six months old. She is not ______ to eat sweet honey.",
        promptZh: "那位小公主才六個月大，她年紀還「不夠大」，不能吃甜蜂蜜。",
        options: ["old enough", "enough old", "too old", "so old"], answer: 0, vocabWord: "enough",
        explain: "【翰林 B6 詞序必考】enough 修飾形容詞 (old) 時必放形容詞後面：old enough to eat！"
      },
      {
        id: "hl_b6_3", exam: 3, unitTag: "翰林 B6 三段・過去完成式",
        promptEn: "By the time the doctor arrived at the room, Maomao ______ all the windows for fresh air.",
        promptZh: "在太醫抵達房間之前，貓貓早就已經把所有窗戶打開通風了。",
        options: ["had already opened", "has already opened", "will open", "opens"], answer: 0, vocabWord: "already",
        explain: "【翰林 B6 過去的過去】開窗發生在過去動作 arrived 之前，必用過去完成式 had already opened！"
      },
      {
        id: "hl_b6_4", exam: 3, unitTag: "翰林 B6 三段・否定附和句",
        promptEn: "Gaoshun didn't believe the ghost rumor, and ______ did Maomao.",
        promptZh: "高順不相信鬧鬼傳聞，貓貓「也不相信」。",
        options: ["neither", "so", "either", "too"], answer: 0, vocabWord: "neither",
        explain: "【翰林 B6 附和句】前句否定，倒裝「... + did + 主詞」必選 neither！"
      },
      {
        id: "hl_b6_5", exam: 2, unitTag: "翰林 B6 二段・too...to 轉換",
        promptEn: "The herbal medicine was so bitter that the official couldn't drink it. = It was ______ bitter for him ______ drink.",
        promptZh: "這碗草藥苦到官員喝不下去 ＝ 對他來說「太苦而無法」喝下去。",
        options: ["too ; to", "so ; that", "enough ; to", "very ; to"], answer: 0, vocabWord: "bitter",
        explain: "【翰林 B6 句型轉換】so + adj. + that + couldn't V ＝ too + adj. (+ for 人) + to V！"
      },
      {
        id: "hl_b6_6", exam: 3, unitTag: "翰林 B6 會考・分詞後位修飾",
        promptEn: "The medicine box ______ to Maomao by Lord Jinshi contained real ox bezoar!",
        promptZh: "由壬氏大人送給貓貓的那個藥盒裡，裝著貨真價實的牛黃！",
        options: ["given", "giving", "gave", "was given"], answer: 0, vocabWord: "medicine",
        explain: "【會考壓軸分詞】句中已有動詞 contained；藥盒是「被贈送 (which was given)」，省略後留過去分詞 given！"
      }
    ]
  }
];
