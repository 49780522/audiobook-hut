# 📚 听书小屋 (AudioBook Hut)

一个简洁的音频书籍管理和播放应用。

## ✨ 功能特性

- 🎵 **音频上传** - 支持 MP3, WAV, M4A 格式
- 📚 **书单管理** - 创建和管理多个书单
- 🎧 **音频播放** - 播放/暂停、进度控制
- ⚡ **播放速度** - 0.5x - 2.0x 多档调节
- 📱 **响应式设计** - 支持桌面和移动设备

## 🚀 快速开始

### 方式 1: Docker 部署（推荐）

```bash
docker-compose up -d
```

访问 http://localhost:5173

### 方式 2: 本地开发

**启动后端:**
```bash
cd backend
npm install
npm run dev
```

**启动前端:**
```bash
cd frontend
npm install
npm run dev
```

## 🛠️ 技术栈

**前端:**
- React 18 + TypeScript
- Vite
- Tailwind CSS
- React Router
- Axios

**后端:**
- Node.js + Express
- TypeScript
- SQLite
- Multer (文件上传)

## 📁 项目结构

```
audiobook-hut/
├── backend/          # 后端 API
├── frontend/         # React 前端
├── uploads/          # 上传的音频文件
├── docs/             # 文档
└── docker-compose.yml
```

## 📝 API 文档

详见 `docs/API.md`

## 🎯 开发计划

- [x] MVP 版本
- [ ] 播放记忆功能
- [ ] 睡眠定时
- [ ] PWA 支持
- [ ] 云端同步

## 📄 许可

MIT License
