# IFplay — Kimmy's IF Collection

交互式小说（Interactive Fiction）与文字冒险的个人收藏站：<https://if.kimmy.fun>

网站使用 **VitePress** 构建，游戏在线游玩由自托管的 **Parchment** 单文件解释器（2026-08-23 版本，内置 Z-machine 与 Glulx 等 VM）驱动，通过 **GitHub Actions** 自动部署到 GitHub Pages。

## 目录结构

```text
.
├── src/                              # VitePress 页面源码（srcDir: 'src'）
│   ├── index.md                      # 首页（挂载 HomePage.vue，含可交互终端 Hero）
│   ├── games/index.md                # 游戏库总览（54 部：18 部原有 + 36 部现代必玩扩充）
│   ├── lists/index.md                # 榜单与书单页（对应英文入口在 src/en/lists/index.md）
│   ├── legal/index.md                # 隐私政策、游戏授权清单与侵权下架说明（对应 src/en/legal/）
│   ├── games/z-machine/zork/index.md # Zork 专架（保留原 URL /games/z-machine/zork/）
│   ├── play/index.md                 # 在线游玩室（/play/?game=<id> 或 ?hint=<id>，内嵌侧边 Vue 地图工具）
│   ├── map/index.md                  # 独立地图与笔记工具页（对应英文入口在 src/en/map/）
│   ├── notes/                        # 正式文章与笔记（原 _posts 迁移至此）
│   ├── guides/index.md               # 手册与创作指南页
│   └── resources/index.md            # 外链精选、Roguelike 邻接清单与地图工具
├── src/data/                         # 结构化数据（games.ts / games-extra.ts / lists.ts / 笔记 / 手册等）
├── .vitepress/
│   ├── config.mts                    # VitePress 配置（srcDir/publicDir/nav/sidebar/search）
│   └── theme/                        # 自定义「纸页与终端」双主题、Vue 组件（含 ListsPage / LegalPage / SiteFooter）
├── public/                           # 原样复制到站点根目录的静态资源
│   ├── games/                        # 本地游戏文件（curated/ 为扩充精选）、说明书与历史档案 → /games/...
│   ├── docs/guides/                  # 创作手册 PDF/TXT 与速查卡 → /docs/guides/...（URL 不变）
│   ├── tools/map/ifmap.html          # 旧版地图工具（保留原 URL 与旧数据）→ /tools/map/ifmap.html
│   ├── interpreter/                  # 自托管 Parchment 解释器（含本地 iframe 补丁说明 NOTICE.txt）
│   ├── CNAME                         # if.kimmy.fun
│   └── .nojekyll                     # 跳过 GitHub Pages Jekyll 处理
├── _drafts/                          # 草稿目录：位于 src/ 之外，不会被构建发布
└── .github/workflows/deploy.yml      # GitHub Actions 构建与 Pages 部署
```

## 地图与笔记工具（Vue）

新版地图工具组件为 `.vitepress/theme/components/MapTool.vue`（纯逻辑在 `.vitepress/theme/utils/mapModel.ts` 与 `mapExport.ts`），有三处展示入口：

- **独立页面**：`/map/` 与 `/en/map/`（也支持顶部导航「地图 / Map」与首页终端 `map` 指令进入）。
- **游玩页内嵌**：`/play/` 顶部工具条「🗺 地图」展开右侧非覆盖式 Dock（自动压缩 Parchment 列宽而不遮挡其 UI，支持拖拽分隔条调宽，窄屏时展开在 Parchment 正下方并提供快速跳转按钮）；全屏按钮对整个工作区（含展开的地图）生效，全屏内也能开关地图。
- **资源页内嵌**：`/resources/#map-tool` 直接内嵌新版组件，并可跳转独立页面或旧版 `/tools/map/ifmap.html`（原文件与旧 localStorage 键 `if-map-rooms` 均保留，可一键导入副本）。

核心特性：按 `h j k l y u b n` 八向铺图（`>`/`<` 创建上/下层房间）、名称取顶部输入框值（留空自动 `Room #<自增编号>`，不拼方向词）、拖拽边中点/角上的 8 个手柄拉线连接（拖到空白处直接建新房）、点击连线插入房间、撤销重做、按游戏分图存到 localStorage `ifplay-maps-v2`、导出整张当前层 PNG（2x 清晰度）以及全部楼层的 Markdown / TXT（UTF-8 BOM）笔记、导出/导入兼容旧版 schema 的 JSON。

跨层删除保护与快捷键（聚焦地图画布后生效，输入框内不触发，按 `?` 打开双语快捷键帮助面板）：

- **删除确认与选中接续**：`Delete` / `Backspace`（Mac 的 `delete` 键）弹出确认卡；`Enter` 编辑当前房间名称；`Space` 将当前房间居中。删除后自动选中同层距离最近的房间；若该层被删空，自动切到距离最近的有房楼层。
- **跨层三档删除规则**：A（不切断任何跨层可达关系）直接删除；B（上关联恰 1 间、下关联恰 1 间且方向槽无冲突）删除并自动桥接上下房间（双向/单向沿用原连接属性）；C（中间层咽喉，删除会切断上下层可达性）拦截并说明原因，提供「定位跨层出口」按钮让用户先手动调整出口，避免误删断连。
- **视图与跳转**：方向键 / `WASD` 平移画布（用 `e.code` 判断，不受大小写与 Mac Option 特殊字符影响）；`Shift+WASD` 或 `Alt/Option+WASD` 跳到当前层最上/左/下/右的房间并选中；`=` / `-` 缩放；`]` / `[` 在上下相邻的有房楼层间导航（自动跳空层）；`g` 全局模糊搜索房间并跨层跳转居中。
- **快速笔记**：`'` 打开笔记追加框（保留原笔记、以空行拼接，普通 `Enter` 换行，`Ctrl+Enter` / `Cmd+Enter` 保存，空白内容不保存，`Esc` 取消）。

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
- 配置在 `.vitepress/config.mts` 的 `locales.root` 与 `locales.en` 中（各自的导航、侧边栏与目录文案分开配置；全站自定义页脚由 `SiteFooter.vue` 通过 `Layout.vue` 的 `#layout-bottom` 插槽统一渲染，因此各语言 `themeConfig` 中不再单独配置 `footer`）。默认主题会自动渲染语言下拉切换，并保持当前对应页面与查询参数（`/play/?game=zork1` ↔ `/en/play/?game=zork1`）。
- **静态资源不分语言**：`public/` 下的游戏文件、PDF 手册、解释器与地图工具始终只有一份，URL 保持原样。
- 自定义 Vue 组件使用 `.vitepress/theme/i18n.ts` 里的 `useLocale()`：`pick(中文文案, 'English text')` 选择界面文案；`lp('/games/')` 生成带当前语言前缀的页面链接（仅用于站内页面，静态资源请继续用 `withBase(...)`）。
- 新增页面时记得在 `src/` 与 `src/en/` 各建一份同名 `.md` 入口文件（保证切换语言时对应页存在）；新增笔记时在 `src/notes/<slug>.md` 写中文、在 `src/en/notes/<slug>.md` 写英文，并在 `src/data/notes.ts` 的 `ZH_TEXT` / `EN_TEXT` 中各补一条标题与摘要。

## 添加内容

### 添加一部游戏

1. 将故事文件（`.z3` / `.z5` / `.z8` / `.zblorb` / `.gblorb` 等）放入 `public/games/...`。建议扩展名统一小写，尽量避免文件名带特殊字符。
2. 在 `src/data/games.ts`（原有/Infocom 作品）或 `src/data/games-extra.ts`（`EXTRA_GAMES` 扩充作品）中新增条目：
   - `id`：站内唯一短 ID（用于 `/play/?game=<id>`）；
   - `story`：以 `/games/` 开头的公开访问路径；
   - `fmt`：`'Z-machine'` 或 `'Glulx'`；`series`：`'zork' | 'planetfall' | 'enchanter' | 'standalone'`；
   - **授权字段**：`license`（显示文本，如 `CC BY-SA 4.0` / `Freeware` / `Commercial`）、`licenseKind`（`'cc' | 'freeware' | 'commercial'`，用于游戏库授权筛选与法律页统计；许可未明确的归 `'commercial'` 并在 `licenseNote` 注明 Unspecified）、可选 `licenseNote` / `licenseNoteEn`（弹窗与法律页说明）；
   - 来源与外链：`ifdb`（IFDB 详情页 URL）与 `sourceUrl`（IF Archive / 作者官网等下载出处 URL）；
   - 可选 `manual`（说明书 PDF 路径）、`time`（参考时长）与 `featured: true`（显示在首页精选书架）。
3. 如有对应的 InvisiClues `.z5` 提示程序，加入 `HINTS` 数组。若新作品涉及榜单，在 `src/data/lists.ts` 对应榜单条目中填上 `gameId` 即可自动显示「本站可玩」按钮并计入可玩数。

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
