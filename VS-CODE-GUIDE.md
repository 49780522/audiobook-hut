# 🖥️ VS Code + OpenClaw 协作开发指南

## 📋 步骤 1：打开项目

### 方法 A：直接打开工作区（推荐）

1. 打开 VS Code
2. 点击菜单 `文件` → `打开工作区文件...`
3. 选择：
   ```
   C:\Users\Administrator\.openclaw\workspace\projects\audiobook-hut\audiobook-hut.code-workspace
   ```

### 方法 B：打开文件夹

1. 打开 VS Code
2. 点击 `打开文件夹`
3. 选择：
   ```
   C:\Users\Administrator\.openclaw\workspace\projects\audiobook-hut
   ```

---

## 📁 你会看到的目录结构

```
📦 听书小屋 - 完整项目/
├── 📦 后端 (Backend)/
│   ├── src/
│   │   ├── index.ts          ← 服务器入口
│   │   ├── db.ts             ← 数据库（JSON）
│   │   └── routes/
│   │       ├── audios.ts     ← 音频接口
│   │       └── playlists.ts  ← 书单接口
│   └── package.json
├── 🎨 前端 (Frontend)/
│   ├── src/
│   │   ├── App.tsx           ← 应用入口
│   │   ├── pages/
│   │   │   ├── Home.tsx      ← 首页
│   │   │   ├── PlaylistDetail.tsx
│   │   │   └── Upload.tsx    ← 上传页面
│   │   └── components/
│   │       └── Layout.tsx    ← 布局组件
│   └── package.json
├── 📚 文档 (Docs)/
│   ├── PRD.md                ← 需求文档
│   └── ARCHITECTURE.md       ← 架构设计
├── 📁 uploads/               ← 音频文件存储
└── 🐳 docker-compose.yml
```

---

## 🔄 协作开发流程

### 场景 1：你发现了一个 Bug

**你**（在 VS Code 中）：
1. 打开文件 `backend/src/routes/audios.ts`
2. 发现第 106 行 `'Accept-Ranges'` 拼写错误
3. 告诉我：
   > "Ronaldo，backend/src/routes/audios.ts 第 106 行 Accept-Ranges 拼写错了，修复它"

**我**（通过 OpenClaw）：
1. 执行修复命令
2. 告诉你修复完成

---

### 场景 2：你想添加新功能

**你**（在 VS Code 中）：
1. 查看现有代码结构
2. 告诉我需求：
   > "Ronaldo，给前端添加一个搜索功能，可以在书单中搜索音频"

**我**（通过 OpenClaw）：
1. 创建/修改必要的文件
2. 你立即在 VS Code 中看到变化
3. 你可以继续修改或测试

---

### 场景 3：你自己修改代码

**你**（在 VS Code 中）：
1. 直接编辑文件
2. 保存 (`Ctrl+S`)
3. 如果需要运行命令，告诉我：
   > "Ronaldo，我在 frontend/src/App.tsx 加了路由，帮我检查一下语法"

**我**（通过 OpenClaw）：
1. 运行类型检查：`npm run build`
2. 告诉你结果

---

## 🚀 常用操作

### 启动开发服务器

**方式 A：在 VS Code 中启动（Ctrl+Shift+P）**
```
> 任务: 运行任务
> 启动后端
> 启动前端
```

**方式 B：在终端中启动（Ctrl+`）**
```bash
# 终端 1
cd backend
npm run dev

# 终端 2
cd frontend
npm run dev
```

**方式 C：让我帮你启动**
```
"Ronaldo，帮我启动后端和前端"
```

---

### 调试代码

1. 在 VS Code 中按 `F5`
2. 选择 `"调试后端"`
3. 设置断点（点击行号左边）
4. 触发代码执行，查看变量

---

## 💡 高效协作技巧

### 1. 代码导航
- `Ctrl+P` - 快速打开文件
- `Ctrl+Shift+F` - 全局搜索
- `F12` - 跳转到定义
- `Alt+←` - 返回上一个位置

### 2. 实时预览
- 修改前端代码 → 自动刷新浏览器
- 修改后端代码 → tsx 自动重启

### 3. Git 集成
```
# 在 VS Code 中
左侧边栏 → 源代码管理
可以看到所有修改，提交到 Git
```

---

## 🎯 实战示例

### 示例 1：查看我刚写的代码

1. 打开 VS Code
2. 按 `Ctrl+P`
3. 输入 `audios.ts`
4. 查看后端接口代码

### 示例 2：修改样式

1. 打开 `frontend/src/index.css`
2. 修改颜色或布局
3. 保存，浏览器自动刷新

### 示例 3：让我添加功能

1. 你在 VS Code 中查看当前代码
2. 告诉我具体需求
3. 我修改代码
4. 你在 VS Code 中立即看到变化

---

## 📞 如何联系我

当你在使用 VS Code 时，如果需要我帮助：

1. **回到 OpenClaw 窗口**（浏览器）
2. **告诉我**：
   - 文件路径（如 `frontend/src/pages/Home.tsx`）
   - 行号（如第 25 行）
   - 需求（如"添加一个按钮"）

3. **我执行后**，你在 VS Code 中按 `Ctrl+R` 刷新看到变化

---

## ✅ 检查清单

开始之前，请确认：

- [ ] 已安装 VS Code
- [ ] 已打开项目文件夹/工作区
- [ ] 能在左侧看到文件树
- [ ] 知道如何切换回 OpenClaw 窗口

---

**现在，请打开 VS Code 并加载项目！**

完成后告诉我："VS Code 已打开，我看到了项目文件"
