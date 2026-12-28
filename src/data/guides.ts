export interface GuideItem {
  sys: string
  title: string
  url: string
  local: boolean
  type: 'PDF' | 'TXT'
  desc: string
}

export const SYSTEM_LABELS: Record<string, string> = {
  all: '全部',
  inform7: 'Inform 7',
  inform6: 'Inform 6',
  'z-machine': 'Z-machine',
  tads: 'TADS 3',
  hugo: 'Hugo',
  theory: '理论与算法',
  play: '游玩指南'
}

export const LOCAL_GUIDES: GuideItem[] = [
  {
    sys: 'inform7',
    title: 'Writing with Inform',
    url: '/docs/guides/inform7/Writing With Inform PDF Manual Test.pdf',
    local: true,
    type: 'PDF',
    desc: 'Inform 7 官方完整文档，从房间、人物到规则书与扩展写作。'
  },
  {
    sys: 'inform7',
    title: 'An Introductory Guide to Inform 7',
    url: '/docs/guides/inform7/An Introductory Guide to Inform 7.pdf',
    local: true,
    type: 'PDF',
    desc: '面向新手的 Inform 7 自然语言编程入门导览。'
  },
  {
    sys: 'inform7',
    title: 'Inform 7 Handbook',
    url: '/docs/guides/inform7/inform 7 handbook.pdf',
    local: true,
    type: 'PDF',
    desc: 'Inform 7 规则、关系与世界模型速查手册。'
  },
  {
    sys: 'inform6',
    title: 'The Inform Designer’s Manual (DM4)',
    url: '/docs/guides/inform6/DM4.pdf',
    local: true,
    type: 'PDF',
    desc: 'Inform 6 经典设计师手册，理解传统文字冒险引擎内部结构的最佳读物。'
  },
  {
    sys: 'inform6',
    title: 'The Inform Beginner’s Guide',
    url: '/docs/guides/inform6/IBG.pdf',
    local: true,
    type: 'PDF',
    desc: '从零开始编写 Inform 6 游戏的分步指南。'
  },
  {
    sys: 'inform6',
    title: 'Inform 6.21 Technical Manual',
    url: '/docs/guides/inform6/TechMan.txt',
    local: true,
    type: 'TXT',
    desc: 'Inform 6 编译器与语言技术参考纯文本。'
  },
  {
    sys: 'z-machine',
    title: 'Z-Machine Standards Document 1.1',
    url: '/docs/guides/z-spec11.pdf',
    local: true,
    type: 'PDF',
    desc: 'Z-machine 虚拟机的权威规范：指令集、对象表、文本编码与屏幕模型。'
  },
  {
    sys: 'tads',
    title: 'Getting Started in TADS 3',
    url: '/docs/guides/TADS/Getting Started in TADS 3.pdf',
    local: true,
    type: 'PDF',
    desc: 'TADS 3 快速上手与第一个作品。'
  },
  {
    sys: 'tads',
    title: 'Learning T3 for adv3',
    url: '/docs/guides/TADS/Learning T3 for adv3.pdf',
    local: true,
    type: 'PDF',
    desc: '围绕 adv3 库学习 TADS 3 面向对象建模。'
  },
  {
    sys: 'tads',
    title: 'Learning T3',
    url: '/docs/guides/TADS/Learning T3.pdf',
    local: true,
    type: 'PDF',
    desc: 'TADS 3 系统语言与类体系完整教程。'
  },
  {
    sys: 'tads',
    title: 'Learning T3 Lite',
    url: '/docs/guides/TADS/LearningT3Lite.pdf',
    local: true,
    type: 'PDF',
    desc: 'T3 精简版与轻量开发路线入门。'
  },
  {
    sys: 'tads',
    title: 'T3 Tour Guide',
    url: '/docs/guides/TADS/T3TourGuide.pdf',
    local: true,
    type: 'PDF',
    desc: '沿着 TADS 3 世界模型进行一次系统导览。'
  },
  {
    sys: 'hugo',
    title: 'Hugo: An Interactive Fiction Design System',
    url: '/docs/guides/hugo/hugo_book.pdf',
    local: true,
    type: 'PDF',
    desc: 'Kent Tessman 的 Hugo 创作系统官方教程与参考。'
  },
  {
    sys: 'theory',
    title: '10 PRINT CHR$(205.5+RND(1));',
    url: '/docs/guides/theory/10_PRINT_121114.pdf',
    local: true,
    type: 'PDF',
    desc: '从一行 BASIC 程序出发，讨论迷宫、随机性、平台与软件文化。'
  },
  {
    sys: 'theory',
    title: 'IF Theory Reader',
    url: '/docs/guides/theory/if_theory_reader.pdf',
    local: true,
    type: 'PDF',
    desc: '交互式小说理论选读论文集（Inform 6 目录内另存有一份副本）。'
  },
  {
    sys: 'play',
    title: 'Play IF Card（游玩速查卡）',
    url: '/docs/guides/play-if-card.pdf',
    local: true,
    type: 'PDF',
    desc: '一页纸教新玩家学会 look、inventory、方向移动与提问式命令。'
  }
]

export const ONLINE_AUTHORING = [
  { title: 'Borogove', url: 'https://borogove.app/', tag: '在线 IDE', desc: '在浏览器里编写与测试 Inform 6 / 7 故事，一键发布预览。' },
  { title: 'Inform 7 官网', url: 'https://inform7.com/', tag: '官方工具', desc: '官方 IDE 下载与最新 Writing with Inform 文档。' },
  { title: 'Inform Design System (zedlopez)', url: 'https://zedlopez.github.io/i7doc/index.html', tag: '扩展参考', desc: 'Inform 扩展与文档索引；同站另有 Programmer’s Manual。' },
  { title: 'Inform 7 Programmer’s Manual', url: 'https://zedlopez.github.io/i7doc/i7prog/index.html', tag: '进阶参考', desc: '写给开发者的 Inform 7 编程参考手册。' },
  { title: 'TADS 官网', url: 'https://www.tads.org/', tag: '官方工具', desc: 'TADS 3 与 adv3Lite 系统下载和文档。' },
  { title: 'Inweb', url: 'https://ganelson.github.io/inweb/inweb/index.html', tag: '文学编程', desc: 'Graham Nelson 的现代文学编程系统，也是 Inform 7 的底层工具。' },
  { title: 'Hugo Resources', url: 'https://hugoif.github.io/', tag: 'Hugo', desc: 'Hugo IF 创作系统的社区资源、库与工具合集。' },
  { title: 'The MDL Programming Language', url: 'https://mdl-language.readthedocs.io/en/latest/', tag: '历史语言', desc: 'MDL 语言文档——Zork 最初写成的宿主语言。' },
  { title: 'A-code sources & documentation', url: 'https://mipmip.org/acode/index.html', tag: '历史语言', desc: 'Adventure 原创作者 Crowther 与 Woods 使用的 A-code 工具链资料。' }
]
