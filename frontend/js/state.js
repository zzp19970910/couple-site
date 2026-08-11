let STATE = {
  page: 'home',
  coupleInfo: null,
  coins: 0,
  tree: null,
  pet: null,
  selectedMood: null
};

const MENU_CONFIG = [
  { group: '🏠 核心空间', items: [
    { id: 'home', icon: '🏠', label: '首页', bottom: true },
    { id: 'tree', icon: '🌱', label: '爱情树' },
    { id: 'pet', icon: '🐱', label: '宠物养成' },
  ]},
  { group: '💝 记录珍藏', items: [
    { id: 'diary', icon: '📖', label: '情侣日记', bottom: true },
    { id: 'photo', icon: '📷', label: '照片墙' },
    { id: 'bucket', icon: '✅', label: '100件小事' },
    { id: 'footprint', icon: '🗺️', label: '足迹地图' },
    { id: 'anni', icon: '🎉', label: '纪念日' },
    { id: 'song', icon: '🎵', label: '情侣歌单' },
  ]},
  { group: '🎮 互动游戏', items: [
    { id: 'game', icon: '🎮', label: '互动中心', bottom: true },
    { id: 'mood', icon: '🌤️', label: '心情墙' },
    { id: 'hug', icon: '🤗', label: '云抱抱' },
    { id: 'miss', icon: '💗', label: '想念计数器' },
    { id: 'dailyQ', icon: '❓', label: '每日灵魂拷问' },
    { id: 'decide', icon: '🎲', label: '抽决定盲盒' },
    { id: 'truth', icon: '🔥', label: '真心话大冒险' },
  ]},
  { group: '🏡 养成小家', items: [
    { id: 'task', icon: '📋', label: '每日任务' },
    { id: 'room', icon: '🏡', label: '虚拟小屋' },
    { id: 'piggy', icon: '🐷', label: '共同存钱罐' },
  ]},
  { group: '✨ 暖心工具', items: [
    { id: 'tool', icon: '💫', label: '更多工具', bottom: true },
    { id: 'letter', icon: '💌', label: '风铃留言' },
    { id: 'timeLetter', icon: '✉️', label: '时光慢递' },
    { id: 'loveLetter', icon: '💕', label: '小情书' },
    { id: 'meal', icon: '🍜', label: '今天吃什么' },
    { id: 'meet', icon: '🚄', label: '见面倒计时' },
    { id: 'flag', icon: '🚩', label: '情侣Flag墙' },
    { id: 'fitness', icon: '💪', label: '健身打卡搭子' },
    { id: 'reading', icon: '📚', label: '读书打卡' },
    { id: 'report', icon: '📊', label: '每周恋爱成绩单' },
    { id: 'mediator', icon: '🕊️', label: '吵架调解员' },
    { id: 'story', icon: '📕', label: '爱情故事书' },
  ]},
  { group: '⚙️ 设置', items: [
    { id: 'settings', icon: '⚙️', label: '设置', bottom: true },
  ]}
];
const BOTTOM_NAV = [
  { id: 'home', icon: '🏠', label: '首页' },
  { id: 'diary', icon: '📖', label: '记录' },
  { id: 'game', icon: '🎮', label: '互动' },
  { id: 'tool', icon: '💫', label: '工具' },
  { id: 'settings', icon: '⚙️', label: '我的' },
];
const TITLES = {
  home: '🏠 首页', tree: '🌱 爱情树', pet: '🐱 宠物养成',
  diary: '📖 情侣日记', photo: '📷 照片墙', bucket: '✅ 100件小事',
  footprint: '🗺️ 足迹地图', anni: '🎉 纪念日', song: '🎵 情侣歌单',
  game: '🎮 互动中心', mood: '🌤️ 心情墙', hug: '🤗 云抱抱',
  miss: '💗 想念计数器', dailyQ: '❓ 每日灵魂拷问', decide: '🎲 抽决定盲盒',
  truth: '🔥 真心话大冒险', task: '📋 每日任务', room: '🏡 虚拟小屋',
  piggy: '🐷 共同存钱罐', tool: '💫 更多工具', letter: '💌 风铃留言',
  timeLetter: '✉️ 时光慢递', loveLetter: '💕 小情书', meal: '🍜 今天吃什么',
  meet: '🚄 见面倒计时', flag: '🚩 Flag墙', fitness: '💪 健身打卡',
  reading: '📚 读书打卡', report: '📊 每周成绩单', mediator: '🕊️ 吵架调解员',
  story: '📕 爱情故事书', settings: '⚙️ 设置'
};

const loadCoupleInfo = async () => {
  const data = await fetchJSON(`${API}/couple-info`);
  if (data) {
    STATE.coupleInfo = data.info; STATE.coins = data.coins;
    STATE.tree = data.tree; STATE.pet = data.pet;
    const el = document.getElementById('sidebarCoins');
    if (el) el.textContent = STATE.coins;
  }
};
const loadDailyWord = async () => {
  const w = await fetchJSON(`${API}/daily-love-word`);
  const el = document.getElementById('dailyWord');
  if (w?.word && el) el.textContent = '💬 ' + w.word;
};

window.STATE = STATE;
window.MENU_CONFIG = MENU_CONFIG;
window.BOTTOM_NAV = BOTTOM_NAV;
window.TITLES = TITLES;
window.loadCoupleInfo = loadCoupleInfo;
window.loadDailyWord = loadDailyWord;