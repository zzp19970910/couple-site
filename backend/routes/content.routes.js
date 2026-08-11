const { Router } = require('express');
const { q, q1, today, safeWrap, DB_MODE, upload, savePhotoFile } = require('../db');
const { addCoins } = require('../services/coins.service');

const router = Router();

router.get('/diaries', safeWrap(async (req, res) => {
  res.json(await q(`SELECT * FROM diaries ORDER BY date DESC, id DESC LIMIT 50`));
}));
router.post('/diaries', safeWrap(async (req, res) => {
  const { partner, title, content, mood } = req.body; const d = today();
  const r = await q(DB_MODE === 'PG'
    ? `INSERT INTO diaries (partner,title,content,mood,date) VALUES ($1,$2,$3,$4,$5) RETURNING id`
    : `INSERT INTO diaries (partner,title,content,mood,date) VALUES ($1,$2,$3,$4,$5)`,
    [partner, title || '', content, mood || '😊', d]);
  await addCoins(partner, 20, '写日记');
  res.json({ id: DB_MODE === 'PG' ? r[0].id : r[0].lastInsertRowid, ok: true });
}));
router.delete('/diaries/:id', safeWrap(async (req, res) => {
  await q(`DELETE FROM diaries WHERE id = $1`, [req.params.id]);
  res.json({ ok: true });
}));

router.get('/bucket', safeWrap(async (req, res) => {
  res.json(await q(`SELECT * FROM bucket_list ORDER BY is_done ASC, id ASC`));
}));
router.post('/bucket', safeWrap(async (req, res) => {
  const { text } = req.body;
  const r = await q(DB_MODE === 'PG'
    ? `INSERT INTO bucket_list (text) VALUES ($1) RETURNING id`
    : `INSERT INTO bucket_list (text) VALUES ($1)`, [text]);
  res.json({ id: DB_MODE === 'PG' ? r[0].id : r[0].lastInsertRowid, ok: true });
}));
router.post('/bucket/:id/toggle', safeWrap(async (req, res) => {
  const it = await q1(`SELECT * FROM bucket_list WHERE id = $1`, [req.params.id]);
  if (!it) return res.status(404).json({ ok: false });
  const nd = !it.is_done ? today() : null;
  await q(`UPDATE bucket_list SET is_done=$1, done_date=$2 WHERE id=$3`, [it.is_done ? 0 : 1, nd, req.params.id]);
  res.json({ ok: true });
}));
router.delete('/bucket/:id', safeWrap(async (req, res) => {
  await q(`DELETE FROM bucket_list WHERE id = $1`, [req.params.id]);
  res.json({ ok: true });
}));

router.get('/photos', safeWrap(async (req, res) => {
  res.json(await q(`SELECT * FROM photos ORDER BY id DESC LIMIT 100`));
}));
router.post('/photos/upload', upload.single('file'), safeWrap(async (req, res) => {
  if (!req.file) return res.status(400).json({ ok: false, msg: '没有文件' });
  const url = await savePhotoFile(req.file.buffer, req.file.originalname || 'photo.jpg');
  const caption = req.body.caption || '';
  const partner = parseInt(req.body.partner || 1);
  const r = await q(DB_MODE === 'PG'
    ? `INSERT INTO photos (url,caption,date,partner) VALUES ($1,$2,$3,$4) RETURNING *`
    : `INSERT INTO photos (url,caption,date,partner) VALUES ($1,$2,$3,$4)`,
    [url, caption, today(), partner]);
  const id = DB_MODE === 'PG' ? r[0].id : r[0].lastInsertRowid;
  res.json({ ok: true, id, url, caption });
}));
router.post('/photos', safeWrap(async (req, res) => {
  const { url, caption, date, partner } = req.body;
  const r = await q(DB_MODE === 'PG'
    ? `INSERT INTO photos (url,caption,date,partner) VALUES ($1,$2,$3,$4) RETURNING id`
    : `INSERT INTO photos (url,caption,date,partner) VALUES ($1,$2,$3,$4)`,
    [url, caption || '', date || today(), partner]);
  res.json({ id: DB_MODE === 'PG' ? r[0].id : r[0].lastInsertRowid, ok: true });
}));
router.delete('/photos/:id', safeWrap(async (req, res) => {
  await q(`DELETE FROM photos WHERE id = $1`, [req.params.id]);
  res.json({ ok: true });
}));

router.get('/footprints', safeWrap(async (req, res) => {
  res.json(await q(`SELECT * FROM footprints ORDER BY id DESC`));
}));
router.post('/footprints', safeWrap(async (req, res) => {
  const { city, lat, lng, date, photo, note, partner } = req.body;
  const r = await q(DB_MODE === 'PG'
    ? `INSERT INTO footprints (city,lat,lng,date,photo,note,partner) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id`
    : `INSERT INTO footprints (city,lat,lng,date,photo,note,partner) VALUES ($1,$2,$3,$4,$5,$6,$7)`,
    [city, lat ?? null, lng ?? null, date || today(), photo || '', note || '', parseInt(partner ?? 1) || 1]);
  res.json({ id: DB_MODE === 'PG' ? r[0].id : r[0].lastInsertRowid, ok: true });
}));
router.delete('/footprints/:id', safeWrap(async (req, res) => {
  await q(`DELETE FROM footprints WHERE id = $1`, [req.params.id]);
  res.json({ ok: true });
}));

router.get('/songs', safeWrap(async (req, res) => {
  res.json(await q(`SELECT * FROM songs ORDER BY id DESC`));
}));
router.post('/songs', safeWrap(async (req, res) => {
  const { name, artist, tag, url } = req.body;
  const r = await q(DB_MODE === 'PG'
    ? `INSERT INTO songs (name,artist,tag,url) VALUES ($1,$2,$3,$4) RETURNING id`
    : `INSERT INTO songs (name,artist,tag,url) VALUES ($1,$2,$3,$4)`,
    [name, artist || '', tag || '', url || '']);
  res.json({ id: DB_MODE === 'PG' ? r[0].id : r[0].lastInsertRowid, ok: true });
}));
router.delete('/songs/:id', safeWrap(async (req, res) => {
  await q(`DELETE FROM songs WHERE id = $1`, [req.params.id]);
  res.json({ ok: true });
}));

module.exports = router;