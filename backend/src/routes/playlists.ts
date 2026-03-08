import express from 'express';
import { playlistDB, audioDB } from '../db';

const router = express.Router();

// 获取所有书单
router.get('/', (req, res) => {
  try {
    const playlists = playlistDB.getAll();
    res.json({ playlists });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: '获取书单列表失败' });
  }
});

// 获取单个书单详情
router.get('/:id', (req, res) => {
  try {
    const playlist = playlistDB.getById(Number(req.params.id));
    if (!playlist) {
      return res.status(404).json({ error: '书单不存在' });
    }
    res.json({ playlist });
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

    const newPlaylist = playlistDB.create({ name, description: description || '' });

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
    
    const updated = playlistDB.update(Number(req.params.id), { name, description });
    if (!updated) {
      return res.status(404).json({ error: '书单不存在' });
    }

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
    const playlist = playlistDB.getById(Number(req.params.id));
    if (!playlist) {
      return res.status(404).json({ error: '书单不存在' });
    }

    playlistDB.delete(Number(req.params.id));
    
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
    const playlist_id = Number(req.params.id);

    if (!audio_id) {
      return res.status(400).json({ error: 'audio_id 不能为空' });
    }

    const playlist = playlistDB.getById(playlist_id);
    if (!playlist) {
      return res.status(404).json({ error: '书单不存在' });
    }

    const audio = audioDB.getById(Number(audio_id));
    if (!audio) {
      return res.status(404).json({ error: '音频不存在' });
    }

    const success = playlistDB.addAudio(playlist_id, Number(audio_id));
    if (!success) {
      return res.status(400).json({ error: '该音频已在书单中' });
    }

    res.json({ success: true, message: '添加成功' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: '添加音频失败' });
  }
});

// 从书单移除音频
router.delete('/:id/audios/:audioId', (req, res) => {
  try {
    playlistDB.removeAudio(Number(req.params.id), Number(req.params.audioId));
    
    res.json({ success: true, message: '移除成功' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: '移除音频失败' });
  }
});

export default router;
