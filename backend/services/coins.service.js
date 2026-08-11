const { q, q1 } = require('../db');

async function addCoins(partner, amount, reason) {
  const cur = await q1(`SELECT coins FROM couple_coins WHERE id = 1`);
  const next = parseFloat(cur?.coins ?? 0) + parseFloat(amount);
  await q(`UPDATE couple_coins SET coins = $1 WHERE id = 1`, [next]);
  await q(`INSERT INTO coins_log (partner, change, reason) VALUES ($1,$2,$3)`, [partner, amount, reason || '']);
  return next;
}

module.exports = { addCoins };