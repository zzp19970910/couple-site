const { Router } = require('express');
const { q, q1, today, safeWrap, DB_MODE } = require('../db');

const router = Router();

router.get('/wind-messages', safeWrap(async (req, res) => {
  const list = await q(`SELECT * FROM wind_messages ORDER BY id DESC LIMIT 30`);
  const d = today();
  list.forEach(m => { m.can_read = d >= (m.can_read_date || ''); });
  res.json(list);
}));
router.post('/wind-messages', safeWrap(async (req, res) => {
  const { partner, content, days, color } = req.body;
  const from = today();
  const rDays = Math.max(1, parseInt(days || 3));
  const can = new Date(Date.now() + rDays * 86400000).toISOString().split('T')[0];
  await q(`INSERT INTO wind_messages (partner,content,color,from_date,can_read_date) VALUES ($1,$2,$3,$4,$5)`,
    [partner, content, color || '#ffb7c5', from, can]);
  res.json({ ok: true, can_read_date: can });
}));
router.delete('/wind-messages/:id', safeWrap(async (req, res) => {
  await q(`DELETE FROM wind_messages WHERE id = $1`, [req.params.id]);
  res.json({ ok: true });
}));

router.get('/letters', safeWrap(async (req, res) => {
  res.json(await q(`SELECT * FROM wind_messages ORDER BY id DESC LIMIT 30`));
}));
router.post('/letters', safeWrap(async (req, res) => {
  const { partner, mood, content } = req.body;
  const d = today();
  await q(`INSERT INTO wind_messages (partner,content,mood,color,from_date,can_read_date) VALUES ($1,$2,$3,$4,$5,$6)`,
    [partner, content, mood || '💗', '#ffb7c5', d, d]);
  res.json({ ok: true });
}));
router.delete('/letters/:id', safeWrap(async (req, res) => {
  await q(`DELETE FROM wind_messages WHERE id = $1`, [req.params.id]);
  res.json({ ok: true });
}));

router.post('/miss', safeWrap(async (req, res) => {
  const { partner } = req.body; const d = today();
  const ex = await q1(`SELECT * FROM miss_counter WHERE partner = $1 AND date = $2`, [partner, d]);
  if (ex) {
    await q(`UPDATE miss_counter SET count = count + 1 WHERE id = $1`, [ex.id]);
    res.json({ count: (ex.count || 0) + 1 });
  } else {
    await q(DB_MODE === 'SQLITE'
      ? `INSERT OR IGNORE INTO miss_counter (partner,date,count) VALUES ($1,$2,1)`
      : `INSERT INTO miss_counter (partner,date,count) VALUES ($1,$2,1) ON CONFLICT(partner,date) DO NOTHING`,
      [partner, d]);
    res.json({ count: 1 });
  }
}));
router.get('/miss/stats', safeWrap(async (req, res) => {
  const total = await q(`SELECT partner, SUM(count) as total FROM miss_counter GROUP BY partner`);
  const tRow = await q1(`SELECT partner, SUM(count) as today_count FROM miss_counter WHERE date = $1 GROUP BY partner`, [today()]);
  res.json({ total, today: tRow });
}));

router.get('/piggy-banks', safeWrap(async (req, res) => {
  const banks = await q(`SELECT * FROM piggy_banks ORDER BY id DESC`);
  for (const b of banks) {
    b.goal_name = b.goal_name || b.name;
    b.color = b.color || '#FF6B81';
    b.logs = await q(`SELECT * FROM piggy_log WHERE bank_id = $1 ORDER BY id DESC LIMIT 20`, [b.id]);
  }
  res.json(banks);
}));
router.post('/piggy-banks', safeWrap(async (req, res) => {
  const { name, goal_name, target_amount, icon, color } = req.body;
  const displayName = goal_name || name;
  const r = await q(DB_MODE === 'PG'
    ? `INSERT INTO piggy_banks (name,goal_name,target_amount,icon,color) VALUES ($1,$2,$3,$4,$5) RETURNING id`
    : `INSERT INTO piggy_banks (name,goal_name,target_amount,icon,color) VALUES ($1,$2,$3,$4,$5)`,
    [displayName, displayName, target_amount || 0, icon || '🐷', color || '#FF6B81']);
  res.json({ id: DB_MODE === 'PG' ? r[0].id : r[0].lastInsertRowid, ok: true });
}));
router.post('/piggy-banks/:id/save', safeWrap(async (req, res) => {
  const { amount, note, partner } = req.body;
  const bank = await q1(`SELECT * FROM piggy_banks WHERE id = $1`, [req.params.id]);
  if (!bank) return res.status(404).json({ ok: false });
  const next = parseFloat(bank.current_amount || 0) + parseFloat(amount || 0);
  await q(`UPDATE piggy_banks SET current_amount = $1 WHERE id = $2`, [next, req.params.id]);
  await q(`INSERT INTO piggy_log (bank_id,partner,amount,note) VALUES ($1,$2,$3,$4)`,
    [req.params.id, partner, parseFloat(amount || 0), note || '']);
  res.json({ ok: true, current_amount: next });
}));
router.delete('/piggy-banks/:id', safeWrap(async (req, res) => {
  await q(`DELETE FROM piggy_banks WHERE id = $1`, [req.params.id]);
  await q(`DELETE FROM piggy_log WHERE bank_id = $1`, [req.params.id]);
  res.json({ ok: true });
}));

router.get('/time-letters', safeWrap(async (req, res) => {
  const list = await q(`SELECT * FROM time_letters ORDER BY open_date ASC`);
  list.forEach(m => { if (!m.is_opened) m.can_open = today() >= (m.open_date || ''); });
  res.json(list);
}));
router.post('/time-letters', safeWrap(async (req, res) => {
  const { partner, title, content, open_date, can_read_date } = req.body;
  const od = open_date || can_read_date;
  const r = await q(DB_MODE === 'PG'
    ? `INSERT INTO time_letters (partner,title,content,open_date) VALUES ($1,$2,$3,$4) RETURNING id`
    : `INSERT INTO time_letters (partner,title,content,open_date) VALUES ($1,$2,$3,$4)`,
    [partner, title || '', content, od]);
  res.json({ id: DB_MODE === 'PG' ? r[0].id : r[0].lastInsertRowid, ok: true });
}));
router.delete('/time-letters/:id', safeWrap(async (req, res) => {
  await q(`DELETE FROM time_letters WHERE id = $1`, [req.params.id]);
  res.json({ ok: true });
}));
router.post('/time-letters/:id/open', safeWrap(async (req, res) => {
  const lt = await q1(`SELECT * FROM time_letters WHERE id = $1`, [req.params.id]);
  if (!lt) return res.status(404).json({ ok: false });
  if (!lt.is_opened && today() < (lt.open_date || '')) {
    return res.json({ ok: false, msg: '还没到开启时间哦~', open_date: lt.open_date });
  }
  await q(`UPDATE time_letters SET is_opened = 1 WHERE id = $1`, [req.params.id]);
  res.json({ ok: true, letter: lt });
}));

router.get('/love-letters', safeWrap(async (req, res) => {
  res.json(await q(`SELECT * FROM love_letters ORDER BY id DESC LIMIT 20`));
}));
router.post('/love-letters', safeWrap(async (req, res) => {
  const { partner, title, content, paper } = req.body;
  await q(`INSERT INTO love_letters (partner,title,content,paper,date) VALUES ($1,$2,$3,$4,$5)`,
    [partner, title || '', content, paper || 'pink', today()]);
  res.json({ ok: true });
}));
router.delete('/love-letters/:id', safeWrap(async (req, res) => {
  await q(`DELETE FROM love_letters WHERE id = $1`, [req.params.id]);
  res.json({ ok: true });
}));

router.get('/daily-love-word', safeWrap(async (req, res) => {
  const words = [
    '遇见你之前，我没想过结婚；遇见你之后，我结婚没想过别人。',
    '月亮不睡我不睡，我是你的小宝贝。',
    '想和你一起看遍所有的风景，从青丝到白发。',
    '你是我平淡岁月里最亮的那颗星。',
    '春风十里，不及相遇有你；晴空万里，不及心中有你。',
    '喜欢是乍见之欢，爱是久处不厌。',
    '我遇见你，是最美丽的意外。',
    '你不用多好，我喜欢就好；我没有很好，你不嫌弃就好。',
    '你是我的今天，以及所有的明天。',
    '全世界都在催我长大，你却总能把我宠成小朋友。',
    '我爱你，不是情话，是心里话。',
    '愿有岁月可回首，且以深情共白头。',
    '所有的酒都不如你，所有的景都不如和你一起看过的。',
    '你是最好的，如果真有比你更好的人，我就假装没看见。',
    '世界上最幸福的事就是你喜欢的人，恰巧也喜欢你。'
  ];
  const w = await q1(DB_MODE === 'SQLITE'
    ? `SELECT * FROM daily_love_words WHERE used_date = date('now') LIMIT 1`
    : `SELECT * FROM daily_love_words WHERE used_date = CURRENT_DATE LIMIT 1`);
  if (w) return res.json({ word: w.word });
  const word = words[new Date().getDate() % words.length];
  try {
    if (DB_MODE === 'SQLITE')
      await q(`INSERT INTO daily_love_words (word,used_date) VALUES ($1,date('now'))`, [word]);
    else
      await q(`INSERT INTO daily_love_words (word,used_date) VALUES ($1,CURRENT_DATE)`, [word]);
  } catch(e) {}
  res.json({ word });
}));

module.exports = router;