# 🏗️ 听书小屋 - 架构设计文档

## 1. 系统架构

```
┌─────────────────────────────────────────────────────────┐
│                      客户端 (Browser)                     │
│  ┌─────────────────────────────────────────────────────┐ │
│  │  React App                                          │ │
│  │  • 书单列表页面                                     │ │
│  │  • 音频播放页面                                     │ │
│  │  • 上传页面                                         │ │
│  │  • 播放器组件 (Web Audio API)                       │ │
│  └──────────────────┬──────────────────────────────────┘ │
│                     │ HTTP/WebSocket                    │
└─────────────────────┼────────────────────────────────────┘
                      │
┌─────────────────────┼────────────────────────────────────┐
│                     ▼                                    │
│  ┌─────────────────────────────────────────────────────┐ │
│  │  Express Server (Node.js)                           │ │
│  │  ┌───────────────────────────────────────────────┐  │ │
│  │  │  Routes                                       │  │ │
│  │  │  • /api/audios      (音频 CRUD)               │  │ │
│  │  │  • /api/playlists   (书单 CRUD)               │  │ │
│  │  │  • /api/upload      (文件上传)                │  │ │
│  │  └───────────────────────────────────────────────┘  │ │
│  │  ┌───────────────────────────────────────────────┐  │ │
│  │  │  Services                                     │  │ │
│  │  │  • AudioService      (音频处理)               │  │ │
│  │  │  • PlaylistService   (书单管理)               │  │ │
│  │  │  • FileService       (文件存储)               │  │ │
│  │  └───────────────────────────────────────────────┘  │ │
│  └─────────────────────────────────────────────────────┘ │
│                     │                                    │
│                     ▼                                    │
│  ┌─────────────────────────────────────────────────────┐ │
│  │  SQLite Database                                    │ │
│  │  • audios         (音频元数据)                      │ │
│  │  • playlists      (书单信息)                        │ │
│  │  • playlist_audios (关联表)                         │ │
│  │  • play_history   (播放记录)                        │ │
│  └─────────────────────────────────────────────────────┘ │
│                     │                                    │
│                     ▼                                    │
│  ┌─────────────────────────────────────────────────────┐ │
│  │  File System                                        │ │
│  │  /uploads/                                          │ │
│  │    ├── audio1.mp3                                   │ │
│  │    ├── audio2.wav                                   │ │
│  │    └── ...                                          │ │
│  └─────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
```

## 2. 数据流

### 2.1 音频上传流程
```
用户选择文件
    ↓
前端: 显示上传进度
    ↓
POST /api/audios/upload (multipart/form-data)
    ↓
后端: Multer 接收文件
    ↓
后端: 提取音频元数据 (时长、格式)
    ↓
后端: 保存到 /uploads/
    ↓
后端: 写入 SQLite (audios 表)
    ↓
返回音频信息
    ↓
前端: 刷新列表
```

### 2.2 音频播放流程
```
用户点击播放
    ↓
前端: 获取音频 ID
    ↓
GET /api/audios/:id/stream
    ↓
后端: 验证文件存在
    ↓
后端: 返回音频流 (streaming)
    ↓
前端: Web Audio API 播放
    ↓
前端: 进度条实时更新
```

## 3. API 详细设计

### 3.1 音频接口

```typescript
// POST /api/audios/upload
// Content-Type: multipart/form-data
// Request: { file: File }
// Response: { id, title, duration, filesize, filepath }

// GET /api/audios
// Response: { audios: [{ id, title, duration, ... }] }

// GET /api/audios/:id
// Response: { id, title, duration, filepath }

// DELETE /api/audios/:id
// Response: { success: true }

// GET /api/audios/:id/stream
// Response: audio stream (Content-Type: audio/mpeg)
```

### 3.2 书单接口

```typescript
// POST /api/playlists
// Request: { name, description? }
// Response: { id, name, description, created_at }

// GET /api/playlists
// Response: { playlists: [{ id, name, audio_count }] }

// GET /api/playlists/:id
// Response: { id, name, audios: [{ id, title, duration }] }

// POST /api/playlists/:id/audios
// Request: { audio_id }
// Response: { success: true }
```

## 4. 前端组件设计

### 4.1 组件清单

| 组件 | 路径 | 功能 |
|------|------|------|
| App | src/App.tsx | 路由配置、全局状态 |
| Layout | src/components/Layout.tsx | 页面布局、底部播放器 |
| AudioPlayer | src/components/AudioPlayer.tsx | 音频播放控制 |
| PlaylistList | src/pages/PlaylistList.tsx | 书单列表页面 |
| PlaylistDetail | src/pages/PlaylistDetail.tsx | 书单详情页面 |
| AudioUpload | src/pages/AudioUpload.tsx | 音频上传页面 |
| PlayerBar | src/components/PlayerBar.tsx | 底部播放器栏 |

### 4.2 状态管理

```typescript
// 全局状态 (React Context)
interface AppState {
  currentAudio: Audio | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  playbackRate: number;
  playlists: Playlist[];
}

// 播放器状态
interface PlayerState {
  audio: Audio;
  playlist: Audio[];
  currentIndex: number;
  playMode: 'sequence' | 'random' | 'loop';
}
```

## 5. 数据库 Schema

```sql
-- 音频表
CREATE TABLE audios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    filename TEXT NOT NULL,
    filepath TEXT NOT NULL,
    duration INTEGER DEFAULT 0,        -- 秒
    filesize INTEGER DEFAULT 0,        -- bytes
    format TEXT,                       -- mp3/wav/m4a
    cover_image TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 书单表
CREATE TABLE playlists (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    cover_image TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 书单-音频关联
CREATE TABLE playlist_audios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    playlist_id INTEGER NOT NULL,
    audio_id INTEGER NOT NULL,
    sort_order INTEGER DEFAULT 0,
    FOREIGN KEY (playlist_id) REFERENCES playlists(id) ON DELETE CASCADE,
    FOREIGN KEY (audio_id) REFERENCES audios(id) ON DELETE CASCADE
);

-- 创建索引
CREATE INDEX idx_playlist_audios_playlist ON playlist_audios(playlist_id);
CREATE INDEX idx_playlist_audios_audio ON playlist_audios(audio_id);
```

## 6. 文件结构

```
audiobook-hut/
├── docker-compose.yml
├── README.md
├── docs/
│   ├── PRD.md
│   └── ARCHITECTURE.md
├── backend/
│   ├── src/
│   │   ├── index.ts
│   │   ├── routes/
│   │   │   ├── audios.ts
│   │   │   └── playlists.ts
│   │   ├── controllers/
│   │   ├── models/
│   │   └── utils/
│   ├── uploads/
│   ├── package.json
│   └── tsconfig.json
└── frontend/
    ├── src/
    │   ├── App.tsx
    │   ├── components/
    │   ├── pages/
    │   ├── hooks/
    │   ├── services/
    │   └── types/
    ├── public/
    └── package.json
```

## 7. 开发计划

### Day 1-2: 基础设施
- [ ] 项目初始化
- [ ] 数据库设计
- [ ] 后端基础框架
- [ ] 前端基础框架

### Day 3-4: 核心功能
- [ ] 音频上传 API
- [ ] 音频列表 API
- [ ] 音频流服务
- [ ] 前端上传页面
- [ ] 前端列表页面

### Day 5-7: 播放器
- [ ] Web Audio API 集成
- [ ] 播放器组件
- [ ] 播放控制（播放/暂停/进度）
- [ ] 播放速度调节
- [ ] 播放列表管理

### Day 8-10: 书单功能
- [ ] 书单 CRUD API
- [ ] 书单管理页面
- [ ] 音频添加到书单
- [ ] 书单播放

### Day 11-14: 优化部署
- [ ] UI 美化
- [ ] 错误处理
- [ ] Docker 配置
- [ ] 测试部署

---

**架构师**: OpenClaw Agent Swarm  
**日期**: 2026-03-08
