# 📋 听书小屋 (AudioBook Hut) - 产品需求文档 v1.0

## 1. 项目概述

**项目名称**: 听书小屋 (AudioBook Hut)  
**版本**: MVP v1.0  
**开发周期**: 2周  
**技术栈**: React + TypeScript + Node.js + Express + SQLite

## 2. 功能需求

### 2.1 核心功能 (P0 - 必须实现)

#### 音频上传
- 支持格式: MP3, WAV, M4A
- 单文件限制: 500MB
- 批量上传: 支持
- 上传进度显示
- 文件元数据提取（时长、格式）

#### 书单管理
- 创建/编辑/删除书单
- 添加音频到书单
- 从书单移除音频
- 书单封面设置
- 书单分类标签

#### 音频播放器
- 播放/暂停
- 进度条拖动
- 上一首/下一首
- 音量控制
- 播放模式：顺序/随机/循环

#### 播放速度
- 档位: 0.5x, 0.75x, 1.0x, 1.25x, 1.5x, 2.0x
- 实时调节，无需重新加载

### 2.2 次要功能 (P1 - 后续迭代)

- 播放记忆（自动续播）
- 睡眠定时（15/30/60分钟）
- 播放历史
- 收藏功能

## 3. 数据库设计

### 3.1 表结构

```sql
-- 音频文件表
CREATE TABLE audios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    filename TEXT NOT NULL,
    filepath TEXT NOT NULL,
    duration INTEGER, -- 秒
    filesize INTEGER, -- bytes
    format TEXT, -- mp3/wav/m4a
    cover_image TEXT, -- 封面图片路径
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 书单表
CREATE TABLE playlists (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    cover_image TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 书单-音频关联表
CREATE TABLE playlist_audios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    playlist_id INTEGER,
    audio_id INTEGER,
    sort_order INTEGER DEFAULT 0,
    FOREIGN KEY (playlist_id) REFERENCES playlists(id),
    FOREIGN KEY (audio_id) REFERENCES audios(id)
);

-- 播放记录表
CREATE TABLE play_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    audio_id INTEGER,
    current_time INTEGER DEFAULT 0, -- 当前播放到第几秒
    played_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (audio_id) REFERENCES audios(id)
);
```

## 4. API 接口设计

### 4.1 音频接口

```typescript
// POST /api/audios/upload - 上传音频
// GET /api/audios - 获取音频列表
// GET /api/audios/:id - 获取音频详情
// DELETE /api/audios/:id - 删除音频
// GET /api/audios/:id/stream - 流媒体播放
```

### 4.2 书单接口

```typescript
// POST /api/playlists - 创建书单
// GET /api/playlists - 获取书单列表
// GET /api/playlists/:id - 获取书单详情（包含音频）
// PUT /api/playlists/:id - 更新书单
// DELETE /api/playlists/:id - 删除书单
// POST /api/playlists/:id/audios - 添加音频到书单
// DELETE /api/playlists/:id/audios/:audioId - 从书单移除音频
```

## 5. 页面设计

### 5.1 页面清单

| 页面 | 路径 | 描述 |
|------|------|------|
| 首页/书单列表 | / | 展示所有书单 |
| 书单详情 | /playlist/:id | 展示书单内的音频 |
| 音频播放 | /player/:id | 音频播放页面 |
| 上传页面 | /upload | 上传新音频 |

### 5.2 播放器组件

底部固定播放器栏：
- 当前播放音频信息（封面、标题）
- 播放控制（播放/暂停、上一首、下一首）
- 进度条（当前时间/总时长）
- 播放速度选择器
- 音量控制

## 6. 技术方案

### 6.1 前端

```
技术栈:
- React 18 + TypeScript
- Vite (构建工具)
- Tailwind CSS (样式)
- React Router (路由)
- Axios (HTTP 客户端)
- Web Audio API (音频处理)
```

目录结构:
```
frontend/
├── src/
│   ├── components/     # 组件
│   │   ├── Player/     # 播放器组件
│   │   ├── Playlist/   # 书单组件
│   │   └── Upload/     # 上传组件
│   ├── pages/          # 页面
│   ├── hooks/          # 自定义 Hooks
│   ├── services/       # API 服务
│   ├── types/          # TypeScript 类型
│   └── App.tsx
├── public/
└── package.json
```

### 6.2 后端

```
技术栈:
- Node.js + Express
- TypeScript
- SQLite (better-sqlite3)
- Multer (文件上传)
- Express Static (文件服务)
```

目录结构:
```
backend/
├── src/
│   ├── routes/         # 路由
│   ├── controllers/    # 控制器
│   ├── models/         # 数据模型
│   ├── middleware/     # 中间件
│   ├── utils/          # 工具函数
│   └── index.ts
├── uploads/            # 上传文件存储
└── package.json
```

### 6.3 部署

```yaml
# docker-compose.yml
version: '3.8'
services:
  frontend:
    build: ./frontend
    ports:
      - "5173:5173"
  
  backend:
    build: ./backend
    ports:
      - "3001:3001"
    volumes:
      - ./uploads:/app/uploads
```

## 7. 验收标准

### 7.1 功能验收

- [ ] 可以成功上传 MP3 文件
- [ ] 可以创建书单并添加音频
- [ ] 可以播放音频并调节进度
- [ ] 可以调节播放速度
- [ ] 可以删除音频和书单

### 7.2 性能要求

- 音频上传速度 ≥ 1MB/s
- 播放器响应延迟 < 100ms
- 支持 100+ 音频文件管理

## 8. 后续迭代计划

### v1.1
- 播放记忆功能
- 睡眠定时
- 播放历史

### v1.2
- PWA 支持
- 离线播放
- 云端同步

---

**文档版本**: v1.0  
**创建时间**: 2026-03-08  
**作者**: OpenClaw Agent Swarm
