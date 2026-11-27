export type PortfolioCategory = 'stage' | 'text' | 'screen' | 'other';

export type PortfolioWork = {
  id: string;
  year: string;
  title: string;
  role: string;
  category: PortfolioCategory;
  note?: string;
};

export const portfolioCategories: { id: PortfolioCategory; label: string }[] = [
  { id: 'stage', label: '劇場演出・表演' },
  { id: 'text', label: '劇本・文本' },
  { id: 'screen', label: '影視編劇' },
  { id: 'other', label: '其他文字創作' },
];

export const portfolioWorks: PortfolioWork[] = [
  { id: '2026-taipei-fringe-too-talented', year: '2026', title: '臺北藝穗節－草搞場《太有才華》', role: '編導演', category: 'stage' },
  { id: '2026-fringe-rakugo-akane', year: '2026', title: '臺北藝穗節－臺灣落語連《藝穗落語會：朱音落語選段》', role: '表演', category: 'stage' },
  { id: '2026-beitou-rakugo-night', year: '2026', title: '北投小戲節《落語之夜—江戶那些老古董們》', role: '表演', category: 'stage' },
  { id: '2026-laifu-midnight-radio', year: '2026', title: '臺中來福好事《來福深夜電台ＭＭＯ》', role: '表演', category: 'stage' },
  { id: '2026-laifu-rakugo-night', year: '2026', title: '臺中來福好事《落語之夜》', role: '表演', category: 'stage' },
  { id: '2026-gongle-xuan-anniversary', year: '2026', title: '共樂軒115年軒慶《子弟小劇場》', role: '編導', category: 'stage' },
  { id: '2025-fringe-now-fringe', year: '2025', title: '臺北藝穗節《現在是搶節》－草搞場《一株：回憶廚》', role: '編導演', category: 'stage' },
  { id: '2025-rakugo-four-herbs', year: '2025', title: '草搞場《落語四神湯》', role: '表演', category: 'stage' },
  { id: '2025-question-fortune', year: '2025', title: '共樂軒 × 草搞場《問卜迷走》北管體驗活動', role: '編導', category: 'stage' },
  { id: '2025-rakugo-in-taiwan', year: '2025', title: '開樂亭凡笑 × 鈴鈴舍美馬《落語會 IN 臺灣》', role: '表演', category: 'stage' },
  { id: '2024-happy-weekend', year: '2024', title: '喜劇開港《歡樂週末夜 X 8月號！》', role: '表演', category: 'stage' },
  { id: '2024-love-sweet-rakugo', year: '2024', title: '鬧空間《如戀愛那麼甘－色情・怪誕・無意義：城中探秘落語會》', role: '表演', category: 'stage' },
  { id: '2023-small-rakugo', year: '2023', title: '中原文創園區－草搞場《小落語會》', role: '表演', category: 'stage' },
  { id: '2023-beitou-rakugo-night', year: '2023', title: '北投小戲節－開樂亭凡笑 × 草搞場《落語之夜》', role: '表演', category: 'stage' },
  { id: '2023-mixed-journey-west', year: '2023', title: '桃興閣掌中劇團 × 草搞場－米倉藝術節閉幕演出《混戰西遊》', role: '編導', category: 'stage' },
  { id: '2023-understand-up-thunder', year: '2023', title: '山喊商行《養成的表演戲節－Understand up：雷神》', role: '編導演', category: 'stage' },
  { id: '2023-secret-operation-goliath', year: '2023', title: '第24屆臺北文學獎首獎劇本製作《秘密行動代號：斬殺歌利亞》', role: '導演', category: 'stage' },
  { id: '2023-insect-play-dead', year: '2023', title: '新點子實驗場《昆蟲物語：裝死》', role: '編導', category: 'stage' },
  { id: '2023-rakugo-twilight', year: '2023', title: '草搞場《落語劇場：逢魔時刻》', role: '編導', category: 'stage', note: '台新藝術獎季提名' },
  { id: '2022-treasures-readers-theatre', year: '2022', title: '貧窮人的臺北：活泉之家－讀演劇《寶物》', role: '編導', category: 'stage' },
  { id: '2022-iron-rose-comedy', year: '2022', title: '鐵玫瑰藝術節－草搞場《要堅強會過去ㄉ！好溫柔喜劇之夜》', role: '編導', category: 'stage' },
  { id: '2022-searching-for-the-play', year: '2022', title: '桃托邦藝文聯盟 × 草搞場－米倉劇場藝術節開幕演出《尋戲記》', role: '編導', category: 'stage' },
  { id: '2022-if-there-are-insects', year: '2022', title: '草搞場「單人」文本實驗計畫《若有蟲》', role: '編導演', category: 'stage' },
  { id: '2021-marici', year: '2021', title: '新人新視野《摩利支天女》', role: '編導演', category: 'stage' },
  { id: '2021-wish-factory', year: '2021', title: 'Surprise! Delivery 和合快遞《願望製造所》', role: '編導', category: 'stage' },
  { id: '2020-takarabune-ukiyo', year: '2020', title: '戲曲中心賀歲演出《寶船浮世：戴開成落語》', role: '編導', category: 'stage' },
  { id: '2019-blind-swordsman', year: '2019', title: '藝術綠洲創作計畫《盲劍客－見與不見之間》', role: '編導', category: 'stage', note: '台新藝術獎季提名' },
  { id: '2019-snake-lord-weiwuying', year: '2019', title: '衛武營小時光、桃園閩南文化節《妖怪台灣－蛇郎君》', role: '編導', category: 'stage' },
  { id: '2018-snake-lord-huashan', year: '2018', title: '華山親子表藝節《妖怪台灣－蛇郎君》', role: '編導', category: 'stage' },
  { id: '2017-elephant-gym-bridge', year: '2017', title: '樂團〈大象體操〉音樂廳巡迴《橋》', role: '編導', category: 'stage' },
  { id: '2015-shh', year: '2015', title: '臺大醫學校區藝術季：一起療劇場《噓！》', role: '編導', category: 'stage' },
  { id: '2014-september-wind', year: '2014', title: '濃妝淡抹劇坊《九月九風吹滿天嘯》', role: '編導', category: 'stage' },
  { id: '2013-top-ladies', year: '2013', title: '熠熠劇場《頂尖女子》', role: '導演', category: 'stage' },
  { id: '2011-yes-captain', year: '2011', title: '臺北藝穗節《是的船長》', role: '編導', category: 'stage' },

  { id: '2026-thousand-faces', year: '2026', title: '新人新視野《千面湧現》', role: '劇本顧問', category: 'text' },
  { id: '2025-broadcast-accident', year: '2025', title: '山東野劇團《放送事故》', role: '編劇', category: 'text' },
  { id: '2024-square', year: '2024', title: '戲曲夢工場《廣場》', role: '編劇', category: 'text', note: '台新藝術獎季提名' },
  { id: '2024-just-want-to-go-home', year: '2024', title: '山東野劇團《只是想回家，卻被誤認成返鄉青年，只好努力成為人上人！》', role: '編劇', category: 'text' },
  { id: '2024-life-of-bugs', year: '2024', title: '淼淼製作《蟲的生活：明日的孤魂》', role: '戲劇顧問', category: 'text' },
  { id: '2023-operation-mimi', year: '2023', title: '秋天藝術節：兩廳院製作《Operation:1’71701’ / 彌》', role: '文本協力', category: 'text' },
  { id: '2022-herb-gathering', year: '2022', title: '衛武營馬戲平台：真雲林閣掌中劇團 × 方式馬戲《採藥記》', role: '編劇', category: 'text' },
  { id: '2022-bye-intern', year: '2022', title: '臺北兒童藝術節《掰掰見習生》', role: '戲劇顧問、文本協力', category: 'text' },
  { id: '2022-three-lives', year: '2022', title: '北藝開幕季《三生萬物》', role: '文本協力', category: 'text' },
  { id: '2021-town-without-god', year: '2021', title: '秋天藝術節：兩廳院製作《神不在的小鎮》', role: '編劇', category: 'text' },
  { id: '2020-tomorrow-club', year: '2020', title: '驚喜製造 × 進港浪《明日俱樂部》', role: '文本協力', category: 'text' },
  { id: '2019-tipsy-hotel', year: '2019', title: '驚喜製造 × 進港浪《微醺大飯店》', role: '文本協力', category: 'text' },
  { id: '2018-words-of-the-fallen', year: '2018', title: '阮劇團第六屆劇本農場計畫《落人之語》', role: '編劇', category: 'text' },
  { id: '2015-sea', year: '2015', title: '第十七屆台北文學獎劇本組首獎《海》', role: '編劇', category: 'text', note: '台北文學獎劇本組首獎' },

  { id: '2024-husky', year: '2024', title: '電視動畫《哈士奇》', role: '編劇總籌', category: 'screen' },
  { id: '2022-sacred-tree-island', year: '2022', title: '電視動畫《神木島》', role: '編劇', category: 'screen' },
  { id: '2021-night-watch', year: '2021', title: '《守夜人生》', role: '編劇', category: 'screen', note: '電視節目劇本創作獎入圍' },
  { id: '2019-breaking-the-siege', year: '2019–2020', title: '文化部電視劇本開發補助申請案《解圍之子》', role: '編劇統籌', category: 'screen' },
  { id: '2017-sea-mermaid', year: '2017', title: '電視電影《海人魚》', role: '編劇', category: 'screen', note: '入圍金鐘獎最佳電視電影' },
  { id: '2017-easy-to-call-cut', year: '2017', title: '《輕易喊卡是有罪的》', role: '編劇', category: 'screen', note: '電視節目劇本創作獎入圍' },
  { id: '2016-thunderbolt-electric-doll', year: '2016', title: '電視劇《霹靂電娃》', role: '編劇', category: 'screen' },

  { id: '2024-animal-soul-friends', year: '2024', title: '毛毛總動員《靈魂動物之友》', role: '心理測驗設計', category: 'other' },
  { id: '2022-elephant-gym-mind-gymnastics', year: '2022', title: '樂團〈大象體操〉專輯試聽《心靈體操》', role: '心理測驗設計', category: 'other' },
  { id: '2021-marici-novel', year: '2021', title: '國藝會常態補助計畫－文學小說《摩利支天女》', role: '小說創作', category: 'other' },
];

export const teachingExperience = [
  '某某某的工具箱劇團：青少年劇場培訓暨展演計畫－編劇教學',
  '桃托邦藝文聯盟：劇本故事創作工作坊－編劇教學',
  '伊甸社會福利基金會活泉之家：故事說讀演課程－戲劇、寫作教學',
  '重修舊好工作站：故事創作課程－寫作教學',
  '演洋娛業《末日下，剩下／還有 我們》線上實境創作體驗企劃－編劇教學',
  '鄰人製作：盲人戲劇工作坊－戲劇教學',
  '臺灣視覺希望協會：盲人戲劇工作坊－戲劇教學',
  '東默農：原子編劇課－編劇教學',
  '台大醫學校區藝術季：一起療劇場《噓！》－戲劇教學',
  '聖約翰大學數位文創系－故事寫作課程講師',
  '輔仁大學戲劇社－編劇教學',
  '文化大學戲劇社－編劇教學',
];
