import express from 'express';
import { db } from '../db';

const router = express.Router();

// 获取所有书单
router.get('/', (req, res) => {
  try {
    const playlists = db.prepare(`
      SELECT p.*, COUNT(pa.id) as audio_count
      FROM playlists p
      LEFT JOIN playlist_audios pa ON p.id = pa.playlist_id
      GROUP BY p.id
      ORDER BY p.created_at DESC
    `).all();
    
    res.json({ playlists });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: '获取书单列表失败' });
  }
});

// 获取单个书单详情
router.get('/:id', (req, res) => {
  try {
    const playlist = db.prepare('SELECT * FROM playlists WHERE id = ?').get(req.params.id);
    if (!playlist) {
      return res.status(404).json({ error: '书单不存在' });
    }

    const audios = db.prepare(`
      SELECT a.*, pa.sort_order
      FROM audios a
      JOIN playlist_audios pa ON a.id = pa.audio_id
      WHERE pa.playlist_id = ?
      ORDER BY pa.sort_order, a.created_at
    `).all(req.params.id);

    res.json({ 
      playlist: {
        ...playlist,
        audios
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: '获取书单失败' });
  }
});

// 创建书单
router.post('/', (req, res) => {
  try {
    const { name, description } = req.body;
    
    if (!name) {
      return res.status(400).json({ error: '书单名称不能为空' });
    }

    const stmt = db.prepare(`
      INSERT INTO playlists (name, description)
      VALUES (?, ?)
    `);
    
    const result = stmt.run(name, description || '');
    const newPlaylist = db.prepare('SELECT * FROM playlists WHERE id = ?').get(result.lastInsertRowid);

    res.json({ 
      success: true, 
      message: '创建成功',
      playlist: newPlaylist
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: '创建书单失败' });
  }
});

// 更新书单
router.put('/:id', (req, res) => {
  try {
    const { name, description } = req.body;
    
    const playlist = db.prepare('SELECT * FROM playlists WHERE id = ?').get(req.params.id);
    if (!playlist) {
      return res.status(404).json({ error: '书单不存在' });
    }

    db.prepare(`
      UPDATE playlists 
      SET name = ?, description = ?
      WHERE id = ?
    `).run(name || playlist.name, description !== undefined ? description : playlist.description, req.params.id);

    const updated = db.prepare('SELECT * FROM playlists WHERE id = ?').get(req.params.id);
    res.json({ 
      success: true, 
      message: '更新成功',
      playlist: updated
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: '更新书单失败' });
  }
});

// 删除书单
router.delete('/:id', (req, res) => {
  try {
    const playlist = db.prepare('SELECT * FROM playlists WHERE id = ?').get(req.params.id);
    if (!playlist) {
      return res.status(404).json({ error: '书单不存在' });
    }

    db.prepare('DELETE FROM playlists WHERE id = ?').run(req.params.id);
    
    res.json({ success: true, message: '删除成功' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: '删除书单失败' });
  }
});

// 添加音频到书单
router.post('/:id/audios', (req, res) => {
  try {
    const { audio_id } = req.body;
    const playlist_id = req.params.id;

    if (!audio_id) {
      return res.status(400).json({ error: 'audio_id 不能为空' });
    }

    // 检查书单是否存在
    const playlist = db.prepare('SELECT * FROM playlists WHERE id = ?').get(playlist_id);
    if (!playlist) {
      return res.status(404).json({ error: '书单不存在' });
    }

    // 检查音频是否存在
    const audio = db.prepare('SELECT * FROM audios WHERE id = ?').get(audio_id);
    if (!audio) {
      return res.status(404).json({ error: '音频不存在' });
    }

    // 检查是否已存在
    const existing = db.prepare('SELECT * FROM playlist_audios WHERE playlist_id = ? AND audio_id = ?')
      .get(playlist_id, audio_id);
    
    if (existing) {
      return res.status(400).json({ error: '该音频已在书单中' });
    }

    // 获取当前最大排序
    const maxOrder = db.prepare('SELECT MAX(sort_order) as max FROM playlist_audios WHERE playlist_id = ?')
      .get(playlist_id);
    const sort_order = (maxOrder?.max || 0) + 1;

    db.prepare(`
      INSERT INTO playlist_audios (playlist_id, audio_id, sort_order)
      VALUES (?, ?, ?)
    `).run(playlist_id, audio_id, sort_order);

    res.json({ success: true, message: '添加成功' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: '添加音频失败' });
  }
});

// 从书单移除音频
router.delete('/:id/audios/:audioId', (req, res) => {
  try {
    db.prepare('DELETE FROM playlist_audios WHERE playlist_id = ? AND audio_id = ?')
      .run(req.params.id, req.params.audioId);
    
    res.json({ success: true, message: '移除成功' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: '移除音频失败' });
  }
});

export default router;
