const renderHome = async () => {
  const anni = await fetchJSON(`${API}/anniversaries`) || [];
  const stats = await fetchJSON(`${API}/stats`) || {};
  const meet = await fetchJSON(`${API}/next-meet`);
  const tasks = await fetchJSON(`${API}/tasks`) || [];
  const words = await fetchJSON(`${API}/daily-love-word`);
  let nextAnni = anni.filter(a => daysUntil(a.date, a.is_repeat) >= 0).sort((a,b) => daysUntil(a.date,a.is_repeat)-daysUntil(b.date,b.is_repeat))[0];
  if (!nextAnni) nextAnni = { title:'恋爱纪念日', date: STATE.coupleInfo?.together_date, icon:'💑', is_repeat:1 };
  const anniDays = daysUntil(nextAnni.date, nextAnni.is_repeat);
  const quickBtns = [
    {id:'tree',icon:'🌱',label:'爱情树'},{id:'hug',icon:'🤗',label:'云抱抱'},
    {id:'letter',icon:'💌',label:'风铃留言'},{id:'mood',icon:'🌤️',label:'心情'},
    {id:'dailyQ',icon:'❓',label:'灵魂拷问'},{id:'decide',icon:'🎲',label:'抽盲盒'},
    {id:'miss',icon:'💗',label:'想TA了'},{id:'truth',icon:'🔥',label:'真心话'},
  ];
  const tree = (STATE.tree && STATE.tree.level) ? STATE.tree : {water_count:0,level:1};
  const pet = (STATE.pet && STATE.pet.name) ? STATE.pet : {name:'小宝贝',type:'cat',hunger:50,happy:50,level:1};
  const petEmoji = pet.type==='dog'?'🐶':pet.type==='rabbit'?'🐰':pet.type==='hamster'?'🐹':'🐱';
  const treeEmoji = tree.level>=10?'🌳':tree.level>=5?'🌲':tree.level>=3?'🌿':'🌱';
  let html = getHeader();
  if (meet?.meet_date && daysUntil(meet.meet_date,false) >= 0) {
    const md = daysUntil(meet.meet_date,false);
    html += `<div class="countdown-card" onclick="navigate('meet')"><div class="countdown-title">🚄 距离下次见面还有</div>
    <div class="countdown-number">${md}</div><div class="countdown-sub">天${meet.location?' · '+meet.location:''} · 点击查看</div></div>`;
  }
  if (anniDays >= 0) {
    html += `<div class="countdown-card" style="background:linear-gradient(135deg,#e1bee7,#ce93d8);color:#4a148c;" onclick="navigate('anni')">
    <div class="countdown-title">${nextAnni.icon} 「${nextAnni.title}」还有</div>
    <div class="countdown-number">${anniDays}</div><div class="countdown-sub">天 · 点击添加更多</div></div>`;
  }
  html += `<div class="card"><div class="card-title"><span class="emoji">⚡</span> 快速直达</div>
  <div class="quick-grid">${quickBtns.map(b => `<div class="quick-btn" onclick="navigate('${b.id}')">
  <span class="q-icon">${b.icon}</span><span class="q-label">${b.label}</span></div>`).join('')}</div></div>
  <div class="stats-row">
    <div class="stat-item"><div class="stat-num">${stats.diaryCount||0}</div><div class="stat-label">📝 日记</div></div>
    <div class="stat-item"><div class="stat-num">${stats.photoCount||0}</div><div class="stat-label">📷 合照</div></div>
    <div class="stat-item"><div class="stat-num">${stats.bucketDone||0}/${stats.bucketTotal||0}</div><div class="stat-label">✅ 心愿</div></div>
  </div>
  <div class="card tree-card">
    <div class="card-title"><span class="emoji">🌱</span> 爱情树 <span class="chip primary">Lv.${tree.level}</span></div>
    <div class="tree-display">${treeEmoji}</div>
    <div class="tree-info"><div>浇水 <strong>${tree.water_count||0}</strong> 次</div><div>Lv.<strong>${tree.level}</strong></div></div>
    <button class="btn btn-primary btn-block" onclick="waterTree()">💧 今天浇水 +10币</button>
  </div>
  <div class="pet-card">
    <div class="card-title"><span class="emoji">🐾</span> ${pet.name} <span class="chip sunshine">Lv.${pet.level}</span></div>
    <div class="pet-display">${petEmoji}</div>
    <div class="progress-label"><span>🍖 饱食度</span><span>${pet.hunger}%</span></div>
    <div class="progress-bar"><div class="progress-fill" style="width:${pet.hunger}%;background:linear-gradient(90deg,#ffb74d,#ff9800)"></div></div>
    <div class="progress-label"><span>😊 开心值</span><span>${pet.happy}%</span></div>
    <div class="progress-bar"><div class="progress-fill" style="width:${pet.happy}%;background:linear-gradient(90deg,#81c784,#4caf50)"></div></div>
    <div class="grid-2 mt-16">
      <button class="btn btn-accent" onclick="feedPet()">🍖 喂食+5币</button>
      <button class="btn btn-secondary" onclick="playPet()">🎾 玩耍+5币</button>
    </div>
  </div>
  <div class="card"><div class="card-title"><span class="emoji">📋</span> 今日任务</div>
  ${tasks.length ? tasks.map(t => `<div class="task-item">
    <div class="task-check ${t.is_done?'done':''}" onclick="doTask(${t.id})">${t.is_done?'✓':''}</div>
    <div class="task-title">${t.title}</div><div class="task-reward">+${t.coin_reward}🪙</div>
  </div>`).join('') : '<div class="empty-state"><span class="emoji">🎉</span>全部完成！</div>'}
  <button class="btn btn-ghost btn-block mt-16" onclick="navigate('task')">查看全部 →</button>
  </div>
  <div class="card report-card">
    <div class="card-title"><span class="emoji">💬</span> 今日情话</div>
    <div class="text-center" style="font-size:15px;line-height:1.8;color:#2e7d32;font-style:italic;">「${words?.word||'爱你每一天~'}」</div>
  </div>
  <div class="stats-row">
    <div class="stat-item" onclick="navigate('footprint')" style="cursor:pointer;"><div class="stat-num">${stats.footprintCount||0}</div><div class="stat-label">🗺️ 足迹</div></div>
    <div class="stat-item" onclick="navigate('miss')" style="cursor:pointer;"><div class="stat-num">${stats.missTotal||0}</div><div class="stat-label">💗 想念</div></div>
    <div class="stat-item"><div class="stat-num">${STATE.coins}</div><div class="stat-label">🪙 金币</div></div>
  </div>`;
  document.getElementById('pageContainer').innerHTML = html; addFloatingFab();
};
window.renderHome = renderHome;

const waterTree = async () => {
  const msg = prompt('留句话给TA(可选):','今天也爱你哦~');
  if (msg === null) return;
  const r = await fetchJSON(`${API}/tree/water`,{method:'POST',body:JSON.stringify({partner:1,message:msg})});
  if (r?.ok) { showToast('💧 浇水成功！'); await loadCoupleInfo(); renderPage(); }
  else showToast(r?.msg || '今天已浇过水');
};
window.waterTree = waterTree;

const fertilizeTree = async () => {
  const r = await fetchJSON(`${API}/tree/fertilize`,{method:'POST',body:JSON.stringify({partner:1})});
  if (r?.ok) { showToast('🧪 施肥成功！+3 成长值，+8 金币'); await loadCoupleInfo(); renderPage(); }
};
window.fertilizeTree = fertilizeTree;

const renderTree = async () => {
  const t = (STATE.tree && STATE.tree.level) ? STATE.tree : {water_count:0,level:1,messages:'[]'};
  let messages = []; try { messages = JSON.parse(t.messages||'[]'); } catch(e){}
  const e = t.level>=10?'🌳':t.level>=7?'🌲':t.level>=5?'🌳':t.level>=3?'🌿':'🌱';
  const pct = ((t.water_count%10)/10*100);
  document.getElementById('pageContainer').innerHTML = `
    <div class="card tree-card" style="padding:30px 20px;">
      <div class="tree-display" style="font-size:120px;">${e}</div>
      <div class="text-center mb-16"><h2 style="color:#2e7d32;">Lv.${t.level} 爱情树</h2>
      <div class="text-light mt-8">升级还需浇水 ${10-(t.water_count%10)} 次</div></div>
      <div class="progress-bar" style="height:12px;"><div class="progress-fill" style="width:${pct}%;background:linear-gradient(90deg,#81c784,#4caf50,#2e7d32)"></div></div>
      <div class="tree-info mt-16"><div>累计 <strong>${t.water_count}</strong> 次</div>
      <div>参天大树还需 <strong>${Math.max(0,100-t.water_count)}</strong> 天</div></div>
      <button class="btn btn-primary btn-block mt-16" onclick="waterTree()" style="font-size:16px;padding:14px;">💧 今天浇水 +10币</button>
    </div>
    <div class="card"><div class="card-title"><span class="emoji">💬</span> 浇水留言</div>
    ${messages.length ? messages.map(m => `<div class="letter-item" style="margin-bottom:10px;padding:12px;">
      <div class="letter-content" style="font-size:13px;">${m.message}</div>
      <div class="letter-date" style="margin-top:6px;">宝贝${m.partner} · ${m.date}</div>
    </div>`).join('') : '<div class="empty-state"><span class="emoji">💧</span>浇水时留句话吧</div>'}
    </div>`;
  addFloatingFab();
};
window.renderTree = renderTree;

const renderPet = async () => {
  const p = (STATE.pet && STATE.pet.name) ? STATE.pet : {name:'小宝贝',type:'cat',level:1,exp:0,hunger:50,happy:50,health:100};
  const em = p.type==='dog'?'🐶':p.type==='rabbit'?'🐰':p.type==='hamster'?'🐹':p.type==='panda'?'🐼':p.type==='fox'?'🦊':p.type==='bear'?'🐻':p.type==='koala'?'🐨':'🐱';
  const ep = ((p.exp%50)/50*100);
  document.getElementById('pageContainer').innerHTML = `
    <div class="pet-card" style="text-align:center;padding:30px 20px;">
      <div class="pet-name">${p.name} <span class="chip sunshine mt-8">Lv.${p.level}</span></div>
      <div class="pet-display" style="font-size:100px;margin:16px 0;">${em}</div>
      <div class="text-sm text-light mb-12">经验: ${p.exp} / ${p.level*50}</div>
      <div class="progress-bar"><div class="progress-fill" style="width:${ep}%;background:linear-gradient(90deg,#ba68c8,#9c27b0)"></div></div>
      <div class="mt-16">
        <div class="progress-label"><span>🍖 饱食度</span><span>${p.hunger}%</span></div>
        <div class="progress-bar mb-12"><div class="progress-fill" style="width:${p.hunger}%;background:linear-gradient(90deg,#ffb74d,#ff9800)"></div></div>
        <div class="progress-label"><span>😊 开心值</span><span>${p.happy}%</span></div>
        <div class="progress-bar mb-12"><div class="progress-fill" style="width:${p.happy}%;background:linear-gradient(90deg,#81c784,#4caf50)"></div></div>
        <div class="progress-label"><span>❤️ 健康值</span><span>${p.health}%</span></div>
        <div class="progress-bar"><div class="progress-fill" style="width:${p.health}%;background:linear-gradient(90deg,#f06292,#e91e63)"></div></div>
      </div>
      <div class="grid-3 mt-16">
        <button class="btn btn-accent" onclick="feedPet()">🍖 喂食</button>
        <button class="btn btn-secondary" onclick="playPet()">🎾 玩耍</button>
        <button class="btn btn-primary" onclick="renamePet()">✏️ 改名</button>
      </div>
    </div>
    <div class="card"><div class="card-title"><span class="emoji">🎨</span> 换宠物</div>
    <div class="avatar-select">
      ${['cat','dog','rabbit','hamster','panda','fox','bear','koala'].map(ty => {
        const em2 = ty==='dog'?'🐶':ty==='rabbit'?'🐰':ty==='hamster'?'🐹':ty==='panda'?'🐼':ty==='fox'?'🦊':ty==='bear'?'🐻':ty==='koala'?'🐨':'🐱';
        return `<div class="avatar-option ${p.type===ty?'selected':''}" data-e="${ty}" onclick="changePetType('${ty}','${em2}')">${em2}</div>`;
      }).join('')}
    </div></div>`;
  addFloatingFab();
};
window.renderPet = renderPet;

const feedPet = async () => {
  const r = await fetchJSON(`${API}/pet/feed`,{method:'POST',body:JSON.stringify({partner:1})});
  if (r?.ok) { showToast('🍖 喂饱饱~'); await loadCoupleInfo(); renderPage(); }
};
window.feedPet = feedPet;

const playPet = async () => {
  const r = await fetchJSON(`${API}/pet/play`,{method:'POST',body:JSON.stringify({partner:1})});
  if (r?.ok) { showToast('🎾 玩得开心~'); await loadCoupleInfo(); renderPage(); }
};
window.playPet = playPet;

const renamePet = async () => {
  const n = prompt('起个新名字:', STATE.pet?.name || '小宝贝');
  if (!n) return;
  const r = await fetchJSON(`${API}/pet/rename`,{method:'POST',body:JSON.stringify({name:n})});
  if (!r) return;
  showToast('✨ 改名成功'); await loadCoupleInfo(); renderPage();
};
window.renamePet = renamePet;

const changePetType = async (type, em) => {
  const r = await fetchJSON(`${API}/pet/change-type`,{method:'POST',body:JSON.stringify({type})});
  if (!r) return;
  const current = STATE.pet || {};
  STATE.pet = { ...current, type };
  showToast('🐾 换好了！'); await loadCoupleInfo(); renderPage();
};
window.changePetType = changePetType;

const renderDiary = async () => {
  const list = await fetchJSON(`${API}/diaries`) || [];
  document.getElementById('pageContainer').innerHTML = `
    ${getHeader()}
    <div class="card"><div class="card-title"><span class="emoji">📖</span> 日记本 <span class="chip primary">${list.length}篇</span></div>
    ${list.length ? list.map(d => `<div class="diary-item">
      <div class="diary-header"><span>宝贝${d.partner} ${d.mood}${d.title?' · '+d.title:''}</span><span>${d.date}</span></div>
      ${d.title?`<div class="diary-title-text">${d.title}</div>`:''}
      <div class="diary-content">${d.content}</div>
    </div>`).join('') : '<div class="empty-state"><span class="emoji">📖</span>写第一篇日记吧~</div>'}
    </div>`;
  addFloatingFab();
};
window.renderDiary = renderDiary;

const openAddDiary = () => {
  const moods = ['😊','🥰','😆','😌','🥺','😤','😭','🤔'];
  openModal('✏️ 写日记', `
    <div class="form-group"><label>我是</label>
    <div class="tag-select" id="diaryPartner">
      <div class="tag-option selected" data-p="1">${STATE.coupleInfo?.partner1_avatar||'💑'} ${STATE.coupleInfo?.partner1_name||'宝贝1'}</div>
      <div class="tag-option" data-p="2">${STATE.coupleInfo?.partner2_avatar||'💖'} ${STATE.coupleInfo?.partner2_name||'宝贝2'}</div>
    </div></div>
    <div class="form-group"><label>心情</label>
    <div class="tag-select" id="diaryMood">${moods.map((m,i)=>`<div class="tag-option ${i===0?'selected':''}" data-m="${m}">${m}</div>`).join('')}</div></div>
    <div class="form-group"><label>标题(可选)</label><input id="diaryTitle" placeholder="今天..."></div>
    <div class="form-group"><label>内容</label><textarea id="diaryContent" placeholder="想写什么都可以~"></textarea></div>
    <button class="btn btn-primary btn-block" onclick="submitDiary()">💾 保存(+20币)</button>`);
  bindTagSelect('diaryPartner'); bindTagSelect('diaryMood');
};
window.openAddDiary = openAddDiary;

const submitDiary = async () => {
  const partner = parseInt(getSelectedTag('diaryPartner','data-p'))||1;
  const mood = getSelectedTag('diaryMood','data-m')||'😊';
  const title = document.getElementById('diaryTitle').value.trim();
  const content = document.getElementById('diaryContent').value.trim();
  if (!content) return showToast('写点内容吧');
  const r = await fetchJSON(`${API}/diaries`,{method:'POST',body:JSON.stringify({partner,title,content,mood})});
  if (r?.ok) { closeAllModals(); showToast('💖 已保存！'); await loadCoupleInfo(); renderPage(); }
};
window.submitDiary = submitDiary;

const renderPhoto = async () => {
  const list = await fetchJSON(`${API}/photos`) || [];
  const samples = [['🌅','日出'],['🌊','看海'],['🍜','吃夜宵'],['🎡','摩天轮'],['🎂','生日'],['🌸','赏花']];
  document.getElementById('pageContainer').innerHTML = `
    <div class="card"><div class="card-title"><span class="emoji">📷</span> 照片墙 <span class="chip mint">${list.length}张</span></div>
    <div class="photo-wall">
      ${list.slice(0,9).map(p => `<div class="photo-item" title="${p.caption||''}">
        ${p.url&&(p.url.startsWith('http')||p.url.startsWith('data:'))?`<img src="${p.url}">`:p.url.length<=4?p.url:'📸'}
      </div>`).join('')}
      ${samples.slice(0,Math.max(0,9-list.length)).map(s => `<div class="photo-item" onclick="addSamplePhoto('${s[0]}','${s[1]}')">
        <span style="position:relative;">${s[0]}<br><span style="font-size:10px;color:#fff;">${s[1]}</span></span></div>`).join('')}
      <div class="photo-item photo-add" onclick="openAddPhoto()">+</div>
    </div>${list.length>9?`<div class="text-center mt-16 text-light">还有 ${list.length-9} 张...</div>`:''}
    </div>`;
  addFloatingFab();
};
window.renderPhoto = renderPhoto;

const addSamplePhoto = async (e,c) => {
  await fetchJSON(`${API}/photos`,{method:'POST',body:JSON.stringify({url:e,caption:c,partner:1})});
  showToast('✨ 已添加！'); renderPage();
};
window.addSamplePhoto = addSamplePhoto;

const openAddPhoto = () => {
  openModal('📷 添加照片', `
    <div class="form-group"><label>选择照片</label>
      <input id="photoFile" type="file" accept="image/*" style="display:block;width:100%;padding:8px;border:1px solid var(--border);border-radius:12px;background:#fff;">
    </div>
    <div class="form-group"><label>照片预览</label>
      <div id="photoPreview" style="min-height:120px;border:2px dashed var(--border);border-radius:12px;display:flex;align-items:center;justify-content:center;color:var(--text-light);font-size:13px;">暂无</div>
    </div>
    <div class="form-group"><label>照片描述 / 故事(可选)</label><input id="photoCaption" placeholder="这张照片的故事..."></div>
    <div class="form-group"><label>我是</label>
      <div class="tag-select" id="photoPartner">
        <div class="tag-option selected" data-p="1">${STATE.coupleInfo?.partner1_avatar||'💑'} ${STATE.coupleInfo?.partner1_name||'宝贝1'}</div>
        <div class="tag-option" data-p="2">${STATE.coupleInfo?.partner2_avatar||'💖'} ${STATE.coupleInfo?.partner2_name||'宝贝2'}</div>
      </div>
    </div>
    <div id="photoProgress" class="text-light text-xs mb-8" style="display:none;">上传中... <span id="photoProgressVal">0%</span></div>
    <button id="photoSaveBtn" class="btn btn-primary btn-block mt-8" onclick="submitPhoto()">💾 保存照片</button>`);
  bindTagSelect('photoPartner');
  const input = document.getElementById('photoFile');
  const prev = document.getElementById('photoPreview');
  input.addEventListener('change', e => {
    const f = e.target.files[0]; if (!f) return;
    const reader = new FileReader();
    reader.onload = ev => { prev.innerHTML = `<img src="${ev.target.result}" style="max-height:220px;max-width:100%;border-radius:8px;object-fit:contain;">`; };
    reader.readAsDataURL(f);
  });
};
window.openAddPhoto = openAddPhoto;

const submitPhoto = async () => {
  const file = document.getElementById('photoFile')?.files?.[0];
  const caption = document.getElementById('photoCaption').value.trim();
  const partner = parseInt(getSelectedTag('photoPartner','data-p'))||1;
  const btn = document.getElementById('photoSaveBtn');
  if (!file) return showToast('请先选一张照片～');
  const fd = new FormData();
  fd.append('file', file);
  fd.append('caption', caption);
  fd.append('partner', partner);
  const prog = document.getElementById('photoProgress');
  const progVal = document.getElementById('photoProgressVal');
  if (prog) prog.style.display = 'block';
  if (btn) { btn.disabled = true; btn.textContent = '上传中...'; }
  try {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${API}/photos/upload`);
    xhr.upload.onprogress = e => {
      if (e.lengthComputable && progVal) progVal.textContent = Math.round(e.loaded/e.total*100) + '%';
    };
    await new Promise((resolve, reject) => {
      xhr.onload = () => resolve(xhr.response);
      xhr.onerror = () => reject(new Error('upload failed'));
      xhr.send(fd);
    });
    let resp = {};
    try { resp = JSON.parse(xhr.responseText || xhr.response || '{}'); } catch(e) {}
    if (resp.ok) { closeAllModals(); showToast('📷 已添加！'); renderPage(); }
    else { showToast('上传失败: ' + (resp.error || resp.msg || '未知')); }
  } catch (e) {
    showToast('上传出错: ' + e.message);
  } finally {
    if (prog) prog.style.display = 'none';
    if (btn) { btn.disabled = false; btn.textContent = '💾 保存照片'; }
  }
};
window.submitPhoto = submitPhoto;