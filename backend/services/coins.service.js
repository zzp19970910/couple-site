const { q, q1, DB_MODE } = require('../db');

async function addCoins(partner, amount, reason) {
  const p = parseInt(partner ?? 1) || 1;
  const amt = parseFloat(amount ?? 0) || 0;
  const curRows = await q(`SELECT * FROM couple_coins ORDER BY id ASC LIMIT 1`);
  const cur = curRows[0];
  const next = parseFloat(cur?.coins ?? 0) + amt;
  if (cur) {
    await q(`UPDATE couple_coins SET coins = $1 WHERE id = $2`, [next, cur.id]);
  } else {
    await q(`INSERT INTO couple_coins (coins) VALUES ($1)`, [next]);
  }
  try {
    await q(`INSERT INTO coins_log (partner, delta, "change", reason) VALUES ($1,$2,$3,$4)`,
      [p, amt, amt, reason || '']);
  } catch (_) {
    try { await q(`INSERT INTO coins_log (partner, delta, reason) VALUES ($1,$2,$3)`, [p, amt, reason || '']); }
    catch (__) {}
  }
  return next;
}

module.exports = { addCoins };