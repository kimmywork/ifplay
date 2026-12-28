export interface GuideItem {
  sys: string
  title: string
  url: string
  local: boolean
  type: 'PDF' | 'TXT'
  desc: string
  descEn: string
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

export const SYSTEM_LABELS_EN: Record<string, string> = {
  all: 'All',
  inform7: 'Inform 7',
  inform6: 'Inform 6',
  'z-machine': 'Z-machine',
  tads: 'TADS 3',
  hugo: 'Hugo',
  theory: 'Theory & Code',
  play: 'Playing IF'
}

export const LOCAL_GUIDES: GuideItem[] = [
  {
    sys: 'inform7',
    title: 'Writing with Inform',
    url: '/docs/guides/inform7/Writing With Inform PDF Manual Test.pdf',
    local: true,
    type: 'PDF',
    desc: 'Inform 7 官方完整文档，从房间、人物到规则书与扩展写作。',
    descEn: 'The complete official Inform 7 manual, from rooms and characters to rulebooks and extensions.'
  },
  {
    sys: 'inform7',
    title: 'An Introductory Guide to Inform 7',
    url: '/docs/guides/inform7/An Introductory Guide to Inform 7.pdf',
    local: true,
    type: 'PDF',
    desc: '面向新手的 Inform 7 自然语言编程入门导览。',
    descEn: 'A beginner-friendly introduction to natural-language programming in Inform 7.'
  },
  {
    sys: 'inform7',
    title: 'Inform 7 Handbook',
    url: '/docs/guides/inform7/inform 7 handbook.pdf',
    local: true,
    type: 'PDF',
    desc: 'Inform 7 规则、关系与世界模型速查手册。',
    descEn: 'Quick-reference handbook for Inform 7 rules, relations and the world model.'
  },
  {
    sys: 'inform6',
    title: 'The Inform Designer’s Manual (DM4)',
    url: '/docs/guides/inform6/DM4.pdf',
    local: true,
    type: 'PDF',
    desc: 'Inform 6 经典设计师手册，理解传统文字冒险引擎内部结构的最佳读物。',
    descEn: 'The classic Inform 6 Designer’s Manual — the best deep dive into how traditional text adventure engines work.'
  },
  {
    sys: 'inform6',
    title: 'The Inform Beginner’s Guide',
    url: '/docs/guides/inform6/IBG.pdf',
    local: true,
    type: 'PDF',
    desc: '从零开始编写 Inform 6 游戏的分步指南。',
    descEn: 'Step-by-step guide to writing your first Inform 6 games from scratch.'
  },
  {
    sys: 'inform6',
    title: 'Inform 6.21 Technical Manual',
    url: '/docs/guides/inform6/TechMan.txt',
    local: true,
    type: 'TXT',
    desc: 'Inform 6 编译器与语言技术参考纯文本。',
    descEn: 'Plain-text technical reference for the Inform 6 compiler and language.'
  },
  {
    sys: 'z-machine',
    title: 'Z-Machine Standards Document 1.1',
    url: '/docs/guides/z-spec11.pdf',
    local: true,
    type: 'PDF',
    desc: 'Z-machine 虚拟机的权威规范：指令集、对象表、文本编码与屏幕模型。',
    descEn: 'Authoritative Z-machine specification: opcode table, object model, text encoding and screen model.'
  },
  {
    sys: 'tads',
    title: 'Getting Started in TADS 3',
    url: '/docs/guides/TADS/Getting Started in TADS 3.pdf',
    local: true,
    type: 'PDF',
    desc: 'TADS 3 快速上手与第一个作品。',
    descEn: 'Quick start to TADS 3 and your first work.'
  },
  {
    sys: 'tads',
    title: 'Learning T3 for adv3',
    url: '/docs/guides/TADS/Learning T3 for adv3.pdf',
    local: true,
    type: 'PDF',
    desc: '围绕 adv3 库学习 TADS 3 面向对象建模。',
    descEn: 'Learning object-oriented world modeling in TADS 3 with the adv3 library.'
  },
  {
    sys: 'tads',
    title: 'Learning T3',
    url: '/docs/guides/TADS/Learning T3.pdf',
    local: true,
    type: 'PDF',
    desc: 'TADS 3 系统语言与类体系完整教程。',
    descEn: 'Complete tutorial on the TADS 3 system language and class hierarchy.'
  },
  {
    sys: 'tads',
    title: 'Learning T3 Lite',
    url: '/docs/guides/TADS/LearningT3Lite.pdf',
    local: true,
    type: 'PDF',
    desc: 'T3 精简版与轻量开发路线入门。',
    descEn: 'Introduction to T3 Lite and the lightweight development route.'
  },
  {
    sys: 'tads',
    title: 'T3 Tour Guide',
    url: '/docs/guides/TADS/T3TourGuide.pdf',
    local: true,
    type: 'PDF',
    desc: '沿着 TADS 3 世界模型进行一次系统导览。',
    descEn: 'A guided tour through the TADS 3 world model.'
  },
  {
    sys: 'hugo',
    title: 'Hugo: An Interactive Fiction Design System',
    url: '/docs/guides/hugo/hugo_book.pdf',
    local: true,
    type: 'PDF',
    desc: 'Kent Tessman 的 Hugo 创作系统官方教程与参考。',
    descEn: 'Official tutorial and reference for Kent Tessman’s Hugo authoring system.'
  },
  {
    sys: 'theory',
    title: '10 PRINT CHR$(205.5+RND(1));',
    url: '/docs/guides/theory/10_PRINT_121114.pdf',
    local: true,
    type: 'PDF',
    desc: '从一行 BASIC 程序出发，讨论迷宫、随机性、平台与软件文化。',
    descEn: 'Starting from a one-line BASIC program to discuss mazes, randomness, platforms and software culture.'
  },
  {
    sys: 'theory',
    title: 'IF Theory Reader',
    url: '/docs/guides/theory/if_theory_reader.pdf',
    local: true,
    type: 'PDF',
    desc: '交互式小说理论选读论文集（Inform 6 目录内另存有一份副本）。',
    descEn: 'Selected essays on interactive fiction theory (an extra copy is also kept in the Inform 6 folder).'
  },
  {
    sys: 'play',
    title: 'Play IF Card（游玩速查卡）',
    url: '/docs/guides/play-if-card.pdf',
    local: true,
    type: 'PDF',
    desc: '一页纸教新玩家学会 look、inventory、方向移动与提问式命令。',
    descEn: 'A one-page cheat sheet teaching look, inventory, movement and conversational commands.'
  }
]

export const ONLINE_AUTHORING = [
  { title: 'Borogove', url: 'https://borogove.app/', tag: '在线 IDE', tagEn: 'Browser IDE', desc: '在浏览器里编写与测试 Inform 6 / 7 故事，一键发布预览。', descEn: 'Write and test Inform 6 / 7 stories in the browser with one-click publishing.' },
  { title: 'Inform 7 官网 / Official Site', url: 'https://inform7.com/', tag: '官方工具', tagEn: 'Official', desc: '官方 IDE 下载与最新 Writing with Inform 文档。', descEn: 'Official IDE downloads and the latest Writing with Inform documentation.' },
  { title: 'Inform Design System (zedlopez)', url: 'https://zedlopez.github.io/i7doc/index.html', tag: '扩展参考', tagEn: 'Extensions', desc: 'Inform 扩展与文档索引；同站另有 Programmer’s Manual。', descEn: 'Index of Inform 7 extensions and documentation; also hosts the Programmer’s Manual.' },
  { title: 'Inform 7 Programmer’s Manual', url: 'https://zedlopez.github.io/i7doc/i7prog/index.html', tag: '进阶参考', tagEn: 'Advanced', desc: '写给开发者的 Inform 7 编程参考手册。', descEn: 'Programming reference for developers working with Inform 7 internals.' },
  { title: 'TADS 官网 / TADS Official', url: 'https://www.tads.org/', tag: '官方工具', tagEn: 'Official', desc: 'TADS 3 与 adv3Lite 系统下载和文档。', descEn: 'Downloads and documentation for TADS 3 and adv3Lite.' },
  { title: 'Inweb', url: 'https://ganelson.github.io/inweb/inweb/index.html', tag: '文学编程', tagEn: 'Literate code', desc: 'Graham Nelson 的现代文学编程系统，也是 Inform 7 的底层工具。', descEn: 'Graham Nelson’s modern literate programming system, used to build Inform 7 itself.' },
  { title: 'Hugo Resources', url: 'https://hugoif.github.io/', tag: 'Hugo', tagEn: 'Hugo', desc: 'Hugo IF 创作系统的社区资源、库与工具合集。', descEn: 'Community libraries, tools and resources for the Hugo authoring system.' },
  { title: 'The MDL Programming Language', url: 'https://mdl-language.readthedocs.io/en/latest/', tag: '历史语言', tagEn: 'Historic', desc: 'MDL 语言文档——Zork 最初写成的宿主语言。', descEn: 'Documentation for MDL — the language in which Zork was originally written.' },
  { title: 'A-code sources & documentation', url: 'https://mipmip.org/acode/index.html', tag: '历史语言', tagEn: 'Historic', desc: 'Adventure 原创作者 Crowther 与 Woods 使用的 A-code 工具链资料。', descEn: 'Materials on A-code, the toolchain used by Adventure’s original authors Crowther and Woods.' }
]
