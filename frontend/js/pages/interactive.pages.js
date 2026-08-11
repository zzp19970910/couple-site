const renderMood = async () => {
  const list = await fetchJSON(`${API}/mood`) || [];
  const moods = [
    {emoji:'☀️',label:'开心',color:'#ffd54f'},
    {emoji:'⛅',label:'不错',color:'#81d4fa'},
    {emoji:'☁️',label:'一般',color:'#b0bec5'},
    {emoji:'🌧️',label:'难过',color:'#7986cb'},
    {emoji:'⛈️',label:'糟糕',color:'#9575cd'},
  ];
  document.getElementById('pageContainer').innerHTML = `
    <div class="card"><div class="card-title"><span class="emoji">🌤️</span> 今天心情怎么样？</div>
    <div class="text-center mb-12 text-light">我是：</div>
    <div class="tag-select mb-16" id="moodPartner" style="justify-content:center;">
      <div class="tag-option selected" data-p="1">${STATE.coupleInfo?.partner1_avatar||'💑'} ${STATE.coupleInfo?.partner1_name||'宝贝1'}</div>
      <div class="tag-option" data-p="2">${STATE.coupleInfo?.partner2_avatar||'💖'} ${STATE.coupleInfo?.partner2_name||'宝贝2'}</div>
    </div>
    <div class="mood-today">
      ${moods.map(m => `<div class="mood-option" data-m="${m.emoji}" onclick="selectMood('${m.emoji}',this)">
        <span class="emoji">${m.emoji}</span><span class="label">${m.label}</span></div>`).join('')}
    </div>
    <div class="form-group mt-16"><label>想说点什么？(可选)</label>
    <input id="moodNote" placeholder="今天发生了什么..."></div>
    <button class="btn btn-primary btn-block" onclick="submitMood()">💾 记录心情</button></div>
    <div class="card"><div class="card-title"><span class="emoji">📅</span> 心情历史</div>
    ${list.length ? `<div class="wrap flex gap-8 mb-8">${list.slice(0,30).map(m => `<div class="chip" style="background:${m.mood==='☀️'?'#fff9c4':m.mood==='⛅'?'#e1f5fe':m.mood==='☁️'?'#eceff1':m.mood==='🌧️'?'#e8eaf6':'#ede7f6'};">
      <span style="font-size:16px;">${m.mood}</span> <span style="margin-left:4px;">${m.date}</span>${m.note?' · '+m.note:''}</div>`).join('')}</div>`
      : '<div class="empty-state"><span class="emoji">🎭</span>还没有记录~</div>'}
    </div>`;
  bindTagSelect('moodPartner');
  addFloatingFab();
};
window.renderMood = renderMood;

const selectMood = (mood, el) => {
  STATE.selectedMood = mood;
  document.querySelectorAll('.mood-option').forEach(x => x.classList.remove('selected'));
  el.classList.add('selected');
};
window.selectMood = selectMood;

const submitMood = async () => {
  if (!STATE.selectedMood) return showToast('选一个心情');
  const partner = parseInt(getSelectedTag('moodPartner','data-p'))||1;
  const note = document.getElementById('moodNote').value.trim();
  await fetchJSON(`${API}/mood`,{method:'POST',body:JSON.stringify({partner,mood:STATE.selectedMood,note})});
  STATE.selectedMood = null;
  showToast('✨ 已记录'); renderPage();
};
window.submitMood = submitMood;

const renderGame = () => {
  const games = [
    {id:'dailyQ',icon:'❓',title:'每日灵魂拷问',desc:'测TA有多了解你'},
    {id:'truth',icon:'🔥',title:'真心话大冒险',desc:'情侣脸红心跳版'},
    {id:'decide',icon:'🎲',title:'抽决定盲盒',desc:'再也不纠结'},
    {id:'hug',icon:'🤗',title:'云抱抱',desc:'异地也要抱一抱'},
    {id:'miss',icon:'💗',title:'想念计数器',desc:'今天想了几次'},
    {id:'mediator',icon:'🕊️',title:'吵架调解员',desc:'给你台阶下'},
    {id:'mood',icon:'🌤️',title:'心情墙',desc:'TA今天心情如何'},
  ];
  document.getElementById('pageContainer').innerHTML = `
    ${getHeader()}
    <div class="card"><div class="card-title"><span class="emoji">🎮</span> 互动游戏中心</div>
    ${games.map(g => `<div class="task-item" onclick="navigate('${g.id}')" style="cursor:pointer;padding:14px 12px;">
      <span style="font-size:28px;">${g.icon}</span>
      <div class="task-title"><div style="font-weight:700;">${g.title}</div>
      <div class="text-xs text-light" style="margin-top:2px;">${g.desc}</div></div>
      <span class="text-primary">→</span></div>`).join('')}
    </div>`;
  addFloatingFab();
};
window.renderGame = renderGame;

const renderHug = async () => {
  document.getElementById('pageContainer').innerHTML = `
    <div class="card" style="padding:30px 20px;">
      <div class="text-center mb-16"><h2 style="margin-bottom:8px;">🤗 云抱抱</h2>
      <p class="text-light">两个人同时按住3秒，完成一次云抱抱</p></div>
      <div class="tag-select mb-16" id="hugPartner" style="justify-content:center;">
        <div class="tag-option selected" data-p="1">${STATE.coupleInfo?.partner1_avatar||'💑'} ${STATE.coupleInfo?.partner1_name||'宝贝1'}</div>
        <div class="tag-option" data-p="2">${STATE.coupleInfo?.partner2_avatar||'💖'} ${STATE.coupleInfo?.partner2_name||'宝贝2'}</div>
      </div>
      <div class="hug-area" id="hugArea">
        <span class="hug-emoji">💞</span>
        <div class="hug-text">按住这里 3 秒钟</div>
      </div>
      <div id="hugResult" class="text-center mt-16"></div>
    </div>
    <div class="card report-card">
      <div class="card-title"><span class="emoji">💡</span> 小提示</div>
      <div class="text-sm" style="color:#2e7d32;line-height:1.8;">
        💡 异地恋的你们，心是连在一起的。<br>
        💡 约定一个时间，同时打开按下去，就是属于你们的仪式感~<br>
        💡 成功抱住会有满屏爱心哦！
      </div>
    </div>`;
  bindTagSelect('hugPartner');
  let holdTimer=null, holding=false;
  const area = document.getElementById('hugArea');
  const start = (e) => {
    e.preventDefault(); if(holding) return; holding=true;
    area.style.background='linear-gradient(135deg,#f48fb1,#f06292)';
    document.querySelector('.hug-emoji').textContent='💗';
    let p=0; holdTimer=setInterval(()=>{p+=5; if(p>=100){clearInterval(holdTimer); doHug();}},150);
  };
  const end = () => {
    holding=false; clearInterval(holdTimer);
    area.style.background=''; document.querySelector('.hug-emoji').textContent='💞';
  };
  area.addEventListener('mousedown',start); area.addEventListener('touchstart',start);
  area.addEventListener('mouseup',end); area.addEventListener('mouseleave',end);
  area.addEventListener('touchend',end);
  addFloatingFab();
};
window.renderHug = renderHug;

const doHug = async () => {
  const partner = parseInt(getSelectedTag('hugPartner','data-p'))||1;
  const r = await fetchJSON(`${API}/hug/try`,{method:'POST',body:JSON.stringify({partner})});
  if (r?.ok) {
    document.getElementById('hugResult').innerHTML = `<div style="font-size:18px;font-weight:700;color:#ad1457;">${r.msg}</div>`;
    if (r.success) {
      const style = document.createElement('style');
      style.textContent = '@keyframes floatUp{0%{opacity:1;transform:translateY(0);}100%{opacity:0;transform:translateY(-150px);}}';
      document.head.appendChild(style);
      for (let i=0;i<25;i++) {
        setTimeout(()=>{
          const h = document.createElement('div');
          h.textContent = ['💖','💕','💗','💓','💝','❤️'][Math.floor(Math.random()*6)];
          h.style.cssText = `position:fixed;font-size:${18+Math.random()*30}px;left:${10+Math.random()*80}%;top:${50+Math.random()*20}%;z-index:9999;pointer-events:none;animation:floatUp 2s ease-out forwards;`;
          document.body.appendChild(h); setTimeout(()=>h.remove(),2000);
        }, i*60);
      }
    }
  }
};
window.doHug = doHug;

const renderMiss = async () => {
  const stats = await fetchJSON(`${API}/miss/stats`) || {};
  const p1 = stats.total?.find(s=>s.partner===1)?.total || 0;
  const p2 = stats.total?.find(s=>s.partner===2)?.total || 0;
  const max = Math.max(p1,p2,1);
  document.getElementById('pageContainer').innerHTML = `
    <div class="card" style="text-align:center;padding:30px 20px;">
      <div style="font-size:72px;margin-bottom:16px;animation:heartBeat 1s infinite;">💗</div>
      <h2 style="margin-bottom:24px;">想TA了，就点一下</h2>
      <button class="btn btn-primary btn-block" style="font-size:18px;padding:18px;" onclick="clickMiss(1)">
        ${STATE.coupleInfo?.partner1_avatar||'💑'} 我是${STATE.coupleInfo?.partner1_name||'宝贝1'}：想TA了！
      </button>
      <div class="divider"></div>
      <button class="btn btn-accent btn-block" style="font-size:18px;padding:18px;" onclick="clickMiss(2)">
        ${STATE.coupleInfo?.partner2_avatar||'💖'} 我是${STATE.coupleInfo?.partner2_name||'宝贝2'}：想TA了！
      </button>
    </div>
    <div class="card"><div class="card-title"><span class="emoji">📊</span> 想念排行榜</div>
      <div style="margin-bottom:16px;"><div class="flex-between mb-8">
        <span>${STATE.coupleInfo?.partner1_avatar||'💑'} ${STATE.coupleInfo?.partner1_name||'宝贝1'}</span>
        <strong style="color:var(--primary);">${p1}次</strong></div>
        <div class="progress-bar"><div class="progress-fill" style="width:${p1/max*100}%"></div></div>
      </div>
      <div><div class="flex-between mb-8">
        <span>${STATE.coupleInfo?.partner2_avatar||'💖'} ${STATE.coupleInfo?.partner2_name||'宝贝2'}</span>
        <strong style="color:#f57c00;">${p2}次</strong></div>
        <div class="progress-bar"><div class="progress-fill" style="width:${p2/max*100}%;background:linear-gradient(90deg,#ffb74d,#ff9800)"></div></div>
      </div>
      <div class="divider"></div>
      <div class="text-center"><div style="font-size:14px;color:var(--text-light);">累计想念</div>
      <div style="font-size:36px;font-weight:800;color:var(--primary);margin-top:4px;">${p1+p2} 次 💗</div></div>
    </div>`;
  addFloatingFab();
};
window.renderMiss = renderMiss;

const clickMiss = async (p) => {
  const r = await fetchJSON(`${API}/miss`,{method:'POST',body:JSON.stringify({partner:p})});
  if (r) {
    showToast(`💗 今天第 ${r.count} 次想TA！`);
    if (!document.getElementById('floatUpStyle')) {
      const s = document.createElement('style'); s.id='floatUpStyle';
      s.textContent='@keyframes floatUp{0%{opacity:1;transform:translateY(0);}100%{opacity:0;transform:translateY(-200px);}}';
      document.head.appendChild(s);
    }
    for (let i=0;i<10;i++) {
      setTimeout(()=>{
        const h=document.createElement('div');
        h.textContent=['💖','💕','💗','💘','💝','❤️'][Math.floor(Math.random()*6)];
        h.style.cssText=`position:fixed;font-size:${16+Math.random()*20}px;left:${30+Math.random()*40}%;top:50%;z-index:9999;pointer-events:none;animation:floatUp 1.5s ease-out forwards;`;
        document.body.appendChild(h); setTimeout(()=>h.remove(),1500);
      }, i*60);
    }
    setTimeout(()=>renderPage(),500);
  }
};
window.clickMiss = clickMiss;

const renderDailyQ = async () => {
  const data = await fetchJSON(`${API}/daily-question`) || {};
  const q = data.question; const ans = data.answers || [];
  const p1 = ans.find(a=>a.partner===1), p2 = ans.find(a=>a.partner===2);
  document.getElementById('pageContainer').innerHTML = `
    <div class="question-box"><div class="text-xs text-light mb-8">今日灵魂拷问 · ${q?.date||todayStr()}</div>
    <div class="question-text">❓ ${q?.question||'加载中...'}</div></div>
    <div class="card"><div class="card-title"><span class="emoji">✍️</span> 写你的答案</div>
      <div class="tag-select mb-12" id="qPartner" style="justify-content:center;">
        <div class="tag-option selected" data-p="1">${STATE.coupleInfo?.partner1_avatar} ${STATE.coupleInfo?.partner1_name}</div>
        <div class="tag-option" data-p="2">${STATE.coupleInfo?.partner2_avatar} ${STATE.coupleInfo?.partner2_name}</div>
      </div>
      <div class="form-group"><textarea id="qAnswer" placeholder="你的答案..."></textarea></div>
      <button class="btn btn-primary btn-block" onclick="submitAnswer(${q?.id})">💾 提交答案</button>
    </div>
    ${ans.length ? `<div class="card"><div class="card-title"><span class="emoji">👀</span> 看看对方怎么答</div>
      ${p1?`<div class="answer-box"><div class="answer-partner">${STATE.coupleInfo?.partner1_avatar} ${STATE.coupleInfo?.partner1_name}</div>
      <div class="answer-text">${p1.answer}</div></div>`:''}
      ${p2?`<div class="answer-box" style="border-left-color:var(--sunshine);"><div class="answer-partner">${STATE.coupleInfo?.partner2_avatar} ${STATE.coupleInfo?.partner2_name}</div>
      <div class="answer-text">${p2.answer}</div></div>`:''}
      ${p1&&p2?`<div class="text-center mt-16" style="padding:16px;background:var(--bg);border-radius:12px;color:#2e7d32;">
      ✨ 答案不一定一样，但愿意分享就是最大的默契~</div>`:'<div class="text-center text-light mt-16">等TA回答了就能看到啦</div>'}
    </div>` : '<div class="card"><div class="empty-state"><span class="emoji">🤫</span>做第一个回答的人吧！</div></div>'}`;
  bindTagSelect('qPartner');
  addFloatingFab();
};
window.renderDailyQ = renderDailyQ;

const submitAnswer = async (qid) => {
  const partner = parseInt(getSelectedTag('qPartner','data-p'))||1;
  const answer = document.getElementById('qAnswer').value.trim();
  if (!answer) return showToast('写点什么');
  const r = await fetchJSON(`${API}/daily-question/answer`,{method:'POST',body:JSON.stringify({question_id:qid,partner,answer})});
  if (r?.ok) { showToast('✨ 已提交'); renderPage(); }
};
window.submitAnswer = submitAnswer;

const renderDecide = async () => {
  const history = await fetchJSON(`${API}/decide/history`) || [];
  document.getElementById('pageContainer').innerHTML = `
    <div class="card"><div class="card-title"><span class="emoji">🎲</span> 抽决定盲盒</div>
      <div class="form-group"><label>纠结什么问题？</label><input id="decideQ" placeholder="中午吃什么？"></div>
      <div class="form-group"><label>候选项(逗号/换行分隔)</label>
      <textarea id="decideOpts" placeholder="火锅,烤肉,日料,米线&#10;或每行一个"></textarea></div>
      <div class="grid-2">
        <button class="btn btn-secondary" onclick="quickDecide('吃什么？','火锅,烤肉,日料,麻辣烫,米线,汉堡,披萨,炒饭,泡面')">🍜 吃什么？</button>
        <button class="btn btn-accent" onclick="quickDecide('看什么？','爱情片,动作片,喜剧片,科幻片,恐怖片,动画片')">🎬 看什么？</button>
        <button class="btn btn-ghost" onclick="quickDecide('去哪玩？','商场,公园,电影院,海边,爬山,在家')">🏖️ 去哪玩？</button>
        <button class="btn btn-primary" onclick="quickDecide('谁做家务？','TA做,我做,一起做,石头剪刀布')">🧹 谁家务？</button>
      </div>
      <button class="btn btn-primary btn-block mt-16" onclick="doDecide()">🎲 开始抽！</button>
    </div>
    <div id="decideResult"></div>
    ${history.length ? `<div class="card"><div class="card-title"><span class="emoji">📜</span> 最近决定</div>
      ${history.slice(0,10).map(h => `<div class="bucket-item"><div class="bucket-check" style="background:#fff8e1;border-color:#ffd54f;color:#f57f17;">🎲</div>
      <div class="bucket-text">${h.question||'随机选择'}: ${h.result||'-'}</div></div>`).join('')}</div>`:''}`;
  addFloatingFab();
};
window.renderDecide = renderDecide;

const quickDecide = (q,opts) => {
  document.getElementById('decideQ').value = q;
  document.getElementById('decideOpts').value = opts;
  doDecide();
};
window.quickDecide = quickDecide;

const doDecide = async () => {
  const question = document.getElementById('decideQ').value.trim();
  const options = document.getElementById('decideOpts').value.trim();
  if (!options) return showToast('填几个选项吧');
  const r = await fetchJSON(`${API}/decide`,{method:'POST',body:JSON.stringify({question,options})});
  if (r?.result) {
    const opts = r.options || [];
    document.getElementById('decideResult').innerHTML = `
      <div class="decide-result"><div class="text-sm" style="color:#f57f17;">🎰 转转转... 抽中了！</div>
      <div class="result-text">${r.result}</div>
      <div class="text-sm" style="color:#8d6e00;margin-top:8px;">参与选项：${opts.join(' / ')}</div>
      <button class="btn btn-accent btn-sm mt-16" onclick="doDecide()">🔄 不服！再抽一次</button>
      </div>`;
  }
};
window.doDecide = doDecide;

const renderTruth = () => {
  document.getElementById('pageContainer').innerHTML = `
    <div class="card"><div class="card-title"><span class="emoji">🔥</span> 真心话大冒险</div>
      <div class="tag-select mb-16" id="truthMode" style="justify-content:center;">
        <div class="tag-option selected" data-m="truth">💬 真心话</div>
        <div class="tag-option" data-m="dare">🎯 大冒险</div>
        <div class="tag-option" data-m="mix">🎲 随机抽</div>
      </div>
      <div id="truthCard" style="min-height:180px;display:flex;align-items:center;justify-content:center;text-align:center;padding:30px;background:linear-gradient(135deg,#fff8e1,#ffe0b2);border-radius:var(--radius);font-size:18px;line-height:1.8;color:#bf360c;">
        点击下方按钮抽题！
      </div>
      <button class="btn btn-primary btn-block mt-16" style="font-size:16px;padding:14px;" onclick="drawTruth()">🔥 抽一题！</button>
    </div>
    <div class="card report-card">
      <div class="card-title"><span class="emoji">⚠️</span> 游戏规则</div>
      <div class="text-sm" style="color:#2e7d32;line-height:1.8;">
      ① 石头剪刀布，输的人选「真心话」或「大冒险」<br>
      ② 必须如实回答/完成，不许耍赖<br>
      ③ 耍赖惩罚：给对方发5.20元红包🧧<br>
      ④ 玩过的题目可以再抽，但每次都要认真哦~
      </div>
    </div>`;
  bindTagSelect('truthMode');
  addFloatingFab();
};
window.renderTruth = renderTruth;

const drawTruth = () => {
  const mode = getSelectedTag('truthMode','data-m') || 'mix';
  const truth = ['第一次对我心动是什么时候？','最喜欢我身上哪个优点？','有没有偷偷翻我手机？','在一起后想过分手吗？','我做过最让你感动的事？','最想一起做但没做的事？','对我第一印象是什么？','我最大的缺点是什么？','如果我现在求婚你答应吗？','有没有瞒着我的秘密？'];
  const dare = ['发50字情话现在发！','学我撒娇30秒','打电话说我喜欢你','发最丑的照片给我','给我按摩肩膀5分钟','唱一首情歌不能跑调','模仿我生气的样子','朋友圈发我家宝贝最可爱','说10个夸我的词不重复','学三种动物叫要像！'];
  let list, label, color;
  if (mode==='truth') { list=truth; label='💬真心话'; color='linear-gradient(135deg,#e3f2fd,#bbdefb);color:#0d47a1;'; }
  else if (mode==='dare') { list=dare; label='🎯大冒险'; color='linear-gradient(135deg,#fce4ec,#f8bbd0);color:#ad1457;'; }
  else { if (Math.random()>0.5){list=truth;label='💬真心话';color='linear-gradient(135deg,#e3f2fd,#bbdefb);color:#0d47a1;';}else{list=dare;label='🎯大冒险';color='linear-gradient(135deg,#fce4ec,#f8bbd0);color:#ad1457;';} }
  const q = list[Math.floor(Math.random()*list.length)];
  const c = document.getElementById('truthCard');
  c.style.cssText = `min-height:180px;display:flex;flex-direction:column;gap:12px;align-items:center;justify-content:center;text-align:center;padding:30px;background:${color};border-radius:var(--radius);font-size:18px;line-height:1.8;animation:popIn 0.4s;`;
  c.innerHTML = `<div style="font-size:14px;opacity:0.8;">${label}</div><div>${q}</div>`;
};
window.drawTruth = drawTruth;