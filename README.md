# IFplay — Kimmy's IF Collection

交互式小说（Interactive Fiction）与文字冒险的个人收藏站：<https://if.kimmy.fun>

网站使用 **VitePress** 构建，游戏在线游玩由自托管的 **Parchment** 单文件解释器（2026-08-23 版本，内置 Z-machine 与 Glulx 等 VM）驱动，通过 **GitHub Actions** 自动部署到 GitHub Pages。

## 目录结构

```text
.
├── src/                              # VitePress 页面源码（srcDir: 'src'）
│   ├── index.md                      # 首页（挂载 HomePage.vue，含可交互终端 Hero）
│   ├── games/index.md                # 游戏库总览
│   ├── games/z-machine/zork/index.md # Zork 专架（保留原 URL /games/z-machine/zork/）
│   ├── play/index.md                 # 在线游玩室（/play/?game=<id> 或 ?hint=<id>）
│   ├── notes/                        # 正式文章与笔记（原 _posts 迁移至此）
│   ├── guides/index.md               # 手册与创作指南页
│   └── resources/index.md            # 外链精选、Roguelike 邻接清单与地图工具
├── src/data/                         # 结构化数据（游戏、提示文件、笔记、手册、外链）
├── .vitepress/
│   ├── config.mts                    # VitePress 配置（srcDir/publicDir/nav/sidebar/search）
│   └── theme/                        # 自定义「纸页与终端」双主题、Vue 组件与样式
├── public/                           # 原样复制到站点根目录的静态资源
│   ├── games/                        # 本地游戏文件、说明书与历史档案 → /games/...
│   ├── docs/guides/                  # 创作手册 PDF/TXT 与速查卡 → /docs/guides/...（URL 不变）
│   ├── tools/map/ifmap.html          # 迷宫地图工具 → /tools/map/ifmap.html（URL 不变）
│   ├── interpreter/                  # 自托管 Parchment 解释器（含本地 iframe 补丁说明 NOTICE.txt）
│   ├── CNAME                         # if.kimmy.fun
│   └── .nojekyll                     # 跳过 GitHub Pages Jekyll 处理
├── _drafts/                          # 草稿目录：位于 src/ 之外，不会被构建发布
└── .github/workflows/deploy.yml      # GitHub Actions 构建与 Pages 部署
```

## 本地开发

需要 Node.js 22+（仓库 CI 使用 Node 22）：

```bash
npm ci
npm run docs:dev      # 本地开发服务器（热更新）
npm run docs:build    # 生产构建到 .vitepress/dist，并执行死链检查
npm run docs:preview  # 预览生产构建产物
```

> 构建输出目录为根目录下的 `.vitepress/dist`；公共目录在 `.vitepress/config.mts` 的 `vite.publicDir` 中指定为仓库根下的 `public/`（注意 VitePress 2 alpha 读取的是 `vite.publicDir`，相对 `srcDir` 解析，因此建议传绝对路径）。

## 多语言（VitePress 原生 locales）

站点按 VitePress 原生多语言机制组织：

- **中文（默认 root 语言）**：页面位于 `src/` 根下，访问路径不带前缀（如 `/games/`、`/notes/patterns-of-hypertext.html`）。
- **English（`en`）**：页面位于 `src/en/` 下，路径自动带 `/en` 前缀（如 `/en/games/`、`/en/notes/patterns-of-hypertext.html`）。
- 配置在 `.vitepress/config.mts` 的 `locales.root` 与 `locales.en` 中（各自的导航、侧边栏、页脚、目录与内置按钮文案都分开配置）。默认主题会自动渲染语言下拉切换，并保持当前对应页面与查询参数（`/play/?game=zork1` ↔ `/en/play/?game=zork1`）。
- **静态资源不分语言**：`public/` 下的游戏文件、PDF 手册、解释器与地图工具始终只有一份，URL 保持原样。
- 自定义 Vue 组件使用 `.vitepress/theme/i18n.ts` 里的 `useLocale()`：`pick(中文文案, 'English text')` 选择界面文案；`lp('/games/')` 生成带当前语言前缀的页面链接（仅用于站内页面，静态资源请继续用 `withBase(...)`）。
- 新增页面时记得在 `src/` 与 `src/en/` 各建一份同名 `.md` 入口文件（保证切换语言时对应页存在）；新增笔记时在 `src/notes/<slug>.md` 写中文、在 `src/en/notes/<slug>.md` 写英文，并在 `src/data/notes.ts` 的 `ZH_TEXT` / `EN_TEXT` 中各补一条标题与摘要。

## 添加内容

### 添加一部游戏

1. 将故事文件（`.z3` / `.z5` / `.z8` / `.zblorb` / `.gblorb` 等）放入 `public/games/...`。建议扩展名统一小写，尽量避免文件名带特殊字符。
2. 在 `src/data/games.ts` 的 `GAMES` 数组中新增条目：
   - `id`：站内唯一短 ID（用于 `/play/?game=<id>`）；
   - `story`：以 `/games/` 开头的公开访问路径；
   - `fmt`：`'Z-machine'` 或 `'Glulx'`；`series`：`'zork' | 'planetfall' | 'enchanter' | 'standalone'`；
   - 可选 `manual`（说明书 PDF 路径）与 `featured: true`（显示在首页精选书架）。
3. 如有对应的 InvisiClues `.z5` 提示程序，加入 `HINTS` 数组。

### 添加一篇笔记

1. 在 `src/notes/` 新建 `<slug>.md`，顶部 frontmatter 示例：

   ```yaml
   ---
   title: "文章标题"
   date: 2026-12-29
   category: notes
   tags: ["theory", "notes"]
   description: "一句话摘要，用于索引卡片。"
   ---
   ```

2. 英文版放在 `src/en/notes/<slug>.md`，并在 `src/data/notes.ts`（`ZH_TEXT` / `EN_TEXT`）以及 `.vitepress/config.mts` 对应语言的 `sidebar` 中补充条目（中文路径 `/notes/<slug>.html`，英文路径 `/en/notes/<slug>.html`）。
3. 尚未写完的草稿请放在 `_drafts/`（不会被构建到线上）。

### 修改游戏库 / 手册 / 外链

- 游戏与说明书元数据：`src/data/games.ts`
- 创作手册与在线工具：`src/data/guides.ts`
- 外链收藏与 Roguelike：`src/data/resources.ts`（最初由旧版 `README.md` 解析生成）

## OG 社交分享卡片

每个页面（除 `404`）都会通过 [`vitepress-plugin-og`](https://www.npmjs.com/package/vitepress-plugin-og) 自动生成 1200×630 的分享预览图，并注入 `og:image`、`twitter:card` 以及 `og:title` / `og:description` / `og:url` 等元数据。

- **模板**：`.vitepress/og-template.svg`（支持 `{{line1}}`、`{{line2}}`、`{{line3}}` 三个标题行占位符）。
- **适配封装**：`.vitepress/og.ts` 负责标题中英文混排断行（避免插件默认正则吞字）、把插件固定写到 `src/public/og/` 的图片搬运到构建产物 `dist/og/` 并清理临时目录，以及补齐标准 Open Graph 元数据。
- **字体依赖**：`sharp` 按运行环境系统字体渲染 SVG 文本；CI（`.github/workflows/deploy.yml`）已安装 `fonts-noto-cjk` 保证中文标题不乱码。
- 本地直接运行 `npm run docs:build` 即可在 `.vitepress/dist/og/` 预览所有生成的卡片。

## 部署说明

推送到 `master` 分支（或在 Actions 页面手动触发 **Deploy VitePress to GitHub Pages**）会自动：

1. `npm ci` 并执行 `npm run docs:build`；
2. 校验关键产物（首页、`.nojekyll`、`CNAME`、Parchment 解释器与游戏文件）；
3. 通过 `actions/upload-pages-artifact` 和 `actions/deploy-pages` 发布到 GitHub Pages。

仓库 **Settings → Pages → Build and deployment → Source** 需设为 **GitHub Actions**（部署流水线模式）。自定义域名 `if.kimmy.fun` 由 `public/CNAME` 和 Pages 域名设置共同维持。

### Parchment 解释器说明

`public/interpreter/parchment.html` 来自官方 release `2026.8.23` 的 `parchment-single-file` 包。本地仅做一处配置补丁：将默认选项中的 `play_in_iframe: 1` 打开，使 iframe 内点击运行时直接在框内执行，而不是另开新标签页。详细来源见 `public/interpreter/NOTICE.txt`。
