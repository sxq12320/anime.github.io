# 映像志 · Anime Archive

一个帅气的个人动漫收藏页，Apple × Microsoft Fluent Design 风格。

## ✨ 功能

- 🎨 Apple / Fluent Design 光感毛玻璃 UI
- 🖼️ 自动从 MyAnimeList 拉取封面图
- 💾 数据保存在本地 localStorage
- ✍️ 添加作品 + 写影评
- 🔍 按标签筛选收藏
- 📱 完全响应式

## 🚀 部署到 GitHub Pages

### 方法一：自动部署（推荐）

1. **Fork 或上传本项目到你的 GitHub 仓库**

2. **进入仓库 Settings → Pages**
   - Source 选 `GitHub Actions`
   - 保存

3. **Push 代码到 `main` 分支**，GitHub Actions 会自动构建部署

4. **访问** `https://你的用户名.github.io/仓库名/`

### 方法二：手动 Pages 部署

1. 进入仓库 **Settings → Pages**
2. Source 选 **Deploy from a branch**
3. Branch 选 **main**，目录选 **/ (root)**
4. 保存，等 1-2 分钟即可访问

## 📁 文件结构

```
anime-archive/
├── index.html          # 主页面
├── style.css           # 样式（Apple/Fluent Design）
├── app.js              # 逻辑（Jikan API + 本地存储）
├── .github/
│   └── workflows/
│       └── deploy.yml  # 自动部署脚本
└── README.md
```

## 🛠️ 本地运行

直接用浏览器打开 `index.html` 即可（需要网络来加载封面图）。

---

封面数据来自 [MyAnimeList](https://myanimelist.net/) · [Jikan API](https://jikan.moe/)
