const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const fs = require('fs');
const { PORT, DB_MODE, LOCAL_UPLOAD_DIR, USE_SUPABASE } = require('./config');
const { initDB } = require('./db');

const app = express();
app.use(cors());
app.use(bodyParser.json({ limit: '20mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '20mb' }));

console.log('[INIT] DB=' + DB_MODE + '  PHOTOS=' + (USE_SUPABASE ? 'SUPABASE STORAGE' : 'LOCAL FS'));

if (DB_MODE === 'SQLITE') {
  app.use('/uploads', express.static(LOCAL_UPLOAD_DIR));
}

app.use('/api', require('./routes/core.routes'));
app.use('/api', require('./routes/content.routes'));
app.use('/api', require('./routes/letters.routes'));
app.use('/api', require('./routes/tracker.routes'));
app.use('/api', require('./routes/games.routes'));

initDB();

app.use(express.static(path.join(__dirname, '../frontend')));
app.get('*', (req, res) => {
  if (req.path.startsWith('/api')) return res.status(404).json({ ok: false, error: 'not found' });
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

const srv = app.listen(PORT, () => {
  const msg = `情侣空间站 OK -> http://localhost:${PORT}  (${new Date().toLocaleString()})`;
  console.log(msg);
  try { fs.writeFileSync(__dirname + '/server-ready.txt', msg + '\n', 'utf8'); } catch(e) {}
});
srv.on('error', err => {
  try { fs.writeFileSync(__dirname + '/server-error.txt', err.stack || err.message, 'utf8'); } catch(e) {}
  console.error(err);
});