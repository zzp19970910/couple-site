const { Router } = require('express');
const { q, q1, today, safeWrap, DB_MODE } = require('../db');
const { addCoins } = require('../services/coins.service');

const router = Router();

router.get('/daily-question', safeWrap(async (req, res) => {
  let qrow = await q1(`SELECT * FROM daily_questions WHERE date = $1 ORDER BY id DESC LIMIT 1`, [today()]);
  if (!qrow) qrow = await q1(DB_MODE === 'SQLITE'
    ? `SELECT * FROM daily_questions ORDER BY RANDOM() LIMIT 1`
    : `SELECT * FROM daily_questions ORDER BY random() LIMIT 1`);
  if (!qrow) return res.json({ question: null, answers: [] });
  const answers = await q(`SELECT * FROM daily_answers WHERE question_id = $1`, [qrow.id]);
  res.json({ question: qrow, answers });
}));
router.post('/daily-question/answer', safeWrap(async (req, res) => {
  const { question_id, partner, answer } = req.body;
  await q(`DELETE FROM daily_answers WHERE question_id = $1 AND partner = $2`, [question_id, partner]);
  await q(`INSERT INTO daily_answers (question_id,partner,answer,date) VALUES ($1,$2,$3,$4)`,
    [question_id, partner, answer, today()]);
  res.json({ ok: true });
}));

router.post('/decide', safeWrap(async (req, res) => {
  const { question, options } = req.body;
  const opts = (options || '').split(/[,，\n]/).map(s => s.trim()).filter(Boolean);
  const result = opts.length ? opts[Math.floor(Math.random() * opts.length)] : null;
  await q(`INSERT INTO decide_history (question,answer) VALUES ($1,$2)`,
    [question || '', result || '']);
  res.json({ result, options: opts });
}));
router.get('/decide/history', safeWrap(async (req, res) => {
  res.json(await q(`SELECT * FROM decide_history ORDER BY id DESC LIMIT 20`));
}));

router.get('/tasks', safeWrap(async (req, res) => {
  const d = today();
  const list = await q(`SELECT * FROM tasks WHERE is_daily = 1 OR done_date = $1 ORDER BY id ASC`, [d]);
  for (const t of list) {
    if (t.is_daily && t.done_date !== d) {
      await q(`UPDATE tasks SET is_done = 0, done_date = NULL, partner = NULL WHERE id = $1`, [t.id]);
      t.is_done = 0; t.done_date = null; t.partner = null;
    }
  }
  res.json(await q(`SELECT * FROM tasks WHERE is_daily = 1 ORDER BY id ASC`));
}));
router.post('/tasks/:id/done', safeWrap(async (req, res) => {
  const { partner } = req.body; const d = today();
  const task = await q1(`SELECT * FROM tasks WHERE id = $1`, [req.params.id]);
  if (!task) return res.status(404).json({ ok: false });
  if (task.is_done && task.done_date === d) return res.json({ ok: false, msg: '今天已完成啦' });
  await q(`UPDATE tasks SET is_done = 1, done_date = $1, partner = $2 WHERE id = $3`, [d, partner, req.params.id]);
  await addCoins(partner, task.coin_reward || 0, '完成任务:' + (task.title || ''));
  res.json({ ok: true, reward: task.coin_reward || 0 });
}));
router.post('/tasks/:id/do', safeWrap(async (req, res) => {
  const { partner } = req.body; const d = today();
  const task = await q1(`SELECT * FROM tasks WHERE id = $1`, [req.params.id]);
  if (!task) return res.status(404).json({ ok: false });
  if (task.is_done && task.done_date === d) return res.json({ ok: false, msg: '今天已完成啦' });
  await q(`UPDATE tasks SET is_done = 1, done_date = $1, partner = $2 WHERE id = $3`, [d, partner || 1, req.params.id]);
  const reward = task.coin_reward || 0;
  await addCoins(partner || 1, reward, '完成任务:' + (task.title || ''));
  res.json({ ok: true, reward });
}));

router.get('/pet', safeWrap(async (req, res) => {
  const rows = await q(`SELECT * FROM pet ORDER BY id ASC LIMIT 1`);
  const p = rows[0] || {};
  if (p && !p.type) p.type = 'cat';
  if (p && !p.health) p.health = 100;
  res.json(p);
}));
router.post('/pet/feed', safeWrap(async (req, res) => {
  const { partner } = req.body; const d = today();
  const rows = await q(`SELECT * FROM pet ORDER BY id ASC LIMIT 1`);
  const pet = rows[0];
  if (!pet) {
    await q(`INSERT INTO pet (name,type,level,exp,hunger,happy,health,last_feed_date) VALUES ($1,$2,1,5,$3,$4,100,$5)`, ['小宝贝','cat',20,50,d]);
    await addCoins(partner, 5, '喂宠物');
    return res.json({ ok: true, hunger: 20, level: 1 });
  }
  const nh = Math.min(100, (pet.hunger || 0) + 20);
  const ne = (pet.exp || 0) + 5; const nl = Math.floor(ne / 50) + 1;
  await q(`UPDATE pet SET hunger=$1, exp=$2, level=$3, last_feed_date=$4 WHERE id=$5`, [nh, ne, nl, d, pet.id]);
  await addCoins(partner, 5, '喂宠物');
  res.json({ ok: true, hunger: nh, level: nl });
}));
router.post('/pet/play', safeWrap(async (req, res) => {
  const { partner } = req.body; const d = today();
  const rows = await q(`SELECT * FROM pet ORDER BY id ASC LIMIT 1`);
  const pet = rows[0];
  if (!pet) {
    await q(`INSERT INTO pet (name,type,level,exp,hunger,happy,health,last_play_date) VALUES ($1,$2,1,10,$3,$4,100,$5)`, ['小宝贝','cat',50,70,d]);
    await addCoins(partner, 5, '陪宠物玩');
    return res.json({ ok: true, happy: 70, level: 1 });
  }
  const nh = Math.min(100, (pet.happy || 0) + 20);
  const ne = (pet.exp || 0) + 10; const nl = Math.floor(ne / 50) + 1;
  await q(`UPDATE pet SET happy=$1, exp=$2, level=$3, last_play_date=$4 WHERE id=$5`, [nh, ne, nl, d, pet.id]);
  await addCoins(partner, 5, '陪宠物玩');
  res.json({ ok: true, happy: nh, level: nl });
}));
router.post('/pet/rename', safeWrap(async (req, res) => {
  const rows = await q(`SELECT id FROM pet ORDER BY id ASC LIMIT 1`);
  if (rows && rows[0]) {
    await q(`UPDATE pet SET name = $1 WHERE id = $2`, [req.body.name || '小宝贝', rows[0].id]);
  } else {
    await q(`INSERT INTO pet (name) VALUES ($1)`, [req.body.name || '小宝贝']);
  }
  res.json({ ok: true });
}));
router.post('/pet/change-type', safeWrap(async (req, res) => {
  const rows = await q(`SELECT id FROM pet ORDER BY id ASC LIMIT 1`);
  if (rows && rows[0]) {
    await q(`UPDATE pet SET type = $1 WHERE id = $2`, [req.body.type || 'cat', rows[0].id]);
  } else {
    await q(`INSERT INTO pet (type) VALUES ($1)`, [req.body.type || 'cat']);
  }
  res.json({ ok: true });
}));

router.post('/hug/try', safeWrap(async (req, res) => {
  const { partner } = req.body; const now = new Date().toISOString(); const todayStr = today();
  const tStart = todayStr + 'T00:00:00'; const tEnd = todayStr + 'T23:59:59';
  const recent = DB_MODE === 'PG'
    ? await q1(`SELECT * FROM hug_session WHERE created_at >= $1 AND created_at <= $2 AND success = 0 ORDER BY id DESC LIMIT 1`, [tStart + 'Z', tEnd + 'Z'])
    : await q1(`SELECT * FROM hug_session WHERE substr(created_at,1,10) = $1 AND success = 0 ORDER BY id DESC LIMIT 1`, [todayStr]);
  if (recent) {
    const p1f = !!recent.partner1_time, p2f = !!recent.partner2_time;
    if (partner === 1) {
      if (p1f) return res.json({ ok: false, msg: '你已经发出抱抱等待啦，等TA回应~' });
      if (p2f) {
        await q(`UPDATE hug_session SET partner1_time=$1, success=1, status=1 WHERE id=$2`, [now, recent.id]);
        return res.json({ ok: true, success: true, msg: '💖 云抱抱成功！感受到TA的温度了吗？' });
      }
      await q(`UPDATE hug_session SET partner1_time=$1 WHERE id=$2`, [now, recent.id]);
      return res.json({ ok: true, success: false, msg: '⏳ 等待TA回应你的抱抱~' });
    } else {
      if (p2f) return res.json({ ok: false, msg: '你已经发出抱抱等待啦，等TA回应~' });
      if (p1f) {
        await q(`UPDATE hug_session SET partner2_time=$1, success=1, status=1 WHERE id=$2`, [now, recent.id]);
        return res.json({ ok: true, success: true, msg: '💖 云抱抱成功！感受到TA的温度了吗？' });
      }
      await q(`UPDATE hug_session SET partner2_time=$1 WHERE id=$2`, [now, recent.id]);
      return res.json({ ok: true, success: false, msg: '⏳ 等待TA回应你的抱抱~' });
    }
  } else {
    const col = partner === 1 ? 'partner1_time' : 'partner2_time';
    await q(`INSERT INTO hug_session (partner, ${col}, status) VALUES ($1, $2, 0)`, [partner, now]);
    return res.json({ ok: true, success: false, msg: '⏳ 等待TA回应你的抱抱~' });
  }
}));

module.exports = router;