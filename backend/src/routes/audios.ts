import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { db } from '../db';
import { parseFile } from 'music-metadata';

const router = express.Router();

// 配置 multer 存储
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadsDir = path.join(process.cwd(), '..', 'uploads');
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  }
});

// 文件过滤
const fileFilter = (req: any, file: any, cb: any) => {
  const allowedTypes = ['audio/mpeg', 'audio/wav', 'audio/x-m4a', 'audio/mp3'];
  if (allowedTypes.includes(file.mimetype) || file.originalname.match(/\.(mp3|wav|m4a)$/i)) {
    cb(null, true);
  } else {
    cb(new Error('不支持的音频格式'), false);
  }
};

const upload = multer({ 
  storage,
  fileFilter,
  limits: { fileSize: 500 * 1024 * 1024 } // 500MB
});

// 获取所有音频
router.get('/', (req, res) => {
  try {
    const stmt = db.prepare('SELECT * FROM audios ORDER BY created_at DESC');
    const audios = stmt.all();
    res.json({ audios });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: '获取音频列表失败' });
  }
});

// 获取单个音频
router.get('/:id', (req, res) => {
  try {
    const stmt = db.prepare('SELECT * FROM audios WHERE id = ?');
    const audio = stmt.get(req.params.id);
    if (!audio) {
      return res.status(404).json({ error: '音频不存在' });
    }
    res.json({ audio });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: '获取音频失败' });
  }
});

// 上传音频
router.post('/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: '没有上传文件' });
    }

    const filePath = req.file.path;
    
    // 解析音频元数据
    let duration = 0;
    let title = req.file.originalname.replace(/\.[^/.]+$/, '');
    
    try {
      const metadata = await parseFile(filePath);
      duration = Math.round(metadata.format.duration || 0);
      if (metadata.common.title) {
        title = metadata.common.title;
      }
    } catch (e) {
      console.log('无法解析音频元数据:', e);
    }

    // 保存到数据库
    const stmt = db.prepare(`
      INSERT INTO audios (title, filename, filepath, duration, filesize, format)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    
    const result = stmt.run(
      title,
      req.file.filename,
      req.file.filename,
      duration,
      req.file.size,
      path.extname(req.file.originalname).toLowerCase().replace('.', '')
    );

    const newAudio = db.prepare('SELECT * FROM audios WHERE id = ?').get(result.lastInsertRowid);
    
    res.json({ 
      success: true, 
      message: '上传成功',
      audio: newAudio
    });
  } catch (error) {
    console.error(error);
    // 删除上传的文件
    if (req.file) {
      fs.unlink(req.file.path, () => {});
    }
    res.status(500).json({ error: '上传失败' });
  }
});

// 删除音频
router.delete('/:id', (req, res) => {
  try {
    // 获取音频信息
    const audio = db.prepare('SELECT * FROM audios WHERE id = ?').get(req.params.id);
    if (!audio) {
      return res.status(404).json({ error: '音频不存在' });
    }

    // 删除数据库记录
    db.prepare('DELETE FROM audios WHERE id = ?').run(req.params.id);
    
    // 删除文件
    const filePath = path.join(process.cwd(), '..', 'uploads', audio.filepath);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    res.json({ success: true, message: '删除成功' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: '删除失败' });
  }
});

// 流式播放音频
router.get('/:id/stream', (req, res) => {
  try {
    const audio = db.prepare('SELECT * FROM audios WHERE id = ?').get(req.params.id);
    if (!audio) {
      return res.status(404).json({ error: '音频不存在' });
    }

    const filePath = path.join(process.cwd(), '..', 'uploads', audio.filepath);
    
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: '音频文件不存在' });
    }

    const stat = fs.statSync(filePath);
    const fileSize = stat.size;
    const range = req.headers.range;

    // 支持断点续传
    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
      const chunksize = end - start + 1;
      const file = fs.createReadStream(filePath, { start, end });
      
      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${fileSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunksize,
        'Content-Type': `audio/${audio.format === 'mp3' ? 'mpeg' : audio.format}`
      });
      
      file.pipe(res);
    } else {
      res.writeHead(200, {
        'Content-Length': fileSize,
        'Content-Type': `audio/${audio.format === 'mp3' ? 'mpeg' : audio.format}`
      });
      
      fs.createReadStream(filePath).pipe(res);
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: '播放失败' });
  }
});

export default router;
