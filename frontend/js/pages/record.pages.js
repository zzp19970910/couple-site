const renderBucket = async () => {
  const list = await fetchJSON(`${API}/bucket`) || [];
  const done = list.filter(i=>i.is_done).length, total = list.length;
  const pct = total?Math.round(done/total*100):0;
  document.getElementById('pageContainer').innerHTML = `
    <div class="card"><div class="card-title"><span class="emoji">✅</span> 情侣100件小事</div>
    <div class="text-center mb-16"><div style="font-size:36px;font-weight:800;color:var(--primary);">${done}/${total}</div>
    <div class="text-light">完成 ${pct}%</div></div>
    <div class="progress-bar" style="height:10px;"><div class="progress-fill" style="width:${pct}%"></div></div></div>
    <div class="card">${list.length ? list.map(it => `<div class="bucket-item">
      <div class="bucket-check ${it.is_done?'done':''}" onclick="toggleBucket(${it.id})">${it.is_done?'✓':''}</div>
      <div class="bucket-text">${it.text}</div>${it.done_date?`<span class="chip mint text-xs">${it.done_date}</span>`:''}
      <button class="btn btn-sm btn-danger" onclick="deleteBucket(${it.id})" style="margin-left:6px;">×</button>
    </div>`).join('') : '<div class="empty-state"><span class="emoji">✨</span>添加想一起做的事吧</div>'}
    </div>`;
  addFloatingFab();
};
window.renderBucket = renderBucket;

const toggleBucket = async (id) => { await fetchJSON(`${API}/bucket/${id}/toggle`,{method:'POST'}); showToast('✨ 更新'); renderPage(); };
window.toggleBucket = toggleBucket;
const deleteBucket = async (id) => { if (!confirm('删除?')) return; await fetchJSON(`${API}/bucket/${id}`,{method:'DELETE'}); renderPage(); };
window.deleteBucket = deleteBucket;

const openAddBucket = () => {
  const def = ['一起看极光','一起坐热气球','去迪士尼','学做饭','学游泳','蹦极','看演唱会','种棵树','养只猫','每年旅行'];
  openModal('✅ 添加心愿', `<div class="form-group"><label>想一起做的事</label>
    <input id="bucketText" placeholder="比如：一起看极光"></div>
    <div class="form-group"><label>快速选择：</label>
    <div class="tag-select">${def.map(d=>`<div class="tag-option" onclick="document.getElementById('bucketText').value='${d}'">${d}</div>`).join('')}</div></div>
    <button class="btn btn-primary btn-block" onclick="submitBucket()">💾 添加</button>`);
};
window.openAddBucket = openAddBucket;

const submitBucket = async () => {
  const text = document.getElementById('bucketText').value.trim();
  if (!text) return showToast('写点什么');
  const r = await fetchJSON(`${API}/bucket`,{method:'POST',body:JSON.stringify({text})});
  if (!r) return;
  closeAllModals(); showToast('✨ 添加成功'); renderPage();
};
window.submitBucket = submitBucket;

const renderAnni = async () => {
  const list = await fetchJSON(`${API}/anniversaries`) || [];
  const withDays = [{title:'在一起',date:STATE.coupleInfo?.together_date,icon:'💑',is_repeat:1,days:0,total:true,totalDays:daysBetween(STATE.coupleInfo?.together_date)},
    ...list.map(a=>({...a,days:daysUntil(a.date,a.is_repeat)})).sort((a,b)=>a.days-b.days)];
  document.getElementById('pageContainer').innerHTML = `
    <div class="card"><div class="card-title"><span class="emoji">🎉</span> 纪念日</div>
    ${withDays.map(a => `<div class="anniversary-item">
      <div class="anni-icon">${a.icon||'🎉'}</div>
      <div class="anni-info"><div class="anni-title">${a.title}</div><div class="anni-date">${a.date}${a.is_repeat?' · 每年':''}</div></div>
      <div class="anni-days">${a.total?a.totalDays:(a.days===0?'🎉':a.days+'天')}<small>${a.total?'累计':'还有'}</small></div>
      ${!a.total?`<button class="btn btn-sm btn-danger" onclick="deleteAnni(${a.id})" style="margin-left:6px;">×</button>`:''}
    </div>`).join('')}</div>`;
  addFloatingFab();
};
window.renderAnni = renderAnni;

const deleteAnni = async (id) => { if (!confirm('删除?')) return; await fetchJSON(`${API}/anniversaries/${id}`,{method:'DELETE'}); renderPage(); };
window.deleteAnni = deleteAnni;

const openAddAnni = () => {
  const icons = ['🎉','💑','🌹','🎂','💍','🏠','🎁','🎄','🎆','☀️','🌙','💐'];
  openModal('🎉 添加纪念日', `<div class="form-group"><label>名称</label><input id="anniTitle" placeholder="第一次约会"></div>
    <div class="form-group"><label>日期</label><input type="date" id="anniDate" value="${todayStr()}"></div>
    <div class="form-group"><label>图标</label>
    <div class="avatar-select" id="anniIcon">${icons.map((e,i)=>`<div class="avatar-option ${i===0?'selected':''}" data-e="${e}">${e}</div>`).join('')}</div></div>
    <div class="form-group"><label>重复？</label>
    <div class="tag-select" id="anniRepeat"><div class="tag-option selected" data-r="1">每年</div><div class="tag-option" data-r="0">一次</div></div></div>
    <button class="btn btn-primary btn-block" onclick="submitAnni()">💾 添加</button>`);
  document.querySelectorAll('#anniIcon .avatar-option').forEach(a => a.onclick = () => {
    document.querySelectorAll('#anniIcon .avatar-option').forEach(x=>x.classList.remove('selected')); a.classList.add('selected');
  });
  bindTagSelect('anniRepeat');
};
window.openAddAnni = openAddAnni;

const submitAnni = async () => {
  const title = document.getElementById('anniTitle').value.trim();
  const date = document.getElementById('anniDate').value;
  if (!title || !date) return showToast('请填写');
  const icon = document.querySelector('#anniIcon .avatar-option.selected')?.getAttribute('data-e') || '🎉';
  const is_repeat = parseInt(getSelectedTag('anniRepeat','data-r'))||1;
  const r = await fetchJSON(`${API}/anniversaries`,{method:'POST',body:JSON.stringify({title,date,icon,is_repeat})});
  if (!r) return;
  closeAllModals(); showToast('🎉 已添加'); renderPage();
};
window.submitAnni = submitAnni;

const renderSong = async () => {
  const list = await fetchJSON(`${API}/songs`) || [];
  const tags = ['第一次约会','告白','吵架和好','哄我睡觉','婚礼','旅途'];
  document.getElementById('pageContainer').innerHTML = `
    <div class="card"><div class="card-title"><span class="emoji">🎵</span> 情侣歌单 <span class="chip primary">${list.length}首</span></div>
    <div class="mb-12"><span class="text-sm text-light">标签推荐：</span>
    ${tags.map(t => `<span class="chip primary">#${t}</span>`).join('')}</div>
    ${list.length ? list.map((s,i) => `<div class="diary-item" style="display:flex;align-items:center;gap:12px;">
      <div style="font-size:24px;">🎵</div>
      <div style="flex:1;">
        <div style="font-weight:700;">${s.name}</div>
        <div class="text-xs text-light">${s.artist||''} ${s.tag?'· #'+s.tag:''}</div>
      </div>
      <button class="btn btn-sm btn-danger" onclick="deleteSong(${s.id})">×</button>
    </div>`).join('') : '<div class="empty-state"><span class="emoji">🎧</span>添加你们的歌吧</div>'}
    </div>`;
  addFloatingFab();
};
window.renderSong = renderSong;
const deleteSong = async (id) => { if (!confirm('删除?')) return; await fetchJSON(`${API}/songs/${id}`,{method:'DELETE'}); renderPage(); };
window.deleteSong = deleteSong;

const openAddSong = () => {
  const tags = ['第一次约会','告白','吵架和好','哄我睡觉','婚礼','旅途','日常','分手复合'];
  openModal('🎵 添加歌曲', `<div class="form-group"><label>歌曲名</label><input id="songName" placeholder="比如：简单爱"></div>
    <div class="form-group"><label>歌手(可选)</label><input id="songArtist" placeholder="周杰伦"></div>
    <div class="form-group"><label>标签(可选)</label>
    <div class="tag-select" id="songTag">${tags.map((t,i)=>`<div class="tag-option ${i===0?'selected':''}" data-t="${t}">#${t}</div>`).join('')}</div></div>
    <button class="btn btn-primary btn-block" onclick="submitSong()">💾 添加</button>`);
  bindTagSelect('songTag');
};
window.openAddSong = openAddSong;

const submitSong = async () => {
  const name = document.getElementById('songName').value.trim();
  if (!name) return showToast('写歌名');
  const artist = document.getElementById('songArtist').value.trim();
  const tag = getSelectedTag('songTag','data-t') || '';
  const r = await fetchJSON(`${API}/songs`,{method:'POST',body:JSON.stringify({name,artist,tag})});
  if (!r) return;
  closeAllModals(); showToast('🎵 已添加'); renderPage();
};
window.submitSong = submitSong;

const renderFootprint = async () => {
  const list = await fetchJSON(`${API}/footprints`) || [];
  const cities = [...new Set(list.map(f => f.city))];
  document.getElementById('pageContainer').innerHTML = `
    <div class="countdown-card" style="background:linear-gradient(135deg,#b2ebf2,#80deea);color:#006064;">
      <div class="countdown-title">🗺️ 我们的足迹地图</div>
      <div class="countdown-number">${cities.length}</div>
      <div class="countdown-sub">个城市 · 留下爱的痕迹</div>
    </div>
    <div class="card"><div class="card-title"><span class="emoji">📍</span> 去过的地方</div>
    <div class="wrap flex gap-8 mb-16">
      ${cities.length ? cities.map(c => `<span class="chip mint">📍 ${c}</span>`).join('') : '<span class="text-light">还没有打卡~</span>'}
    </div>
    ${list.length ? list.map(f => `<div class="meal-item">
      <div class="meal-photo" style="background:#b2ebf2;">${f.photo||'📍'}</div>
      <div class="meal-info"><div class="meal-desc" style="font-weight:700;">${f.city}</div>
      <div class="meal-meta">${f.date||''} ${f.note?'· '+f.note:''}</div></div>
      <button class="btn btn-sm btn-danger" onclick="deleteFoot(${f.id})">×</button>
    </div>`).join('') : '<div class="empty-state"><span class="emoji">✈️</span>添加你们去过的城市吧</div>'}
    </div>`;
  addFloatingFab();
};
window.renderFootprint = renderFootprint;
const deleteFoot = async(id) => { if (!confirm('删除?')) return; await fetchJSON(`${API}/footprints/${id}`,{method:'DELETE'}); renderPage(); };
window.deleteFoot = deleteFoot;

const openAddFootprint = () => {
  const hotCities = ['北京','上海','广州','深圳','成都','杭州','西安','重庆','厦门','青岛','大理','三亚','丽江','西藏','新疆','日本','泰国','韩国','欧洲'];
  openModal('📍 添加足迹', `<div class="form-group"><label>城市/地点</label><input id="footCity" placeholder="比如：厦门"></div>
    <div class="form-group"><label>热门选择：</label>
    <div class="tag-select">${hotCities.map(c=>`<div class="tag-option" onclick="document.getElementById('footCity').value='${c}'">${c}</div>`).join('')}</div></div>
    <div class="form-group"><label>日期(可选)</label><input type="date" id="footDate" value="${todayStr()}"></div>
    <div class="form-group"><label>记录(可选)</label><input id="footNote" placeholder="和TA最难忘的是..."></div>
    <button class="btn btn-primary btn-block" onclick="submitFoot()">💾 打卡城市</button>`);
};
window.openAddFootprint = openAddFootprint;

const submitFoot = async () => {
  const city = document.getElementById('footCity').value.trim();
  if (!city) return showToast('填城市名');
  const date = document.getElementById('footDate').value;
  const note = document.getElementById('footNote').value.trim();
  const r = await fetchJSON(`${API}/footprints`,{method:'POST',body:JSON.stringify({city,date,note,partner:1})});
  if (!r) return;
  closeAllModals(); showToast('📍 打卡成功！'); renderPage();
};
window.submitFoot = submitFoot;

const renderMeal = async () => {
  const list = await fetchJSON(`${API}/meals`) || [];
  const p1 = STATE.coupleInfo?.partner1_name || '宝贝1', p2 = STATE.coupleInfo?.partner2_name || '宝贝2';
  const a1 = STATE.coupleInfo?.partner1_avatar || '💑', a2 = STATE.coupleInfo?.partner2_avatar || '💖';
  document.getElementById('pageContainer').innerHTML = `
    <div class="card"><div class="card-title"><span class="emoji">🍜</span> 今天吃什么</div>
    <div class="grid-2">
      <button class="btn btn-primary" onclick="openAddMeal(1)">${a1} ${p1} 晒美食</button>
      <button class="btn btn-accent" onclick="openAddMeal(2)">${a2} ${p2} 晒美食</button>
    </div></div>
    <div class="card"><div class="card-title"><span class="emoji">🍽️</span> 美食记录（${list.length}）</div>
    ${list.length ? list.map(m => {
      const av = m.partner === 1 ? a1 : a2; const nm = m.partner === 1 ? p1 : p2;
      return `<div class="meal-item">
        <div class="meal-photo">${m.icon || m.photo || '🍱'}</div>
        <div class="meal-info"><div class="meal-desc">${av} ${nm} · ${m.food || m.description || '美食'}</div>
        <div class="meal-meta">${m.date || ''} ${m.score ? '⭐'.repeat(Math.min(5,Math.round(m.score))) : ''}</div></div>
      </div>`;
    }).join('') : '<div class="empty-state"><span class="emoji">🍜</span>今天吃了什么？来晒晒吧</div>'}
    </div>`;
  addFloatingFab();
};
window.renderMeal = renderMeal;

const openAddMeal = (partner) => {
  const foods = ['🍕 披萨','🍔 汉堡','🍣 寿司','🍜 拉面','🥗 沙拉','🍲 火锅','🍝 意面','🍱 便当','🥩 牛排','🍗 炸鸡','🍰 蛋糕','🍦 冰淇淋','🍉 水果','☕ 咖啡','🧋 奶茶','🍺 啤酒'];
  openModal('🍽️ 记录美食', `
    <div class="form-group"><label>我是</label>
    <div class="tag-select" id="mealPartner" style="justify-content:center;">
      <div class="tag-option ${partner===1?'selected':''}" data-p="1">${STATE.coupleInfo?.partner1_avatar||'💑'} ${STATE.coupleInfo?.partner1_name||'宝贝1'}</div>
      <div class="tag-option ${partner===2?'selected':''}" data-p="2">${STATE.coupleInfo?.partner2_avatar||'💖'} ${STATE.coupleInfo?.partner2_name||'宝贝2'}</div>
    </div></div>
    <div class="form-group"><label>吃了什么</label><input id="mealFood" placeholder="比如：火锅"></div>
    <div class="form-group"><label>快速选择</label>
    <div class="wrap flex gap-8">${foods.map(f => `<span class="chip" style="cursor:pointer;" onclick="document.getElementById('mealFood').value='${f.slice(2)}'">${f}</span>`).join('')}</div></div>
    <div class="form-group"><label>评分(可选)</label>
    <div class="tag-select" id="mealScore">
      ${[1,2,3,4,5].map((s,i) => `<div class="tag-option ${i===3?'selected':''}" data-s="${s}">${'⭐'.repeat(s)}</div>`).join('')}
    </div></div>
    <button class="btn btn-primary btn-block" onclick="submitMeal()">💾 记录</button>`);
  bindTagSelect('mealPartner'); bindTagSelect('mealScore');
};
window.openAddMeal = openAddMeal;

const submitMeal = async () => {
  const partner = parseInt(getSelectedTag('mealPartner','data-p')) || 1;
  const food = document.getElementById('mealFood').value.trim();
  if (!food) return showToast('填吃了什么');
  const score = parseInt(getSelectedTag('mealScore','data-s')) || 4;
  const r = await fetchJSON(`${API}/meals`,{method:'POST',body:JSON.stringify({partner,food,description:food,score,icon:'🍱'})});
  if (!r) return;
  closeAllModals(); showToast('🍽️ 已记录！'); renderPage();
};
window.submitMeal = submitMeal;