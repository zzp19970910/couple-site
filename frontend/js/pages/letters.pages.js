const _empty = (icon, txt) => `<div class="empty-state"><span class="emoji">${icon}</span>${txt}</div>`;

const renderLetter = async () => {
  const list = await fetchJSON(`${API}/letters`) || [];
  const p1 = STATE.coupleInfo?.partner1_name || '宝贝1', p2 = STATE.coupleInfo?.partner2_name || '宝贝2';
  const a1 = STATE.coupleInfo?.partner1_avatar || '💑', a2 = STATE.coupleInfo?.partner2_avatar || '💖';
  let html = `<div class="card"><div class="card-title"><span class="emoji">💌</span> 风铃留言</div>
    <div class="grid-2">
      <div><label>谁在说</label><select id="letterPartner" class="input">
        <option value="1">${a1} ${p1}</option><option value="2">${a2} ${p2}</option></select></div>
      <div><label>心情</label><select id="letterMood" class="input">
        <option value="💗">💗 想你</option><option value="😊">😊 开心</option><option value="😘">😘 亲亲</option>
        <option value="😢">😢 委屈</option><option value="😤">😤 生气</option></select></div>
    </div>
    <textarea id="letterText" class="input mt-8" rows="4" placeholder="写下今天想说的话...挂在TA的风铃上 🔔"></textarea>
    <button class="btn btn-primary btn-block mt-16" onclick="saveLetter()">🔔 挂上风铃</button></div>`;
  if (!list.length) { html += _empty('💨', '还没有留言，写下第一句吧~'); }
  else {
    html += `<div class="card"><div class="card-title"><span class="emoji">🌿</span> 风铃回响（${list.length}）</div>`;
    list.slice().reverse().forEach(l => {
      const av = l.partner === 1 ? a1 : a2; const nm = l.partner === 1 ? p1 : p2;
      html += `<div class="diary-card" style="margin-bottom:12px;background:linear-gradient(135deg,#fff3e0,#ffe0b2);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <div><strong style="font-size:15px;">${av} ${nm}</strong> <span style="font-size:20px;margin-left:8px;">${l.mood||'💗'}</span></div>
          <div class="text-xs" style="color:#666;">${(l.created_at||'').slice(0,16)}</div>
        </div><div style="white-space:pre-wrap;line-height:1.8;">${l.content||''}</div>
        <div class="text-xs mt-8" style="text-align:right;">
          <a style="color:#c62828;" onclick="if(confirm('删除这条留言？'))delLetter(${l.id})">🗑 删除</a>
        </div></div>`;
    });
    html += `</div>`;
  }
  document.getElementById('pageContainer').innerHTML = html;
};
window.renderLetter = renderLetter;

const saveLetter = async () => {
  const partner = parseInt(document.getElementById('letterPartner').value || '1');
  const mood = document.getElementById('letterMood').value || '💗';
  const content = (document.getElementById('letterText').value || '').trim();
  if (!content) return showToast('❌ 写点什么再挂呀~');
  const r = await fetchJSON(`${API}/letters`, { method:'POST', body: JSON.stringify({ partner, mood, content }) });
  if (r?.ok) { showToast('🔔 叮~ 风铃响了！'); renderLetter(); }
};
window.saveLetter = saveLetter;

const delLetter = async (id) => {
  const r = await fetchJSON(`${API}/letters/${id}`, { method:'DELETE' });
  if (r?.ok) renderLetter();
};
window.delLetter = delLetter;

const renderTimeLetter = async () => {
  const list = await fetchJSON(`${API}/time-letters`) || [];
  const today = new Date().toISOString().slice(0,10);
  let html = `<div class="card"><div class="card-title"><span class="emoji">✉️</span> 时光慢递 · 写给未来的TA</div>
    <p style="color:#666;font-size:13px;margin-bottom:12px;">💡 写下一封信，指定未来某天才能打开。时间未到，谁也看不见内容 🔒</p>
    <label>什么时候能打开？</label>
    <input type="date" id="tlDate" class="input" value="${today}" min="${today}">
    <label class="mt-12">信件主题</label>
    <input type="text" id="tlTitle" class="input" placeholder="比如：一周年纪念日想对你说...">
    <label class="mt-12">TA的角色</label>
    <select id="tlPartner" class="input">
      <option value="1">${STATE.coupleInfo?.partner1_avatar||'💑'} ${STATE.coupleInfo?.partner1_name||'宝贝1'}</option>
      <option value="2">${STATE.coupleInfo?.partner2_avatar||'💖'} ${STATE.coupleInfo?.partner2_name||'宝贝2'}</option>
    </select>
    <label class="mt-12">信件内容</label>
    <textarea id="tlText" class="input mt-8" rows="6" placeholder="这封信会在指定日期才能被看到哦~"></textarea>
    <button class="btn btn-accent btn-block mt-16" onclick="saveTimeLetter()">🕊️ 寄出时光信</button></div>`;
  if (!list.length) { html += _empty('📭', '还没有寄出时光信，写一封给未来吧~'); }
  else {
    html += `<div class="card"><div class="card-title"><span class="emoji">📬</span> 邮箱（${list.length}）</div>`;
    list.slice().reverse().forEach(l => {
      const locked = (l.can_read_date || '').slice(0,10) > today;
      if (locked) {
        html += `<div class="diary-card" style="margin-bottom:12px;background:#f5f5f5;border:2px dashed #bdbdbd;">
          <div style="text-align:center;padding:24px 8px;">🔒 🔒 🔒<br>
          <div style="font-size:16px;margin-top:12px;font-weight:bold;">${l.title||'未命名时光信'}</div>
          <div class="text-xs" style="color:#666;margin-top:8px;">
            可解锁日：${(l.can_read_date||'').slice(0,10)} · 还剩 <strong style="color:#c62828;">${Math.ceil((new Date(l.can_read_date)-new Date(today))/86400000)}</strong> 天
          </div></div></div>`;
      } else {
        html += `<div class="diary-card" style="margin-bottom:12px;background:linear-gradient(135deg,#e1f5fe,#b3e5fc);">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <div><strong style="font-size:15px;">🎉 ${l.title||'时光信'}</strong></div>
            <div class="text-xs" style="color:#0277bd;">${(l.created_at||'').slice(0,16)}</div>
          </div>
          <div style="font-size:12px;color:#666;margin-bottom:8px;">写给：${l.partner==1? (STATE.coupleInfo?.partner1_name||'宝贝1'):(STATE.coupleInfo?.partner2_name||'宝贝2')} · 解锁日 ${(l.can_read_date||'').slice(0,10)}</div>
          <div style="white-space:pre-wrap;line-height:1.8;background:rgba(255,255,255,0.6);padding:14px;border-radius:10px;">${l.content||''}</div>
          <div class="text-xs mt-8" style="text-align:right;">
            <a style="color:#c62828;" onclick="if(confirm('删除这封时光信？'))delTimeLetter(${l.id})">🗑 删除</a>
          </div></div>`;
      }
    });
    html += `</div>`;
  }
  document.getElementById('pageContainer').innerHTML = html;
};
window.renderTimeLetter = renderTimeLetter;

const saveTimeLetter = async () => {
  const partner = parseInt(document.getElementById('tlPartner').value || '1');
  const can_read_date = (document.getElementById('tlDate').value || '').trim();
  const title = (document.getElementById('tlTitle').value || '').trim();
  const content = (document.getElementById('tlText').value || '').trim();
  if (!can_read_date) return showToast('❌ 请选好可阅读的日期~');
  if (!title || !content) return showToast('❌ 主题和内容都不能空呀~');
  const r = await fetchJSON(`${API}/time-letters`, { method:'POST', body: JSON.stringify({ partner, can_read_date, from_date: new Date().toISOString().slice(0,10), title, content }) });
  if (r?.ok) { showToast('🕊️ 时光信已寄出，到了那天才能打开哦！'); renderTimeLetter(); }
};
window.saveTimeLetter = saveTimeLetter;

const delTimeLetter = async (id) => {
  const r = await fetchJSON(`${API}/time-letters/${id}`, { method:'DELETE' });
  if (r?.ok) renderTimeLetter();
};
window.delTimeLetter = delTimeLetter;

const renderLoveLetter = async () => {
  const list = await fetchJSON(`${API}/love-letters`) || [];
  const templates = [
    '宝贝，遇见你是我这辈子最幸福的事 💕',
    '和你在一起的每一天，都想变成甜甜的糖 🍬',
    '想牵着你的手，走过春夏秋冬，走过无数个明天 🤝',
    '你是我的小太阳，不管阴天雨天，都想让你笑 ☀️',
    '世界那么大，能遇见你真好，余生请多指教 🌹',
    '你笑起来真好看，像春天的花一样 🌸',
    '想做你心里的小朋友，被你宠一辈子~ 👶',
  ];
  const useTp = () => { const t = templates[Math.floor(Math.random()*templates.length)]; const el = document.getElementById('llText'); if(el) el.value = t + '\n\n'; };
  let html = `<div class="card"><div class="card-title"><span class="emoji">💕</span> 小情书</div>
    <p style="color:#666;font-size:13px;margin-bottom:12px;">
      <a class="chip sunshine" style="cursor:pointer;" onclick="(${useTp.toString()})()">✨ 帮我写一句</a> 不知道写什么可以点这里~
    </p>
    <label>写给谁</label>
    <select id="llPartner" class="input">
      <option value="1">${STATE.coupleInfo?.partner1_avatar||'💑'} ${STATE.coupleInfo?.partner1_name||'宝贝1'}</option>
      <option value="2">${STATE.coupleInfo?.partner2_avatar||'💖'} ${STATE.coupleInfo?.partner2_name||'宝贝2'}</option>
    </select>
    <label class="mt-12">情书标题</label>
    <input type="text" id="llTitle" class="input" placeholder="比如：给我最爱的宝贝">
    <label class="mt-12">情书内容</label>
    <textarea id="llText" class="input mt-8" rows="6" placeholder="写下你最想对TA说的情话..."></textarea>
    <button class="btn btn-primary btn-block mt-16" onclick="saveLoveLetter()">💖 寄出小情书</button></div>`;
  if (!list.length) { html += _empty('💌', '还没有寄出小情书，来写第一封吧~'); }
  else {
    html += `<div class="card"><div class="card-title"><span class="emoji">📚</span> 情书收藏（${list.length}）</div>`;
    list.slice().reverse().forEach(l => {
      html += `<div class="diary-card" style="margin-bottom:12px;background:linear-gradient(135deg,#fce4ec,#f8bbd0);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <div><strong style="font-size:16px;">💕 ${l.title||'小情书'}</strong></div>
          <div class="text-xs" style="color:#ad1457;">${(l.created_at||'').slice(0,16)}</div>
        </div>
        <div style="font-size:12px;color:#880e4f;margin-bottom:10px;">——致 ${l.partner==1?(STATE.coupleInfo?.partner1_name||'宝贝1'):(STATE.coupleInfo?.partner2_name||'宝贝2')}</div>
        <div style="white-space:pre-wrap;line-height:2;background:rgba(255,255,255,0.6);padding:16px;border-radius:10px;font-size:15px;">${l.content||''}</div>
        <div class="text-xs mt-8" style="text-align:right;">
          <a style="color:#c62828;" onclick="if(confirm('删除这封情书？'))delLoveLetter(${l.id})">🗑 删除</a>
        </div></div>`;
    });
    html += `</div>`;
  }
  document.getElementById('pageContainer').innerHTML = html;
};
window.renderLoveLetter = renderLoveLetter;

const saveLoveLetter = async () => {
  const partner = parseInt(document.getElementById('llPartner').value || '1');
  const title = (document.getElementById('llTitle').value || '').trim();
  const content = (document.getElementById('llText').value || '').trim();
  if (!title || !content) return showToast('❌ 标题和内容都不能空呀~');
  const r = await fetchJSON(`${API}/love-letters`, { method:'POST', body: JSON.stringify({ partner, title, content }) });
  if (r?.ok) { showToast('💖 小情书已送达，TA一定很开心！'); renderLoveLetter(); }
};
window.saveLoveLetter = saveLoveLetter;

const delLoveLetter = async (id) => {
  const r = await fetchJSON(`${API}/love-letters/${id}`, { method:'DELETE' });
  if (r?.ok) renderLoveLetter();
};
window.delLoveLetter = delLoveLetter;