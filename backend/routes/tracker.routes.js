const { Router } = require('express');
const { q, q1, today, safeWrap, DB_MODE } = require('../db');
const { addCoins } = require('../services/coins.service');

const router = Router();

router.get('/flags', safeWrap(async (req, res) => {
  res.json(await q(`SELECT * FROM flag_wall ORDER BY is_done ASC, id DESC`));
}));
router.post('/flags', safeWrap(async (req, res) => {
  const { text, deadline, partner, category, punishment } = req.body;
  const r = await q(DB_MODE === 'PG'
    ? `INSERT INTO flag_wall (text,deadline,partner,category,punishment) VALUES ($1,$2,$3,$4,$5) RETURNING id`
    : `INSERT INTO flag_wall (text,deadline,partner,category,punishment) VALUES ($1,$2,$3,$4,$5)`,
    [text, deadline || '', partner || null, category || 'annual', punishment || '']);
  res.json({ id: DB_MODE === 'PG' ? r[0].id : r[0].lastInsertRowid, ok: true });
}));
router.post('/flags/:id/toggle', safeWrap(async (req, res) => {
  const f = await q1(`SELECT * FROM flag_wall WHERE id = $1`, [req.params.id]);
  if (!f) return res.status(404).json({ ok: false });
  const nd = f.is_done ? null : today();
  await q(`UPDATE flag_wall SET is_done=$1, done_date=$2 WHERE id=$3`, [f.is_done ? 0 : 1, nd, req.params.id]);
  res.json({ ok: true });
}));
router.delete('/flags/:id', safeWrap(async (req, res) => {
  await q(`DELETE FROM flag_wall WHERE id = $1`, [req.params.id]);
  res.json({ ok: true });
}));

router.get('/fitness', safeWrap(async (req, res) => {
  const rows = await q(`SELECT * FROM fitness_log ORDER BY date DESC, id DESC LIMIT 50`);
  res.json(rows.map(r => ({ ...r, type: r.type || r.sport, duration: r.duration ?? r.minutes })));
}));
router.post('/fitness', safeWrap(async (req, res) => {
  const { partner, sport, type, minutes, duration, weight, note } = req.body;
  const sType = type || sport || '跑步';
  const sMin = parseInt(duration ?? minutes ?? 0);
  await q(`INSERT INTO fitness_log (partner,date,sport,type,minutes,duration,weight,note) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
    [partner, today(), sType, sType, sMin, sMin, weight ?? null, note || '']);
  res.json({ ok: true });
}));

router.get('/reading', safeWrap(async (req, res) => {
  const rows = await q(`SELECT * FROM reading_log ORDER BY date DESC, id DESC LIMIT 50`);
  res.json(rows.map(r => ({ ...r, book_name: r.book_name || r.book })));
}));
router.post('/reading', safeWrap(async (req, res) => {
  const { partner, book, book_name, pages, note } = req.body;
  const bk = book_name || book || '';
  await q(`INSERT INTO reading_log (partner,date,book,book_name,pages,note) VALUES ($1,$2,$3,$4,$5,$6)`,
    [partner, today(), bk, bk, parseInt(pages || 0), note || '']);
  res.json({ ok: true });
}));

router.get('/meals', safeWrap(async (req, res) => {
  const rows = await q(`SELECT * FROM meals ORDER BY date DESC, id DESC LIMIT 30`);
  res.json(rows.map(r => ({ ...r, photo: r.photo || r.icon, description: r.description || r.food })));
}));
router.post('/meals', safeWrap(async (req, res) => {
  const { partner, meal_type, icon, food, photo, description, score } = req.body; const d = today();
  const saveIcon = photo || icon || '🍱';
  const saveFood = description || food || '';
  const mt = parseInt(meal_type ?? ((score && partner === 0) ? 0 : 0));
  if (score && partner === 0) {
    await q(`INSERT INTO meals (partner,meal_type,icon,food,score,date) VALUES (0,0,'⭐','评分记录',$1,$2)`,
      [parseInt(score || 0), d]);
    res.json({ ok: true });
    return;
  }
  await q(`INSERT INTO meals (partner,meal_type,icon,food,photo,description,score,date) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
    [partner || 1, mt, saveIcon, saveFood, saveIcon, saveFood, parseInt(score || 0) || null, d]);
  if (partner && !score) await addCoins(partner, 15, '拍今日份美食');
  res.json({ ok: true });
}));

router.get('/next-meet', safeWrap(async (req, res) => {
  const rows = await q(`SELECT * FROM next_meet ORDER BY id ASC LIMIT 1`);
  const r = rows[0] || {};
  if (r && !r.location && r.place) r.location = r.place;
  res.json(r);
}));
router.post('/next-meet', safeWrap(async (req, res) => {
  const { meet_date, place, location, note } = req.body;
  const loc = location || place || '';
  const rows = await q(`SELECT id FROM next_meet ORDER BY id ASC LIMIT 1`);
  if (rows && rows[0]) {
    await q(`UPDATE next_meet SET meet_date=$1, place=$2, location=$2, note=$3 WHERE id=$4`,
      [meet_date || null, loc, note || '', rows[0].id]);
  } else {
    await q(`INSERT INTO next_meet (meet_date,place,location,note) VALUES ($1,$2,$2,$3)`,
      [meet_date || null, loc, note || '']);
  }
  res.json({ ok: true });
}));

router.get('/weekly-report', safeWrap(async (req, res) => {
  const now = new Date();
  const ws = new Date(now.setDate(now.getDate() - now.getDay())).toISOString().split('T')[0];
  let r = await q1(`SELECT * FROM weekly_report WHERE week_start = $1`, [ws]);
  if (!r) {
    const cols = DB_MODE === 'SQLITE'
      ? `INSERT OR IGNORE INTO weekly_report (week_start,score,notes,goodmorning_count,goodnight_count,praise_count,surprise_count,quarrel_count) VALUES ($1,0,'[]',0,0,0,0,0)`
      : `INSERT INTO weekly_report (week_start,score,notes,goodmorning_count,goodnight_count,praise_count,surprise_count,quarrel_count) VALUES ($1,0,'[]',0,0,0,0,0) ON CONFLICT(week_start) DO NOTHING`;
    await q(cols, [ws]);
    r = await q1(`SELECT * FROM weekly_report WHERE week_start = $1`, [ws]);
  }
  res.json(r || {});
}));
router.post('/weekly-report/add', safeWrap(async (req, res) => {
  const { delta, note, field } = req.body;
  const now = new Date();
  const ws = new Date(now.setDate(now.getDate() - now.getDay())).toISOString().split('T')[0];
  let r = await q1(`SELECT * FROM weekly_report WHERE week_start = $1`, [ws]);
  if (!r) {
    const cols = DB_MODE === 'SQLITE'
      ? `INSERT OR IGNORE INTO weekly_report (week_start,score,notes,goodmorning_count,goodnight_count,praise_count,surprise_count,quarrel_count) VALUES ($1,0,'[]',0,0,0,0,0)`
      : `INSERT INTO weekly_report (week_start,score,notes,goodmorning_count,goodnight_count,praise_count,surprise_count,quarrel_count) VALUES ($1,0,'[]',0,0,0,0,0) ON CONFLICT(week_start) DO NOTHING`;
    await q(cols, [ws]);
    r = await q1(`SELECT * FROM weekly_report WHERE week_start = $1`, [ws]);
  }
  let list = [];
  try { list = JSON.parse(r?.notes || '[]'); } catch(e) {}
  if (note) list.unshift({ note, delta: delta || 0, date: today() });

  const ALLOWED_FIELDS = ['goodmorning_count','goodnight_count','praise_count','surprise_count','quarrel_count'];
  if (field && ALLOWED_FIELDS.includes(field)) {
    await q(`UPDATE weekly_report SET score = score + $1, notes = $2, ${field} = COALESCE(${field},0) + 1 WHERE week_start = $3`,
      [parseInt(delta || 0), JSON.stringify(list.slice(0, 50)), ws]);
  } else {
    await q(`UPDATE weekly_report SET score = score + $1, notes = $2 WHERE week_start = $3`,
      [parseInt(delta || 0), JSON.stringify(list.slice(0, 50)), ws]);
  }
  res.json({ ok: true });
}));

router.get('/stats', safeWrap(async (req, res) => {
  const pick = (row) => parseInt(Object.values(row || {})[0] ?? 0);
  const diaryCount = pick(await q1(`SELECT COUNT(*) FROM diaries`));
  const photoCount = pick(await q1(`SELECT COUNT(*) FROM photos`));
  const bucketDone = pick(await q1(`SELECT COUNT(*) FROM bucket_list WHERE is_done = 1`));
  const bucketTotal = pick(await q1(`SELECT COUNT(*) FROM bucket_list`));
  const footprintCount = pick(await q1(`SELECT COUNT(*) FROM footprints`));
  const letterCount = pick(await q1(`SELECT COUNT(*) FROM love_letters`));
  const flagDone = pick(await q1(`SELECT COUNT(*) FROM flag_wall WHERE is_done = 1`));
  const flagTotal = pick(await q1(`SELECT COUNT(*) FROM flag_wall`));
  const songCount = pick(await q1(`SELECT COUNT(*) FROM songs`));
  const missRow = await q1(`SELECT COALESCE(SUM(count),0) FROM miss_counter`);
  const missTotal = parseInt(Object.values(missRow || {})[0] ?? 0);
  res.json({
    diaryCount, photoCount, bucketDone, bucketTotal, footprintCount, missTotal, letterCount,
    flagDone, flagTotal, songCount,
    diaries: diaryCount, photos: photoCount, bucket: bucketTotal,
    letters: letterCount, flags: flagTotal, flags_done: flagDone, songs: songCount,
    footprints: footprintCount, miss: missTotal
  });
}));

module.exports = router;