const AVATARS = ['💑','😻','🐱','🐶','🦊','🐻','🐨','🐼','🦁','🐸','🐵','🦄','🐰','🐯','🐷','🐙','🦋','🌸','⭐','🌈'];
window.AVATARS = AVATARS;

window.addEventListener('error', (e) => {
  try { showToast('💥 JS错误: ' + (e.message || e.error || 'unknown').slice(0,40), 4000, 'danger'); } catch(_) {}
  console.error('[GLOBAL ERROR]', e.error || e.message, e.filename, e.lineno, e.colno);
});
window.addEventListener('unhandledrejection', (e) => {
  try { showToast('💥 未处理: ' + (e.reason?.message || String(e.reason||'')).slice(0,40), 4000, 'danger'); } catch(_) {}
  console.error('[UNHANDLED PROMISE]', e.reason);
});

const loadCoupleInfo = async () => {
  if (!STATE.coupleInfo) STATE.coupleInfo = {};
  const c = await fetchJSON(`${API}/couple-info`);
  if (c && typeof c === 'object') {
    STATE.coupleInfo = c.info && typeof c.info === 'object' ? c.info : (c.partner1_name ? c : {});
    STATE.coins = typeof c.coins === 'number' ? c.coins : (typeof c.coins_total === 'number' ? c.coins_total : (c.coins?.total ?? 0));
    STATE.tree = c.tree || null;
    STATE.pet = c.pet || null;
    if (!STATE.coupleInfo.partner1_name || !STATE.coupleInfo.partner2_name) setTimeout(() => { try { openCoupleSetup(); } catch(_){} }, 500);
  } else {
    STATE.coupleInfo = STATE.coupleInfo || {}; STATE.coins = STATE.coins || 0; STATE.tree = STATE.tree || null; STATE.pet = STATE.pet || null;
  }
  try { updateCoinsUI(); } catch(_) {}
  return STATE.coupleInfo;
};
window.loadCoupleInfo = loadCoupleInfo;
window.debugState = () => JSON.parse(JSON.stringify(STATE));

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
  try {
    document.getElementById('pageContainer').innerHTML = `<div style="text-align:center;padding:60px 20px;color:var(--primary);"><span class="emoji" style="font-size:42px;display:block;margin-bottom:16px;">⏳</span>加载中...</div>`;
    if (STATE._fabOpen) { STATE._fabOpen = false; const f = document.getElementById('fab'); if (f) f.remove(); }
    if (!STATE.coupleInfo) STATE.coupleInfo = {};
    switch (page) {
      case 'home': return await renderHome();
      case 'tree': return typeof renderTree==='function' ? await renderTree() : showToast('⚠️ 爱情树暂不可用');
      case 'pet': return typeof renderPet==='function' ? await renderPet() : showToast('⚠️ 宠物暂不可用');
      case 'room': return typeof renderRoom==='function' ? renderRoom() : showToast('⚠️ 小屋暂不可用');
      case 'bucket': return typeof renderBucket==='function' ? await renderBucket() : showToast('⚠️ 心愿单暂不可用');
      case 'diary': return typeof renderDiary==='function' ? await renderDiary() : showToast('⚠️ 日记暂不可用');
      case 'photo': return typeof renderPhoto==='function' ? await renderPhoto() : showToast('⚠️ 照片墙暂不可用');
      case 'anni': return typeof renderAnni==='function' ? await renderAnni() : showToast('⚠️ 纪念日暂不可用');
      case 'song': return typeof renderSong==='function' ? await renderSong() : showToast('⚠️ 歌单暂不可用');
      case 'footprint': return typeof renderFootprint==='function' ? await renderFootprint() : showToast('⚠️ 足迹暂不可用');
      case 'mood': return typeof renderMood==='function' ? await renderMood() : showToast('⚠️ 心情墙暂不可用');
      case 'settings': return typeof renderSettings==='function' ? await renderSettings() : showToast('⚠️ 设置暂不可用');
      case 'game': return typeof renderGame==='function' ? renderGame() : showToast('⚠️ 互动中心暂不可用');
      case 'hug': return typeof renderHug==='function' ? await renderHug() : showToast('⚠️ 云抱抱暂不可用');
      case 'miss': return typeof renderMiss==='function' ? await renderMiss() : showToast('⚠️ 想念计数器暂不可用');
      case 'dailyQ': return typeof renderDailyQ==='function' ? await renderDailyQ() : showToast('⚠️ 每日拷问暂不可用');
      case 'decide': return typeof renderDecide==='function' ? await renderDecide() : showToast('⚠️ 抽盲盒暂不可用');
      case 'truth': return typeof renderTruth==='function' ? renderTruth() : showToast('⚠️ 真心话暂不可用');
      case 'mediator': return typeof renderMediator==='function' ? renderMediator() : showToast('⚠️ 调解员暂不可用');
      case 'story': return typeof renderStory==='function' ? await renderStory() : showToast('⚠️ 故事书暂不可用');
      case 'task': return typeof renderTask==='function' ? await renderTask() : showToast('⚠️ 任务暂不可用');
      case 'tool': return typeof renderTool==='function' ? renderTool() : showToast('⚠️ 工具暂不可用');
      case 'letter': return typeof renderLetter==='function' ? await renderLetter() : showToast('⚠️ 风铃留言暂不可用');
      case 'timeLetter': return typeof renderTimeLetter==='function' ? await renderTimeLetter() : showToast('⚠️ 时光慢递暂不可用');
      case 'loveLetter': return typeof renderLoveLetter==='function' ? await renderLoveLetter() : showToast('⚠️ 小情书暂不可用');
      case 'meal': return typeof renderMeal==='function' ? await renderMeal() : showToast('⚠️ 吃什么暂不可用');
      case 'meet': return typeof renderMeet==='function' ? await renderMeet() : showToast('⚠️ 见面倒计时暂不可用');
      case 'flag': return typeof renderFlag==='function' ? await renderFlag() : showToast('⚠️ Flag墙暂不可用');
      case 'fitness': return typeof renderFitness==='function' ? await renderFitness() : showToast('⚠️ 健身暂不可用');
      case 'reading': return typeof renderReading==='function' ? await renderReading() : showToast('⚠️ 读书暂不可用');
      case 'report': return typeof renderReport==='function' ? await renderReport() : showToast('⚠️ 成绩单暂不可用');
      case 'piggy': return typeof renderPiggy==='function' ? await renderPiggy() : showToast('⚠️ 存钱罐暂不可用');
      default: return await renderHome();
    }
  } catch (e) {
    console.error('[RENDER PAGE CRASH]', page, e);
    document.getElementById('pageContainer').innerHTML = `
      <div style="padding:40px 20px;max-width:560px;margin:0 auto;">
        <div class="card" style="background:linear-gradient(135deg,#ffebee,#ffcdd2);border:2px solid #ef9a9a;">
          <div style="text-align:center;font-size:56px;margin-bottom:12px;">🚨</div>
          <div class="card-title" style="color:#c62828;">页面渲染出了点小问题</div>
          <div style="background:#fff;padding:14px;border-radius:10px;font-family:monospace;font-size:12px;color:#b71c1c;margin-bottom:16px;word-break:break-all;">
            <strong>页面:</strong> ${page}<br>
            <strong>错误:</strong> ${(e && e.message) ? e.message : String(e)}<br>
            ${(e && e.stack) ? '<br><details><summary>堆栈</summary><pre style="max-height:180px;overflow:auto;margin:0;">'+e.stack.slice(0,1200)+'</pre></details>' : ''}
          </div>
          <button class="btn btn-primary btn-block" onclick="STATE.page='home';renderPage();">🏠 回到首页</button>
          <button class="btn btn-secondary btn-block mt-8" onclick="location.reload()">🔄 重新加载</button>
        </div>
        <p style="text-align:center;font-size:12px;color:#666;margin-top:20px;">如果反复出现，可以把上面的错误信息告诉 TA 一起排查哦~</p>
      </div>`;
  }
};
window.renderPage = renderPage;

const init = async () => {
  STATE = STATE || { page: 'home' };
  if (!STATE.coupleInfo) STATE.coupleInfo = {};
  try { initNav(); } catch(e) { console.error('initNav fail',e); }
  try { updateCoinsUI(); } catch(e) { console.error('updateCoinsUI fail',e); }
  try { await loadDailyWord(); } catch(e) {}
  try { await loadCoupleInfo(); } catch(e) { console.error('loadCoupleInfo fail',e); }
  await renderPage();
  if (typeof upgradePhotos === 'function') try { upgradePhotos(); } catch(_) {}
};
window.init = init;

document.addEventListener('DOMContentLoaded', init);