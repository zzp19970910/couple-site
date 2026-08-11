const renderLetter = async () => {
  const list = await fetchJSON(`${API}/wind-messages`) || [];
  const colors = ['#ffb7c5','#ff8fa3','#ffd3a5','#fdcbf1','#a1c4fd','#c2e9fb','#d4fc79','#96e6a1','#ffecd2','#fcb69f','#e0c3fc','#8ec5fc'];
  document.getElementById('pageContainer').innerHTML = `
    <div class="card" style="background:linear-gradient(135deg,#e0f7fa,#b2ebf2);padding:30px 20px;text-align:center;">
      <div style="font-size:48px;margin-bottom:8px;">🎐</div>
      <h3 style="color:#006064;margin-bottom:6px;">风铃留言墙</h3>
      <p class="text-sm" style="color:#00838f;">写下想说的话，挂在风铃上~</p>
    </div>
    <div class="card"><div class="card-title"><span class="emoji">🎐</span> 飘着的留言 (${list.length})</div>
    ${list.length ? `<div class="wrap flex mb-8" style="gap:4px;">${list.map((m,i) => `<div class="wind-message" style="background:${colors[i%colors.length]};">
      <div>宝贝${m.partner}：${m.content}</div></div>`).join('')}</div>` : '<div class="empty-state"><span class="emoji">🎐</span>还没有留言，挂第一张吧~</div>'}
    </div>`;
  addFloatingFab();
};
window.renderLetter = renderLetter;

const openAddWindMessage = () => {
  const colors = ['#ff8fa3','#ffb74d','#64b5f6','#81c784','#ba68c8','#4dd0e1','#f06292'];
  openModal('🎐 写风铃留言', `
    <div class="form-group"><label>我是</label>
    <div class="tag-select" id="wmPartner">
      <div class="tag-option selected" data-p="1">${STATE.coupleInfo?.partner1_name||'宝贝1'}</div>
      <div class="tag-option" data-p="2">${STATE.coupleInfo?.partner2_name||'宝贝2'}</div>
    </div></div>
    <div class="form-group"><label>想对TA说的话</label><textarea id="wmContent" placeholder="想说什么都可以~"></textarea></div>
    <div class="form-group"><label>风铃颜色</label>
    <div class="color-picker" id="wmColor">${colors.map((c,i)=>`<div class="color-option ${i===0?'selected':''}" style="background:${c};" data-c="${c}"></div>`).join('')}</div></div>
    <button class="btn btn-primary btn-block" onclick="submitWind()">🎐 挂到风铃上</button>`);
  bindTagSelect('wmPartner');
  document.querySelectorAll('#wmColor .color-option').forEach(a => a.onclick = () => {
    document.querySelectorAll('#wmColor .color-option').forEach(x=>x.classList.remove('selected')); a.classList.add('selected');
  });
};
window.openAddWindMessage = openAddWindMessage;

const submitWind = async () => {
  const partner = parseInt(getSelectedTag('wmPartner','data-p'))||1;
  const content = document.getElementById('wmContent').value.trim();
  if (!content) return showToast('写点什么');
  const color = document.querySelector('#wmColor .color-option.selected')?.getAttribute('data-c') || '#ffb7c5';
  await fetchJSON(`${API}/wind-messages`,{method:'POST',body:JSON.stringify({partner,content,color})});
  closeAllModals(); showToast('🎐 挂上去啦，风吹过就能看到~'); renderPage();
};
window.submitWind = submitWind;

const renderTimeLetter = async () => {
  const list = await fetchJSON(`${API}/time-letters`) || [];
  const now = new Date();
  document.getElementById('pageContainer').innerHTML = `
    <div class="card" style="background:linear-gradient(135deg,#fff3e0,#ffe0b2);padding:30px 20px;">
      <div style="font-size:48px;text-align:center;margin-bottom:8px;">✉️</div>
      <h3 style="color:#e65100;text-align:center;margin-bottom:6px;">时光慢递</h3>
      <p class="text-sm" style="color:#ef6c00;text-align:center;">给未来的TA或自己写一封信，到时间才能拆开</p>
    </div>
    <div class="card"><div class="card-title"><span class="emoji">📬</span> 时光信箱</div>
    ${list.length ? list.map((l,i) => {
      const locked = new Date(l.open_date) > now && !l.is_opened;
      return `<div class="${locked?'time-letter-locked':'letter-item'}">
        ${locked ? `<div class="text-center">
          <span class="lock-icon">🔒</span>
          <div style="font-weight:700;">来自宝贝${l.partner}的信</div>
          <div class="text-sm mt-8">解锁时间：${l.open_date}</div>
          <div style="font-size:12px;color:#78909c;margin-top:4px;">
            还有 ${Math.max(0,Math.ceil((new Date(l.open_date)-now)/(1000*60*60*24)))} 天可拆
          </div>
          <button class="btn btn-ghost btn-sm mt-16" onclick="tryOpenLetter(${l.id},'${l.open_date}')">🔓 试试拆开</button>
        </div>` : `<div>
          <div class="text-xs" style="color:var(--primary-dark);font-weight:600;margin-bottom:8px;">
            来自宝贝${l.partner} · 写给 ${l.open_date} · ${l.is_opened?'✅已拆开':'可拆封'}
          </div>
          <div class="letter-content">${l.content}</div>
        </div>`}
      </div>`;
    }).join('') : '<div class="empty-state"><span class="emoji">✉️</span>写一封信给未来吧~</div>'}
    </div>`;
  addFloatingFab();
};
window.renderTimeLetter = renderTimeLetter;

const tryOpenLetter = async (id, open_date) => {
  const now = new Date();
  if (new Date(open_date) > now) return showToast('⏳ 还没到时间，耐心等等~');
  const r = await fetchJSON(`${API}/time-letters/${id}/open`,{method:'POST'});
  if (r) { showToast('🎉 拆信成功！'); renderPage(); }
};
window.tryOpenLetter = tryOpenLetter;

const openAddTimeLetter = () => {
  const future = new Date(); future.setDate(future.getDate()+30);
  openModal('✉️ 写时光信', `
    <div class="form-group"><label>我是</label>
    <div class="tag-select" id="tlPartner">
      <div class="tag-option selected" data-p="1">${STATE.coupleInfo?.partner1_name||'宝贝1'}</div>
      <div class="tag-option" data-p="2">${STATE.coupleInfo?.partner2_name||'宝贝2'}</div>
    </div></div>
    <div class="form-group"><label>什么时候可以拆开？</label>
    <input type="date" id="tlDate" value="${formatDate(future)}"></div>
    <div class="form-group"><label>快捷选择：</label>
    <div class="tag-select">
      <div class="tag-option" onclick="tlSet(7)">1周后</div>
      <div class="tag-option" onclick="tlSet(30)">1个月后</div>
      <div class="tag-option" onclick="tlSet(100)">100天后</div>
      <div class="tag-option" onclick="tlSet(365)">1年后</div>
      <div class="tag-option" onclick="tlSet(365*3)">3年后</div>
    </div></div>
    <div class="form-group"><label>信的内容</label>
    <textarea id="tlContent" style="min-height:140px;" placeholder="给未来的话..."></textarea></div>
    <button class="btn btn-primary btn-block" onclick="submitTimeLetter()">✉️ 投递到未来</button>`);
  bindTagSelect('tlPartner');
};
window.openAddTimeLetter = openAddTimeLetter;

const tlSet = (days) => {
  const d = new Date(); d.setDate(d.getDate()+days);
  document.getElementById('tlDate').value = formatDate(d);
};
window.tlSet = tlSet;

const submitTimeLetter = async () => {
  const partner = parseInt(getSelectedTag('tlPartner','data-p'))||1;
  const open_date = document.getElementById('tlDate').value;
  const content = document.getElementById('tlContent').value.trim();
  if (!content || !open_date) return showToast('日期和内容都要填');
  await fetchJSON(`${API}/time-letters`,{method:'POST',body:JSON.stringify({partner,content,open_date})});
  closeAllModals(); showToast('✉️ 已投递！到时间才能拆开哦~'); renderPage();
};
window.submitTimeLetter = submitTimeLetter;

const renderLoveLetter = async () => {
  const list = await fetchJSON(`${API}/love-letters`) || [];
  document.getElementById('pageContainer').innerHTML = `
    <div class="card" style="padding:30px 20px;background:linear-gradient(135deg,#fce4ec,#f8bbd0);">
      <div style="font-size:48px;text-align:center;">💕</div>
      <h3 style="text-align:center;color:#ad1457;">给TA的小情书</h3>
      <p class="text-sm text-center mt-8" style="color:#c2185b;">不用长篇大论，几句真心话也很动人</p>
    </div>
    <div class="card"><div class="card-title"><span class="emoji">💌</span> 情书墙 (${list.length})</div>
    ${list.length ? list.map(l => `<div class="letter-item">
      <div class="letter-content">${l.content}</div>
      <div class="letter-date">宝贝${l.partner} · ${l.created_at?.slice(0,10)||''}</div>
    </div>`).join('') : '<div class="empty-state"><span class="emoji">💌</span>写第一封情书吧~</div>'}
    </div>`;
  addFloatingFab();
};
window.renderLoveLetter = renderLoveLetter;

const openAddLoveLetter = () => {
  const quickWords = ['遇见你是我最幸运的事','和你在一起每天都很开心','谢谢你包容我的坏脾气','余生请多指教','你是我最想守护的人','晚安好梦，我的宝贝','爱你三千遍'];
  openModal('💕 写小情书', `
    <div class="form-group"><label>我是</label>
    <div class="tag-select" id="llPartner">
      <div class="tag-option selected" data-p="1">${STATE.coupleInfo?.partner1_name||'宝贝1'}</div>
      <div class="tag-option" data-p="2">${STATE.coupleInfo?.partner2_name||'宝贝2'}</div>
    </div></div>
    <div class="form-group"><label>快速引用：</label>
    <div class="tag-select">${quickWords.map(w=>`<div class="tag-option" onclick="document.getElementById('llContent').value=document.getElementById('llContent').value+'\\n${w}'">${w.slice(0,12)}${w.length>12?'...':''}</div>`).join('')}</div></div>
    <div class="form-group"><label>情书内容</label>
    <textarea id="llContent" style="min-height:120px;" placeholder="亲爱的..."></textarea></div>
    <button class="btn btn-primary btn-block" onclick="submitLoveLetter()">💌 发给TA</button>`);
  bindTagSelect('llPartner');
};
window.openAddLoveLetter = openAddLoveLetter;

const submitLoveLetter = async () => {
  const partner = parseInt(getSelectedTag('llPartner','data-p'))||1;
  const content = document.getElementById('llContent').value.trim();
  if (!content) return showToast('写几句话吧');
  await fetchJSON(`${API}/love-letters`,{method:'POST',body:JSON.stringify({partner,content})});
  closeAllModals(); showToast('💕 情书已送达~'); renderPage();
};
window.submitLoveLetter = submitLoveLetter;

const renderMeal = async () => {
  const list = await fetchJSON(`${API}/meals`) || [];
  document.getElementById('pageContainer').innerHTML = `
    <div class="card"><div class="card-title"><span class="emoji">🍜</span> 今天吃什么？</div>
      <div class="text-center mb-16 text-light">互相晒今天的饭，给TA打分~</div>
      <div class="grid-2 mb-16">
        <button class="btn btn-secondary" onclick="addMeal(1,'🍱')">📷 宝贝1今天吃了</button>
        <button class="btn btn-accent" onclick="addMeal(2,'🍽️')">📷 宝贝2今天吃了</button>
      </div>
    </div>
    <div class="card"><div class="card-title"><span class="emoji">📸</span> 美食记录</div>
    ${list.length ? list.map(m => `<div class="meal-item">
      <div class="meal-photo">${m.photo||'🍜'}</div>
      <div class="meal-info"><div class="meal-desc">宝贝${m.partner}：${m.description||'今天的饭'}</div>
      <div class="meal-meta">${m.date} ${m.score?`<span class="meal-score">⭐ ${m.score}分</span>`:'未评分'}</div></div>
      ${m.score ? '' : `<button class="btn btn-sm btn-primary" onclick="scoreMeal(${m.id})">评分</button>`}
    </div>`).join('') : '<div class="empty-state"><span class="emoji">🍱</span>还没有记录，拍一下今天吃什么吧</div>'}
    </div>`;
  addFloatingFab();
};
window.renderMeal = renderMeal;

const addMeal = (partner, icon) => openAddMeal(partner, icon);
window.addMeal = addMeal;

const openAddMeal = (p=1) => {
  const emojis = ['🍜','🍱','🍔','🍕','🍣','🍝','🥗','🍲','🍛','🍚','🍙','🥟','🍰','☕','🍵','🥤'];
  openModal('🍽️ 记录美食', `
    <div class="form-group"><label>我是</label>
    <div class="tag-select" id="mealPartner">
      <div class="tag-option ${p===1?'selected':''}" data-p="1">${STATE.coupleInfo?.partner1_name||'宝贝1'}</div>
      <div class="tag-option ${p===2?'selected':''}" data-p="2">${STATE.coupleInfo?.partner2_name||'宝贝2'}</div>
    </div></div>
    <div class="form-group"><label>选个图标代表这顿饭：</label>
    <div class="avatar-select" id="mealPhoto">
      ${emojis.map((e,i)=>`<div class="avatar-option ${i===0?'selected':''}" data-e="${e}">${e}</div>`).join('')}
    </div></div>
    <div class="form-group"><label>描述(可选)</label><input id="mealDesc" placeholder="在哪吃的？好不好吃？"></div>
    <button class="btn btn-primary btn-block" onclick="submitMeal()">💾 记录 (+15币)</button>`);
  bindTagSelect('mealPartner');
  document.querySelectorAll('#mealPhoto .avatar-option').forEach(a => a.onclick = () => {
    document.querySelectorAll('#mealPhoto .avatar-option').forEach(x=>x.classList.remove('selected')); a.classList.add('selected');
  });
};
window.openAddMeal = openAddMeal;

const submitMeal = async () => {
  const partner = parseInt(getSelectedTag('mealPartner','data-p'))||1;
  const photo = document.querySelector('#mealPhoto .avatar-option.selected')?.getAttribute('data-e') || '🍜';
  const description = document.getElementById('mealDesc').value.trim();
  await fetchJSON(`${API}/meals`,{method:'POST',body:JSON.stringify({partner,photo,description})});
  closeAllModals(); showToast('🍜 已记录！'); await loadCoupleInfo(); renderPage();
};
window.submitMeal = submitMeal;

const scoreMeal = (id) => {
  openModal('⭐ 打分', `<div class="mb-16 text-center">给这顿饭打几分？</div>
    <div class="stars" id="mealStars">
      ${[1,2,3,4,5].map(i => `<span class="star" data-s="${i}" onclick="setStars(${i})">★</span>`).join('')}
    </div>
    <div id="starText" class="text-center mt-16 text-light">选一颗星开始打分~</div>
    <button class="btn btn-primary btn-block mt-16" onclick="submitScore(${id})">💾 提交评分</button>`);
};
window.scoreMeal = scoreMeal;

const setStars = (n) => {
  STATE.stars = n;
  document.querySelectorAll('#mealStars .star').forEach(s => {
    s.classList.toggle('active', parseInt(s.getAttribute('data-s')) <= n);
  });
  const texts = ['','😣 很难吃','🤔 一般般','😋 还行吧','🥰 很美味','🤩 超级棒！'];
  document.getElementById('starText').textContent = `${n}分 ${texts[n]||''}`;
};
window.setStars = setStars;

const submitScore = async (id) => {
  if (!STATE.stars) return showToast('打个分吧~');
  await fetchJSON(`${API}/meals`,{method:'POST',body:JSON.stringify({partner:0,score:STATE.stars,photo:'⭐',description:`给id${id}评了${STATE.stars}分`})});
  STATE.stars = 0; closeAllModals(); showToast('⭐ 评分成功'); renderPage();
};
window.submitScore = submitScore;