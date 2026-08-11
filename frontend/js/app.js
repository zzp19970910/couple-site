const AVATARS = ['💑','😻','🐱','🐶','🦊','🐻','🐨','🐼','🦁','🐸','🐵','🦄','🐰','🐯','🐷','🐙','🦋','🌸','⭐','🌈'];
window.AVATARS = AVATARS;

const loadCoupleInfo = async () => {
  const c = await fetchJSON(`${API}/couple-info`);
  if (c) {
    STATE.coupleInfo = c.info || {};
    STATE.coins = typeof c.coins === 'number' ? c.coins : (c.coins?.total ?? 0);
    STATE.tree = c.tree || null;
    STATE.pet = c.pet || null;
    if (!STATE.coupleInfo.partner1_name || !STATE.coupleInfo.partner2_name) setTimeout(() => openCoupleSetup(), 500);
  } else {
    STATE.coupleInfo = {}; STATE.coins = 0; STATE.tree = null; STATE.pet = null;
  }
  updateCoinsUI();
  return STATE.coupleInfo;
};
window.loadCoupleInfo = loadCoupleInfo;

const updateCoinsUI = () => {
  const e = document.getElementById('sidebarCoins');
  if (e) e.textContent = (STATE.coins || 0) + '';
};
window.updateCoinsUI = updateCoinsUI;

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
  bindAvatarSelect('p1Avatar');
  bindAvatarSelect('p2Avatar');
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
    closeAllModals(); showToast('💝 已保存！愿你们长久~'); await loadCoupleInfo(); initNav(); renderPage();
  }
};
window.submitSetup = submitSetup;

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

const init = async () => {
  STATE = STATE || { page: 'home' };
  initNav();
  updateCoinsUI();
  try { await loadDailyWord(); } catch(e) {}
  await loadCoupleInfo();
  await renderPage();
  if (typeof upgradePhotos === 'function') upgradePhotos();
};
window.init = init;

document.addEventListener('DOMContentLoaded', init);