import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { audioDB, playlistDB } from '../db';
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

const upload = multer({ 
  storage,
  limits: { fileSize: 500 * 1024 * 1024 }
});

// 获取所有音频
router.get('/', (req, res) => {
  try {
    const audios = audioDB.getAll();
    res.json({ audios });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: '获取音频列表失败' });
  }
});

// 获取单个音频
router.get('/:id', (req, res) => {
  try {
    const audio = audioDB.getById(Number(req.params.id));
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

    const newAudio = audioDB.create({
      title,
      filename: req.file.filename,
      filepath: req.file.filename,
      duration,
      filesize: req.file.size,
      format: path.extname(req.file.originalname).toLowerCase().replace('.', '')
    });

    res.json({ 
      success: true, 
      message: '上传成功',
      audio: newAudio
    });
  } catch (error) {
    console.error(error);
    if (req.file) {
      fs.unlink(req.file.path, () => {});
    }
    res.status(500).json({ error: '上传失败' });
  }
});

// 删除音频
router.delete('/:id', (req, res) => {
  try {
    const audio = audioDB.getById(Number(req.params.id));
    if (!audio) {
      return res.status(404).json({ error: '音频不存在' });
    }

    audioDB.delete(Number(req.params.id));
    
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
    const audio = audioDB.getById(Number(req.params.id));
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
