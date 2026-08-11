const renderTask = async () => {
  const list = await fetchJSON(`${API}/tasks`) || [];
  const coinsLog = await fetchJSON(`${API}/coins/log`) || [];
  const done = list.filter(t=>t.is_done).length;
  document.getElementById('pageContainer').innerHTML = `
    <div class="countdown-card" style="background:linear-gradient(135deg,#fff8e1,#ffecb3);color:#e65100;">
      <div class="countdown-title">📋 今日任务进度</div>
      <div class="countdown-number">${done}/${list.length}</div>
      <div class="countdown-sub">完成可获得约 ${list.reduce((s,t)=>s+(t.is_done?0:t.coin_reward),0)} 金币</div>
    </div>
    <div class="card"><div class="card-title"><span class="emoji">✅</span> 每日任务</div>
    ${list.map(t => `<div class="task-item">
      <div class="task-check ${t.is_done?'done':''}" onclick="doTask(${t.id})">${t.is_done?'✓':''}</div>
      <div class="task-title">${t.title}</div><div class="task-reward">+${t.coin_reward}🪙</div></div>`).join('')}
    </div>
    <div class="card"><div class="card-title"><span class="emoji">🪙</span> 金币记录</div>
    ${coinsLog.length ? coinsLog.slice(0,20).map(l => `<div class="bucket-item">
      <div class="bucket-check" style="${l.change>=0?'background:#e8f5e9;border-color:#81c784;color:#2e7d32;':'background:#ffebee;border-color:#ef9a9a;color:#c62828;'}">${l.change>=0?'+':''}${l.change}</div>
      <div class="bucket-text">${l.reason}</div>
      <span class="chip text-xs">宝贝${l.partner||'?'}</span></div>`).join('') : '<div class="empty-state"><span class="emoji">🪙</span>做任务赚金币吧</div>'}
    </div>`;
  addFloatingFab();
};
window.renderTask = renderTask;

const renderRoom = () => {
  const items = [
    {name:'沙发',price:200,icon:'🛋️',cat:'客厅',owned:true},
    {name:'电视',price:300,icon:'📺',cat:'客厅',owned:true},
    {name:'茶几',price:150,icon:'🪑',cat:'客厅'},
    {name:'床',price:500,icon:'🛏️',cat:'卧室'},
    {name:'衣柜',price:400,icon:'🚪',cat:'卧室'},
    {name:'书桌',price:250,icon:'🖥️',cat:'卧室'},
    {name:'灶台',price:350,icon:'🍳',cat:'厨房'},
    {name:'冰箱',price:450,icon:'🧊',cat:'厨房'},
    {name:'浴缸',price:600,icon:'🛁',cat:'浴室'},
    {name:'绿植',price:100,icon:'🪴',cat:'装饰',owned:true},
    {name:'挂画',price:80,icon:'🖼️',cat:'装饰'},
    {name:'猫咪窝',price:180,icon:'🐾',cat:'宠物',owned:true},
  ];
  document.getElementById('pageContainer').innerHTML = `
    <div class="card" style="background:linear-gradient(180deg,#e3f2fd 0%,#ffe0b2 100%);padding:30px 20px;">
      <div class="card-title" style="margin:0;"><span class="emoji">🏡</span> 我们的虚拟小家</div>
      <div style="text-align:center;font-size:120px;margin:20px 0;line-height:1;">🏠</div>
      <div class="text-center text-light mb-12">继续赚金币，给小家添置家具吧~</div>
      <div class="grid-3">
        <div class="text-center" style="padding:10px;background:rgba(255,255,255,0.6);border-radius:10px;">
          <div style="font-size:22px;">🛋️🛋️📺</div><div class="text-xs mt-8">客厅</div>
        </div>
        <div class="text-center" style="padding:10px;background:rgba(255,255,255,0.6);border-radius:10px;">
          <div style="font-size:22px;">🛏️🚪</div><div class="text-xs mt-8">卧室</div>
        </div>
        <div class="text-center" style="padding:10px;background:rgba(255,255,255,0.6);border-radius:10px;">
          <div style="font-size:22px;">🌳🐾🪴</div><div class="text-xs mt-8">小院</div>
        </div>
      </div>
    </div>
    <div class="card"><div class="card-title"><span class="emoji">🛒</span> 家具商城 <span class="chip sunshine">${STATE.coins}🪙</span></div>
    <div class="grid-3">
      ${items.map(it => `<div class="text-center" style="padding:14px;background:${it.owned?'#e8f5e9':'var(--bg)'};border-radius:12px;">
        <div style="font-size:32px;">${it.icon}</div><div class="text-sm mt-8" style="font-weight:600;">${it.name}</div>
        <div class="text-xs text-light mb-8">${it.cat}</div>
        ${it.owned ? '<span class="chip mint">已拥有</span>' : `<button class="btn btn-primary btn-sm" onclick="buyItem('${it.name}',${it.price})">${it.price}币</button>`}
      </div>`).join('')}
    </div></div>`;
  addFloatingFab();
};
window.renderRoom = renderRoom;

const buyItem = (name, price) => {
  if (STATE.coins < price) return showToast('金币不够，做任务去吧~');
  showToast(`🎉 花${price}金币买到了「${name}」！`);
};
window.buyItem = buyItem;

const renderPiggy = async () => {
  const list = await fetchJSON(`${API}/piggy-banks`) || [];
  document.getElementById('pageContainer').innerHTML = `
    <div class="card"><div class="card-title"><span class="emoji">🐷</span> 共同存钱罐 <span class="chip primary">${list.length}个目标</span></div>
    ${list.length ? list.map(b => {
      const pct = b.target_amount? Math.min(100, Math.round(b.current_amount/b.target_amount*100)) : 0;
      return `<div class="piggy-card" style="background:linear-gradient(135deg,${b.color},${b.color}dd);">
        <div class="piggy-header"><div><div class="piggy-icon">${b.icon||'🐷'}</div>
        <div class="piggy-name">${b.goal_name}</div></div>
        <button class="btn btn-sm" style="background:rgba(255,255,255,0.3);color:#fff;" onclick="openSave(${b.id},${parseFloat(b.current_amount||0)})">➕ 存一笔</button>
        </div>
        <div class="piggy-amount">¥${(b.current_amount||0).toFixed(2)} <span class="piggy-target">/ ¥${(b.target_amount||0).toFixed(2)}</span></div>
        <div class="progress-bar mt-8" style="background:rgba(255,255,255,0.3);height:10px;">
        <div class="progress-fill" style="width:${pct}%;background:#fff;"></div></div>
        <div class="text-xs mt-8" style="opacity:0.9;">进度：${pct}%</div>
      </div>`;
    }).join('') : '<div class="empty-state"><span class="emoji">🐷</span>添加一个存钱目标吧</div>'}
    </div>`;
  addFloatingFab();
};
window.renderPiggy = renderPiggy;

const openAddPiggyBank = () => {
  const colors = ['#FF6B81','#FFB347','#77DD77','#89CFF0','#B19CD9','#F49AC2','#FF6961','#6EC6FF'];
  const icons = ['🏠','✈️','💍','📱','💻','🎓','👶','🎮','🎁','🚗'];
  openModal('🐷 新建存钱罐', `
    <div class="form-group"><label>目标名称</label><input id="piggyName" placeholder="比如：旅行基金"></div>
    <div class="form-group"><label>目标金额 ¥</label><input type="number" id="piggyTarget" value="10000" step="100"></div>
    <div class="form-group"><label>选择图标</label>
    <div class="avatar-select" id="piggyIcon">${icons.map((e,i)=>`<div class="avatar-option ${i===0?'selected':''}" data-e="${e}">${e}</div>`).join('')}</div></div>
    <div class="form-group"><label>主题色</label>
    <div class="color-picker" id="piggyColor">${colors.map((c,i)=>`<div class="color-option ${i===0?'selected':''}" style="background:${c};" data-c="${c}"></div>`).join('')}</div></div>
    <button class="btn btn-primary btn-block" onclick="submitPiggy()">💾 创建存钱罐</button>`);
  document.querySelectorAll('#piggyIcon .avatar-option').forEach(a => a.onclick = () => {
    document.querySelectorAll('#piggyIcon .avatar-option').forEach(x=>x.classList.remove('selected')); a.classList.add('selected');
  });
  document.querySelectorAll('#piggyColor .color-option').forEach(a => a.onclick = () => {
    document.querySelectorAll('#piggyColor .color-option').forEach(x=>x.classList.remove('selected')); a.classList.add('selected');
  });
};
window.openAddPiggyBank = openAddPiggyBank;

const submitPiggy = async () => {
  const goal_name = document.getElementById('piggyName').value.trim();
  if (!goal_name) return showToast('填目标名');
  const target_amount = parseFloat(document.getElementById('piggyTarget').value)||10000;
  const icon = document.querySelector('#piggyIcon .avatar-option.selected')?.getAttribute('data-e') || '🐷';
  const color = document.querySelector('#piggyColor .color-option.selected')?.getAttribute('data-c') || '#FF6B81';
  const r = await fetchJSON(`${API}/piggy-banks`,{method:'POST',body:JSON.stringify({goal_name,target_amount,icon,color})});
  if (!r) return;
  closeAllModals(); showToast('🐷 创建成功！'); renderPage();
};
window.submitPiggy = submitPiggy;

const openSave = async (id, current) => {
  openModal('💰 存一笔钱', `
    <div class="form-group"><label>存入金额 ¥</label><input type="number" id="saveAmount" value="100" step="10"></div>
    <div class="form-group"><label>留言(可选)</label><input id="saveNote" placeholder="今天省下的奶茶钱~"></div>
    <div class="form-group"><label>谁存的？</label>
    <div class="tag-select" id="savePartner">
      <div class="tag-option selected" data-p="1">${STATE.coupleInfo?.partner1_name||'宝贝1'}</div>
      <div class="tag-option" data-p="2">${STATE.coupleInfo?.partner2_name||'宝贝2'}</div>
      <div class="tag-option" data-p="0">一起存的</div>
    </div></div>
    <button class="btn btn-primary btn-block" onclick="submitSave(${id})">💰 存入</button>`);
  bindTagSelect('savePartner');
};
window.openSave = openSave;

const submitSave = async (id) => {
  const amount = parseFloat(document.getElementById('saveAmount').value);
  if (!amount || amount <= 0) return showToast('填金额');
  const note = document.getElementById('saveNote').value.trim();
  const partner = parseInt(getSelectedTag('savePartner','data-p'));
  const r = await fetchJSON(`${API}/piggy-banks/${id}/save`,{method:'POST',body:JSON.stringify({amount,note,partner})});
  if (!r) return;
  closeAllModals(); showToast('💰 存入成功！离目标又近一步~'); renderPage();
};
window.submitSave = submitSave;

const renderTool = () => {
  const tools = [
    {id:'letter',icon:'💌',title:'风铃留言',desc:'给TA挂一张留言条'},
    {id:'timeLetter',icon:'✉️',title:'时光慢递',desc:'写给未来的TA/自己'},
    {id:'loveLetter',icon:'💕',title:'小情书',desc:'随时写几句情话'},
    {id:'meal',icon:'🍜',title:'今天吃什么',desc:'互相晒美食打分'},
    {id:'meet',icon:'🚄',title:'见面倒计时',desc:'异地恋必备'},
    {id:'flag',icon:'🚩',title:'情侣Flag墙',desc:'年初立flag年底验收'},
    {id:'fitness',icon:'💪',title:'健身打卡搭子',desc:'一起减肥健身'},
    {id:'reading',icon:'📚',title:'读书打卡',desc:'比赛谁先读完'},
    {id:'report',icon:'📊',title:'每周成绩单',desc:'早安/晚安/吵架统计'},
    {id:'mediator',icon:'🕊️',title:'吵架调解员',desc:'AI给你台阶下'},
    {id:'story',icon:'📕',title:'爱情故事书',desc:'生成你们的故事'},
    {id:'piggy',icon:'🐷',title:'共同存钱罐',desc:'一起攒钱实现目标'},
  ];
  document.getElementById('pageContainer').innerHTML = `
    ${getHeader()}
    <div class="card"><div class="card-title"><span class="emoji">💫</span> 暖心工具百宝箱</div>
    <div class="grid-2">
    ${tools.map(t => `<div class="task-item" onclick="navigate('${t.id}')" style="cursor:pointer;">
      <span style="font-size:24px;">${t.icon}</span>
      <div class="task-title"><div style="font-weight:700;font-size:13px;">${t.title}</div>
      <div class="text-xs text-light">${t.desc}</div></div><span class="text-primary">→</span>
    </div>`).join('')}
    </div></div>`;
  addFloatingFab();
};
window.renderTool = renderTool;