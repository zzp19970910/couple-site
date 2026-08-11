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

const daysBetween = (dateStr) => {
  const start = new Date(dateStr);
  const now = new Date();
  return Math.floor((now - start) / (1000 * 60 * 60 * 24)) + 1;
};
const daysUntil = (dateStr, repeat = true) => {
  const target = new Date(dateStr);
  const now = new Date();
  if (repeat) {
    target.setFullYear(now.getFullYear());
    if (target < now) target.setFullYear(now.getFullYear() + 1);
  }
  return Math.ceil((target - now) / (1000 * 60 * 60 * 24));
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
  initNav();
  renderPage();
  window.scrollTo(0, 0);
};

const ADD_FAB_PAGES = ['diary','photo','bucket','anni','song','letter','loveLetter','flag','fitness','reading','piggy','footprint','meal','timeLetter'];
const addFloatingFab = () => {
  if (ADD_FAB_PAGES.includes(STATE.page)) {
    const fab = document.createElement('button');
    fab.className = 'add-fab'; fab.innerHTML = '+';
    fab.onclick = pageAddAction;
    document.getElementById('pageContainer').appendChild(fab);
  }
};
const pageAddAction = () => {
  const p = STATE.page;
  const map = {
    diary: openAddDiary, photo: openAddPhoto, bucket: openAddBucket, anni: openAddAnni,
    song: openAddSong, letter: openAddWindMessage, loveLetter: openAddLoveLetter,
    flag: openAddFlag, fitness: openAddFitness, reading: openAddReading,
    piggy: openAddPiggyBank, footprint: openAddFootprint, meal: openAddMeal, timeLetter: openAddTimeLetter
  };
  if (map[p]) map[p]();
};

const bindTagSelect = (id) => {
  const c = document.getElementById(id); if (!c) return;
  c.querySelectorAll('.tag-option').forEach(t => t.onclick = () => {
    c.querySelectorAll('.tag-option').forEach(x => x.classList.remove('selected')); t.classList.add('selected');
  });
};
const getSelectedTag = (id, attr) => document.querySelector(`#${id} .tag-option.selected`)?.getAttribute(attr);

const bindAvatarSelect = (id) => {
  document.querySelectorAll(`#${id} .avatar-option`).forEach(a => a.onclick = () => {
    document.querySelectorAll(`#${id} .avatar-option`).forEach(x => x.classList.remove('selected'));
    a.classList.add('selected');
    STATE['selected' + id.charAt(0).toUpperCase() + id.slice(1)] = a.getAttribute('data-e');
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
window.pageAddAction = pageAddAction;
window.bindTagSelect = bindTagSelect;
window.getSelectedTag = getSelectedTag;
window.bindAvatarSelect = bindAvatarSelect;
window.getHeader = getHeader;