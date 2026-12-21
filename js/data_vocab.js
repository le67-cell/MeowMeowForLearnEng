// ============================================================================
// 藥師少女的英語獨語 — 國中 1200–2000 核心單字庫 & 百草無盡修練題庫 (強化 B1/B3 版)
// 對齊 108 課綱 (重點補強 國一上 B1 / 國二上 B3，並涵蓋全六冊會考高頻詞)
// ============================================================================

const VOCAB_DICTIONARY = [
  // --- 國一基礎 (Grade 7 / B1–B2) ---
  { id: "v01", word: "medicine", pos: "n.", zh: "藥物；醫學", grade: 7, book: "B1", category: "醫療藥草", exampleEn: "Maomao makes bitter medicine from wild plants.", exampleZh: "貓貓用野生植物製作苦口的藥物。" },
  { id: "v02", word: "healthy", pos: "adj.", zh: "健康的", grade: 7, book: "B1", category: "醫療藥草", exampleEn: "Fresh vegetables and warm tea keep the consort healthy.", exampleZh: "新鮮蔬菜和熱茶讓娘娘保持健康。" },
  { id: "v03", word: "stomach", pos: "n.", zh: "胃；肚子", grade: 7, book: "B1", category: "醫療藥草", exampleEn: "The official had a bad stomach pain after dinner.", exampleZh: "那位官員晚餐後肚子劇痛。" },
  { id: "v04", word: "headache", pos: "n.", zh: "頭痛", grade: 7, book: "B1", category: "醫療藥草", exampleEn: "Sweet mint tea can help with a bad headache.", exampleZh: "甜薄荷茶有助於緩解劇烈頭痛。" },
  { id: "v05", word: "fever", pos: "n.", zh: "發燒", grade: 7, book: "B1", category: "醫療藥草", exampleEn: "The young princess has a high fever tonight.", exampleZh: "小公主今晚發高燒。" },
  { id: "v06", word: "dangerous", pos: "adj.", zh: "危險的", grade: 7, book: "B1", category: "懸疑辦案", exampleEn: "That white face powder is very dangerous!", exampleZh: "那種白色香粉非常危險！" },
  { id: "v07", word: "careful", pos: "adj.", zh: "小心的；仔細的", grade: 7, book: "B1", category: "懸疑辦案", exampleEn: "Be careful when you touch unknown flowers.", exampleZh: "觸碰未知花朵時要小心。" },
  { id: "v08", word: "kitchen", pos: "n.", zh: "廚房", grade: 7, book: "B1", category: "宮廷日常", exampleEn: "Maomao found burnt bowls in the palace kitchen.", exampleZh: "貓貓在宮廷廚房裡發現了燒焦的碗。" },
  { id: "v09", word: "garden", pos: "n.", zh: "花園；藥圃", grade: 7, book: "B1", category: "宮廷日常", exampleEn: "She grows rare plants behind the Jade Garden.", exampleZh: "她在翡翠宮花園後方種植珍稀植物。" },
  { id: "v10", word: "sweet", pos: "adj.", zh: "甜的；貼心的", grade: 7, book: "B1", category: "宮廷日常", exampleEn: "This chocolate-like snack tastes sweet and rich.", exampleZh: "這道像巧克力一樣的點心嚐起來香甜濃郁。" },
  { id: "v11", word: "bitter", pos: "adj.", zh: "苦的", grade: 7, book: "B2", category: "醫療藥草", exampleEn: "Good medicine often tastes bitter.", exampleZh: "良藥通常苦口。" },
  { id: "v12", word: "bottle", pos: "n.", zh: "瓶子", grade: 7, book: "B2", category: "醫療藥草", exampleEn: "Never drink from the blue glass bottle.", exampleZh: "千萬別喝那個藍色玻璃瓶裡的東西。" },
  { id: "v13", word: "secret", pos: "n./adj.", zh: "秘密（的）", grade: 7, book: "B1", category: "懸疑辦案", exampleEn: "Maomao wrote a secret note on the cloth.", exampleZh: "貓貓在布條上寫了一封秘密字條。" },
  { id: "v14", word: "strange", pos: "adj.", zh: "奇怪的；陌生的", grade: 7, book: "B2", category: "懸疑辦案", exampleEn: "There is a strange smell in the cold soup.", exampleZh: "這碗冷湯裡有一股奇怪的氣味。" },
  { id: "v15", word: "worry", pos: "v./n.", zh: "擔心；煩惱", grade: 7, book: "B1", category: "宮廷日常", exampleEn: "Don't worry! It is just sleeping powder.", exampleZh: "別擔心！那只是助眠粉而已。" },
  { id: "v16", word: "snack", pos: "n.", zh: "點心；零食", grade: 7, book: "B1", category: "宮廷日常", matchPattern: "snacks?", exampleEn: "Xiaolan loves sharing palace stories and sweet snacks.", exampleZh: "小蘭最喜歡一邊分享宮中八卦一邊吃甜食。" },
  // 補強國一 B1 高頻課本單字
  { id: "v49", word: "bedroom", pos: "n.", zh: "臥室；寢宮", grade: 7, book: "B1", category: "宮廷日常", exampleEn: "The white powder box is on the desk in her bedroom.", exampleZh: "那盒白香粉就在她臥室的書桌上。" },
  { id: "v50", word: "bathroom", pos: "n.", zh: "浴室；洗手間", grade: 7, book: "B1", category: "宮廷日常", exampleEn: "Please wash the herbal bowls in the bathroom.", exampleZh: "請在洗手間裡把藥碗洗乾淨。" },
  { id: "v51", word: "favorite", pos: "adj./n.", zh: "最喜愛的（事物）", grade: 7, book: "B1", category: "宮廷日常", exampleEn: "Ox bezoar is Maomao's favorite medicine in the world!", exampleZh: "牛黃是貓貓全世界最喜愛的藥材！" },
  { id: "v52", word: "cousin", pos: "n.", zh: "堂／表兄弟姊妹", grade: 7, book: "B1", category: "宮廷日常", exampleEn: "That young guard is Xiaolan's cousin from the village.", exampleZh: "那名年輕侍衛是小蘭來自鄉下的表哥。" },
  { id: "v53", word: "weekend", pos: "n.", zh: "週末", grade: 7, book: "B1", category: "宮廷日常", exampleEn: "Maomao visits her father's shop on the weekend.", exampleZh: "貓貓在週末時會去探望養父的藥鋪。" },
  { id: "v54", word: "different", pos: "adj.", zh: "不同的", grade: 7, book: "B1", category: "懸疑辦案", exampleEn: "These two white powders have very different smells.", exampleZh: "這兩種白色粉末有著截然不同的氣味。" },
  { id: "v55", word: "special", pos: "adj.", zh: "特別的；專門的", grade: 7, book: "B1", category: "醫療藥草", exampleEn: "This tea uses a special herb from the southern mountains.", exampleZh: "這壺茶使用了來自南方山區的特別藥草。" },
  { id: "v56", word: "busy", pos: "adj.", zh: "忙碌的", grade: 7, book: "B1", category: "宮廷日常", exampleEn: "Lord Jinshi is always busy with palace reports.", exampleZh: "壬氏大人總是忙著處理宮廷公文。" },

  // --- 國二進階 (Grade 8 / B3–B4) ---
  { id: "v17", word: "poison", pos: "n./v.", zh: "毒藥；下毒", grade: 8, book: "B3", category: "醫療藥草", exampleEn: "Maomao's eyes shine whenever she sees rare poison!", exampleZh: "每當貓貓看見罕見毒藥時，眼睛就會發亮！" },
  { id: "v18", word: "powder", pos: "n.", zh: "粉末；香粉", grade: 8, book: "B3", category: "醫療藥草", exampleEn: "White lead powder made the baby terribly sick.", exampleZh: "含鉛的白香粉讓嬰兒病得很重。" },
  { id: "v19", word: "symptom", pos: "n.", zh: "症狀", grade: 8, book: "B3", category: "醫療藥草", matchPattern: "symptoms?", exampleEn: "Weak arms and pale lips are clear symptoms.", exampleZh: "手臂無力與嘴唇蒼白是明顯的症狀。" },
  { id: "v20", word: "smell", pos: "v./n.", zh: "聞起來；氣味", grade: 8, book: "B4", category: "會考動詞與形容詞", matchPattern: "smell(s|ed|ing)?", exampleEn: "The dried plum tea smells like sweet honey.", exampleZh: "這杯酸梅茶聞起來像甜蜂蜜。" },
  { id: "v21", word: "discover", pos: "v.", zh: "發現", grade: 8, book: "B3", category: "懸疑辦案", matchPattern: "discover(s|ed|ing)?", exampleEn: "Jinshi asked Maomao to discover the truth.", exampleZh: "壬氏請貓貓找出真相。" },
  { id: "v22", word: "truth", pos: "n.", zh: "真相；事實", grade: 8, book: "B3", category: "懸疑辦案", exampleEn: "Only careful observation can show the truth.", exampleZh: "唯有仔細觀察才能揭曉真相。" },
  { id: "v23", word: "servant", pos: "n.", zh: "僕人；侍女", grade: 8, book: "B3", category: "宮廷日常", matchPattern: "servants?", exampleEn: "Every servant in the Jade Pavilion respects Lady Gyokuyou.", exampleZh: "翡翠宮裡的每位侍女都敬重玉葉妃。" },
  { id: "v24", word: "prepare", pos: "v.", zh: "準備；調配", grade: 8, book: "B3", category: "會考動詞與形容詞", matchPattern: "prepar(e|es|ed|ing)", exampleEn: "She was preparing ginger soup when Jinshi arrived.", exampleZh: "壬氏抵達時，她正在熬煮薑湯。" },
  { id: "v25", word: "explain", pos: "v.", zh: "解釋；說明", grade: 8, book: "B4", category: "會考動詞與形容詞", matchPattern: "explain(s|ed|ing)?", exampleEn: "Can you explain why the silver spoon turned black?", exampleZh: "妳能解釋為什麼銀湯匙變黑了嗎？" },
  { id: "v26", word: "notice", pos: "v./n.", zh: "注意到；告示", grade: 8, book: "B3", category: "懸疑辦案", matchPattern: "notic(e|es|ed|ing)", exampleEn: "Maomao noticed wet footprints near the window.", exampleZh: "貓貓注意到窗邊有潮濕的腳印。" },
  { id: "v27", word: "interested", pos: "adj.", zh: "感興趣的", grade: 8, book: "B4", category: "會考動詞與形容詞", exampleEn: "Maomao is only interested in herbs and poisons.", exampleZh: "貓貓只對藥草與毒物感興趣。" },
  { id: "v28", word: "surprised", pos: "adj.", zh: "感到驚訝的", grade: 8, book: "B3", category: "會考動詞與形容詞", exampleEn: "Everyone was surprised at her calm smile.", exampleZh: "所有人都對她淡定的微笑感到驚訝。" },
  { id: "v29", word: "protect", pos: "v.", zh: "保護", grade: 8, book: "B3", category: "宮廷日常", matchPattern: "protect(s|ed|ing)?", exampleEn: "Food tasters risk their lives to protect the consorts.", exampleZh: "試毒侍女冒著生命危險保護娘娘們。" },
  { id: "v30", word: "reason", pos: "n.", zh: "原因；理由", grade: 8, book: "B3", category: "懸疑辦案", matchPattern: "reasons?", exampleEn: "There must be a clear reason behind the ghost story.", exampleZh: "鬼故事背後一定有明確的原因。" },
  { id: "v31", word: "experience", pos: "n./v.", zh: "經驗；經歷", grade: 8, book: "B4", category: "醫療藥草", exampleEn: "Her adoptive father taught her rich medical experience.", exampleZh: "她的養父傳授給她豐富的醫藥經驗。" },
  { id: "v32", word: "immediately", pos: "adv.", zh: "立刻；馬上", grade: 8, book: "B3", category: "會考動詞與形容詞", exampleEn: "Spit out the soup immediately! It contains toxin!", exampleZh: "立刻把湯吐出來！裡面含有毒素！" },
  // 補強國二 B3 高頻課本單字
  { id: "v57", word: "season", pos: "n.", zh: "季節", grade: 8, book: "B3", category: "宮廷日常", matchPattern: "seasons?", exampleEn: "Winter is the coldest season for the garden banquet.", exampleZh: "冬天是舉辦園遊會最寒冷的季節。" },
  { id: "v58", word: "heavy", pos: "adj.", zh: "沉重的；大量的（雨雪）", grade: 8, book: "B3", category: "宮廷日常", exampleEn: "There was heavy snow outside the palace last night.", exampleZh: "昨晚皇宮外頭下起了一場大雪。" },
  { id: "v59", word: "quarter", pos: "n.", zh: "一刻鐘（15分鐘）；四分之一", grade: 8, book: "B3", category: "宮廷日常", exampleEn: "The banquet started at a quarter past six.", exampleZh: "晚宴在六點十五分準時開始。" },
  { id: "v60", word: "important", pos: "adj.", zh: "重要的", grade: 8, book: "B3", category: "懸疑辦案", exampleEn: "Washing hands before making medicine is very important.", exampleZh: "配藥前洗手是非常重要的。" },
  { id: "v61", word: "borrow", pos: "v.", zh: "借入（borrow...from）", grade: 8, book: "B3", category: "宮廷日常", matchPattern: "borrow(s|ed|ing)?", exampleEn: "Maomao borrowed an old medical book from the doctor.", exampleZh: "貓貓向太醫借了一本古老的醫書。" },
  { id: "v62", word: "lend", pos: "v.", zh: "借出（lend...to，過去式 lent）", grade: 8, book: "B3", category: "宮廷日常", matchPattern: "len(d|ds|t|ding)", exampleEn: "Gaoshun lent his silver lantern to Maomao at night.", exampleZh: "高順在夜裡把他的銀燈籠借給了貓貓。" },
  { id: "v63", word: "convenient", pos: "adj.", zh: "方便的", grade: 8, book: "B3", category: "宮廷日常", exampleEn: "Growing mint behind the kitchen is very convenient.", exampleZh: "在廚房後面種薄荷非常方便。" },
  { id: "v64", word: "foreign", pos: "adj.", zh: "外國的；異國的", grade: 8, book: "B3", category: "懸疑辦案", exampleEn: "The strange blue incense came from a foreign ship.", exampleZh: "那種奇怪的藍色薰香來自一艘外國商船。" },

  // --- 國三會考 (Grade 9 / B5–B6) ---
  { id: "v33", word: "ingredient", pos: "n.", zh: "成分；藥材；食材", grade: 9, book: "B5", category: "醫療藥草", matchPattern: "ingredients?", exampleEn: "Ginger is the key ingredient that warms the body.", exampleZh: "生薑是能溫暖身體的關鍵藥材。" },
  { id: "v34", word: "evidence", pos: "n.", zh: "證據（不可數）", grade: 9, book: "B5", category: "懸疑辦案", exampleEn: "The burnt silk ribbon is strong evidence.", exampleZh: "燒焦的絲帶是有力的證據。" },
  { id: "v35", word: "investigate", pos: "v.", zh: "調查；偵查", grade: 9, book: "B5", category: "懸疑辦案", matchPattern: "investigat(e|es|ed|ing)", exampleEn: "Gaoshun quietly investigated the warehouse last night.", exampleZh: "高順昨晚悄悄調查了那座倉庫。" },
  { id: "v36", word: "treatment", pos: "n.", zh: "治療；療法", grade: 9, book: "B5", category: "醫療藥草", exampleEn: "Clean water and rest are the best treatment right now.", exampleZh: "乾淨的水與休息是目前最好的治療方式。" },
  { id: "v37", word: "recover", pos: "v.", zh: "康復；恢復", grade: 9, book: "B5", category: "醫療藥草", matchPattern: "recover(s|ed|ing)?", exampleEn: "Thanks to the herbal tea, the maid has recovered.", exampleZh: "多虧了藥草茶，那名侍女已經康復了。" },
  { id: "v38", word: "prevent", pos: "v.", zh: "預防；阻止", grade: 9, book: "B6", category: "會考動詞與形容詞", matchPattern: "prevent(s|ed|ing)?", exampleEn: "Washing hands with alcohol prevents infection.", exampleZh: "用酒精洗手能預防感染。" },
  { id: "v39", word: "valuable", pos: "adj.", zh: "珍貴的；有價值的", grade: 9, book: "B6", category: "宮廷日常", exampleEn: "Ox bezoar is more valuable than gold to Maomao!", exampleZh: "對貓貓而言，牛黃比黃金還要珍貴！" },
  { id: "v40", word: "mystery", pos: "n.", zh: "謎團；神秘事件", grade: 9, book: "B5", category: "懸疑辦案", matchPattern: "myster(y|ies)", exampleEn: "Every small clue connects to one big palace mystery.", exampleZh: "每條小線索都串聯成一樁巨大的宮廷謎團。" },
  { id: "v41", word: "accident", pos: "n.", zh: "意外；事故", grade: 9, book: "B5", category: "懸疑辦案", matchPattern: "accidents?", exampleEn: "The falling ritual pillar was not an accident!", exampleZh: "倒下的祭祀柱子絕不是一場意外！" },
  { id: "v42", word: "knowledge", pos: "n.", zh: "知識（不可數）", grade: 9, book: "B5", category: "醫療藥草", exampleEn: "Medical knowledge can save hundreds of lives.", exampleZh: "醫學知識能夠拯救數百條性命。" },
  { id: "v43", word: "suspect", pos: "n./v.", zh: "嫌疑犯；懷疑", grade: 9, book: "B6", category: "懸疑辦案", matchPattern: "suspect(s|ed|ing)?", exampleEn: "The guard who lost his silver hairpin is our suspect.", exampleZh: "弄丟銀髮簪的那名侍衛就是我們的嫌疑犯。" },
  { id: "v44", word: "condition", pos: "n.", zh: "狀況；病情；條件", grade: 9, book: "B6", category: "醫療藥草", matchPattern: "conditions?", exampleEn: "The consort's condition improved within three days.", exampleZh: "娘娘的病情在三天內好轉了。" },
  { id: "v45", word: "rare", pos: "adj.", zh: "罕見的；珍稀的", grade: 9, book: "B5", category: "醫療藥草", exampleEn: "Jinshi promised her a box of rare winter mushrooms.", exampleZh: "壬氏答應賞她一盒珍稀的冬蟲夏草。" },
  { id: "v46", word: "avoid", pos: "v.", zh: "避免；避開 (+ V-ing)", grade: 9, book: "B5", category: "會考動詞與形容詞", matchPattern: "avoid(s|ed|ing)?", exampleEn: "Pregnant consorts must avoid eating cold crab dishes.", exampleZh: "懷孕的妃嬪必須避免食用寒涼的螃蟹料理。" },
  { id: "v47", word: "appear", pos: "v.", zh: "出現；似乎", grade: 9, book: "B5", category: "懸疑辦案", matchPattern: "appear(s|ed|ing)?", exampleEn: "A white figure appeared on the palace wall at midnight.", exampleZh: "午夜時分，宮牆上出現了一道白色身影。" },
  { id: "v48", word: "solve", pos: "v.", zh: "解決；破解（謎題）", grade: 9, book: "B5", category: "會考動詞與形容詞", matchPattern: "solv(e|es|ed|ing)", exampleEn: "Maomao solved the puzzle before her tea got cold.", exampleZh: "貓貓在茶涼掉之前就破解了謎題。" }
];

// 百草無盡試煉題庫 (確保國一/國二/國三各題型皆有 4 題以上，強化 B1 與 B3 閱讀與單字)
const PRACTICE_BANK = [
  // ==================== Grade 7 國一 (B1–B2) ====================
  {
    id: "p01", grade: 7, book: "B2", type: "vocab", speaker: "貓貓",
    promptEn: "This herbal soup tastes very ______, so Lady Gyokuyou added a spoon of honey.",
    promptZh: "這碗藥草湯嚐起來非常＿＿，所以玉葉妃加了一匙蜂蜜。",
    options: ["bitter", "bright", "heavy", "polite"], answer: 0, vocabWord: "bitter",
    explain: "【字彙辨析】bitter (adj.) 苦的。bright 明亮的；heavy 沉重的；polite 有禮貌的。"
  },
  {
    id: "p02", grade: 7, book: "B1", type: "grammar", speaker: "高順",
    promptEn: "______ touch that white face powder! It can hurt the baby's health.",
    promptZh: "千萬別碰那盒白色香粉！它會傷害小嬰兒的健康。",
    options: ["Don't", "Not", "Doesn't", "Isn't"], answer: 0, vocabWord: "",
    explain: "【翰林 B1 祈使句】否定祈使句用來表達「警告、禁止」時，一律以「Don't + 原形動詞 (touch)」開頭！"
  },
  {
    id: "p03", grade: 7, book: "B1", type: "vocab", speaker: "小蘭",
    promptEn: "Xiaolan brought sweet ______ to share with Maomao under the plum tree.",
    promptZh: "小蘭帶了甜甜的＿＿在梅樹下和貓貓一起分享。",
    options: ["snacks", "stomachs", "fevers", "pockets"], answer: 0, vocabWord: "snack",
    explain: "【字彙辨析】snacks (n.) 點心、零食。stomach 胃；fever 發燒；pocket 口袋。"
  },
  {
    id: "p04", grade: 7, book: "B2", type: "grammar", speaker: "貓貓",
    promptEn: "The official couldn't sleep well ______ he had a terrible headache.",
    promptZh: "那名官員睡不好，因為他頭痛欲裂。",
    options: ["because", "so", "but", "or"], answer: 0, vocabWord: "headache",
    explain: "【連接詞考點】後半句「他頭痛欲裂」是睡不好的原因，故填 because（不可與 so 同時連用）。"
  },
  {
    id: "p05", grade: 7, book: "B1", type: "vocab", speaker: "壬氏",
    promptEn: "Keep this letter a ______. Nobody else in the palace can know about it.",
    promptZh: "把這封信當作＿＿。宮裡不能有其他人知道這件事。",
    options: ["secret", "garden", "kitchen", "bottle"], answer: 0, vocabWord: "secret",
    explain: "【字彙辨析】keep ... a secret 保守秘密。garden 花園；kitchen 廚房；bottle 瓶子。"
  },
  {
    id: "p06", grade: 7, book: "B1", type: "reading", speaker: "玉葉妃",
    passageEn: "Notice from the Medical Office: Wash your hands with clean water before meals. Also, drink warm ginger tea on cold nights to stay healthy.",
    promptEn: "According to the notice, what should palace maids do before meals?",
    promptZh: "根據尚藥局告示，侍女們在用餐前應該做什麼？",
    options: [
      "Wash their hands with clean water.",
      "Drink cold water in the garden.",
      "Make sweet cakes in the kitchen.",
      "Buy medicine from the town."
    ], answer: 0, vocabWord: "healthy",
    explain: "【閱讀細節】第一句明確寫道：Wash your hands with clean water before meals.（餐前用乾淨的水洗手）。"
  },
  {
    id: "p07", grade: 7, book: "B1", type: "grammar", speaker: "貓貓",
    promptEn: "There ______ three jars of dried mint on the wooden shelf.",
    promptZh: "木架上有三罐乾燥薄荷。",
    options: ["are", "is", "have", "has"], answer: 0, vocabWord: "",
    explain: "【翰林 B1 存在句型】表達「某處有某物」必須用 There is / There are（不可用 There have！）。後方主詞 three jars 為複數，故選 are。"
  },
  {
    id: "p08", grade: 7, book: "B1", type: "vocab", speaker: "高順",
    promptEn: "Walking near the deep river at night is very ______.",
    promptZh: "夜晚在深河旁邊行走是非常＿＿的。",
    options: ["dangerous", "delicious", "friendly", "hungry"], answer: 0, vocabWord: "dangerous",
    explain: "【字彙辨析】dangerous (adj.) 危險的。delicious 美味的；friendly 友善的；hungry 飢餓的。"
  },
  {
    id: "p25", grade: 7, book: "B1", type: "vocab", speaker: "貓貓",
    promptEn: "These two white boxes look the same, but the powders inside have very ______ smells!",
    promptZh: "這兩個白盒子看起來一樣，但裡面的粉末有著截然＿＿的氣味！",
    options: ["different", "busy", "hungry", "quiet"], answer: 0, vocabWord: "different",
    explain: "【翰林 B1 字彙】different (adj.) 不同的。搭配前句 look the same（看起來相同）的轉折 but，選 different。"
  },
  {
    id: "p26", grade: 7, book: "B1", type: "reading", speaker: "小蘭",
    passageEn: "Jade Pavilion Map: Lady Gyokuyou's bedroom is next to the reading room. Behind the kitchen, there is a small garden. Maomao is growing mint and ginger there now!",
    promptEn: "Where is Maomao's small herb garden?",
    promptZh: "貓貓的小藥草園位於翡翠宮的哪個位置？",
    options: [
      "Behind the kitchen.",
      "Inside the reading room.",
      "In front of the bedroom.",
      "Between the palace gates."
    ], answer: 0, vocabWord: "kitchen",
    explain: "【翰林 B1 位置閱讀】第二句清楚說明：Behind the kitchen, there is a small garden.（廚房後面有一座小花園）。"
  },
  {
    id: "p27", grade: 7, book: "B1", type: "reading", speaker: "貓貓",
    passageEn: "Maomao's Saturday Schedule: At 7:00 a.m., she cleans the tea cups. From 9:00 to 11:00, she checks the consort's breakfast. On Sunday afternoon, she visits her father in the flower street.",
    promptEn: "When does Maomao visit her father?",
    promptZh: "貓貓在什麼時候去探望養父？",
    options: [
      "On Sunday afternoon.",
      "At 7:00 on Saturday morning.",
      "Every weekday evening.",
      "At 9:00 before breakfast."
    ], answer: 0, vocabWord: "weekend",
    explain: "【翰林 B1 時間閱讀】最後一句指出：On Sunday afternoon, she visits her father in the flower street.（星期日下午）。"
  },
  {
    id: "p28", grade: 7, book: "B1", type: "reading", speaker: "壬氏",
    passageEn: "Palace Rule #4: Every maid is busy in the morning, but please be quiet near the baby princess's bedroom. Don't run in the hall, and don't bring strange flowers into the Jade Pavilion.",
    promptEn: "Which of the following is NOT allowed (不被允許) in the Jade Pavilion?",
    promptZh: "根據宮規第四條，下列哪一件事在翡翠宮是「不被允許」的？",
    options: [
      "Running in the hall or bringing strange flowers.",
      "Keeping quiet near the baby's bedroom.",
      "Working hard in the morning.",
      "Drinking warm water in the kitchen."
    ], answer: 0, vocabWord: "quiet",
    explain: "【翰林 B1 祈使句閱讀】規則明寫 Don't run in the hall, and don't bring strange flowers into the Jade Pavilion。"
  },

  // ==================== Grade 8 國二 (B3–B4) ====================
  {
    id: "p09", grade: 8, book: "B4", type: "grammar", speaker: "貓貓",
    promptEn: "This cup of flower tea smells ______ sweet peaches, doesn't it?",
    promptZh: "這杯花茶聞起來像甜桃子一樣，對吧？",
    options: ["like", "as", "to", "for"], answer: 0, vocabWord: "smell",
    explain: "【國二感官連綴動詞】smell + 形容詞；smell + like + 名詞 (sweet peaches)。"
  },
  {
    id: "p10", grade: 8, book: "B4", type: "grammar", speaker: "壬氏",
    promptEn: "Maomao isn't interested in jewels, but she finds rare poisons very ______.",
    promptZh: "貓貓對珠寶沒興趣，但她覺得罕見毒藥非常有趣迷人。",
    options: ["interesting", "interested", "interest", "interests"], answer: 0, vocabWord: "interested",
    explain: "【情緒分詞必考】人「感到有興趣」用 interested；事物（rare poisons）「令人感興趣」用 interesting！"
  },
  {
    id: "p11", grade: 8, book: "B3", type: "grammar", speaker: "小蘭",
    promptEn: "Maomao ______ herbs in the garden when Lord Jinshi suddenly walked in.",
    promptZh: "當壬氏大人突然走進來時，貓貓正在藥圃裡採集藥草。",
    options: ["was picking", "picks", "will pick", "is picking"], answer: 0, vocabWord: "",
    explain: "【翰林 B3 過去進行式】when + 過去簡單式 (walked in) 時，背景持續動作使用過去進行式 was picking！"
  },
  {
    id: "p12", grade: 8, book: "B3", type: "vocab", speaker: "貓貓",
    promptEn: "Pale lips and cold fingers are common ______ of this plant toxin.",
    promptZh: "嘴唇蒼白與手指冰冷是這種植物毒素常見的＿＿。",
    options: ["symptoms", "servants", "seasons", "strangers"], answer: 0, vocabWord: "symptom",
    explain: "【字彙辨析】symptom (n.) 症狀。servant 僕人；season 季節；stranger 陌生人。"
  },
  {
    id: "p13", grade: 8, book: "B3", type: "vocab", speaker: "高順",
    promptEn: "Please spit out the wine ______! Someone put sleeping powder in your cup!",
    promptZh: "請＿＿把酒吐出來！有人在您的杯子裡放了迷藥粉！",
    options: ["immediately", "politely", "comfortably", "slowly"], answer: 0, vocabWord: "immediately",
    explain: "【副詞辨析】immediately (adv.) 立刻、馬上。"
  },
  {
    id: "p14", grade: 8, book: "B3", type: "reading", speaker: "貓貓",
    passageEn: "Diary of an Apothecary: Today a soldier came with red spots on his arms. He did not eat seafood, so I asked about his work. He spent all afternoon painting a wooden door with lacquer (生漆). Touching lacquer made his skin sick!",
    promptEn: "Why did the soldier get red spots on his arms?",
    promptZh: "為什麼這名士兵的手臂上會冒出紅疹？",
    options: [
      "Because he touched lacquer while painting a door.",
      "Because he ate too much cold seafood.",
      "Because a wild snake bit him in the forest.",
      "Because he drank bitter medicine."
    ], answer: 0, vocabWord: "reason",
    explain: "【翰林 B3 閱讀推論】士兵沒吃海鮮，而是整下午用生漆刷木門，接觸生漆導致皮膚過敏。"
  },
  {
    id: "p15", grade: 8, book: "B3", type: "grammar", speaker: "玉葉妃",
    promptEn: "It took Maomao two hours ______ the antidote for the poisoned soup.",
    promptZh: "貓貓花了兩個小時調配出毒湯的解藥。",
    options: ["to prepare", "preparing", "prepared", "prepares"], answer: 0, vocabWord: "prepare",
    explain: "【翰林 B3 花費句型】It takes / took + 人 + 時間 + to V（原形不定詞）。"
  },
  {
    id: "p16", grade: 8, book: "B4", type: "vocab", speaker: "壬氏",
    promptEn: "Can you ______ how the white ghost walked across the water without a boat?",
    promptZh: "妳能＿＿那個白衣幽靈是如何在沒有船的情況下走過水面的嗎？",
    options: ["explain", "protect", "worry", "prepare"], answer: 0, vocabWord: "explain",
    explain: "【字彙辨析】explain (v.) 解釋、說明。"
  },
  {
    id: "p29", grade: 8, book: "B3", type: "vocab", speaker: "貓貓",
    promptEn: "Maomao wanted to ______ a rare medical book from the imperial doctor for three days.",
    promptZh: "貓貓想向太醫＿＿一本罕見醫書看三天。",
    options: ["borrow", "lend", "spend", "cost"], answer: 0, vocabWord: "borrow",
    explain: "【翰林 B3 易混淆動詞】向某人「借入」用 borrow ... from；「借出」給某人用 lend ... to！"
  },
  {
    id: "p30", grade: 8, book: "B3", type: "vocab", speaker: "高順",
    promptEn: "Growing fresh mint right behind the kitchen is very ______ for making tea.",
    promptZh: "就在廚房後方種植新鮮薄荷，泡茶時非常＿＿。",
    options: ["convenient", "foreign", "heavy", "surprised"], answer: 0, vocabWord: "convenient",
    explain: "【翰林 B3 核心形容詞】convenient (adj.) 方便的。foreign 外國的；heavy 沉重的。"
  },
  {
    id: "p31", grade: 8, book: "B3", type: "reading", speaker: "高順",
    passageEn: "Winter Banquet Weather Note: Yesterday it was sunny and warm in the morning. However, at a quarter past five, dark clouds came and it started to snow heavily. Because the wind was freezing, Lord Jinshi bought thick coats for the outdoor guards.",
    promptEn: "What happened at 5:15 p.m. yesterday?",
    promptZh: "昨天下午五點十五分發生了什麼事？",
    options: [
      "Dark clouds appeared and heavy snow began.",
      "The sun came out and melted the ice.",
      "The banquet ended early because of rain.",
      "Maomao went home to the flower street."
    ], answer: 0, vocabWord: "quarter",
    explain: "【翰林 B3 時間與天氣閱讀】a quarter past five = 5:15，文中說那時烏雲密布並開始下大雪（snow heavily）。"
  },
  {
    id: "p32", grade: 8, book: "B3", type: "reading", speaker: "小蘭",
    passageEn: "Medicine Shop Receipt: Maomao bought two bags of ginger ($50), one jar of sweet honey ($30), and a bottle of mint oil ($40). She paid with her silver coins and spent twenty minutes walking back to the Jade Pavilion.",
    promptEn: "How much did Maomao pay in total at the medicine shop?",
    promptZh: "貓貓在藥材行總共付了多少錢？",
    options: [
      "$120 in total.",
      "$90 in total.",
      "$100 in total.",
      "$140 in total."
    ], answer: 0, vocabWord: "spend",
    explain: "【翰林 B3 消費閱讀計算】生薑兩袋共 $50 ＋ 蜂蜜 $30 ＋ 薄荷油 $40 ＝ $120！（注意 two bags of ginger 後面標示總計 $50）。"
  },
  {
    id: "p33", grade: 8, book: "B3", type: "reading", speaker: "貓貓",
    passageEn: "Clue #7: While the palace cooks were preparing the fish soup, a strange servant walked past the kitchen door. Maomao noticed mud on his shoes, even though the stone road inside the palace was dry. Only the wild herb forest behind the west wall has wet mud!",
    promptEn: "What did Maomao learn from the mud on the servant's shoes?",
    promptZh: "貓貓從那名僕人鞋上的泥巴推斷出什麼？",
    options: [
      "He had just been to the wild herb forest behind the west wall.",
      "It was raining heavily inside the palace kitchen.",
      "He forgot to wash his hands before cooking.",
      "He was walking on the dry stone road all day."
    ], answer: 0, vocabWord: "notice",
    explain: "【翰林 B3 過去進行式推理】宮內石路是乾的，只有西牆後的野生藥草林才有濕泥，因此推論他剛去過那裡採摘不明植物！"
  },

  // ==================== Grade 9 國三會考 (B5–B6) ====================
  {
    id: "p17", grade: 9, book: "B5", type: "grammar", speaker: "貓貓",
    promptEn: "Pregnant consorts should avoid ______ cold dishes or drinking strong wine.",
    promptZh: "懷孕的妃嬪應該避免食用生冷菜餚或飲用烈酒。",
    options: ["eating", "to eat", "eat", "ate"], answer: 0, vocabWord: "avoid",
    explain: "【會考高頻動名詞】avoid（避免）後方一律接動名詞 V-ing (eating)！"
  },
  {
    id: "p18", grade: 9, book: "B5", type: "grammar", speaker: "高順",
    promptEn: "The silver hairpin ______ was found near the warehouse belongs to a palace guard.",
    promptZh: "在倉庫附近被發現的那支銀髮簪屬於一名宮廷侍衛。",
    options: ["which", "who", "whom", "whose"], answer: 0, vocabWord: "evidence",
    explain: "【國三關係代名詞】先行詞 The silver hairpin 為物品，在子句中作主詞，選 which（或 that）。"
  },
  {
    id: "p19", grade: 9, book: "B5", type: "grammar", speaker: "壬氏",
    promptEn: "This secret medicine ______ by Master Luomen twenty years ago.",
    promptZh: "這帖秘方藥是羅門大夫在二十年前研發出來的。",
    options: ["was created", "created", "has created", "is creating"], answer: 0, vocabWord: "",
    explain: "【被動語態 + 過去時間】藥是「被研發」的（be + Vpp），且有過去時間 twenty years ago，故選 was created。"
  },
  {
    id: "p20", grade: 9, book: "B6", type: "vocab", speaker: "貓貓",
    promptEn: "To an apothecary, rare ox bezoar is much more ______ than gold or jewels!",
    promptZh: "對藥師而言，珍稀的牛黃比黃金或珠寶還要＿＿多了！",
    options: ["valuable", "dangerous", "accidental", "nervous"], answer: 0, vocabWord: "valuable",
    explain: "【會考核心形容詞】valuable (adj.) 珍貴的、有價值的。"
  },
  {
    id: "p21", grade: 9, book: "B5", type: "grammar", speaker: "玉葉妃",
    promptEn: "Lady Gyokuyou ______ much better since she started drinking Maomao's herbal tea.",
    promptZh: "自從開始喝貓貓調配的藥草茶以來，玉葉妃感覺好多了。",
    options: ["has felt", "felt", "feels", "was feeling"], answer: 0, vocabWord: "",
    explain: "【現在完成式必考】since + 過去式子句，主要子句用現在完成式 have/has + Vpp (has felt)。"
  },
  {
    id: "p22", grade: 9, book: "B5", type: "vocab", speaker: "高順",
    promptEn: "We still don't have enough ______ to prove that the maid stole the incense.",
    promptZh: "我們目前還沒有足夠的＿＿來證明那名侍女偷了薰香。",
    options: ["evidence", "treatment", "condition", "accident"], answer: 0, vocabWord: "evidence",
    explain: "【會考名詞辨析】evidence (n.) 證據（不可數名詞）。"
  },
  {
    id: "p23", grade: 9, book: "B5", type: "grammar", speaker: "貓貓",
    promptEn: "If you mix these two wild mushrooms together, the soup ______ deadly poison.",
    promptZh: "如果你把這兩種野菇混在一起，這鍋湯就會變成致命毒藥。",
    options: ["will become", "became", "has become", "would became"], answer: 0, vocabWord: "",
    explain: "【條件句時態】If 引導條件子句用現在式 (mix) 代替未來式，主句用未來式 will become。"
  },
  {
    id: "p24", grade: 9, book: "B5", type: "reading", speaker: "壬氏",
    passageEn: "Investigation Report #12: Three palace artisans fell ill with stomach pain and shaky hands. Strangely, they never ate meals together. However, all three drank cold water from the same metal cup in the workshop. When Maomao heated the cup over a fire, green and blue smoke rose from it!",
    promptEn: "What can we infer from Maomao's test?",
    promptZh: "我們可以從貓貓的測試推論出什麼？",
    options: [
      "The metal cup itself contained something toxic.",
      "The workshop fire was too weak to boil water.",
      "The artisans caught a winter cold from the rain.",
      "Someone poisoned their dinner in the kitchen."
    ], answer: 0, vocabWord: "investigate",
    explain: "【會考推論題】三名工匠沒共食，唯獨共用金屬杯，加熱杯子冒出毒煙代表毒物來自杯子材質本身。"
  },
  {
    id: "p34", grade: 9, book: "B5", type: "vocab", speaker: "貓貓",
    promptEn: "Washing surgical knives with strong alcohol helps ______ dangerous infections.",
    promptZh: "用高度酒精清洗手術刀具能幫助＿＿危險的感染。",
    options: ["prevent", "appear", "recover", "suspect"], answer: 0, vocabWord: "prevent",
    explain: "【會考高頻動詞】prevent (v.) 預防、阻止。appear 出現；recover 康復；suspect 懷疑。"
  },
  {
    id: "p35", grade: 9, book: "B6", type: "vocab", speaker: "玉葉妃",
    promptEn: "After resting for a week and taking ginger soup, the sick maid's ______ improved greatly.",
    promptZh: "在休息一週並喝下薑湯後，生病侍女的＿＿大幅好轉。",
    options: ["condition", "mystery", "accident", "suspect"], answer: 0, vocabWord: "condition",
    explain: "【會考名詞辨析】condition (n.) 狀況、病情。mystery 謎團；accident 意外；suspect 嫌疑犯。"
  },
  {
    id: "p36", grade: 9, book: "B5", type: "reading", speaker: "高順",
    passageEn: "Case File #19: Many maids believed a ghost lived in the old storehouse because blue flames appeared there every night. Maomao investigated the room and found bags of rotting animal bones stored near wet wooden walls. The gas from old bones can burn naturally in warm air!",
    promptEn: "What really caused the blue flames in the old storehouse?",
    promptZh: "舊倉庫裡出現藍色鬼火的真正原因是什麼？",
    options: [
      "Natural gas coming from old rotting bones.",
      "A guard secretly lighting paper lanterns.",
      "A ghost angry about stolen silver coins.",
      "Foreign blue incense left by a trader."
    ], answer: 0, vocabWord: "appear",
    explain: "【會考科普閱讀】文中說明腐朽獸骨在潮濕牆邊產生的氣體（磷化氫）在暖空氣中自燃，形成所謂「鬼火」。"
  },
  {
    id: "p37", grade: 9, book: "B6", type: "reading", speaker: "貓貓",
    passageEn: "Apothecary Warning: Honey is a wonderful natural sweetener, and it has been used as medicine for thousands of years. However, neither honey nor raw herbal juice should ever be given to babies under one year old. Their tiny stomachs are not strong enough to fight certain tiny germs hidden in raw honey.",
    promptEn: "Why shouldn't babies under one year old eat honey?",
    promptZh: "為什麼未滿一歲的嬰兒不能吃蜂蜜？",
    options: [
      "Their stomachs are not strong enough to fight germs in raw honey.",
      "Honey tastes too bitter for tiny babies to swallow.",
      "Doctors have only discovered honey in recent years.",
      "Honey always causes a sudden high fever in adults too."
    ], answer: 0, vocabWord: "stomach",
    explain: "【會考細節推論】最後一句明確指出：未滿一歲嬰兒的胃還不夠強壯，無法抵抗生蜂蜜中潛藏的特定細菌（肉毒桿菌芽孢）。"
  },
  {
    id: "p38", grade: 9, book: "B6", type: "reading", speaker: "壬氏",
    passageEn: "Letter from Master Luomen: Dear Maomao, remember that guessing without evidence is the worst mistake an apothecary can make. Whether you are treating a poor servant or a royal consort, observe carefully before you speak. Never jump to conclusions until all clues are tested.",
    promptEn: "What is Master Luomen's main advice to Maomao?",
    promptZh: "羅門大夫給貓貓最核心的叮嚀是什麼？",
    options: [
      "Always gather and test evidence instead of guessing.",
      "Only treat royal consorts who pay with gold.",
      "Speak quickly before other doctors arrive.",
      "Avoid writing letters about palace secrets."
    ], answer: 0, vocabWord: "evidence",
    explain: "【會考主旨題】信中強調「沒有證據就猜測是藥師最大的錯誤」，呼應原作羅門名言「不要靠猜測說話」，要仔細觀察並驗證所有線索。"
  }
];
