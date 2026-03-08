import fs from 'fs';
import path from 'path';

const dataDir = path.join(process.cwd(), 'data');
const dbFile = path.join(dataDir, 'db.json');

// 确保数据目录存在
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// 初始化数据库
interface Database {
  audios: any[];
  playlists: any[];
  playlist_audios: any[];
  play_history: any[];
}

let db: Database = {
  audios: [],
  playlists: [],
  playlist_audios: [],
  play_history: []
};

// 加载数据
export function loadDatabase() {
  if (fs.existsSync(dbFile)) {
    const data = fs.readFileSync(dbFile, 'utf-8');
    db = JSON.parse(data);
    console.log('✅ 数据库加载完成');
  } else {
    saveDatabase();
    console.log('✅ 新数据库已创建');
  }
}

// 保存数据
export function saveDatabase() {
  fs.writeFileSync(dbFile, JSON.stringify(db, null, 2));
}

// 获取下一个 ID
function getNextId(array: any[]): number {
  if (array.length === 0) return 1;
  return Math.max(...array.map(item => item.id)) + 1;
}

// Audio 操作
export const audioDB = {
  getAll: () => db.audios.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()),
  getById: (id: number) => db.audios.find(a => a.id === id),
  create: (data: any) => {
    const audio = { ...data, id: getNextId(db.audios), created_at: new Date().toISOString() };
    db.audios.push(audio);
    saveDatabase();
    return audio;
  },
  delete: (id: number) => {
    db.audios = db.audios.filter(a => a.id !== id);
    db.playlist_audios = db.playlist_audios.filter(pa => pa.audio_id !== id);
    saveDatabase();
  }
};

// Playlist 操作
export const playlistDB = {
  getAll: () => db.playlists.map(p => ({
    ...p,
    audio_count: db.playlist_audios.filter(pa => pa.playlist_id === p.id).length
  })).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()),
  getById: (id: number) => {
    const playlist = db.playlists.find(p => p.id === id);
    if (!playlist) return null;
    const audios = db.playlist_audios
      .filter(pa => pa.playlist_id === id)
      .map(pa => ({ ...db.audios.find(a => a.id === pa.audio_id), sort_order: pa.sort_order }))
      .filter(a => a.id)
      .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
    return { ...playlist, audios };
  },
  create: (data: any) => {
    const playlist = { ...data, id: getNextId(db.playlists), created_at: new Date().toISOString() };
    db.playlists.push(playlist);
    saveDatabase();
    return playlist;
  },
  update: (id: number, data: any) => {
    const idx = db.playlists.findIndex(p => p.id === id);
    if (idx === -1) return null;
    db.playlists[idx] = { ...db.playlists[idx], ...data };
    saveDatabase();
    return db.playlists[idx];
  },
  delete: (id: number) => {
    db.playlists = db.playlists.filter(p => p.id !== id);
    db.playlist_audios = db.playlist_audios.filter(pa => pa.playlist_id !== id);
    saveDatabase();
  },
  addAudio: (playlist_id: number, audio_id: number) => {
    const existing = db.playlist_audios.find(pa => pa.playlist_id === playlist_id && pa.audio_id === audio_id);
    if (existing) return false;
    const maxOrder = Math.max(0, ...db.playlist_audios.filter(pa => pa.playlist_id === playlist_id).map(pa => pa.sort_order));
    db.playlist_audios.push({ id: getNextId(db.playlist_audios), playlist_id, audio_id, sort_order: maxOrder + 1 });
    saveDatabase();
    return true;
  },
  removeAudio: (playlist_id: number, audio_id: number) => {
    db.playlist_audios = db.playlist_audios.filter(pa => !(pa.playlist_id === playlist_id && pa.audio_id === audio_id));
    saveDatabase();
  }
};

// 初始化
loadDatabase();
