const { Router } = require('express');
const { q, q1, today, safeWrap, DB_MODE } = require('../db');
const { addCoins } = require('../services/coins.service');

const router = Router();

router.get('/health', (req, res) => res.json({ ok: true, db: DB_MODE }));

router.get('/couple-info', safeWrap(async (req, res) => {
  const infoRows = await q(`SELECT * FROM couple_info ORDER BY id ASC LIMIT 1`);
  const info = infoRows[0] || {};
  const coinsRows = await q(`SELECT coins FROM couple_coins ORDER BY id ASC LIMIT 1`);
  const coinsRow = coinsRows[0];
  const treeRows = await q(`SELECT * FROM love_tree ORDER BY id ASC LIMIT 1`);
  const tree = treeRows[0] || { water_count: 0, level: 1, messages: [] };
  const petRows = await q(`SELECT * FROM pet ORDER BY id ASC LIMIT 1`);
  const pet = petRows[0] || {};
  if (pet && !pet.type) pet.type = 'cat';
  if (pet && !pet.health) pet.health = 100;
  res.json({ info, coins: coinsRow?.coins ?? 0, tree, pet });
}));

router.post('/couple-info', safeWrap(async (req, res) => {
  const { partner1_name, partner2_name, partner1_avatar, partner2_avatar, together_date, theme } = req.body;
  const rows = await q(`SELECT id FROM couple_info ORDER BY id ASC LIMIT 1`);
  if (rows && rows[0]) {
    await q(`UPDATE couple_info SET partner1_name=$1, partner2_name=$2, partner1_avatar=$3, partner2_avatar=$4, together_date=$5, theme=$6 WHERE id=$7`,
      [partner1_name, partner2_name, partner1_avatar, partner2_avatar, together_date, theme, rows[0].id]);
  } else {
    await q(`INSERT INTO couple_info (partner1_name,partner2_name,partner1_avatar,partner2_avatar,together_date,theme) VALUES ($1,$2,$3,$4,$5,$6)`,
      [partner1_name, partner2_name, partner1_avatar, partner2_avatar, together_date, theme]);
  }
  res.json({ ok: true });
}));

router.get('/anniversaries', safeWrap(async (req, res) => {
  res.json(await q(`SELECT * FROM anniversaries ORDER BY date ASC`));
}));
router.post('/anniversaries', safeWrap(async (req, res) => {
  const { title, date, icon, is_repeat } = req.body;
  const r = await q(DB_MODE === 'PG'
    ? `INSERT INTO anniversaries (title,date,icon,is_repeat) VALUES ($1,$2,$3,$4) RETURNING id`
    : `INSERT INTO anniversaries (title,date,icon,is_repeat) VALUES ($1,$2,$3,$4)`,
    [title, date, icon || '🎉', is_repeat ?? 1]);
  res.json({ id: DB_MODE === 'PG' ? r[0].id : r[0].lastInsertRowid, ok: true });
}));
router.delete('/anniversaries/:id', safeWrap(async (req, res) => {
  await q(`DELETE FROM anniversaries WHERE id = $1`, [req.params.id]);
  res.json({ ok: true });
}));

router.post('/tree/water', safeWrap(async (req, res) => {
  const { partner, message } = req.body; const d = today();
  const rows = await q(`SELECT * FROM love_tree ORDER BY id ASC LIMIT 1`);
  let tree = rows[0];
  if (!tree) {
    await q(`INSERT INTO love_tree (water_count,level,last_water_date,messages) VALUES (1,1,$1,$2)`, [d, JSON.stringify([{ partner, message: message || '浇水啦~ 爱你！', date: d }])]);
    await addCoins(partner, 10, '给爱情树浇水');
    return res.json({ ok: true, water_count: 1, level: 1 });
  }
  if (tree.last_water_date === d) return res.json({ ok: false, msg: '今天已经浇过水啦~' });
  const newCount = (tree.water_count || 0) + 1;
  const newLevel = Math.floor(newCount / 10) + 1;
  let msgs = []; try { msgs = JSON.parse(tree.messages || '[]'); } catch(e) {}
  msgs.unshift({ partner, message: message || '浇水啦~ 爱你！', date: d });
  if (msgs.length > 50) msgs = msgs.slice(0, 50);
  await q(`UPDATE love_tree SET water_count=$1, level=$2, last_water_date=$3, messages=$4 WHERE id=$5`,
    [newCount, newLevel, d, JSON.stringify(msgs), tree.id]);
  await addCoins(partner, 10, '给爱情树浇水');
  res.json({ ok: true, water_count: newCount, level: newLevel });
}));

router.get('/mood', safeWrap(async (req, res) => {
  res.json(await q(`SELECT * FROM mood_wall ORDER BY date DESC, id DESC LIMIT 30`));
}));
router.post('/mood', safeWrap(async (req, res) => {
  const { partner, mood, note } = req.body; const d = today();
  await q(`DELETE FROM mood_wall WHERE partner = $1 AND date = $2`, [partner, d]);
  await q(`INSERT INTO mood_wall (partner,mood,note,date) VALUES ($1,$2,$3,$4)`,
    [partner, mood, note || '', d]);
  res.json({ ok: true });
}));

router.get('/coins/log', safeWrap(async (req, res) => {
  res.json(await q(`SELECT * FROM coins_log ORDER BY id DESC LIMIT 50`));
}));

router.get('/coins', safeWrap(async (req, res) => {
  const row = await q1(`SELECT coins FROM couple_coins ORDER BY id ASC LIMIT 1`);
  res.json({ total: row?.coins ?? 0 });
}));

router.get('/tree', safeWrap(async (req, res) => {
  const rows = await q(`SELECT * FROM love_tree ORDER BY id ASC LIMIT 1`);
  const t = rows[0];
  if (!t) res.json({ water_count: 0, level: 1, messages: [] });
  else {
    let msgs = []; try { msgs = JSON.parse(t.messages || '[]'); } catch(e) {}
    res.json({ ...t, messages: msgs });
  }
}));

router.post('/tree/fertilize', safeWrap(async (req, res) => {
  const { partner } = req.body; const d = today();
  const rows = await q(`SELECT * FROM love_tree ORDER BY id ASC LIMIT 1`);
  let tree = rows[0];
  if (!tree) {
    await q(`INSERT INTO love_tree (water_count,level,last_water_date,messages) VALUES (3,1,$1,$2)`, [d, JSON.stringify([{ partner, message: '施肥啦~ 茁壮成长！', date: d }])]);
    await addCoins(partner, 8, '给爱情树施肥');
    return res.json({ ok: true, water_count: 3, level: 1 });
  }
  const newCount = (tree.water_count || 0) + 3;
  const newLevel = Math.floor(newCount / 10) + 1;
  let msgs = []; try { msgs = JSON.parse(tree.messages || '[]'); } catch(e) {}
  msgs.unshift({ partner, message: '施肥啦~ 茁壮成长！', date: d });
  if (msgs.length > 50) msgs = msgs.slice(0, 50);
  await q(`UPDATE love_tree SET water_count=$1, level=$2, last_water_date=$3, messages=$4 WHERE id=$5`,
    [newCount, newLevel, d, JSON.stringify(msgs), tree.id]);
  await addCoins(partner, 8, '给爱情树施肥');
  res.json({ ok: true, water_count: newCount, level: newLevel });
}));

router.post('/reset-demo', safeWrap(async (req, res) => {
  const tables = ['diaries','photos','bucket_list','mood_wall','footprints','songs',
    'wind_messages','time_letters','love_letters','miss_counter','flag_wall',
    'fitness_log','reading_log','meals','hug_session','decide_history',
    'daily_answers','coins_log','piggy_log','tasks'];
  for (const t of tables) {
    try { await q(`DELETE FROM ${t}`); } catch(e) {}
  }
  try { await q(`UPDATE piggy_banks SET current_amount = 0`); } catch(e) {}
  try { await q(`UPDATE love_tree SET water_count = 0, level = 1, messages = '[]'`); } catch(e) {}
  try { await q(`UPDATE pet SET level = 1, exp = 0, hunger = 50, happy = 50, health = 100`); } catch(e) {}
  try { await q(`UPDATE couple_coins SET coins = 0`); } catch(e) {}
  try { await q(`UPDATE next_meet SET meet_date = NULL, place = NULL, location = NULL, note = NULL`); } catch(e) {}
  res.json({ ok: true });
}));

module.exports = router;