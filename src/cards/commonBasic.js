const items = [
  // Essential greetings & daily courtesies
  { kanji: '-', furigana: 'いらっしゃいませ', romaji: 'irasshaimase', meaning: 'welcome (to a shop)' },
  { kanji: '-', furigana: 'ようこそ', romaji: 'youkoso', meaning: 'welcome' },
  { kanji: '-', furigana: 'いただきます', romaji: 'itadakimasu', meaning: 'thank you for the meal (before)' },
  { kanji: '-', furigana: 'ごちそうさまでした', romaji: 'gochisousama deshita', meaning: 'thank you for the meal (after)' },
  { kanji: '-', furigana: 'おはようございます', romaji: 'ohayou gozaimasu', meaning: 'good morning' },
  { kanji: '-', furigana: 'こんにちは', romaji: 'konnichiwa', meaning: 'hello, good afternoon' },
  { kanji: '-', furigana: 'こんばんは', romaji: 'konbanwa', meaning: 'good evening' },
  { kanji: '-', furigana: 'おやすみなさい', romaji: 'oyasuminasai', meaning: 'good night' },
  { kanji: '-', furigana: 'ありがとうございます', romaji: 'arigatou gozaimasu', meaning: 'thank you very much' },
  { kanji: '-', furigana: 'どういたしまして', romaji: 'dou itashimashite', meaning: "you're welcome" },
  { kanji: '-', furigana: 'すみません', romaji: 'sumimasen', meaning: 'excuse me, sorry' },
  { kanji: '-', furigana: 'ごめんなさい', romaji: 'gomennasai', meaning: "I'm sorry" },
  { kanji: '-', furigana: 'はじめまして', romaji: 'hajimemashite', meaning: 'nice to meet you' },
  {
    kanji: 'よろしくお願いします',
    furigana: 'よろしくおねがいします',
    romaji: 'yoroshiku onegaishimasu',
    meaning: 'pleased to work with you'
  },
  { kanji: '-', furigana: 'さようなら', romaji: 'sayounara', meaning: 'goodbye' },
  { kanji: '-', furigana: 'またね', romaji: 'mata ne', meaning: 'see you later' },
  { kanji: '行ってきます', furigana: 'いってきます', romaji: 'ittekimasu', meaning: "I'm heading out" },
  { kanji: '行ってらっしゃい', furigana: 'いってらっしゃい', romaji: 'itterasshai', meaning: 'have a good day, see you' },
  { kanji: '-', furigana: 'ただいま', romaji: 'tadaima', meaning: "I'm home" },
  { kanji: 'お帰りなさい', furigana: 'おかえりなさい', romaji: 'okaerinasai', meaning: 'welcome home' },
  { kanji: 'お疲れ様', furigana: 'おつかれさま', romaji: 'otsukaresama', meaning: 'good work, thanks for your effort' },
  { kanji: 'お元気ですか', furigana: 'おげんきですか', romaji: 'ogenki desu ka', meaning: 'how are you?' },
  { kanji: 'お久しぶり', furigana: 'おひさしぶり', romaji: 'ohisashiburi', meaning: 'long time no see' },
  { kanji: '-', furigana: 'おめでとうございます', romaji: 'omedetou gozaimasu', meaning: 'congratulations' },
  { kanji: '失礼します', furigana: 'しつれいします', romaji: 'shitsurei shimasu', meaning: 'excuse me, pardon me' },
  { kanji: 'お邪魔します', furigana: 'おじゃまします', romaji: 'ojama shimasu', meaning: 'pardon the intrusion' },
  {
    kanji: 'お先に失礼します',
    furigana: 'おさきにしつれいします',
    romaji: 'osaki ni shitsurei shimasu',
    meaning: 'excuse me for leaving first'
  },
  { kanji: 'お世話になります', furigana: 'おせわになります', romaji: 'osewa ni narimasu', meaning: 'thank you for your help' },
  { kanji: '申し訳ありません', furigana: 'もうしわけありません', romaji: 'moushiwake arimasen', meaning: 'I sincerely apologize' },
  { kanji: 'お大事に', furigana: 'おだいじに', romaji: 'odaiji ni', meaning: 'take care, get well soon' },

  // Common everyday expressions
  { kanji: 'お願いします', furigana: 'おねがいします', romaji: 'onegaishimasu', meaning: 'please (requesting)' },
  { kanji: 'ちょっと待って', furigana: 'ちょっとまって', romaji: 'chotto matte', meaning: 'wait a moment' },
  { kanji: '分かりました', furigana: 'わかりました', romaji: 'wakarimashita', meaning: 'understood, got it' },
  { kanji: '-', furigana: 'なるほど', romaji: 'naruhodo', meaning: 'I see, that makes sense' },
  { kanji: '頑張って', furigana: 'がんばって', romaji: 'ganbatte', meaning: 'do your best, good luck' },
  { kanji: '気をつけて', furigana: 'きをつけて', romaji: 'ki o tsukete', meaning: 'be careful, take care' },
  { kanji: '-', furigana: 'しょうがない', romaji: 'shou ga nai', meaning: "it can't be helped" },
  { kanji: '-', furigana: 'もったいない', romaji: 'mottainai', meaning: 'what a waste' },
  { kanji: 'お任せ', furigana: 'おまかせ', romaji: 'omakase', meaning: "chef's choice, up to you" },
  { kanji: '乾杯', furigana: 'かんぱい', romaji: 'kanpai', meaning: 'cheers!' },
  { kanji: 'お会計', furigana: 'おかいけい', romaji: 'okaikei', meaning: 'the bill, check please' },
  { kanji: '結構です', furigana: 'けっこうです', romaji: 'kekkou desu', meaning: "no thank you, that's fine" },
  { kanji: '-', furigana: 'もちろんです', romaji: 'mochiron desu', meaning: 'of course' },
  { kanji: '本当ですか', furigana: 'ほんとうですか', romaji: 'hontou desu ka', meaning: 'really?, is that true?' },
  { kanji: '-', furigana: 'どうしよう', romaji: 'dou shiyou', meaning: 'what should I do?' },
  { kanji: '-', furigana: 'よかった', romaji: 'yokatta', meaning: "thank goodness, I'm glad" },
  { kanji: '-', furigana: 'やっぱり', romaji: 'yappari', meaning: 'as expected, after all' },
  { kanji: '-', furigana: 'とりあえず', romaji: 'toriaezu', meaning: 'for now, first of all' },
  { kanji: 'ご自由にどうぞ', furigana: 'ごじゆうにどうぞ', romaji: 'gojiyuu ni douzo', meaning: 'please help yourself' },

  // Classic aphorisms, proverbs & four-character idioms
  { kanji: '一期一会', furigana: 'いちごいちえ', romaji: 'ichigo ichie', meaning: 'once-in-a-lifetime encounter' },
  { kanji: '七転び八起き', furigana: 'ななころびやおき', romaji: 'nanakorobi yaoki', meaning: 'fall seven times, rise eight' },
  { kanji: '十人十色', furigana: 'じゅうにんといろ', romaji: 'juunin toiro', meaning: 'to each their own' },
  { kanji: '花より団子', furigana: 'はなよりだんご', romaji: 'hana yori dango', meaning: 'substance over style' },
  {
    kanji: '石の上にも三年',
    furigana: 'いしのうえにもさんねん',
    romaji: 'ishi no ue ni mo sannen',
    meaning: 'perseverance brings success'
  },
  { kanji: '猿も木から落ちる', furigana: 'さるもきからおちる', romaji: 'saru mo ki kara ochiru', meaning: 'even experts make mistakes' },
  { kanji: '急がば回れ', furigana: 'いそがばまわれ', romaji: 'isogaba maware', meaning: 'more haste, less speed' },
  { kanji: '継続は力なり', furigana: 'けいぞくはちからなり', romaji: 'keizoku wa chikara nari', meaning: 'persistence is power' },
  { kanji: '雨降って地固まる', furigana: 'あめふってじかたまる', romaji: 'ame futte ji katamaru', meaning: 'adversity builds strength' },
  { kanji: '井の中の蛙', furigana: 'いのなかのかわず', romaji: 'i no naka no kawazu', meaning: 'narrow worldview (frog in a well)' },
  {
    kanji: '初心忘るべからず',
    furigana: 'しょしんわするべからず',
    romaji: 'shoshin wasuru bekarazu',
    meaning: "keep a beginner's mindset"
  },
  {
    kanji: '郷に入っては郷に従え',
    furigana: 'ごうにいってはごうにしたがえ',
    romaji: 'gou ni itte wa gou ni shitagae',
    meaning: 'when in Rome, do as Romans do'
  },
  { kanji: '自業自得', furigana: 'じごうじとく', romaji: 'jigou jitoku', meaning: 'you reap what you sow' },
  {
    kanji: '百聞は一見に如かず',
    furigana: 'ひゃくぶんはいっけんにしかず',
    romaji: 'hyakubun wa ikken ni shikazu',
    meaning: 'seeing is believing'
  },
  {
    kanji: '千里の道も一歩から',
    furigana: 'せんりのみちもいっぽから',
    romaji: 'senri no michi mo ippo kara',
    meaning: 'a long journey starts with one step'
  },
  { kanji: '温故知新', furigana: 'おんこちしん', romaji: 'onko chishin', meaning: 'learn from the past to innovate' }
]

export default items.map((item) => ({ ...item, level: 'common-basic', kind: 'common-basic' }))
