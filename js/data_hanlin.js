// ============================================================================
// 藥師少女的英語獨語 — 108課綱【翰林版】國中英語 B1～B6 同步教材專區
// 涵蓋：第一冊(七上) ～ 第六冊(九下) 各冊核心文法秘笈、必背單字片語與段考御前試煉
// ============================================================================

const HANLIN_BOOKS = [
  {
    bookId: "B1",
    shortName: "第一冊 (國一上)",
    title: "翰林 B1：初入後宮・基礎句構篇",
    subtitle: "Be動詞・代名詞所有格・名詞單複數・疑問詞・祈使句・位置介系詞・現在進行式",
    bossReward: { exp: 120, silver: 90 },
    grammarScrolls: [
      {
        unit: "Unit 1–2",
        topic: "Be 動詞 (am / is / are) 與人稱代名詞所有格",
        formula: "I am / You are / He, She, It is + 名詞或形容詞；所有格 (my / your / his / her / its) 後面必接名詞！",
        maomaoTip: "貓貓筆記：介紹身分最常用！例如：She is Lady Gyokuyou, and I am her food taster.（她是玉葉妃，而我是她的試毒侍女。）",
        exampleEn: "Is that tall man your boss? Yes, he is.",
        exampleZh: "那位高挑的男子是妳的上司嗎？是的，他是。"
      },
      {
        unit: "Unit 3–4",
        topic: "祈使句 (Don't / Let's) 與位置介系詞",
        formula: "肯定祈使句用「原形動詞」開頭；禁止警告用「Don't + 原V」；位置：in / on / under / next to / between / behind",
        maomaoTip: "貓貓筆記：看到毒香粉一定要大喊 Don't touch it!（別碰它！）另外請人幫忙加個 Please，就算對壬氏大人也要裝一下禮貌。",
        exampleEn: "Please be quiet. The baby princess is sleeping in the room.",
        exampleZh: "請安靜，小公主正在房間裡睡覺。"
      },
      {
        unit: "Unit 5–6",
        topic: "There is / There are 與現在進行式 (be + V-ing)",
        formula: "「某處有某物」一律用 There is (單數) / There are (複數)，絕對不能寫 There have！正在進行用 am/is/are + V-ing。",
        maomaoTip: "貓貓筆記：段考超愛設陷阱考 There have（大錯特錯❌）！要說藥櫃裡有三罐藥草，一定要說 There are three jars in the cabinet.",
        exampleEn: "Look! Xiaolan is eating sweet snacks under the plum tree.",
        exampleZh: "妳看！小蘭正在梅樹下吃甜點。"
      }
    ],
    vocab: [
      { word: "nurse", pos: "n.", zh: "護理師；醫護侍女", exEn: "My adoptive father is a great doctor, and I want to help him like a nurse.", exZh: "我的養父是位好大夫，我想像醫護人員一樣幫他。" },
      { word: "between", pos: "prep.", zh: "在…（兩者）之間", exEn: "The medicine shop is between the tea house and the garden.", exZh: "藥鋪位於茶樓與花園之間。" },
      { word: "behind", pos: "prep.", zh: "在…後面", exEn: "Gaoshun is standing quietly behind Lord Jinshi.", exZh: "高順安靜地站在壬氏大人身後。" },
      { word: "quiet", pos: "adj.", zh: "安靜的", exEn: "Please keep quiet in the library.", exZh: "在藏書閣裡請保持安靜。" },
      { word: "hungry", pos: "adj.", zh: "飢餓的", exEn: "Are you hungry? Here are two warm buns.", exZh: "妳餓了嗎？這裡有兩顆熱包子。" },
      { word: "together", pos: "adv.", zh: "一起", exEn: "Let's clean the Jade Pavilion together!", exZh: "我們一起打掃翡翠宮吧！" }
    ],
    questions: [
      {
        id: "hl_b1_1",
        unitTag: "翰林 B1・代名詞所有格",
        promptEn: "That handsome official is Lord Jinshi. Gaoshun is ______ assistant (隨從).",
        promptZh: "那位俊美的官員是壬氏大人，高順是「他的」隨從。",
        options: ["his", "he", "him", "he's"],
        answer: 0,
        vocabWord: "quiet",
        explain: "【翰林 B1 必考】後方有名詞 assistant（隨從），前面必須放「所有格 his（他的）」！he 是主格，him 是受格。"
      },
      {
        id: "hl_b1_2",
        unitTag: "翰林 B1・否定祈使句",
        promptEn: "______ open that red jar, Xiaolan! There are poisonous insects inside!",
        promptZh: "小蘭，千萬別打開那個紅罐子！裡面有毒蟲！",
        options: ["Don't", "Not", "Aren't", "Doesn't"],
        answer: 0,
        vocabWord: "careful",
        explain: "【翰林 B1 祈使句】否定祈使句一律以「Don't + 原形動詞 (open)」開頭，不論對誰說話都不用 Doesn't 喔！"
      },
      {
        id: "hl_b1_3",
        unitTag: "翰林 B1・位置介系詞",
        promptEn: "The Jade Pavilion is ______ the Crystal Pavilion and the Imperial Garden.",
        promptZh: "翡翠宮位於水晶宮「與」御花園之間。",
        options: ["between", "under", "into", "during"],
        answer: 0,
        vocabWord: "between",
        explain: "【翰林 B1 介系詞片語】between A and B = 在 A 與 B（兩者）之間，看到後方有 and 就秒選 between！"
      },
      {
        id: "hl_b1_4",
        unitTag: "翰林 B1・存在句型",
        promptEn: "______ any rare medicine in that wooden box?",
        promptZh: "那個木盒裡有任何珍稀藥物嗎？（注意 medicine 為不可數名詞）",
        options: ["Is there", "Are there", "Have there", "Do there"],
        answer: 0,
        vocabWord: "medicine",
        explain: "【翰林 B1 段考王牌陷阱】表達「某處有…」用 There is / There are；medicine（藥）不可數視為單數，疑問句倒裝成 Is there...?"
      },
      {
        id: "hl_b1_5",
        unitTag: "翰林 B1・現在進行式",
        promptEn: "Listen! Someone ______ softly outside the palace wall right now.",
        promptZh: "仔細聽！現在有人正在宮牆外輕聲唱歌。",
        options: ["is singing", "sing", "sings", "are singing"],
        answer: 0,
        vocabWord: "behind",
        explain: "【翰林 B1 現在進行式】開頭有 Listen! / Look! 且句尾有 right now，必用現在進行式；Someone 視為單數，故選 is singing！"
      },
      {
        id: "hl_b1_6",
        unitTag: "翰林 B1・疑問詞辨析",
        promptEn: "A: ______ silver hairpin is this on the floor?  B: Oh, it's Maomao's!",
        promptZh: "A：地板上這支是「誰的」銀髮簪？ B：喔，是貓貓的！",
        options: ["Whose", "Who's", "Who", "Where"],
        answer: 0,
        vocabWord: "together",
        explain: "【翰林 B1 疑問詞陷阱】回答是 Maomao's（貓貓的），問「誰的＋名詞 (silver hairpin)」要用所有格疑問詞 Whose（別選成 Who's = Who is 喔）！"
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
        unit: "Unit 1–2",
        topic: "一般動詞現在簡單式 ＆ 頻率副詞位置",
        formula: "主詞為 He/She/It 時動詞加 -s/-es，否定疑問靠 doesn't / Does（後面動詞打回原形！）。頻率副詞口訣：「Be 後、動前」！",
        maomaoTip: "貓貓筆記：Jinshi is always busy, and Maomao always checks the food.（is 後面放 always；一般動詞 checks 前面放 always！）",
        exampleEn: "Does Maomao like gold? No, she never cares about jewels.",
        exampleZh: "貓貓喜歡黃金嗎？不，她從不在乎珠寶。"
      },
      {
        unit: "Unit 3–4",
        topic: "可數 vs. 不可數名詞 (How many / How much)",
        formula: "How many + 複數可數名詞 (pills, bottles)；How much + 不可數名詞 (water, medicine, powder, money) 或問價錢！",
        maomaoTip: "貓貓筆記：藥粉 (powder)、蜂蜜 (honey)、茶水 (tea)、證據 (evidence) 都不能一顆顆數，全部用 How much！",
        exampleEn: "How much honey do we need? Just two spoons of honey.",
        exampleZh: "我們需要多少蜂蜜？只要兩湯匙蜂蜜。"
      },
      {
        unit: "Unit 5–6",
        topic: "時間介系詞 (at / on / in) 與過去式 Be 動詞 (was / were)",
        formula: "at + 幾點鐘 / night / noon；on + 星期幾 / 特定某一天 (on May 5, on a cold morning)；in + 月份 / 季節 / 年份。過去狀態用 was / were！",
        maomaoTip: "貓貓筆記：只要是「特定某一天的早午晚」（例如 on a snowy night 在一個下雪的夜晚），介系詞就要從 in 換成 on 喔！",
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
        id: "hl_b2_1",
        unitTag: "翰林 B2・第三人稱單數助動詞",
        promptEn: "Maomao ______ care about handsome men; she only loves rare herbs!",
        promptZh: "貓貓才不在乎美男子呢；她只愛珍稀藥草！",
        options: ["doesn't", "don't", "isn't", "aren't"],
        answer: 0,
        vocabWord: "seldom",
        explain: "【翰林 B2 一般動詞】care 是原形一般動詞，不可用 isn't；主詞 Maomao 是第三人稱單數，故選助動詞 doesn't！"
      },
      {
        id: "hl_b2_2",
        unitTag: "翰林 B2・頻率副詞位置",
        promptEn: "Lord Jinshi ______ late for morning meetings. He works very hard.",
        promptZh: "壬氏大人早朝開會從不遲到，他工作非常認真。",
        options: ["is never", "never is", "doesn't never", "never does"],
        answer: 0,
        vocabWord: "usually",
        explain: "【翰林 B2 黃金口訣】頻率副詞位置在「Be 動詞之後、一般動詞之前」！late 是形容詞，搭配 Be 動詞 is，故選 is never。"
      },
      {
        id: "hl_b2_3",
        unitTag: "翰林 B2・數量疑問詞",
        promptEn: "______ white powder do you see on the dressing table?",
        promptZh: "妳在梳妝台上看到「多少」白色香粉？",
        options: ["How much", "How many", "How often", "How old"],
        answer: 0,
        vocabWord: "spoon",
        explain: "【翰林 B2 可數與不可數】powder（粉末）是不可數名詞，詢問不可數名詞的數量一定要用 How much！"
      },
      {
        id: "hl_b2_4",
        unitTag: "翰林 B2・時間介系詞陷阱",
        promptEn: "The mysterious banquet accident happened ______ a cold winter evening.",
        promptZh: "那場神秘的宴會事件發生在「一個寒冷冬天的傍晚」。",
        options: ["on", "in", "at", "for"],
        answer: 0,
        vocabWord: "yesterday",
        explain: "【翰林 B2 段考必考】雖然單純「在傍晚」是 in the evening，但加上形容詞變成「特定某個寒冷冬夜 (a cold winter evening)」時，介系詞必須用 on！"
      },
      {
        id: "hl_b2_5",
        unitTag: "翰林 B2・過去式 Be 動詞",
        promptEn: "______ Lady Gyokuyou and her maids in the garden an hour ago?",
        promptZh: "一個小時前，玉葉妃和她的侍女們在花園裡嗎？",
        options: ["Were", "Was", "Are", "Did"],
        answer: 0,
        vocabWord: "thirsty",
        explain: "【翰林 B2 過去式】句尾有過去時間 an hour ago（一小時前），且主詞是「玉葉妃和侍女們（複數）」加上介系詞片語 in the garden（無一般動詞），故用 Were！"
      },
      {
        id: "hl_b2_6",
        unitTag: "翰林 B2・頻率問句",
        promptEn: "A: ______ do you clean the medicine shelves?  B: Twice a week.",
        promptZh: "A：妳「多久一次」清理藥櫃？ B：一週兩次。",
        options: ["How often", "How long", "How many times", "What time"],
        answer: 0,
        vocabWord: "expensive",
        explain: "【翰林 B2 疑問詞】回答是 Twice a week（一週兩次＝頻率），問「多久一次」必選 How often！（若問幾次才是 How many times）。"
      }
    ]
  },

  {
    bookId: "B3",
    shortName: "第三冊 (國二上)",
    title: "翰林 B3：園遊會風雲・時態與授與篇",
    subtitle: "過去簡單式・過去進行式(when/while)・授與動詞(to/for)・動名詞與不定詞・未來式・花費(take/spend/cost)",
    bossReward: { exp: 165, silver: 120 },
    grammarScrolls: [
      {
        unit: "Unit 1–2",
        topic: "過去簡單式 vs. 過去進行式 (when / while)",
        formula: "過去某刻持續進行的動作用 was/were + V-ing；短暫發生的瞬間動作用過去簡單式 (V-ed)！",
        maomaoTip: "貓貓筆記：While the dancers were dancing (持續), the maid changed the bowls (瞬間)！另外記得不規則過去式：drink -> drank, spit -> spat, find -> found！",
        exampleEn: "What were you doing when Lord Jinshi called your name?",
        exampleZh: "當壬氏大人叫妳名字的時候，妳正在做什麼？"
      },
      {
        unit: "Unit 3–4",
        topic: "授與動詞雙受格 (to vs. for) ＆ V-ing vs. to V",
        formula: "give / send / show / lend / teach + 物 + to + 人；buy / make / cook / get + 物 + for + 人！",
        maomaoTip: "貓貓筆記：壬氏送髮簪「給」貓貓是 gave a hairpin TO Maomao；貓貓做可可點心「給」小蘭吃是 made snacks FOR Xiaolan（需要花心思買或製作的用 for）！",
        exampleEn: "Master Luomen taught medical skills to Maomao.",
        exampleZh: "羅門大夫將醫術傳授給貓貓。"
      },
      {
        unit: "Unit 5–6",
        topic: "三大花費動詞 (spend / take / cost / pay) 與未來式",
        formula: "人 + spend + 時間/金錢 + V-ing / on N.；It takes + 人 + 時間 + to V；物 + cost + 人 + 金錢！",
        maomaoTip: "貓貓筆記：這題在翰林國二上第三次段考必出！主詞是「人」配 spend + V-ing；主詞是「It / 事」配 takes + to V，絕對不會錯！",
        exampleEn: "Maomao spent three hours drying wild herbs in the sun.",
        exampleZh: "貓貓花了三小時在陽光下曬乾野生藥草。"
      }
    ],
    vocab: [
      { word: "medicine", pos: "n.", zh: "藥；醫學 (take medicine 吃藥)", exEn: "Remember to take the medicine three times a day.", exZh: "記得一天吃三次藥！（吃藥動詞用 take，不用 eat！）" },
      { word: "weather", pos: "n.", zh: "天氣（不可數）", exEn: "What was the weather like during the winter banquet?", exZh: "冬日園遊會期間的天氣如何？" },
      { word: "gift", pos: "n.", zh: "禮物；天賦", exEn: "Jinshi bought an expensive gift for the consort.", exZh: "壬氏買了一份昂貴的禮物給娘娘。" },
      { word: "practice", pos: "v./n.", zh: "練習 (+ V-ing)", exEn: "Xiaolan practices writing words every night.", exZh: "小蘭每天晚上練習寫字。" },
      { word: "decide", pos: "v.", zh: "決定 (+ to V)", exEn: "Maomao decided to write a secret warning note.", exZh: "貓貓決定寫一封秘密警告字條。" },
      { word: "spend", pos: "v.", zh: "花費時間或金錢 (過去式 spent)", exEn: "She spent all her silver on rare poison books!", exZh: "她把所有賞銀都花在罕見毒物書籍上了！" }
    ],
    questions: [
      {
        id: "hl_b3_1",
        unitTag: "翰林 B3・授與動詞介系詞",
        promptEn: "Maomao cooked warm ginger soup ______ Lady Gyokuyou on a snowy night.",
        promptZh: "在下雪的夜晚，貓貓煮了熱騰騰的薑湯給玉葉妃。",
        options: ["for", "to", "with", "of"],
        answer: 0,
        vocabWord: "gift",
        explain: "【翰林 B3 授與動詞必考】buy / make / cook / get 這組「買與製作」的授與動詞，把物品放前面時介系詞要用 for（cook + 物 + for + 人）！"
      },
      {
        id: "hl_b3_2",
        unitTag: "翰林 B3・不定詞 vs 動名詞",
        promptEn: "Xiaolan kept ______ new characters until midnight because she wanted to read books.",
        promptZh: "小蘭一直持續練習寫新字直到午夜，因為她想要看懂書。",
        options: ["practicing", "to practice", "practiced", "practices"],
        answer: 0,
        vocabWord: "practice",
        explain: "【翰林 B3 動詞搭配】keep / enjoy / practice / finish / mind 後方一律接「動名詞 V-ing (practicing)」！"
      },
      {
        id: "hl_b3_3",
        unitTag: "翰林 B3・花費動詞辨析",
        promptEn: "Maomao ______ the whole afternoon looking for wild mugwort by the wall.",
        promptZh: "貓貓花了整個下午在城牆邊尋找野生艾草。",
        options: ["spent", "took", "cost", "paid"],
        answer: 0,
        vocabWord: "spend",
        explain: "【翰林 B3 段考大魔王】主詞是「人 (Maomao)」，且後方接「時間 + V-ing (looking for)」，唯一正解是 spend 的過去式 spent！"
      },
      {
        id: "hl_b3_4",
        unitTag: "翰林 B3・天氣問句",
        promptEn: "A: ______ was the weather like last night?  B: It was snowy and freezing!",
        promptZh: "A：昨晚天氣如何？ B：下著雪而且凍極了！",
        options: ["What", "How", "Which", "Where"],
        answer: 0,
        vocabWord: "weather",
        explain: "【翰林 B3 第一課必考陷阱】句尾有介系詞 like（像什麼樣子）時，開頭一定要用 What！（How was the weather? = What was the weather like?）"
      },
      {
        id: "hl_b3_5",
        unitTag: "翰林 B3・吃藥固定搭配",
        promptEn: "Did the sick official ______ the bitter medicine after breakfast?",
        promptZh: "那位生病的官員早餐後有「吃藥」嗎？",
        options: ["take", "took", "eat", "ate"],
        answer: 0,
        vocabWord: "medicine",
        explain: "【翰林 B3 雙重考點】1. 英文「吃藥」慣用動詞 take medicine（不用 eat！）；2. 句首有助動詞 Did，後方動詞必須還原為原形 take！"
      },
      {
        id: "hl_b3_6",
        unitTag: "翰林 B3・未來式與時間副詞子句",
        promptEn: "When Master Luomen ______ back tomorrow, Maomao will show him this herb.",
        promptZh: "當羅門大夫明天回來時，貓貓會把這株藥草拿給他看。",
        options: ["comes", "will come", "came", "is coming"],
        answer: 0,
        vocabWord: "decide",
        explain: "【翰林 B3 未來式必考】when / before / after / if 引導「時間或條件副詞子句」指未來時，必須用「現在簡單式 (comes) 代替未來式」！"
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
        unit: "Unit 1–2",
        topic: "形容詞／副詞的比較級 (-er / more) 與最高級 (the -est / the most)",
        formula: "兩者比較用 A is 比較級 than B（可用 much / even / a lot 修飾比較級，不可用 very！）；三者以上用 the + 最高級 + of all / in + 單數範圍。",
        maomaoTip: "貓貓筆記：To Maomao, ox bezoar is MUCH more valuable than gold!（修飾比較級要用 much / even，千萬不能寫 very more valuable ❌！）",
        exampleEn: "Maomao is the smartest apothecary in the whole palace.",
        exampleZh: "貓貓是整座皇宮裡最聰明的藥師。"
      },
      {
        unit: "Unit 3–4",
        topic: "感官動詞 (see / hear / watch / feel) ＋ 使役動詞 (make / have / let)",
        formula: "感官動詞 + 受詞 + 原V（看到全貌）或 V-ing（正在進行）；使役動詞 make / have / let + 受詞 + 原形動詞！（注意 help + 受詞 + (to) V；ask/tell/want + 受詞 + to V）",
        maomaoTip: "貓貓筆記：段考最愛把 make（使役：接原V）跟 ask / tell / want（一般動詞：接 to V）混在一起考！Jinshi made Maomao taste the soup!（taste 不加 to！）",
        exampleEn: "Gaoshun saw a white figure dancing on the high wall.",
        exampleZh: "高順看見一道白衣身影正在高牆上跳舞。"
      },
      {
        unit: "Unit 5–6",
        topic: "不定代名詞 (One / Some / All / Both of...) ＆ 附加問句",
        formula: "One of the + 複數名詞 + 單數動詞！（其中之一是單數！）Both of + 複數 + 複數動詞。附加問句：「前肯後否、前否後肯」。",
        maomaoTip: "貓貓筆記：One of the maids IS sick.（侍女們的「其中一位」生病了，真正主詞是 One，所以動詞一定要用單數 is / was！）",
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
        id: "hl_b4_1",
        unitTag: "翰林 B4・比較級修飾語",
        promptEn: "Ox bezoar is ______ more expensive than ginger in the medicine market.",
        promptZh: "在藥材市場裡，牛黃比生薑昂貴「得多」了。",
        options: ["much", "very", "so", "too"],
        answer: 0,
        vocabWord: "expensive",
        explain: "【翰林 B4 段考必考】修飾「比較級 (more expensive)」表示「…得多」，必須用 much / even / a lot / far，絕對不能用 very / so / too！"
      },
      {
        id: "hl_b4_2",
        unitTag: "翰林 B4・使役動詞必考",
        promptEn: "Lord Jinshi made Maomao ______ why the silver spoon turned black.",
        promptZh: "壬氏大人要貓貓解釋為什麼銀湯匙變黑了。",
        options: ["explain", "to explain", "explaining", "explained"],
        answer: 0,
        vocabWord: "explain",
        explain: "【翰林 B4 使役動詞】make / have / let + 受詞 (Maomao) +「原形動詞 (explain)」，千萬不能加 to！"
      },
      {
        id: "hl_b4_3",
        unitTag: "翰林 B4・感官動詞動作",
        promptEn: "During the night patrol, the guards saw a woman in white ______ on the wall.",
        promptZh: "夜巡期間，侍衛們親眼看見一名白衣女子正在宮牆上跳舞。",
        options: ["dancing", "to dance", "danced", "dances"],
        answer: 0,
        vocabWord: "voice",
        explain: "【翰林 B4 感官動詞】see / watch / hear / notice + 受詞 +「原形動詞」或「現在分詞 V-ing（強調正在進行）」，絕對不能接 to V！"
      },
      {
        id: "hl_b4_4",
        unitTag: "翰林 B4・不定代名詞單複數",
        promptEn: "One of the palace artisans ______ poisoned by the toxic metal cup yesterday.",
        promptZh: "昨天宮廷工匠中的「其中一人」因有毒的金屬杯而中毒了。",
        options: ["was", "were", "are", "have"],
        answer: 0,
        vocabWord: "carefully",
        explain: "【翰林 B4 超高頻陷阱】One of the + 複數名詞 (artisans)，真正的主詞是句首的 One（單數！），且時間為 yesterday，故選單數 was！"
      },
      {
        id: "hl_b4_5",
        unitTag: "翰林 B4・連接詞 although",
        promptEn: "Although the herbal soup smelled terrible, ______ it cured the maid's fever quickly.",
        promptZh: "雖然那碗藥草湯聞起來很可怕，但它很快就治好了侍女的高燒。",
        options: ["× (不填詞)", "but", "so", "yet"],
        answer: 0,
        vocabWord: "although",
        explain: "【翰林 B4 連接詞鐵律】英文中 Although / Though（雖然）與 but（但是）不可同時出現在同一個句子裡（就跟 because 不配 so 一樣），因此空格不填詞！"
      },
      {
        id: "hl_b4_6",
        unitTag: "翰林 B4・附加問句",
        promptEn: "Maomao seldom wears expensive jewelry at work, ______?",
        promptZh: "貓貓工作時很少配戴昂貴珠寶，對吧？（注意 seldom 喔！）",
        options: ["does she", "doesn't she", "is she", "isn't she"],
        answer: 0,
        vocabWord: "himself",
        explain: "【翰林 B4 段考殺手題】seldom / never / hardly 本身帶有「否定」含義（前否後肯！），且 wears 是一般動詞現在式，故附加問句要用肯定 does she！"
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
        unit: "Unit 1–2",
        topic: "現在完成式 (have/has + Vpp) ＆ 被動語態 (be + Vpp)",
        formula: "for + 一段時間 (for three days)；since + 過去時間點或過去式子句 (since she came here)。被動語態隨時間變換 Be 動詞：was/were + Vpp、will be + Vpp、has been + Vpp！",
        maomaoTip: "貓貓筆記：注意 has gone to（已經去了還沒回來）跟 has been to（曾經去過已經回來了）的差別！貓貓人現在在翡翠宮，只能說 She has BEEN to the flower street.",
        exampleEn: "The secret prescription was written by Master Luomen.",
        exampleZh: "這張秘密處方是由羅門大夫所寫下的。"
      },
      {
        unit: "Unit 3–4",
        topic: "間接問句（名詞子句：疑問詞 ＋ 主詞 ＋ 動詞）",
        formula: "把 Wh- 問句放進 Do you know / Tell me... 後面時，助動詞 do/does/did 要消掉（動詞記得變回三單或過去式！），be 動詞與助動詞要移回主詞後面！if / whether = 是否。",
        maomaoTip: "貓貓筆記：段考必考語序還原！不能寫 Do you know where IS the herb? ❌，一定要改成 Do you know where the herb IS! ✅",
        exampleEn: "Nobody knows whether the white powder is safe or not.",
        exampleZh: "沒有人知道那盒白粉是否安全。"
      },
      {
        unit: "Unit 5–6",
        topic: "關係代名詞 (who / which / that / whose) ＆ 介系詞片語後位修飾",
        formula: "先行詞是「人」用 who / that；是「物」用 which / that；表「某人的／某物的（後接名詞）」用 whose；若先行詞同時有「人＋物」或最高級、序數時，優先用 that！",
        maomaoTip: "貓貓筆記：穿藍衣服的女孩 = the girl IN blue；戴銀髮簪的侍衛 = the guard WITH a silver hairpin（穿著配件用 in，身體特徵或手持配件用 with）！",
        exampleEn: "The girl who has cute freckles is a brilliant apothecary.",
        exampleZh: "臉上有著可愛雀斑的那名女孩是位天才藥師。"
      }
    ],
    vocab: [
      { word: "already", pos: "adv.", zh: "已經（常搭配現在完成式肯定句）", exEn: "Maomao has already solved three mysteries this month.", exZh: "貓貓這個月已經破解三樁謎案了。" },
      { word: "whether", pos: "conj.", zh: "是否 (whether ... or not)", exEn: "Let me test whether this cold soup contains poison.", exZh: "讓我測試看看這碗冷湯是否含有毒藥。" },
      { word: "knowledge", pos: "n.", zh: "知識（不可數名詞）", exEn: "Medical knowledge is power in the inner palace.", exZh: "在後宮裡，醫學知識就是力量。" },
      { word: "stranger", pos: "n.", zh: "陌生人", exEn: "A stranger who wore a black coat left that box.", exZh: "一名穿著黑大衣的陌生人留下了那個盒子。" },
      { word: "appear", pos: "v.", zh: "出現；似乎（無被動語態！）", exEn: "Red spots appeared on the soldier's hands.", exZh: "士兵的手上出現了紅斑。（注意 appear / happen 不可用被動！）" },
      { word: "proud", pos: "adj.", zh: "驕傲的；自豪的 (be proud of)", exEn: "Master Luomen is very proud of Maomao.", exZh: "羅門大夫以貓貓為榮。" }
    ],
    questions: [
      {
        id: "hl_b5_1",
        unitTag: "翰林 B5・現在完成式 since/for",
        promptEn: "Master Luomen ______ medicine in the flower street for more than twenty years.",
        promptZh: "羅門大夫已經在花街行醫超過二十年了。",
        options: ["has practiced", "practiced", "is practicing", "practices"],
        answer: 0,
        vocabWord: "already",
        explain: "【翰林 B5 現在完成式】句尾有「for + 一段時間 (for more than twenty years)」，表示從過去持續到現在，必用現在完成式 has practiced！"
      },
      {
        id: "hl_b5_2",
        unitTag: "翰林 B5・被動語態陷阱",
        promptEn: "Wait! What ______ in the palace warehouse last night? Why is the door broken?",
        promptZh: "慢著！昨晚宮廷倉庫裡「發生」了什麼事？為什麼門壞了？",
        options: ["happened", "was happened", "has happened", "is happening"],
        answer: 0,
        vocabWord: "appear",
        explain: "【翰林 B5 段考必考陷阱】happen（發生）、appear（出現）、belong to（屬於）是不及物動詞，「絕對沒有被動語態」！配合 last night 直接選 happened！"
      },
      {
        id: "hl_b5_3",
        unitTag: "翰林 B5・間接問句語序",
        promptEn: "Could you tell Lord Jinshi where ______ the burnt silk ribbon?",
        promptZh: "妳能告訴壬氏大人妳是在哪裡找到那條燒焦絲帶的嗎？",
        options: ["you found", "did you find", "you find", "do you find"],
        answer: 0,
        vocabWord: "whether",
        explain: "【翰林 B5 間接問句必考】疑問句放入 Could you tell... 後方作受詞時，必須改為「疑問詞 (where) + 主詞 (you) + 動詞 (found)」，助動詞 did 要消掉並把 find 改為過去式 found！"
      },
      {
        id: "hl_b5_4",
        unitTag: "翰林 B5・關係代名詞所有格",
        promptEn: "Maomao is helping a palace maid ______ younger brother fell ill yesterday.",
        promptZh: "貓貓正在幫助一名「她的弟弟」昨天生病的宮廷侍女。",
        options: ["whose", "who", "which", "whom"],
        answer: 0,
        vocabWord: "stranger",
        explain: "【翰林 B5 關係代名詞】空格前方是 maid（侍女），後方緊接名詞 younger brother（侍女的弟弟），表「…的」所有格關係代名詞必選 whose！"
      },
      {
        id: "hl_b5_5",
        unitTag: "翰林 B5・人＋物先行詞關代",
        promptEn: "Look at the official and his cute cat ______ are resting under the plum tree!",
        promptZh: "快看正在梅樹下休息的那位官員和他的可愛小貓！",
        options: ["that", "who", "which", "whom"],
        answer: 0,
        vocabWord: "proud",
        explain: "【翰林 B5 關代特殊規則】當先行詞同時包含「人＋動物／事物 (the official and his cute cat)」時，who 與 which 都不適用，必須選萬用關係代名詞 that！"
      },
      {
        id: "hl_b5_6",
        unitTag: "翰林 B5・介系詞片語後位修飾",
        promptEn: "The graceful consort ______ a coral-pink dress is Lady Gyokuyou.",
        promptZh: "那位「身穿」珊瑚粉色華服的優雅妃子就是玉葉妃。",
        options: ["in", "with", "on", "by"],
        answer: 0,
        vocabWord: "knowledge",
        explain: "【翰林 B5 必考介系詞】修飾人「身穿某種衣服或顏色」一律用介系詞 in（in a pink dress）；若是配戴眼鏡、髮簪或留長髮才用 with！"
      }
    ]
  },

  {
    bookId: "B6",
    shortName: "第六冊 (國三下・會考總複習)",
    title: "翰林 B6：祭壇大典・會考滿分壓軸篇",
    subtitle: "過去完成式(had+Vpp)・對等連接詞(not only...but also / neither...nor)・too...to 與 enough to・附和句(so/neither)",
    bossReward: { exp: 260, silver: 200 },
    grammarScrolls: [
      {
        unit: "Unit 1–2",
        topic: "對等連接詞組 (both...and / not only...but also / either...or / neither...nor)",
        formula: "both A and B 動詞永遠用「複數」；其餘三組（not only A but also B / either A or B / neither A nor B）動詞一律「看靠近動詞的 B（就近原則）」！",
        maomaoTip: "貓貓筆記：Neither gold nor jewels ARE attractive to Maomao, but Neither jewels nor gold IS attractive to her! 看離動詞最近的那個字決定單複數！",
        exampleEn: "Not only Xiaolan but also Maomao loves sweet cocoa snacks.",
        exampleZh: "不只小蘭，連貓貓也很喜歡甜可可點心。"
      },
      {
        unit: "Unit 3",
        topic: "程度副詞 (too + adj. + to V vs. adj. + enough + to V vs. so + adj. + that...)",
        formula: "too...to V = 太…而不能…（本身自帶否定，後面不可再加 not！）；形容詞 + enough + to V = 夠…可以…（注意 enough 放在形容詞「後面」、名詞「前面」！）",
        maomaoTip: "貓貓筆記：The soup is too hot to drink. = The soup is so hot that I CANNOT drink it. 兩個句型互換是會考常客！",
        exampleEn: "Maomao was smart enough to connect all four mysteries.",
        exampleZh: "貓貓聰明到足以將四樁謎案全部串聯起來。"
      },
      {
        unit: "Unit 4 & 會考統整",
        topic: "過去完成式 (had + Vpp) ＆ 肯定／否定附和句 (So / Neither)",
        formula: "「過去某動作發生之前」就已經先發生的事（過去的過去）用 had + Vpp！附和句：前句肯定用「So + 助動詞/Be + 主詞」；前句否定用「Neither + 助動詞/Be + 主詞」！",
        maomaoTip: "貓貓筆記：當貓貓趕到廚房時，侍女們「早就已經吃光」點心了：When Maomao arrived, the maids HAD ALREADY EATEN all the snacks!",
        exampleEn: "Lady Gyokuyou didn't drink the cold soup, and neither did Maomao.",
        exampleZh: "玉葉妃沒有喝下那碗冷湯，貓貓也沒有。"
      }
    ],
    vocab: [
      { word: "neither", pos: "conj./adv.", zh: "既不…也不… (neither...nor)；也不", exEn: "Neither gold nor silk can make Maomao as happy as ox bezoar!", exZh: "黃金和絲綢都無法像牛黃一樣讓貓貓開心！" },
      { word: "enough", pos: "adv./adj.", zh: "足夠地；足夠的", exEn: "The little baby isn't old enough to eat honey.", exZh: "小嬰兒年紀還不夠大，不能吃蜂蜜。" },
      { word: "connect", pos: "v.", zh: "連接；串聯", exEn: "Every small clue connects to the ritual accident.", exZh: "每條小線索都與祭典意外緊密相連。" },
      { word: "prevent", pos: "v.", zh: "預防；阻止 (prevent ... from V-ing)", exEn: "Maomao's quick action prevented a terrible tragedy.", exZh: "貓貓迅速的行動阻止了一場可怕的悲劇。" },
      { word: "valuable", pos: "adj.", zh: "珍貴的；有價值的", exEn: "Experience is the most valuable lesson for an apothecary.", exZh: "對藥師而言，經驗是最珍貴的一課。" },
      { word: "succeed", pos: "v.", zh: "成功 (succeed in V-ing)", exEn: "She finally succeeded in saving the royal leader!", exZh: "她最終成功救下了皇族主祭官！" }
    ],
    questions: [
      {
        id: "hl_b6_1",
        unitTag: "翰林 B6・對等連接詞就近原則",
        promptEn: "Not only the palace guards but also Lord Jinshi ______ surprised at Maomao's deduction!",
        promptZh: "不只是宮廷侍衛們，就連壬氏大人也對貓貓的推理感到驚訝！",
        options: ["was", "were", "are", "have"],
        answer: 0,
        vocabWord: "connect",
        explain: "【翰林 B6 必考就近原則】Not only A but also B 當主詞時，動詞單複數要看「靠近動詞的 B (Lord Jinshi = 單數)」，故選單數 was！"
      },
      {
        id: "hl_b6_2",
        unitTag: "翰林 B6・too...to 與 enough to",
        promptEn: "That tiny princess is only six months old. She is not ______ to eat sweet honey.",
        promptZh: "那位小公主才六個月大，她年紀還「不夠大」，不能吃甜蜂蜜。",
        options: ["old enough", "enough old", "too old", "so old"],
        answer: 0,
        vocabWord: "enough",
        explain: "【翰林 B6 詞序必考】enough 修飾形容詞 (old) 時，一定要放在形容詞「後面」：形容詞 + enough + to V (old enough to eat)！"
      },
      {
        id: "hl_b6_3",
        unitTag: "翰林 B6・過去完成式",
        promptEn: "By the time the doctor arrived at the room, Maomao ______ all the windows for fresh air.",
        promptZh: "在太醫抵達房間之前，貓貓早就已經把所有窗戶打開通風了。",
        options: ["had already opened", "has already opened", "will open", "opens"],
        answer: 0,
        vocabWord: "prevent",
        explain: "【翰林 B6 過去的過去】太醫抵達 (arrived) 是過去式，貓貓開窗發生在「太醫抵達之前」，比過去更早的動作用「過去完成式 had + Vpp」！"
      },
      {
        id: "hl_b6_4",
        unitTag: "翰林 B6・否定附和句",
        promptEn: "Gaoshun didn't believe the ghost rumor, and ______ did Maomao.",
        promptZh: "高順不相信鬧鬼傳聞，貓貓「也不相信」。",
        options: ["neither", "so", "either", "too"],
        answer: 0,
        vocabWord: "neither",
        explain: "【翰林 B6 附和句】前句為否定 (didn't believe)，後方倒裝「... + did + 主詞 (Maomao)」時，必用 neither！（若不倒裝放在句尾才是 Maomao didn't, either.）"
      },
      {
        id: "hl_b6_5",
        unitTag: "翰林 B6・too...to 語意理解",
        promptEn: "The herbal medicine was so bitter that the official couldn't drink it. = It was ______ bitter for him ______ drink.",
        promptZh: "這碗草藥苦到官員喝不下去 ＝ 對他來說「太苦而無法」喝下去。",
        options: ["too ; to", "so ; that", "enough ; to", "very ; to"],
        answer: 0,
        vocabWord: "valuable",
        explain: "【翰林 B6 句型轉換】so + adj. + that + 主詞 + can't/couldn't V ＝ too + adj. (+ for 人) + to V（太…以致於不能…）！"
      },
      {
        id: "hl_b6_6",
        unitTag: "翰林 B6・會考綜合分詞後位修飾",
        promptEn: "The medicine box ______ to Maomao by Lord Jinshi contained real ox bezoar!",
        promptZh: "由壬氏大人送給貓貓的那個藥盒裡，裝著貨真價實的牛黃！",
        options: ["given", "giving", "gave", "was given"],
        answer: 0,
        vocabWord: "succeed",
        explain: "【翰林 B6 會考壓軸分詞片語】本句已有真正動詞 contained！前方修飾名詞 The medicine box（藥盒是「被贈送」的，原為 which was given），省略關代與 be 動詞後留下過去分詞 given！"
      }
    ]
  }
];
