const renderMeet = async () => {
  const meet = await fetchJSON(`${API}/next-meet`) || {};
  const days = meet.meet_date ? Math.max(0, daysUntil(meet.meet_date, false)) : -1;
  const pct = Math.min(100, Math.max(0, 100 - days));
  document.getElementById('pageContainer').innerHTML = `
    ${meet.meet_date ? `<div class="countdown-card" style="background:linear-gradient(135deg,#ffccbc,#ffab91);color:#bf360c;">
      <div class="countdown-title">🚄 距离下次见面还有</div>
      <div class="countdown-number">${days}</div>
      <div class="countdown-sub">天 ${meet.location?'· '+meet.location:''}</div>
      <div class="progress-bar mt-16" style="background:rgba(255,255,255,0.3);height:10px;">
        <div class="progress-fill" style="width:${pct}%;background:#fff;"></div></div>
      <div class="text-xs mt-8" style="opacity:0.9;">已经等待 ${Math.max(0,30-days)} 天，进度 ${pct}%</div>
    </div>` : '<div class="card report-card text-center"><div class="card-title"><span class="emoji">💡</span> 设置下次见面时间吧！</div></div>'}
    ${meet.note ? `<div class="card"><div class="card-title"><span class="emoji">📝</span> 见面小记</div>
    <div style="padding:14px;background:var(--bg);border-radius:10px;line-height:1.8;">${meet.note}</div></div>` : ''}
    <div class="card"><div class="card-title"><span class="emoji">✏️</span> 设置见面信息</div>
      <div class="form-group"><label>见面日期</label>
      <input type="date" id="meetDate" value="${meet.meet_date||''}"></div>
      <div class="form-group"><label>见面地点</label>
      <input id="meetLoc" value="${meet.location||''}" placeholder="比如：上海虹桥站"></div>
      <div class="form-group"><label>小记/车票信息/要带的东西</label>
      <textarea id="meetNote" placeholder="可以写这次见面要做的事...">${meet.note||''}</textarea></div>
      <button class="btn btn-primary btn-block" onclick="saveMeet()">💾 保存</button>
    </div>
    <div class="card" style="background:linear-gradient(135deg,#fce4ec,#f8bbd0);">
      <div class="card-title" style="color:#ad1457;"><span class="emoji">💗</span> 异地恋小贴士</div>
      <div style="line-height:1.9;color:#880e4f;" class="text-sm">
        ① 每天早安晚安不能少，让对方知道你醒来和睡前想的都是TA<br>
        ② 定期约定见面日期，有盼头的异地恋才好坚持<br>
        ③ 吵架了不要冷战，有问题当天解决<br>
        ④ 多分享日常小事，让TA有「参与感」<br>
        ⑤ 有空就打开「云抱抱」功能，抱一抱~
      </div>
    </div>`;
  addFloatingFab();
};
window.renderMeet = renderMeet;

const saveMeet = async () => {
  const meet_date = document.getElementById('meetDate').value;
  const location = document.getElementById('meetLoc').value.trim();
  const note = document.getElementById('meetNote').value.trim();
  await fetchJSON(`${API}/next-meet`,{method:'POST',body:JSON.stringify({meet_date,location,note})});
  showToast('🚄 已保存！期待见面那天~'); renderPage();
};
window.saveMeet = saveMeet;

const renderFlag = async () => {
  const list = await fetchJSON(`${API}/flags`) || [];
  const cats = ['annual','yearly','monthly','weekly','random'];
  const catNames = {annual:'年度flag',yearly:'今年目标',monthly:'本月目标',weekly:'本周',random:'随便立个flag'};
  document.getElementById('pageContainer').innerHTML = `
    <div class="countdown-card" style="background:linear-gradient(135deg,#c5cae9,#9fa8da);color:#1a237e;">
      <div class="countdown-title">🚩 情侣Flag墙</div>
      <div class="countdown-number">${list.filter(f=>f.is_done).length}/${list.length}</div>
      <div class="countdown-sub">完成率 ${list.length?Math.round(list.filter(f=>f.is_done).length/list.length*100):0}%</div>
    </div>
    <div class="card"><div class="card-title"><span class="emoji">🎯</span> 所有Flag</div>
    ${cats.map(cat => {
      const items = list.filter(f => (f.category||'annual') === cat);
      if (!items.length) return '';
      return `<div class="mb-16"><div class="text-sm text-light mb-8">🏷️ ${catNames[cat]||cat}</div>
        ${items.map(f => `<div class="flag-item">
          <div class="flag-check ${f.is_done?'done':''}" onclick="toggleFlag(${f.id})">${f.is_done?'✓':''}</div>
          <div class="flag-text">${f.text}
            ${f.deadline?`<div class="flag-deadline">⏰ ${f.deadline}</div>`:''}
            ${f.punishment?`<div class="flag-deadline" style="color:#c62828;">⚠️ 没做到的惩罚：${f.punishment}</div>`:''}
          </div>
          <button class="btn btn-sm btn-danger" onclick="deleteFlag(${f.id})">×</button>
        </div>`).join('')}
      </div>`;
    }).join('')}
    ${!list.length?'<div class="empty-state"><span class="emoji">🚩</span>立几个Flag吧，年底验收！</div>':''}
    </div>`;
  addFloatingFab();
};
window.renderFlag = renderFlag;

const toggleFlag = async(id) => { await fetchJSON(`${API}/flags/${id}/toggle`,{method:'POST'}); showToast('✨ 更新'); renderPage(); };
window.toggleFlag = toggleFlag;
const deleteFlag = async(id) => { if(!confirm('删除Flag?')) return; await fetchJSON(`${API}/flags/${id}`,{method:'DELETE'}); renderPage(); };
window.deleteFlag = deleteFlag;

const openAddFlag = () => {
  const defs = ['今年一起去2个城市旅行','每月至少一起看4部电影','每天说晚安不缺席','学会做3道新菜','一起健身瘦10斤','读完12本书','每月存款1000元','不冷战超过24小时','学会对方的家乡话','戒掉一个坏习惯'];
  const cats = ['annual','monthly','weekly','random'];
  const catNames = {annual:'年度flag',monthly:'本月目标',weekly:'本周',random:'随便立个flag'};
  openModal('🚩 立个Flag', `
    <div class="form-group"><label>Flag内容</label><input id="flagText" placeholder="比如：今年一起去旅行"></div>
    <div class="form-group"><label>推荐：</label>
    <div class="tag-select">${defs.map(d=>`<div class="tag-option" onclick="document.getElementById('flagText').value='${d}'">${d.slice(0,14)}${d.length>14?'...':''}</div>`).join('')}</div></div>
    <div class="form-group"><label>分类</label>
    <div class="tag-select" id="flagCat">
      ${cats.map((c,i)=>`<div class="tag-option ${i===0?'selected':''}" data-c="${c}">${catNames[c]||c}</div>`).join('')}
    </div></div>
    <div class="form-group"><label>截止日期(可选)</label><input type="date" id="flagDeadline"></div>
    <div class="form-group"><label>没做到的惩罚(可选)</label><input id="flagPunish" placeholder="给对方发131.4元红包"></div>
    <button class="btn btn-primary btn-block" onclick="submitFlag()">🚩 立Flag！</button>`);
  bindTagSelect('flagCat');
};
window.openAddFlag = openAddFlag;

const submitFlag = async () => {
  const text = document.getElementById('flagText').value.trim();
  if (!text) return showToast('写点什么');
  const category = getSelectedTag('flagCat','data-c') || 'annual';
  const deadline = document.getElementById('flagDeadline').value;
  const punishment = document.getElementById('flagPunish').value.trim();
  const r = await fetchJSON(`${API}/flags`,{method:'POST',body:JSON.stringify({text,category,deadline,punishment})});
  if (!r) return;
  closeAllModals(); showToast('🚩 立好了！可别打脸哦~'); renderPage();
};
window.submitFlag = submitFlag;

const renderFitness = async () => {
  const list = await fetchJSON(`${API}/fitness`) || [];
  document.getElementById('pageContainer').innerHTML = `
    <div class="countdown-card" style="background:linear-gradient(135deg,#c8e6c9,#a5d6a7);color:#1b5e20;">
      <div class="countdown-title">💪 健身打卡搭子</div>
      <div class="countdown-number">${list.length}</div>
      <div class="countdown-sub">次打卡 · 一起变好看！</div>
    </div>
    <div class="card"><div class="card-title"><span class="emoji">📝</span> 打卡记录</div>
    ${list.length ? list.map(f => `<div class="bucket-item">
      <div class="bucket-check" style="background:#e8f5e9;border-color:#81c784;color:#2e7d32;">💪</div>
      <div class="bucket-text">宝贝${f.partner} · <strong>${f.type}</strong> ${f.duration?f.duration+'分钟':''}
        <div class="text-xs text-light mt-4">${f.date} ${f.weight?f.weight+'kg':''} ${f.note?'· '+f.note:''}</div>
      </div></div>`).join('') : '<div class="empty-state"><span class="emoji">🏃</span>今天运动了吗？打个卡吧</div>'}
    </div>`;
  addFloatingFab();
};
window.renderFitness = renderFitness;

const openAddFitness = () => {
  const types = ['跑步','走路','力量','游泳','骑行','瑜伽','跳绳','球类','HIIT','拉伸'];
  openModal('💪 健身打卡', `
    <div class="form-group"><label>我是</label>
    <div class="tag-select" id="fitPartner">
      <div class="tag-option selected" data-p="1">${STATE.coupleInfo?.partner1_name||'宝贝1'}</div>
      <div class="tag-option" data-p="2">${STATE.coupleInfo?.partner2_name||'宝贝2'}</div>
    </div></div>
    <div class="form-group"><label>运动类型</label>
    <div class="tag-select" id="fitType">${types.map((t,i)=>`<div class="tag-option ${i===0?'selected':''}" data-t="${t}">${t}</div>`).join('')}</div></div>
    <div class="grid-2">
      <div class="form-group"><label>时长(分钟)</label><input type="number" id="fitDur" value="30"></div>
      <div class="form-group"><label>体重(kg,可选)</label><input type="number" id="fitWeight" step="0.1"></div>
    </div>
    <div class="form-group"><label>备注</label><input id="fitNote" placeholder="今天的感受..."></div>
    <button class="btn btn-primary btn-block" onclick="submitFitness()">💾 打卡</button>`);
  bindTagSelect('fitPartner'); bindTagSelect('fitType');
};
window.openAddFitness = openAddFitness;

const submitFitness = async () => {
  const partner = parseInt(getSelectedTag('fitPartner','data-p'))||1;
  const type = getSelectedTag('fitType','data-t') || '跑步';
  const duration = parseInt(document.getElementById('fitDur').value) || 0;
  const weight = parseFloat(document.getElementById('fitWeight').value) || null;
  const note = document.getElementById('fitNote').value.trim();
  const r = await fetchJSON(`${API}/fitness`,{method:'POST',body:JSON.stringify({partner,type,duration,weight,note})});
  if (!r) return;
  closeAllModals(); showToast('💪 打卡成功，坚持就是胜利！'); renderPage();
};
window.submitFitness = submitFitness;

const renderReading = async () => {
  const list = await fetchJSON(`${API}/reading`) || [];
  const totalPages = list.reduce((s,r)=>s+(r.pages||0),0);
  document.getElementById('pageContainer').innerHTML = `
    <div class="countdown-card" style="background:linear-gradient(135deg,#ffe0b2,#ffcc80);color:#e65100;">
      <div class="countdown-title">📚 读书打卡</div>
      <div class="countdown-number">${totalPages}</div>
      <div class="countdown-sub">累计阅读页数 · ${list.length} 次打卡</div>
    </div>
    <div class="card"><div class="card-title"><span class="emoji">📖</span> 读书记录</div>
    ${list.length ? list.map(r => `<div class="bucket-item">
      <div class="bucket-check" style="background:#fff3e0;border-color:#ffcc80;color:#ef6c00;">📖</div>
      <div class="bucket-text">宝贝${r.partner} · <strong>${r.book_name}</strong> · ${r.pages||0}页
        <div class="text-xs text-light mt-4">${r.date} ${r.note?'· '+r.note:''}</div>
      </div></div>`).join('') : '<div class="empty-state"><span class="emoji">📚</span>读了几页书？来打卡吧</div>'}
    </div>`;
  addFloatingFab();
};
window.renderReading = renderReading;

const openAddReading = () => {
  openModal('📚 读书打卡', `
    <div class="form-group"><label>我是</label>
    <div class="tag-select" id="rdPartner">
      <div class="tag-option selected" data-p="1">${STATE.coupleInfo?.partner1_name||'宝贝1'}</div>
      <div class="tag-option" data-p="2">${STATE.coupleInfo?.partner2_name||'宝贝2'}</div>
    </div></div>
    <div class="form-group"><label>书名</label><input id="rdBook" placeholder="比如：《小王子》"></div>
    <div class="form-group"><label>今天读了多少页</label><input type="number" id="rdPages" value="20"></div>
    <div class="form-group"><label>读书笔记(可选)</label><input id="rdNote" placeholder="一句话感想"></div>
    <button class="btn btn-primary btn-block" onclick="submitReading()">💾 打卡</button>`);
  bindTagSelect('rdPartner');
};
window.openAddReading = openAddReading;

const submitReading = async () => {
  const partner = parseInt(getSelectedTag('rdPartner','data-p'))||1;
  const book_name = document.getElementById('rdBook').value.trim();
  const pages = parseInt(document.getElementById('rdPages').value) || 0;
  const note = document.getElementById('rdNote').value.trim();
  if (!book_name) return showToast('填书名');
  const r = await fetchJSON(`${API}/reading`,{method:'POST',body:JSON.stringify({partner,book_name,pages,note})});
  if (!r) return;
  closeAllModals(); showToast('📚 打卡成功，一起读书进步！'); renderPage();
};
window.submitReading = submitReading;

const renderReport = async () => {
  const r = await fetchJSON(`${API}/weekly-report`) || {};
  const total = (r.goodnight_count||0)+(r.goodmorning_count||0)+(r.praise_count||0)+(r.surprise_count||0);
  const score = Math.max(0, 100 - (r.quarrel_count||0)*15 + total*2);
  let grade = 'F', color='#c62828', comment='要加油啦~';
  if (score >= 90) { grade='S+'; color='#2e7d32'; comment='模范情侣！'; }
  else if (score >= 80) { grade='S'; color='#388e3c'; comment='超甜的你们~'; }
  else if (score >= 70) { grade='A'; color='#689f38'; comment='继续保持！'; }
  else if (score >= 60) { grade='B'; color='#f9a825'; comment='还不错哦'; }
  else if (score >= 40) { grade='C'; color='#ef6c00'; comment='还有进步空间'; }
  document.getElementById('pageContainer').innerHTML = `
    <div class="card report-card">
      <div class="text-center">
        <div class="text-sm" style="color:#388e3c;">📊 本周恋爱成绩单 (${r.week_start||'本周'})</div>
        <div style="font-size:80px;font-weight:900;margin:16px 0;color:${color};">${grade}</div>
        <div style="font-size:18px;font-weight:700;color:#2e7d32;">${comment}</div>
        <div class="text-sm text-light mt-4">综合得分：${score} 分</div>
      </div>
      <div class="report-grid">
        <div class="report-item"><div class="report-num">${r.goodmorning_count||0}</div><div class="report-label">🌅 说早安</div></div>
        <div class="report-item"><div class="report-num">${r.goodnight_count||0}</div><div class="report-label">🌙 说晚安</div></div>
        <div class="report-item"><div class="report-num">${r.praise_count||0}</div><div class="report-label">🥰 夸对方</div></div>
        <div class="report-item"><div class="report-num">${r.surprise_count||0}</div><div class="report-label">🎁 小惊喜</div></div>
        <div class="report-item"><div class="report-num report-bad">${r.quarrel_count||0}</div><div class="report-label report-bad">😤 吵架</div></div>
        <div class="report-item"><div class="report-num" style="color:#e65100;">${total}</div><div class="report-label">✨ 甜蜜总次</div></div>
      </div>
    </div>
    <div class="card"><div class="card-title"><span class="emoji">➕</span> 记一笔（加加分）</div>
    <div class="grid-3">
      <button class="btn btn-secondary btn-sm" onclick="addReport('goodmorning_count')">🌅 今天说早安了</button>
      <button class="btn btn-secondary btn-sm" onclick="addReport('goodnight_count')">🌙 今天说晚安了</button>
      <button class="btn btn-accent btn-sm" onclick="addReport('praise_count')">🥰 今天夸TA了</button>
      <button class="btn btn-primary btn-sm" onclick="addReport('surprise_count')">🎁 给了小惊喜</button>
      <button class="btn btn-danger btn-sm" onclick="addReport('quarrel_count')">😤 今天吵架了</button>
      <button class="btn btn-ghost btn-sm" onclick="navigate('mediator')">🕊️ 吵架调解一下</button>
    </div></div>`;
  addFloatingFab();
};
window.renderReport = renderReport;

const addReport = async (field) => {
  await fetchJSON(`${API}/weekly-report/add`,{method:'POST',body:JSON.stringify({field})});
  showToast('✨ 已记录！'); renderPage();
};
window.addReport = addReport;