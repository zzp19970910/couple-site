const showToast = (msg, duration = 2200) => {
  const t = document.getElementById('toast');
  if (!t) { console.log('[toast]', msg); return; }
  t.textContent = msg;
  t.classList.remove('hidden');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.add('hidden'), duration);
};

const openModal = (title, bodyHTML) => {
  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalBody').innerHTML = bodyHTML;
  document.getElementById('modalOverlay').classList.remove('hidden');
};
const closeModal = (e) => { if (e && e.target.id !== 'modalOverlay') return; closeAllModals(); };
const closeAllModals = () => document.getElementById('modalOverlay').classList.add('hidden');

const daysBetween = (s) => {
  if (!s) return 0;
  const t = new Date(s), n = new Date();
  n.setHours(0,0,0,0); t.setHours(0,0,0,0);
  return Math.max(0, Math.floor((n - t)/(86400000)));
};
const daysUntil = (s, repeat=false) => {
  if (!s) return 0;
  const now = new Date(); now.setHours(0,0,0,0);
  if (repeat) {
    const md = s.slice(5);
    let target = new Date(now.getFullYear() + '-' + md); target.setHours(0,0,0,0);
    if (target < now) target = new Date((now.getFullYear()+1) + '-' + md);
    return Math.ceil((target-now)/86400000);
  }
  const t = new Date(s); t.setHours(0,0,0,0);
  return Math.ceil((t-now)/86400000);
};
const formatDate = (d) => {
  const dt = typeof d === 'string' ? new Date(d) : d;
  return `${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,'0')}-${String(dt.getDate()).padStart(2,'0')}`;
};
const todayStr = () => formatDate(new Date());

const initNav = () => {
  const el = document.getElementById('sidebarMenu');
  if (el) el.innerHTML = MENU_CONFIG.map(g => `
    <div class="menu-group-title">${g.group}</div>
    ${g.items.map(it => `
      <div class="menu-item ${STATE.page === it.id ? 'active' : ''}" onclick="navigate('${it.id}')">
        <span class="icon">${it.icon}</span><span>${it.label}</span>
      </div>`).join('')}
  `).join('');
  const bn = document.getElementById('bottomNav');
  if (bn) bn.innerHTML = BOTTOM_NAV.map(it => `
    <div class="bottom-nav-item ${STATE.page === it.id ? 'active' : ''}" onclick="navigate('${it.id}')">
      <span class="icon">${it.icon}</span><span>${it.label}</span>
    </div>`).join('');
  const mt = document.getElementById('menuToggle');
  if (mt) mt.onclick = () => document.getElementById('sidebar').classList.toggle('open');
};

const navigate = (pageId) => {
  STATE.page = pageId;
  document.getElementById('sidebar')?.classList.remove('open');
  const ht = document.getElementById('headerTitle');
  if (ht) ht.textContent = TITLES[pageId] || pageId;
  const t = TITLES[pageId]; if (t) document.title = t + ' · 情侣空间';
  initNav();
  renderPage();
  window.scrollTo(0, 0);
};

const FAB_ACTIONS = {
  home: [{icon:'🏠',label:'回到首页',onclick:"navigate('home')"}],
  diary: [{icon:'📝',label:'写日记',onclick:'openAddDiary()'}],
  photo: [{icon:'📷',label:'上传照片',onclick:'openAddPhoto()'}],
  bucket: [{icon:'✅',label:'加心愿',onclick:'openAddBucket()'}],
  anni: [{icon:'🎉',label:'加纪念日',onclick:'openAddAnni()'}],
  song: [{icon:'🎵',label:'加歌曲',onclick:'openAddSong()'}],
  footprint: [{icon:'📍',label:'加足迹',onclick:'openAddFootprint()'}],
  letter: [{icon:'🎐',label:'挂风铃',onclick:'openAddWindMessage()'}],
  timeLetter: [{icon:'✉️',label:'写时光信',onclick:'openAddTimeLetter()'}],
  loveLetter: [{icon:'💌',label:'写情书',onclick:'openAddLoveLetter()'}],
  meal: [{icon:'🍽️',label:'记录美食',onclick:'openAddMeal(1)'}],
  flag: [{icon:'🚩',label:'立Flag',onclick:'openAddFlag()'}],
  fitness: [{icon:'💪',label:'健身打卡',onclick:'openAddFitness()'}],
  reading: [{icon:'📚',label:'读书打卡',onclick:'openAddReading()'}],
  pet: [{icon:'🍖',label:'喂宠物',onclick:'feedPet()'},{icon:'💖',label:'陪玩',onclick:'playPet()'}],
  tree: [{icon:'💧',label:'浇水',onclick:'waterTree()'},{icon:'🧪',label:'施肥 (+8币)',onclick:'fertilizeTree()'}],
  piggy: [{icon:'🐷',label:'新建存钱罐',onclick:'openAddPiggyBank()'}],
};
window.FAB_ACTIONS = FAB_ACTIONS;

const addFloatingFab = () => {
  let old = document.getElementById('fab');
  if (old) old.remove();
  const actions = FAB_ACTIONS[STATE.page];
  if (!actions || actions.length === 0) return;
  const fab = document.createElement('div');
  fab.id = 'fab';
  fab.className = 'floating-fab';
  if (actions.length === 1) {
    fab.innerHTML = `<button class="fab-main" onclick="${actions[0].onclick}">${actions[0].icon}</button>`;
  } else {
    fab.innerHTML = `<div class="fab-menu">
      <button class="fab-main" onclick="toggleFabMenu()">${STATE._fabOpen?'✕':'➕'}</button>
      <div class="fab-actions ${STATE._fabOpen?'show':''}">
        ${actions.slice().reverse().map(a => `<button class="fab-action" onclick="${a.onclick}" title="${a.label}">
          ${a.icon}<span class="fab-action-label">${a.label}</span></button>`).join('')}
      </div></div>`;
  }
  document.body.appendChild(fab);
};
const toggleFabMenu = () => {
  STATE._fabOpen = !STATE._fabOpen;
  const a = document.querySelector('#fab .fab-actions');
  const m = document.querySelector('#fab .fab-main');
  if (a) a.classList.toggle('show');
  if (m) m.textContent = STATE._fabOpen ? '✕' : '➕';
};

const bindTagSelect = (id) => {
  const c = document.getElementById(id); if (!c) return;
  c.querySelectorAll('.tag-option').forEach(t => t.onclick = () => {
    c.querySelectorAll('.tag-option').forEach(x => x.classList.remove('selected')); t.classList.add('selected');
  });
};
const getSelectedTag = (id, attr='data-v') => document.querySelector(`#${id} .tag-option.selected`)?.getAttribute(attr);

const bindAvatarSelect = (id) => {
  document.querySelectorAll(`#${id} .avatar-option`).forEach(a => a.onclick = () => {
    document.querySelectorAll(`#${id} .avatar-option`).forEach(x => x.classList.remove('selected'));
    a.classList.add('selected');
    STATE['selected' + id.charAt(0).toUpperCase() + id.slice(1)] = a.getAttribute('data-a');
  });
};

const getHeader = () => {
  const days = daysBetween(STATE.coupleInfo?.together_date || '2024-01-01');
  const p1 = STATE.coupleInfo?.partner1_name || '宝贝1', p2 = STATE.coupleInfo?.partner2_name || '宝贝2';
  const a1 = STATE.coupleInfo?.partner1_avatar || '💑', a2 = STATE.coupleInfo?.partner2_avatar || '💖';
  return `<div class="hero-card">
    <div class="together-days"><div class="days-label">我们已经在一起</div>
    <div class="days-number">${days}</div><div class="days-suffix">天 💕</div></div>
    <div class="partners-row">
      <div class="partner"><div class="partner-avatar">${a1}</div><div class="partner-name">${p1}</div></div>
      <div class="heart-bridge">💞</div>
      <div class="partner"><div class="partner-avatar">${a2}</div><div class="partner-name">${p2}</div></div>
    </div></div>`;
};

window.showToast = showToast;
window.openModal = openModal;
window.closeModal = closeModal;
window.closeAllModals = closeAllModals;
window.daysBetween = daysBetween;
window.daysUntil = daysUntil;
window.formatDate = formatDate;
window.todayStr = todayStr;
window.initNav = initNav;
window.navigate = navigate;
window.addFloatingFab = addFloatingFab;
window.toggleFabMenu = toggleFabMenu;
window.bindTagSelect = bindTagSelect;
window.getSelectedTag = getSelectedTag;
window.bindAvatarSelect = bindAvatarSelect;
window.getHeader = getHeader;