const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const {
  USE_SUPABASE, HAS_PG_URL, DB_MODE,
  LOCAL_PHOTO_DIR, SUPABASE_PHOTO_BUCKET, DB_PATH
} = require('./config');

let db = null; let pool = null; let supabase = null;

if (USE_SUPABASE) {
  const { createClient } = require('@supabase/supabase-js');
  supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } });
}
if (HAS_PG_URL) {
  const { Pool } = require('pg');
  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: /localhost|127\.0\.0\.1/.test(process.env.DATABASE_URL) ? false : { rejectUnauthorized: false },
    connectionTimeoutMillis: 10000,
    idleTimeoutMillis: 30000,
    max: 10,
  });
  pool.on('error', e => console.error('[PG]', e.message));
  (async () => {
    try {
      const t = Date.now();
      await pool.query('SELECT 1 as ok');
      console.log('[PG] connected in', (Date.now()-t)+'ms');
    } catch (e) {
      console.error('[PG] CONNECT FAILED >>>', e.message);
      console.error('[PG] 请检查 DATABASE_URL 是否替换了 [YOUR-PASSWORD]、有没有多余换行/空格');
    }
  })();
} else if (DB_MODE === 'SQLITE') {
  const Database = require('better-sqlite3');
  if (!fs.existsSync(path.dirname(DB_PATH))) {
    try { fs.mkdirSync(path.dirname(DB_PATH), { recursive: true }); } catch(e) {}
  }
  db = new Database(DB_PATH);
  try { db.pragma('journal_mode = WAL'); } catch(e) {}
  console.log('[DB] SQLite:', DB_PATH);
}

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 20 * 1024 * 1024 } });

async function savePhotoFile(buffer, origName) {
  const ext = (path.extname(origName) || '.jpg').toLowerCase();
  const safe = ['.jpg','.jpeg','.png','.gif','.webp','.bmp'].includes(ext) ? ext : '.jpg';
  const fn = crypto.randomBytes(16).toString('hex') + safe;
  if (USE_SUPABASE) {
    const { error } = await supabase.storage.from(SUPABASE_PHOTO_BUCKET).upload(fn, buffer, {
      cacheControl: '31536000', upsert: false,
      contentType: safe==='.png'?'image/png':safe==='.gif'?'image/gif':safe==='.webp'?'image/webp':'image/jpeg'
    });
    if (error) throw error;
    return supabase.storage.from(SUPABASE_PHOTO_BUCKET).getPublicUrl(fn).data.publicUrl;
  } else {
    const fp = path.join(LOCAL_PHOTO_DIR, fn);
    fs.writeFileSync(fp, buffer);
    return '/uploads/photos/' + fn;
  }
}

function norm(sql) {
  if (DB_MODE === 'PG') return sql;
  return sql.replace(/\$(\d+)/g, '?');
}
const insertId = (r, col = 'id') => {
  if (DB_MODE === 'PG') return r?.[0]?.[col] ?? r?.[0]?.lastInsertRowid;
  return r?.[0]?.lastInsertRowid;
};
const today = () => new Date().toISOString().split('T')[0];
const safeWrap = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(err => {
  console.error('[API ERROR]', err.message);
  res.status(500).json({ ok: false, error: err.message });
});
async function q(sql, params = []) {
  try {
    const s = norm(sql);
    if (DB_MODE === 'PG') {
      if (!pool) { console.warn('[Q] PG pool未初始化'); return []; }
      return (await pool.query(s, params)).rows;
    }
    if (!db) { console.warn('[Q] SQLite DB未初始化'); return []; }
    const stmt = db.prepare(s);
    const isWrite = /^\s*(insert|update|delete|create|alter|drop)\b/i.test(sql);
    if (isWrite) {
      const info = stmt.run(...params);
      return [{ changes: info.changes, lastInsertRowid: info.lastInsertRowid, _info: info }];
    }
    return stmt.all(...params);
  } catch (e) {
    console.error('[Q FAIL]', sql.slice(0,60), '|', e.message);
    return /^\s*(insert|update|delete|create|alter|drop)\b/i.test(sql) ? [] : [];
  }
}
const q1 = async (sql, p = []) => {
  const r = await q(sql, p);
  return Array.isArray(r) ? (r[0] || null) : null;
};

/* ---------- 建表 ---------- */
const SCHEMA_SQLITE = [
`CREATE TABLE IF NOT EXISTS couple_info (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  partner1_name TEXT DEFAULT '宝贝1', partner2_name TEXT DEFAULT '宝贝2',
  partner1_avatar TEXT DEFAULT '💑', partner2_avatar TEXT DEFAULT '💖',
  together_date TEXT DEFAULT '2024-01-01', theme TEXT DEFAULT 'sakura',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP)`,
`CREATE TABLE IF NOT EXISTS anniversaries (
  id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, date TEXT NOT NULL,
  icon TEXT DEFAULT '🎉', is_repeat INTEGER DEFAULT 1, created_at DATETIME DEFAULT CURRENT_TIMESTAMP)`,
`CREATE TABLE IF NOT EXISTS love_tree (
  id INTEGER PRIMARY KEY AUTOINCREMENT, water_count INTEGER DEFAULT 0, level INTEGER DEFAULT 1,
  last_water_date TEXT, messages TEXT DEFAULT '[]')`,
`CREATE TABLE IF NOT EXISTS pet (
  id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT DEFAULT '小宝贝', type TEXT DEFAULT 'cat',
  level INTEGER DEFAULT 1, exp INTEGER DEFAULT 0, hunger INTEGER DEFAULT 50, happy INTEGER DEFAULT 50,
  health INTEGER DEFAULT 100, last_feed_date TEXT, last_play_date TEXT)`,
`CREATE TABLE IF NOT EXISTS couple_coins (
  id INTEGER PRIMARY KEY AUTOINCREMENT, coins INTEGER DEFAULT 0)`,
`CREATE TABLE IF NOT EXISTS coins_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT, partner INTEGER, delta INTEGER NOT NULL,
  change INTEGER, reason TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP)`,
`CREATE TABLE IF NOT EXISTS mood_wall (
  id INTEGER PRIMARY KEY AUTOINCREMENT, partner INTEGER NOT NULL, mood TEXT NOT NULL,
  note TEXT, date TEXT NOT NULL, created_at DATETIME DEFAULT CURRENT_TIMESTAMP)`,
`CREATE TABLE IF NOT EXISTS diaries (
  id INTEGER PRIMARY KEY AUTOINCREMENT, partner INTEGER NOT NULL, title TEXT,
  content TEXT NOT NULL, mood TEXT DEFAULT '😊', date TEXT NOT NULL, created_at DATETIME DEFAULT CURRENT_TIMESTAMP)`,
`CREATE TABLE IF NOT EXISTS bucket_list (
  id INTEGER PRIMARY KEY AUTOINCREMENT, text TEXT NOT NULL, is_done INTEGER DEFAULT 0,
  done_date TEXT, photo TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP)`,
`CREATE TABLE IF NOT EXISTS photos (
  id INTEGER PRIMARY KEY AUTOINCREMENT, url TEXT NOT NULL, caption TEXT,
  date TEXT, partner INTEGER, created_at DATETIME DEFAULT CURRENT_TIMESTAMP)`,
`CREATE TABLE IF NOT EXISTS footprints (
  id INTEGER PRIMARY KEY AUTOINCREMENT, city TEXT NOT NULL, lat REAL, lng REAL,
  date TEXT, photo TEXT, note TEXT, partner INTEGER, created_at DATETIME DEFAULT CURRENT_TIMESTAMP)`,
`CREATE TABLE IF NOT EXISTS songs (
  id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, artist TEXT,
  tag TEXT, url TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP)`,
`CREATE TABLE IF NOT EXISTS wind_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT, partner INTEGER, content TEXT NOT NULL, color TEXT DEFAULT '#ffb7c5',
  from_date TEXT NOT NULL, can_read_date TEXT NOT NULL, created_at DATETIME DEFAULT CURRENT_TIMESTAMP)`,
`CREATE TABLE IF NOT EXISTS miss_counter (
  id INTEGER PRIMARY KEY AUTOINCREMENT, partner INTEGER NOT NULL, date TEXT NOT NULL,
  count INTEGER DEFAULT 1, UNIQUE(partner, date))`,
`CREATE TABLE IF NOT EXISTS piggy_banks (
  id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, target_amount REAL DEFAULT 0,
  current_amount REAL DEFAULT 0, icon TEXT DEFAULT '🐷', color TEXT DEFAULT '#FF6B81',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP)`,
`CREATE TABLE IF NOT EXISTS piggy_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT, bank_id INTEGER NOT NULL, partner INTEGER,
  amount REAL NOT NULL, note TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP)`,
`CREATE TABLE IF NOT EXISTS time_letters (
  id INTEGER PRIMARY KEY AUTOINCREMENT, partner INTEGER, title TEXT, content TEXT NOT NULL,
  open_date TEXT NOT NULL, is_opened INTEGER DEFAULT 0, created_at DATETIME DEFAULT CURRENT_TIMESTAMP)`,
`CREATE TABLE IF NOT EXISTS flag_wall (
  id INTEGER PRIMARY KEY AUTOINCREMENT, text TEXT NOT NULL, category TEXT DEFAULT 'annual',
  deadline TEXT, punishment TEXT, is_done INTEGER DEFAULT 0,
  done_date TEXT, partner INTEGER, created_at DATETIME DEFAULT CURRENT_TIMESTAMP)`,
`CREATE TABLE IF NOT EXISTS fitness_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT, partner INTEGER, date TEXT NOT NULL,
  sport TEXT NOT NULL, minutes INTEGER DEFAULT 0, weight REAL, note TEXT)`,
`CREATE TABLE IF NOT EXISTS reading_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT, partner INTEGER, date TEXT NOT NULL,
  book TEXT NOT NULL, pages INTEGER DEFAULT 0, note TEXT)`,
`CREATE TABLE IF NOT EXISTS daily_questions (
  id INTEGER PRIMARY KEY AUTOINCREMENT, question TEXT NOT NULL, date TEXT)`,
`CREATE TABLE IF NOT EXISTS daily_answers (
  id INTEGER PRIMARY KEY AUTOINCREMENT, question_id INTEGER, partner INTEGER,
  answer TEXT NOT NULL, date TEXT NOT NULL)`,
`CREATE TABLE IF NOT EXISTS decide_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT, question TEXT NOT NULL, answer TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP)`,
`CREATE TABLE IF NOT EXISTS tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, coin_reward INTEGER DEFAULT 0,
  is_daily INTEGER DEFAULT 0, is_done INTEGER DEFAULT 0, done_date TEXT, partner INTEGER)`,
`CREATE TABLE IF NOT EXISTS love_letters (
  id INTEGER PRIMARY KEY AUTOINCREMENT, partner INTEGER, content TEXT NOT NULL,
  paper TEXT DEFAULT 'pink', date TEXT NOT NULL, created_at DATETIME DEFAULT CURRENT_TIMESTAMP)`,
`CREATE TABLE IF NOT EXISTS daily_love_words (
  id INTEGER PRIMARY KEY AUTOINCREMENT, word TEXT NOT NULL, used_date TEXT)`,
`CREATE TABLE IF NOT EXISTS meals (
  id INTEGER PRIMARY KEY AUTOINCREMENT, partner INTEGER NOT NULL, meal_type INTEGER DEFAULT 0,
  icon TEXT, food TEXT, score INTEGER, date TEXT NOT NULL, created_at DATETIME DEFAULT CURRENT_TIMESTAMP)`,
`CREATE TABLE IF NOT EXISTS next_meet (
  id INTEGER PRIMARY KEY AUTOINCREMENT, meet_date TEXT, place TEXT, location TEXT, note TEXT)`,
`CREATE TABLE IF NOT EXISTS weekly_report (
  id INTEGER PRIMARY KEY AUTOINCREMENT, week_start TEXT NOT NULL UNIQUE,
  score INTEGER DEFAULT 0, notes TEXT DEFAULT '[]',
  goodmorning_count INTEGER DEFAULT 0, goodnight_count INTEGER DEFAULT 0,
  praise_count INTEGER DEFAULT 0, surprise_count INTEGER DEFAULT 0,
  quarrel_count INTEGER DEFAULT 0)`,
`CREATE TABLE IF NOT EXISTS hug_session (
  id INTEGER PRIMARY KEY AUTOINCREMENT, partner INTEGER, partner1_time TEXT, partner2_time TEXT,
  success INTEGER DEFAULT 0, created_at DATETIME DEFAULT CURRENT_TIMESTAMP, status INTEGER DEFAULT 0)`
];

function toPg(sql) {
  return sql
    .replace(/INTEGER PRIMARY KEY AUTOINCREMENT/gi, 'SERIAL PRIMARY KEY')
    .replace(/DATETIME DEFAULT CURRENT_TIMESTAMP/gi, 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP')
    .replace(/\bDATETIME\b/gi, 'TIMESTAMP')
    .replace(/`([^`]+)`/g, '"$1"');
}

const MIGRATIONS = [
  ['piggy_banks', 'ADD COLUMN color TEXT DEFAULT \'#FF6B81\''],
  ['piggy_banks', 'ADD COLUMN goal_name TEXT'],
  ['wind_messages', 'ADD COLUMN color TEXT DEFAULT \'#ffb7c5\''],
  ['flag_wall', 'ADD COLUMN category TEXT DEFAULT \'annual\''],
  ['flag_wall', 'ADD COLUMN punishment TEXT'],
  ['fitness_log', 'ADD COLUMN weight REAL'],
  ['fitness_log', 'ADD COLUMN duration INTEGER DEFAULT 0'],
  ['fitness_log', 'ADD COLUMN type TEXT'],
  ['fitness_log', 'ADD COLUMN sport TEXT DEFAULT \'跑步\''],
  ['fitness_log', 'ADD COLUMN minutes INTEGER DEFAULT 0'],
  ['reading_log', 'ADD COLUMN book_name TEXT'],
  ['reading_log', 'ADD COLUMN book TEXT'],
  ['reading_log', 'ADD COLUMN pages INTEGER DEFAULT 0'],
  ['weekly_report', 'ADD COLUMN goodmorning_count INTEGER DEFAULT 0'],
  ['weekly_report', 'ADD COLUMN goodnight_count INTEGER DEFAULT 0'],
  ['weekly_report', 'ADD COLUMN praise_count INTEGER DEFAULT 0'],
  ['weekly_report', 'ADD COLUMN surprise_count INTEGER DEFAULT 0'],
  ['weekly_report', 'ADD COLUMN quarrel_count INTEGER DEFAULT 0'],
  ['meals', 'ADD COLUMN score INTEGER'],
  ['meals', 'ADD COLUMN description TEXT'],
  ['meals', 'ADD COLUMN photo TEXT'],
  ['pet', 'ADD COLUMN type TEXT DEFAULT \'cat\''],
  ['next_meet', 'ADD COLUMN location TEXT'],
  ['coins_log', 'ADD COLUMN delta INTEGER'],
  ['coins_log', 'ADD COLUMN change INTEGER'],
  ['wind_messages', 'ADD COLUMN mood TEXT DEFAULT \'💗\''],
  ['love_letters', 'ADD COLUMN title TEXT'],
];

const INDEXES = [
  'CREATE INDEX IF NOT EXISTS idx_diaries_partner ON diaries(partner)',
  'CREATE INDEX IF NOT EXISTS idx_diaries_date ON diaries(date)',
  'CREATE INDEX IF NOT EXISTS idx_photos_partner ON photos(partner)',
  'CREATE INDEX IF NOT EXISTS idx_mood_wall_partner ON mood_wall(partner)',
  'CREATE INDEX IF NOT EXISTS idx_footprints_partner ON footprints(partner)',
  'CREATE INDEX IF NOT EXISTS idx_wind_messages_partner ON wind_messages(partner)',
  'CREATE INDEX IF NOT EXISTS idx_piggy_log_bank_id ON piggy_log(bank_id)',
  'CREATE INDEX IF NOT EXISTS idx_time_letters_partner ON time_letters(partner)',
  'CREATE INDEX IF NOT EXISTS idx_time_letters_open_date ON time_letters(open_date)',
  'CREATE INDEX IF NOT EXISTS idx_flag_wall_partner ON flag_wall(partner)',
  'CREATE INDEX IF NOT EXISTS idx_fitness_log_partner ON fitness_log(partner)',
  'CREATE INDEX IF NOT EXISTS idx_fitness_log_date ON fitness_log(date)',
  'CREATE INDEX IF NOT EXISTS idx_reading_log_partner ON reading_log(partner)',
  'CREATE INDEX IF NOT EXISTS idx_reading_log_date ON reading_log(date)',
  'CREATE INDEX IF NOT EXISTS idx_daily_answers_question ON daily_answers(question_id)',
  'CREATE INDEX IF NOT EXISTS idx_daily_answers_partner ON daily_answers(partner)',
  'CREATE INDEX IF NOT EXISTS idx_tasks_partner ON tasks(partner)',
  'CREATE INDEX IF NOT EXISTS idx_love_letters_partner ON love_letters(partner)',
  'CREATE INDEX IF NOT EXISTS idx_meals_partner ON meals(partner)',
  'CREATE INDEX IF NOT EXISTS idx_meals_date ON meals(date)',
  'CREATE INDEX IF NOT EXISTS idx_coins_log_partner ON coins_log(partner)',
  'CREATE INDEX IF NOT EXISTS idx_hug_session_partner ON hug_session(partner)',
];

async function initDB() {
  for (const stmt of SCHEMA_SQLITE) {
    try {
      if (DB_MODE === 'PG') await q(toPg(stmt));
      else await q(stmt);
    } catch (e) {
      if (!/already exists/i.test(e.message)) {
        const m = (stmt.match(/TABLE IF NOT EXISTS (\w+)/) || [])[1];
        console.log('[INIT SKIP]', m, e.message.split('\n')[0]);
      }
    }
  }
  console.log('[DB] tables ready');

  for (const [tbl, ddl] of MIGRATIONS) {
    try { await q(`ALTER TABLE ${tbl} ${ddl}`); } catch (_) {}
  }

  for (const idx of INDEXES) {
    try { await q(idx); } catch (_) {}
  }

  try {
    const row = await q1(`SELECT COUNT(*) as c FROM couple_info`);
    const c = parseInt(row?.count ?? row?.c ?? 0);
    if (c === 0) {
      console.log('[DB] seeding...');
      const TODAY = today();
      const PLUS_30 = (() => { const d = new Date(); d.setDate(d.getDate()+30); return d.toISOString().split('T')[0]; })();
      const DEFAULT = DB_MODE === 'PG'
        ? `INSERT INTO couple_info DEFAULT VALUES RETURNING id`
        : `INSERT INTO couple_info DEFAULT VALUES`;
      await q(DEFAULT);
      await q(`INSERT INTO love_tree (water_count,level,messages) VALUES (0,1,$1)`, [JSON.stringify([])]);
      await q(DB_MODE === 'PG' ? `INSERT INTO pet DEFAULT VALUES RETURNING id` : `INSERT INTO pet DEFAULT VALUES`);
      await q(`INSERT INTO couple_coins (coins) VALUES (0)`);
      await q(`INSERT INTO next_meet (meet_date) VALUES ($1)`, [PLUS_30]);
      const buckets = ['一起看日出','一起做一顿饭','一起去看海','一起养一只宠物','一起去旅行','一起看流星雨','一起拍婚纱照','一起过每个生日','一起学习一项新技能','一起跨年','一起装修小家','一起变老'];
      for (const b of buckets) await q(`INSERT INTO bucket_list (text) VALUES ($1)`, [b]);
      const tasks = [['说早安',5,1],['说晚安',5,1],['夸对方一次',10,1],['拍今日份美食',15,1],['给爱情树浇水',10,1],['写一句话日记',20,1]];
      for (const t of tasks) await q(`INSERT INTO tasks (title,coin_reward,is_daily) VALUES ($1,$2,$3)`, t);
      const qs = ['如果我只能吃一种食物一辈子，你觉得我会选什么？','我最喜欢的季节是哪个？为什么？','如果中了一千万，我第一件事会做什么？','我最害怕什么东西？','我理想中的完美周末是什么样的？','我小时候的梦想是什么？','我最喜欢你身上的哪个优点？','如果现在可以随便去一个地方旅游，我会选哪里？'];
      for (const qs0 of qs) await q(`INSERT INTO daily_questions (question,date) VALUES ($1,$2)`, [qs0, TODAY]);
      const words = ['爱你每一天~','想你的第365天，每天都爱你更多一点','你就是我最好的礼物~','和你在一起的每一天都闪闪发光','你是我疲倦生活里的英雄梦想','爱你是终身浪漫的开始~','我的宇宙里，藏着无数个爱你的星球','遇见你之后，所有的星星都落在我头上'];
      for (const w of words) await q(`INSERT INTO daily_love_words (word) VALUES ($1)`, [w]);
      console.log('[DB] seed ok');
    }
  } catch (e) { console.error('[SEED]', e.message); }
}

module.exports = {
  db, pool, supabase, upload,
  savePhotoFile, q, q1, insertId, today, safeWrap,
  initDB, toPg,
  DB_MODE, USE_SUPABASE, HAS_PG_URL,
};