import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { loadDatabase } from './db';
import audioRoutes from './routes/audios';
import playlistRoutes from './routes/playlists';

const app = express();
const PORT = process.env.PORT || 3001;

// 确保目录存在
const uploadsDir = path.join(process.cwd(), '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// 初始化数据库
loadDatabase();

// 中间件
app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true
}));
app.use(express.json());

// 静态文件服务
app.use('/uploads', express.static(uploadsDir));

// 路由
app.use('/api/audios', audioRoutes);
app.use('/api/playlists', playlistRoutes);

// 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 错误处理
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: '服务器内部错误' });
});

app.listen(PORT, () => {
  console.log(`🚀 服务器运行在 http://localhost:${PORT}`);
  console.log(`📁 上传目录: ${uploadsDir}`);
});
