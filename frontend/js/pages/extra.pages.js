const renderMediator = () => {
  document.getElementById('pageContainer').innerHTML = `
    <div class="card" style="padding:30px 20px;background:linear-gradient(135deg,#e8f5e9,#c8e6c9);">
      <div style="font-size:56px;text-align:center;margin-bottom:12px;">🕊️</div>
      <h3 style="text-align:center;color:#1b5e20;">吵架调解员 · AI版</h3>
      <p class="text-sm text-center mt-8" style="color:#2e7d32;">别冷战，这里给你台阶下~</p>
    </div>
    <div class="card"><div class="card-title"><span class="emoji">🎯</span> 现在是谁的错？（先选一下）</div>
      <div class="tag-select mb-16" id="sideSelect" style="justify-content:center;">
        <div class="tag-option selected" data-s="me">我的错</div>
        <div class="tag-option" data-s="ta">TA的错</div>
        <div class="tag-option" data-s="both">都有错</div>
        <div class="tag-option" data-s="unknown">不知道</div>
      </div>
      <button class="btn btn-primary btn-block mb-16" onclick="runMediate()">🕊️ 给我一个台阶</button>
      <div id="mediateResult"></div>
    </div>
    <div class="card report-card">
      <div class="card-title"><span class="emoji">💡</span> 情侣吵架守则（非官方）</div>
      <div class="text-sm" style="color:#2e7d32;line-height:2;">
      1. 不许说「分手」「随便你」「你要这么想我也没办法」<br>
      2. 不许拉黑删除，冷战不超过24小时<br>
      3. 先低头的人不是输了，是更爱这段感情❤️<br>
      4. 解决问题优先，别翻旧账<br>
      5. 最后抱一抱，什么都能过去~
      </div>
    </div>`;
  bindTagSelect('sideSelect');
  addFloatingFab();
};
window.renderMediator = renderMediator;

const runMediate = () => {
  const s = getSelectedTag('sideSelect','data-s') || 'unknown';
  const templates = {
    me: [
      '好啦好啦，我知道我这次不太对，不该惹你生气的嘛~ 你能不能再爱我一下下？🥺',
      '宝贝对不起嘛！下次绝对不这样了！现在能不能原谅我？（伸出手抱一抱🤗）',
      '错错错！都是我的错！想了很久，觉得你比我重要多了，我们不吵了好不好？',
    ],
    ta: [
      '虽然我觉得这次不完全是我的问题，但我不想我们冷战。先和好吧，有话慢慢说？',
      '好了好了，你最厉害你最棒~ 我先举白旗投降！我们不吵了去吃好吃的好不好？',
      '就算是你的错，我也舍不得继续和你生气了。抱一抱，和好了？',
    ],
    both: [
      '我们都有不对的地方，但是我觉得我们的感情比这些对错重要。抱抱和好吧~',
      '好啦，一人让一步！我先说：我不该那个态度，你能原谅我吗？',
      '我知道我们都有点上头了，要不先各退一步，先和好再慢慢说？',
    ],
    unknown: [
      '不管是谁的错，我想和你和好是真的。先不要冷着我好不好？🥺',
      '我现在只知道：我不想和你吵架了。和好吧，下次我会更耐心的。',
      '就算吵了架，我爱你还是真的。所以我们能不能先抱抱，再慢慢说清楚？',
    ]
  };
  const list = templates[s] || templates.unknown;
  const text = list[Math.floor(Math.random()*list.length)];
  document.getElementById('mediateResult').innerHTML = `
    <div class="letter-item" style="background:linear-gradient(135deg,#fff3e0,#ffe0b2);animation:popIn 0.4s;">
      <div class="text-xs" style="color:#ef6c00;font-weight:600;margin-bottom:8px;">🕊️ 为你准备的台阶：</div>
      <div class="letter-content" style="color:#bf360c;">${text}</div>
      <div class="text-center mt-16">
      <button class="btn btn-primary btn-sm" onclick="navigator.clipboard.writeText(\`${text}\`).then(()=>showToast('📋 已复制到剪贴板'))">📋 复制发给TA</button>
      <button class="btn btn-accent btn-sm ml-8" onclick="runMediate()">🔄 换一个</button></div>
    </div>`;
};
window.runMediate = runMediate;

const renderStory = async () => {
  const info = STATE.coupleInfo;
  const list = await fetchJSON(`${API}/photos`) || [];
  const anniversary = await fetchJSON(`${API}/anniversaries`) || [];
  const meet = await fetchJSON(`${API}/next-meet`);
  const bucket = await fetchJSON(`${API}/bucket`) || [];
  document.getElementById('pageContainer').innerHTML = `
    <div class="card" style="padding:30px 20px;background:linear-gradient(135deg,#ffe4ec,#fecdd3);text-align:center;">
      <div style="font-size:60px;margin-bottom:10px;">📕</div>
      <h3 style="color:#9f1239;">我们的爱情故事书</h3>
      <p class="text-sm" style="color:#be185d;margin-top:6px;">自 ${info?.together_date||'?'} 起的点点滴滴</p>
    </div>
    <div class="card">
      <div class="story-chapter">
        <div class="chapter-num">第01章</div>
        <div class="chapter-title">初遇 · 命中注定</div>
        <p style="line-height:2;margin:0;">
          那是一个平平无奇的日子，<strong>${info?.partner1_name||'宝贝1'}</strong> 和 <strong>${info?.partner2_name||'宝贝2'}</strong> 的故事悄悄开始了。
          从陌生到熟悉，从试探到心动，从「你好」到「晚安」，一切都像刚刚好的样子。
          在 <strong>${info?.together_date||'某年某月'}</strong> 这一天，我们正式在一起啦~
          到现在，已经一起走过了 <strong style="color:#e11d48;">${daysBetween(info?.together_date)||'?'}</strong> 个日子，
          每一个平凡的日子，因为有了对方，都闪闪发光。
        </p>
      </div>
      <div class="story-chapter">
        <div class="chapter-num">第02章</div>
        <div class="chapter-title">在一起的甜蜜日常</div>
        <p style="line-height:2;margin:0;">
          我们一起记录了 <strong>${list.length}</strong> 张照片，
          一起立下了 <strong>${bucket.length}</strong> 个小心愿，
          已经完成了 <strong>${bucket.filter(b=>b.is_done).length}</strong> 个。
          还有 <strong>${anniversary.length}</strong> 个值得庆祝的纪念日，
          每一个回忆都是我们亲手写的故事。
        </p>
      </div>
      <div class="story-chapter">
        <div class="chapter-num">第03章</div>
        <div class="chapter-title">约定的未来</div>
        <p style="line-height:2;margin:0;">
          下次见面：${meet?.meet_date ? `<strong style="color:#2563eb;">${meet.meet_date}</strong>，地点在${meet?.location||'某个温柔的地方'}。` : '正在期待中...'}
          ${meet?.note ? `我们说好：${meet.note}。` : ''}
          我们还会一起去更多地方，一起吃更多好吃的，一起吵架又和好，一起慢慢变老。
          <br><strong style="color:#be185d;">下一章的故事，正等着我们亲手去写呢～</strong>
        </p>
      </div>
    </div>
    <div class="card report-card">
      <div class="text-center" style="font-size:18px;font-weight:700;color:#2e7d32;">
      💕 愿我们从青丝到白发，你永远是我故事里的主角 💕
      </div>
    </div>`;
  addFloatingFab();
};
window.renderStory = renderStory;

const renderSettings = async () => {
  const cfg = STATE.coupleInfo;
  const stats = await fetchJSON(`${API}/stats`) || {};
  document.getElementById('pageContainer').innerHTML = `
    <div class="card"><div class="card-title"><span class="emoji">💑</span> 我们的基础信息</div>
      <div class="grid-2">
        <div class="form-group"><label>宝贝1 昵称</label><input id="p1Name" value="${cfg?.partner1_name||''}"></div>
        <div class="form-group"><label>宝贝2 昵称</label><input id="p2Name" value="${cfg?.partner2_name||''}"></div>
        <div class="form-group"><label>宝贝1 头像</label>
        <div class="avatar-select" id="p1Avatar">${AVATARS.map(a=>`<div class="avatar-option ${a===(cfg?.partner1_avatar||AVATARS[0])?'selected':''}" data-a="${a}">${a}</div>`).join('')}</div></div>
        <div class="form-group"><label>宝贝2 头像</label>
        <div class="avatar-select" id="p2Avatar">${AVATARS.map(a=>`<div class="avatar-option ${a===(cfg?.partner2_avatar||AVATARS[1])?'selected':''}" data-a="${a}">${a}</div>`).join('')}</div></div>
      </div>
      <div class="form-group"><label>在一起的日子</label><input type="date" id="tDate" value="${cfg?.together_date||''}"></div>
      <button class="btn btn-primary btn-block mb-8" onclick="saveSettings()">💾 保存信息</button>
    </div>
    <div class="card"><div class="card-title"><span class="emoji">🔧</span> 高级管理</div>
      <div class="task-item"><span>🏠</span><div class="task-title"><div>重置示例数据</div><div class="text-xs text-light">清空相册/日记等</div></div>
      <button class="btn btn-sm btn-danger" onclick="resetData()">重置</button></div>
    </div>
    <div class="card report-card">
      <div class="card-title"><span class="emoji">📊</span> 数据统计</div>
      <div class="grid-3">
        <div class="text-center"><div style="font-size:24px;font-weight:800;color:var(--primary);">${stats.photos||0}</div><div class="text-sm text-light">📷 照片</div></div>
        <div class="text-center"><div style="font-size:24px;font-weight:800;color:#689f38;">${stats.diaries||0}</div><div class="text-sm text-light">📔 日记</div></div>
        <div class="text-center"><div style="font-size:24px;font-weight:800;color:#ef6c00;">${stats.letters||0}</div><div class="text-sm text-light">💌 情书</div></div>
        <div class="text-center"><div style="font-size:24px;font-weight:800;color:#388e3c;">${stats.bucket_done||0}/${stats.bucket||0}</div><div class="text-sm text-light">✅ Bucket</div></div>
        <div class="text-center"><div style="font-size:24px;font-weight:800;color:#8e24aa;">${stats.flags_done||0}/${stats.flags||0}</div><div class="text-sm text-light">🚩 Flag</div></div>
        <div class="text-center"><div style="font-size:24px;font-weight:800;color:#c2185b;">${STATE.coins||0}</div><div class="text-sm text-light">🪙 金币</div></div>
      </div>
    </div>`;
  ['p1Avatar','p2Avatar'].forEach(id => {
    document.querySelectorAll(`#${id} .avatar-option`).forEach(a => a.onclick = () => {
      document.querySelectorAll(`#${id} .avatar-option`).forEach(x=>x.classList.remove('selected')); a.classList.add('selected');
    });
  });
  addFloatingFab();
};
window.renderSettings = renderSettings;

const saveSettings = async () => {
  const partner1_name = document.getElementById('p1Name').value.trim();
  const partner2_name = document.getElementById('p2Name').value.trim();
  if (!partner1_name || !partner2_name) return showToast('请填昵称');
  const partner1_avatar = document.querySelector('#p1Avatar .avatar-option.selected')?.getAttribute('data-a') || AVATARS[0];
  const partner2_avatar = document.querySelector('#p2Avatar .avatar-option.selected')?.getAttribute('data-a') || AVATARS[1];
  const together_date = document.getElementById('tDate').value;
  const data = await fetchJSON(`${API}/couple-info`,{method:'POST',body:JSON.stringify({partner1_name,partner2_name,partner1_avatar,partner2_avatar,together_date})});
  if (data) { STATE.coupleInfo = data; initNav(); showToast('💾 已保存！'); renderPage(); }
};
window.saveSettings = saveSettings;

const resetData = async () => {
  if (!confirm('确定要清空所有数据吗？情侣昵称不会删。')) return;
  await fetchJSON(`${API}/reset-demo`,{method:'POST'});
  showToast('🗑️ 已重置'); renderPage();
};
window.resetData = resetData;