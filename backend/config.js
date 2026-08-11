const path = require('path');
const fs = require('fs');

const USE_SUPABASE = !!(process.env.SUPABASE_URL && (process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY));
const HAS_PG_URL = !!process.env.DATABASE_URL;
const DB_MODE = USE_SUPABASE || HAS_PG_URL ? 'PG' : 'SQLITE';

const UPLOAD_DIR_ENV = process.env.UPLOAD_DIR;
const LOCAL_UPLOAD_DIR = UPLOAD_DIR_ENV
  ? (path.isAbsolute(UPLOAD_DIR_ENV) ? UPLOAD_DIR_ENV : path.join(__dirname, '..', UPLOAD_DIR_ENV))
  : path.join(__dirname, 'uploads');
const LOCAL_PHOTO_DIR = path.join(LOCAL_UPLOAD_DIR, 'photos');

const SUPABASE_PHOTO_BUCKET = process.env.SUPABASE_PHOTO_BUCKET || 'photos';
const PORT = process.env.PORT || 3001;

const DB_PATH_ENV = process.env.DB_PATH;
const DB_PATH = DB_PATH_ENV
  ? (path.isAbsolute(DB_PATH_ENV) ? DB_PATH_ENV : path.join(__dirname, '..', DB_PATH_ENV))
  : path.join(__dirname, 'couple.db');

if (!fs.existsSync(LOCAL_PHOTO_DIR)) {
  try { fs.mkdirSync(LOCAL_PHOTO_DIR, { recursive: true }); } catch(e) {}
}

module.exports = {
  USE_SUPABASE,
  HAS_PG_URL,
  DB_MODE,
  LOCAL_UPLOAD_DIR,
  LOCAL_PHOTO_DIR,
  SUPABASE_PHOTO_BUCKET,
  PORT,
  DB_PATH,
};