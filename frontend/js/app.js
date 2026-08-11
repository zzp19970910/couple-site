const AVATARS = ['💑','😻','🐱','🐶','🦊','🐻','🐨','🐼','🦁','🐸','🐵','🦄','🐰','🐯','🐷','🐙','🦋','🌸','⭐','🌈'];
window.AVATARS = AVATARS;

const todayStr = () => new Date().toISOString().slice(0,10);
window.todayStr = todayStr;

const daysBetween = (s) => {
  if (!s) return 0;
  const t = new Date(s), n = new Date();
  n.setHours(0,0,0,0); t.setHours(0,0,0,0);
  return Math.max(0, Math.floor((n - t)/(86400000)));
};
window.daysBetween = daysBetween;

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
window.daysUntil = daysUntil;

const formatDate = (d) => {
  const y = d.getFullYear();
  const m = String(d.getMonth()+1).padStart(2,'0');
  const day = String(d.getDate()).padStart(2,'0');
  return `${y}-${m}-${day}`;
};
window.formatDate = formatDate;

const loadCoupleInfo = async () => {
  const c = await fetchJSON(`${API}/couple-info`);
  if (c) {
    STATE.coupleInfo = c;
    if (!c.partner1_name || !c.partner2_name) setTimeout(() => openCoupleSetup(), 500);
  }
  const coins = await fetchJSON(`${API}/coins`);
  STATE.coins = coins?.total || 0;
  const tree = await fetchJSON(`${API}/tree`);
  STATE.tree = tree || null;
  const pet = await fetchJSON(`${API}/pet`);
  STATE.pet = pet || null;
  updateCoinsUI();
  return c;
};
window.loadCoupleInfo = loadCoupleInfo;

const updateCoinsUI = () => {
  const e = document.getElementById('coinsBadge');
  if (e) e.textContent = (STATE.coins || 0) + '🪙';
};
window.updateCoinsUI = updateCoinsUI;

const getHeader = () => {
  const c = STATE.coupleInfo;
  const total = daysBetween(c?.together_date);
  if (!c) return '';
  return `<div class="header-card">
    <div class="flex-between mb-16">
      <div class="avatar-xl">${c.partner1_avatar||'💑'}</div>
      <div style="text-align:center;flex:1;">
        <div class="text-xs text-light">我们在一起</div>
        <div style="font-size:26px;font-weight:900;color:var(--primary);margin:4px 0;">${total}<span style="font-size:14px;margin-left:2px;">天</span></div>
        <div style="font-size:12px;">${c.partner1_name||'宝贝1'} <span style="color:#e91e63;">❤</span> ${c.partner2_name||'宝贝2'}</div>
      </div>
      <div class="avatar-xl">${c.partner2_avatar||'💖'}</div>
    </div>
  </div>`;
};
window.getHeader = getHeader;

const openCoupleSetup = () => {
  openModal('💑 初次见面，请填写我们的信息', `
    <div class="grid-2">
      <div class="form-group"><label>宝贝1 昵称</label><input id="p1Name" placeholder="比如：小明"></div>
      <div class="form-group"><label>宝贝2 昵称</label><input id="p2Name" placeholder="比如：小红"></div>
      <div class="form-group"><label>宝贝1 头像</label>
      <div class="avatar-select" id="p1Avatar">${AVATARS.map((a,i)=>`<div class="avatar-option ${i===0?'selected':''}" data-a="${a}">${a}</div>`).join('')}</div></div>
      <div class="form-group"><label>宝贝2 头像</label>
      <div class="avatar-select" id="p2Avatar">${AVATARS.map((a,i)=>`<div class="avatar-option ${i===1?'selected':''}" data-a="${a}">${a}</div>`).join('')}</div></div>
    </div>
    <div class="form-group"><label>我们在一起的日子</label><input type="date" id="tDate" value="${todayStr()}"></div>
    <button class="btn btn-primary btn-block" onclick="submitSetup()">💝 开始我们的故事</button>`);
  ['p1Avatar','p2Avatar'].forEach(id => {
    document.querySelectorAll(`#${id} .avatar-option`).forEach(a => a.onclick = () => {
      document.querySelectorAll(`#${id} .avatar-option`).forEach(x=>x.classList.remove('selected')); a.classList.add('selected');
    });
  });
};
window.openCoupleSetup = openCoupleSetup;

const submitSetup = async () => {
  const p1 = document.getElementById('p1Name').value.trim();
  const p2 = document.getElementById('p2Name').value.trim();
  const td = document.getElementById('tDate').value;
  if (!p1 || !p2) return showToast('请填写昵称');
  const p1a = document.querySelector('#p1Avatar .avatar-option.selected')?.getAttribute('data-a') || '💑';
  const p2a = document.querySelector('#p2Avatar .avatar-option.selected')?.getAttribute('data-a') || '💖';
  const r = await fetchJSON(`${API}/couple-info`,{method:'POST',body:JSON.stringify({partner1_name:p1,partner2_name:p2,partner1_avatar:p1a,partner2_avatar:p2a,together_date:td})});
  if (r) {
    STATE.coupleInfo = r; closeAllModals(); initNav(); showToast('💝 已保存！愿你们长久~'); renderPage();
  }
};
window.submitSetup = submitSetup;

const bindTagSelect = (id) => {
  document.querySelectorAll(`#${id} .tag-option`).forEach(t => {
    t.onclick = () => {
      document.querySelectorAll(`#${id} .tag-option`).forEach(x=>x.classList.remove('selected'));
      t.classList.add('selected');
    };
  });
};
window.bindTagSelect = bindTagSelect;

const getSelectedTag = (id, attr='data-v') => {
  return document.querySelector(`#${id} .tag-option.selected`)?.getAttribute(attr);
};
window.getSelectedTag = getSelectedTag;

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
window.addFloatingFab = addFloatingFab;

const toggleFabMenu = () => {
  STATE._fabOpen = !STATE._fabOpen;
  const a = document.querySelector('#fab .fab-actions');
  const m = document.querySelector('#fab .fab-main');
  if (a) a.classList.toggle('show');
  if (m) m.textContent = STATE._fabOpen ? '✕' : '➕';
};
window.toggleFabMenu = toggleFabMenu;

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

const doTask = async (id) => {
  const r = await fetchJSON(`${API}/tasks/${id}/do`,{method:'POST'});
  if (r?.ok) {
    showToast(`✅ 任务完成 +${r.reward||0}🪙`);
    await loadCoupleInfo();
    renderPage();
  } else {
    showToast(r?.error || '已完成过');
  }
};
window.doTask = doTask;

const renderPage = async () => {
  const page = STATE.page;
  document.getElementById('pageContainer').innerHTML = `<div style="text-align:center;padding:60px 20px;color:var(--primary);"><span class="emoji" style="font-size:42px;display:block;margin-bottom:16px;">⏳</span>加载中...</div>`;
  if (STATE._fabOpen) { STATE._fabOpen = false; const f = document.getElementById('fab'); if (f) f.remove(); }
  switch (page) {
    case 'home': return await renderHome();
    case 'tree': return await renderTree();
    case 'pet': return await renderPet();
    case 'room': return renderRoom();
    case 'bucket': return await renderBucket();
    case 'diary': return await renderDiary();
    case 'photo': return await renderPhoto();
    case 'anni': return await renderAnni();
    case 'song': return await renderSong();
    case 'footprint': return await renderFootprint();
    case 'mood': return await renderMood();
    case 'settings': return await renderSettings();
    case 'game': return renderGame();
    case 'hug': return await renderHug();
    case 'miss': return await renderMiss();
    case 'dailyQ': return await renderDailyQ();
    case 'decide': return await renderDecide();
    case 'truth': return renderTruth();
    case 'mediator': return renderMediator();
    case 'story': return await renderStory();
    case 'task': return await renderTask();
    case 'tool': return renderTool();
    case 'letter': return await renderLetter();
    case 'timeLetter': return await renderTimeLetter();
    case 'loveLetter': return await renderLoveLetter();
    case 'meal': return await renderMeal();
    case 'meet': return await renderMeet();
    case 'flag': return await renderFlag();
    case 'fitness': return await renderFitness();
    case 'reading': return await renderReading();
    case 'report': return await renderReport();
    case 'piggy': return await renderPiggy();
    default: return await renderHome();
  }
};
window.renderPage = renderPage;

const navigate = (page) => {
  STATE.page = page;
  initNav();
  renderPage();
  window.scrollTo(0,0);
  const t = TITLES[page]; if (t) document.title = t + ' · 情侣空间';
};
window.navigate = navigate;

const init = async () => {
  STATE = STATE || { page: 'home' };
  initNav();
  updateCoinsUI();
  await loadCoupleInfo();
  await renderPage();
  if (typeof upgradePhotos === 'function') upgradePhotos();
  setTimeout(() => {
    const old = document.getElementById('oldAppCleanup');
    if (old) old.remove();
  }, 1000);
};
window.init = init;

document.addEventListener('DOMContentLoaded', init);