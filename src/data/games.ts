import { EXTRA_GAMES } from './games-extra'

export type GameFormat = 'Z-machine' | 'Glulx'
export type SeriesId = 'zork' | 'planetfall' | 'enchanter' | 'standalone'
export type LicenseKind = 'cc' | 'freeware' | 'commercial'

export interface Game {
  id: string
  title: string
  short: string
  year: number
  author: string
  fmt: GameFormat
  ver: string
  series: SeriesId
  story: string
  serial: string
  cover?: string
  glyph?: string
  coverSub?: string
  desc: string
  descEn: string
  tags: string[]
  tagsEn?: string[]
  authorEn?: string
  featured?: boolean
  manual?: string
  v6?: boolean
  /** IFDB / 维基/作者声明对应的简明许可标识，如 CC BY-SA 4.0、Freeware、Commercial */
  license?: string
  licenseKind?: LicenseKind
  licenseNote?: string
  licenseNoteEn?: string
  ifdb?: string
  sourceUrl?: string
  time?: string
}

export interface HintItem {
  id: string
  title: string
  gameId: string
  story: string
}

export const SERIES_LABELS_EN: Record<SeriesId | 'all', string> = {
  all: 'All series',
  zork: 'Zork universe',
  planetfall: 'Planetfall',
  enchanter: 'Enchanter trilogy',
  standalone: 'Modern picks'
}

export const SERIES_LABELS: Record<SeriesId | 'all', string> = {
  all: '全部系列',
  zork: 'Zork 宇宙',
  planetfall: 'Planetfall',
  enchanter: 'Enchanter 三部曲',
  standalone: '现代佳作'
}

const ORIGINAL_GAMES: Game[] = [
  {
    id: 'zork1',
    title: 'Zork I: The Great Underground Empire',
    short: 'Zork I',
    year: 1980,
    author: 'Marc Blank · Dave Lebling',
    fmt: 'Z-machine',
    ver: 'Z3',
    series: 'zork',
    story: '/games/z-machine/zork/zork1-r119-s880429.z3',
    serial: 'Release 119 · 880429',
    cover: 'zork',
    glyph: '> TREASURE?',
    coverSub: 'THE GREAT UNDERGROUND EMPIRE',
    desc: '文字冒险的起点之一。从白色小屋后的邮箱出发，坠入大地下帝国寻找二十件失传珍宝。',
    descEn: 'The landmark of text adventures: from the mailbox outside a white house into the Great Underground Empire to recover twenty lost treasures.',
    tags: ['Infocom', '地下迷宫', '入门首选'],
    tagsEn: ['Infocom', 'Maze', 'Classic'],
    featured: true
  },
  {
    id: 'monkey',
    title: 'Counterfeit Monkey',
    short: 'Counterfeit Monkey',
    year: 2012,
    author: 'Emily Short',
    fmt: 'Glulx',
    ver: 'GLULX',
    series: 'standalone',
    story: '/games/glulxe/Counterfeit Monkey/CounterfeitMonkey-11.gblorb',
    serial: 'Release 11',
    cover: 'monkey',
    desc: '一把能删改单词字母的“字母枪”：改掉物体名称的字母，物体本身也随之改变。关于语言与身份的杰作。',
    descEn: 'A gun that removes letters from words: change a word\'s spelling and you change the object itself. A masterpiece about language and identity.',
    tags: ['文字解谜', 'Emily Short', 'Glulx'],
    tagsEn: ['Wordplay', 'Emily Short', 'Glulx'],
    featured: true
  },
  {
    id: 'anchorhead',
    title: 'Anchorhead',
    short: 'Anchorhead',
    year: 1998,
    author: 'Michael S. Gentry',
    fmt: 'Z-machine',
    ver: 'Z8',
    series: 'standalone',
    story: '/games/z-machine/anchorhead/anchor.z8',
    serial: 'Release 5 · 990206',
    cover: 'anchor',
    glyph: '† INVESTIGATE',
    coverSub: 'A GOTHIC HORROR',
    desc: '哥特式克苏鲁恐怖：陪丈夫去海滨小镇继承古宅，门后的黑暗远比想象更深。',
    descEn: 'Gothic Lovecraftian horror: accompany your husband to a seaside town to inherit an ancestral house — and discover what lies deeper behind its doors.',
    tags: ['克苏鲁', '恐怖', '重叙事'],
    tagsEn: ['Lovecraftian', 'Horror', 'Story-rich'],
    featured: true
  },
  {
    id: 'galatea',
    title: 'Galatea',
    short: 'Galatea',
    year: 2000,
    author: 'Emily Short',
    fmt: 'Z-machine',
    ver: 'Z8',
    series: 'standalone',
    story: '/games/z-machine/Galatea/Galatea.zblorb',
    serial: 'Release 3 · 040208',
    cover: 'galatea',
    glyph: 'SPEAK TO HER',
    coverSub: 'AN INTERACTIVE CONVERSATION',
    desc: '与皮格马利翁雕像展开对话。没有冗长迷宫，几乎全靠语言推进的亲密关系实验。',
    descEn: 'A conversation with Pygmalion\'s statue. No sprawling mazes — an experiment in intimacy driven almost entirely by language.',
    tags: ['对话系统', '心理', '短篇佳作'],
    tagsEn: ['Dialogue', 'Psychology', 'Short'],
    featured: true
  },
  {
    id: 'zork2',
    title: 'Zork II: The Wizard of Frobozz',
    short: 'Zork II',
    year: 1981,
    author: 'Marc Blank · Dave Lebling',
    fmt: 'Z-machine',
    ver: 'Z3',
    series: 'zork',
    story: '/games/z-machine/zork/zork2-r63-s860811.z3',
    serial: 'Release 63 · 860811',
    desc: '深入地下帝国，面对不怀好意的弗罗伯兹巫师与更多精巧机关。',
    descEn: 'Venture deeper into the Underground Empire and face the wayward Wizard of Frobozz and his ingenious traps.',
    tags: ['Infocom', '三部曲'],
    tagsEn: ['Infocom', 'Trilogy'],
    manual: undefined
  },
  {
    id: 'zork3',
    title: 'Zork III: The Dungeon Master',
    short: 'Zork III',
    year: 1982,
    author: 'Marc Blank · Dave Lebling',
    fmt: 'Z-machine',
    ver: 'Z5',
    series: 'zork',
    story: '/games/z-machine/zork/zork3.z5',
    serial: 'Release 17 · 840727',
    desc: '三部曲终章，走向地下城主的试炼。更阴暗、更哲学，也更考验判断。',
    descEn: 'The trilogy\'s finale: trials on the path to becoming the Dungeon Master — darker, more philosophical, and more demanding of judgment.',
    tags: ['Infocom', '三部曲'],
    tagsEn: ['Infocom', 'Trilogy'],
  },
  {
    id: 'zdungeon',
    title: 'Original Zork (Dungeon)',
    short: 'Dungeon',
    year: 1979,
    author: 'Tim Anderson · Marc Blank 等',
    authorEn: 'Tim Anderson · Marc Blank et al.',
    fmt: 'Z-machine',
    ver: 'Z5',
    series: 'zork',
    story: '/games/z-machine/zork/zdungeon.z5',
    serial: 'Z5 重编译 · 040826',
    desc: '1977–1979 年原版 Dungeon 的 Z5 重编译版本，大地下帝国最初的模样。',
    descEn: 'A Z5 recompilation of the original 1977–1979 mainframe Dungeon — the Great Underground Empire in its earliest form.',
    tags: ['考古', '原版'],
    tagsEn: ['Archival', 'Original'],
  },
  {
    id: 'zork0',
    title: 'Zork Zero: The Revenge of Megaboz',
    short: 'Zork Zero',
    year: 1988,
    author: 'Steve Meretzky',
    fmt: 'Z-machine',
    ver: 'Z6',
    series: 'zork',
    story: '/games/z-machine/zork/zork0-r393-s890714-graphics.zblorb',
    serial: 'Release 393 · 890714',
    manual: '/games/z-machine/zork/man/zork0.pdf',
    desc: 'Infocom 晚期图形化尝试（V6 图形 Z-machine）。浏览器端可尝试，复杂图形建议用 Frotz。',
    descEn: 'Infocom\'s late graphical experiment (V6 graphical Z-machine). Browser play is experimental; use Frotz locally for full graphics.',
    tags: ['图形版', 'Infocom'],
    tagsEn: ['Graphics', 'Infocom'],
    v6: true
  },
  {
    id: 'beyond',
    title: 'Beyond Zork',
    short: 'Beyond Zork',
    year: 1987,
    author: 'Brian Moriarty',
    fmt: 'Z-machine',
    ver: 'Z5',
    series: 'zork',
    story: '/games/z-machine/zork/beyondzork-r60-s880610.z5',
    serial: 'Release 60 · 880610',
    manual: '/games/z-machine/zork/man/beyondzo.pdf',
    desc: '布莱恩·莫里亚蒂笔下的前传史诗，带有轻度 RPG 属性与角色成长元素。',
    descEn: 'Brian Moriarty\'s prequel epic to Zork, with light RPG stats and character progression.',
    tags: ['Infocom', '外传'],
    tagsEn: ['Infocom', 'Prequel'],
  },
  {
    id: 'minizork',
    title: 'Mini Zork',
    short: 'Mini Zork',
    year: 1988,
    author: 'Infocom',
    fmt: 'Z-machine',
    ver: 'Z3',
    series: 'zork',
    story: '/games/z-machine/zork/minizork.z3',
    serial: 'Release 34 · 871124',
    desc: 'Zork I 前半段的精炼压缩版，当年作为传播媒介送给新玩家的入门小样。',
    descEn: 'A condensed version of the first half of Zork I, originally distributed as a sampler to introduce new players.',
    tags: ['短篇', '入门'],
    tagsEn: ['Short', 'Beginner'],
  },
  {
    id: 'minizork2',
    title: 'Mini Zork II',
    short: 'Mini Zork II',
    year: 2021,
    author: 'Infocom / 现代重编译',
    authorEn: 'Infocom (modern recompile)',
    fmt: 'Z-machine',
    ver: 'Z3',
    series: 'zork',
    story: '/games/z-machine/zork/minizork2.z3',
    serial: 'Release 15 · 210307',
    desc: 'Mini Zork II 的现代 Z3 编译版（2021 年串号），浓缩三部曲第二部的空间。',
    descEn: 'A modern Z3 recompilation of Mini Zork II (2021 serial), condensing the world of the second trilogy installment.',
    tags: ['重编译', '短篇'],
    tagsEn: ['Recompile', 'Short'],
  },
  {
    id: 'ztuu',
    title: 'Zork: The Undiscovered Underground',
    short: 'Undiscovered Underground',
    year: 1997,
    author: 'Marc Blank · Michael Berlyn',
    authorEn: 'Marc Blank · Michael Berlyn (programming by Gerry Kevin Wilson)',
    fmt: 'Z-machine',
    ver: 'Z5',
    series: 'zork',
    story: '/games/z-machine/zork/ztuu.z5',
    serial: 'Release 16 · 970828',
    desc: '由 Infocom 元老 Marc Blank 与 Michael Berlyn 编剧、Gerry Kevin Wilson 编程，Activision 于 1997 年免费发布的官方前传短篇。',
    descEn: 'Written by Infocom veterans Marc Blank and Michael Berlyn, programmed by Gerry Kevin Wilson, and released free by Activision in 1997.',
    tags: ['1997', '回归'],
    tagsEn: ['1997', 'Exploration'],
  },
  {
    id: 'zorkian',
    title: 'Zorkian Stories 1: G.U.E.',
    short: 'Zorkian Stories 1: G.U.E.',
    year: 2012,
    author: '社区致敬作品',
    authorEn: 'Community tribute work',
    fmt: 'Z-machine',
    ver: 'Z8',
    series: 'zork',
    story: '/games/z-machine/zork/ZorkianStories1-GUE.zblorb',
    serial: 'Release 1 · 121014',
    desc: '面向 Zork 宇宙的致敬同人作品，延续大地下帝国的地理与幽默感。',
    descEn: 'A fan-made tribute to the Zork universe, carrying on the geography and humor of the Great Underground Empire.',
    tags: ['同人', 'Blorb'],
    tagsEn: ['Tribute', 'Blorb'],
  },
  {
    id: 'planetfall',
    title: 'Planetfall',
    short: 'Planetfall',
    year: 1983,
    author: 'Steve Meretzky',
    fmt: 'Z-machine',
    ver: 'Z3',
    series: 'planetfall',
    story: '/games/z-machine/zork/planetfall.z3',
    serial: 'Release 39 · 880501',
    manual: '/games/z-machine/zork/man/planetfa.pdf',
    desc: '迫降神秘外星行星，与你忠诚的机器人伙伴 Floyd 一起解开文明遗迹之谜。',
    descEn: 'Crash-land on a mysterious alien world and unravel the mystery of a fallen civilization with your loyal robot companion, Floyd.',
    tags: ['科幻', 'Floyd'],
    tagsEn: ['Sci-fi', 'Floyd'],
  },
  {
    id: 'stationfall',
    title: 'Stationfall',
    short: 'Stationfall',
    year: 1987,
    author: 'Steve Meretzky',
    fmt: 'Z-machine',
    ver: 'Z3',
    series: 'planetfall',
    story: '/games/z-machine/zork/stationfall-r107-s870430.z3',
    serial: 'Release 107 · 870430',
    manual: '/games/z-machine/zork/man/stationf.pdf',
    desc: 'Planetfall 续作：一座本应荒芜的空间站，似乎还有“别人”在活动。',
    descEn: 'The sequel to Planetfall: a space station that should be deserted seems to hold someone — or something — else.',
    tags: ['科幻', '续作'],
    tagsEn: ['Sci-fi', 'Sequel'],
  },
  {
    id: 'enchanter',
    title: 'Enchanter',
    short: 'Enchanter',
    year: 1983,
    author: 'Marc Blank · Dave Lebling',
    fmt: 'Z-machine',
    ver: 'Z3',
    series: 'enchanter',
    story: '/games/z-machine/zork/enchanter-r29-s860820.z3',
    serial: 'Release 29 · 860820',
    manual: '/games/z-machine/zork/man/enchante.pdf',
    desc: '法师三部曲第一部：用咒语与魔法卷轴编织文字冒险。',
    descEn: 'The first of the Enchanter trilogy: weave spells and magic scrolls into a fantasy text adventure.',
    tags: ['魔法', '三部曲'],
    tagsEn: ['Magic', 'Trilogy'],
  },
  {
    id: 'sorcerer',
    title: 'Sorcerer',
    short: 'Sorcerer',
    year: 1984,
    author: 'Steve Meretzky',
    fmt: 'Z-machine',
    ver: 'Z3',
    series: 'enchanter',
    story: '/games/z-machine/zork/sorcerer-r18-s860904.z3',
    serial: 'Release 18 · 860904',
    manual: '/games/z-machine/zork/man/sorcerer.pdf',
    desc: '导师 Belboz 陷入危机，年轻法师必须在时间耗尽前找到解咒之法。',
    descEn: 'The Archmage Belboz is in peril; a young enchanter must find a counter-spell before time runs out.',
    tags: ['魔法', '三部曲'],
    tagsEn: ['Magic', 'Trilogy'],
  },
  {
    id: 'spellbreaker',
    title: 'Spellbreaker',
    short: 'Spellbreaker',
    year: 1985,
    author: 'Dave Lebling',
    fmt: 'Z-machine',
    ver: 'Z3',
    series: 'enchanter',
    story: '/games/z-machine/zork/spellbreaker-r87-s860904.z3',
    serial: 'Release 87 · 860904',
    manual: '/games/z-machine/zork/man/spellbre.pdf',
    desc: '魔法本身正在崩坏，连最简单的咒语都变得不可信任。三部曲黑暗终章。',
    descEn: 'Magic itself is unraveling and even the simplest spells cannot be trusted. The dark conclusion to the trilogy.',
    tags: ['魔法', '高难度'],
    tagsEn: ['Magic', 'Hardcore'],
  }
]

const ORIGINAL_META: Record<string, Partial<Game>> = {
  zork1: {
    license: 'Commercial', licenseKind: 'commercial', ifdb: 'https://ifdb.org/viewgame?id=0dbnusxunq7fw5ro',
    sourceUrl: 'https://eblong.com/infocom/',
    licenseNote: '游戏故事文件版权归 Infocom / Microsoft 所有。注意：微软于 2025-11-20 仅将 ZIL 源代码以 MIT 开源，不自动覆盖商业编译文件与商标（详见授权页说明）。',
    licenseNoteEn: 'Story file © Infocom / Microsoft. Note: Microsoft open-sourced the ZIL source code under MIT on 2025-11-20; this does not automatically license compiled binaries or trademarks (see Legal page).'
  },
  zork2: {
    license: 'Commercial', licenseKind: 'commercial', ifdb: 'https://ifdb.org/viewgame?id=yzzm4puxyjakk8c4',
    sourceUrl: 'https://eblong.com/infocom/',
    licenseNote: '版权归 Infocom / Microsoft 所有。ZIL 源代码已于 2025-11 以 MIT 开源，商业编译故事文件与商标仍保留专有权利。',
    licenseNoteEn: '© Infocom / Microsoft. ZIL source code released under MIT in Nov 2025; compiled story files and trademarks remain proprietary.'
  },
  zork3: {
    license: 'Commercial', licenseKind: 'commercial', ifdb: 'https://ifdb.org/viewgame?id=vrsot1zgy1wfcdru',
    sourceUrl: 'https://eblong.com/infocom/',
    licenseNote: '版权归 Infocom / Microsoft 所有。ZIL 源代码已于 2025-11 以 MIT 开源，商业编译故事文件与商标仍保留专有权利。',
    licenseNoteEn: '© Infocom / Microsoft. ZIL source code released under MIT in Nov 2025; compiled story files and trademarks remain proprietary.'
  },
  zdungeon: {
    license: 'Non-commercial freeware', licenseKind: 'freeware', ifdb: 'https://ifdb.org/viewgame?id=4gxk83ja4twckm6j',
    sourceUrl: 'https://www.ifwiki.org/Dungeon',
    licenseNote: '1977–1979 大型机原版 Dungeon 按传统允许非商业自由使用、禁止商业使用（本站为 Z5 重编译版本）。',
    licenseNoteEn: 'Original 1977–1979 mainframe Dungeon is traditionally free for non-commercial use and prohibited for commercial use (hosting a Z5 recompilation).'
  },
  zork0: {
    license: 'Commercial', licenseKind: 'commercial', ifdb: 'https://ifdb.org/viewgame?id=17coplfu323xif76', sourceUrl: 'https://eblong.com/infocom/'
  },
  beyond: {
    license: 'Commercial', licenseKind: 'commercial', ifdb: 'https://ifdb.org/viewgame?id=9h6o1charof548ii', sourceUrl: 'https://eblong.com/infocom/'
  },
  minizork: {
    license: 'Promo freeware', licenseKind: 'freeware',
    licenseNote: 'Infocom 官方发行的免费压缩试玩版（Sampler），底层游戏版权仍归原权利人所有。',
    licenseNoteEn: 'Official free sampler edition condensed by Infocom; underlying game copyright remains with its owner.'
  },
  minizork2: {
    license: 'Unspecified', licenseKind: 'commercial', sourceUrl: 'https://www.ifwiki.org/Mini_Zork',
    licenseNote: '2021 年社区重编译版本，未单独声明开放授权；底层 Infocom 内容版权归原权利人所有。适用侵权下架机制。',
    licenseNoteEn: '2021 community recompilation without a separate open license; underlying Infocom content remains proprietary. Subject to takedown.'
  },
  ztuu: {
    license: 'Freeware', licenseKind: 'freeware', ifdb: 'https://ifdb.org/viewgame?id=40hswtkhap88gzvn',
    sourceUrl: 'https://www.ifwiki.org/Zork:_The_Undiscovered_Underground',
    licenseNote: '1997 年 Activision 为宣传《Zork: Grand Inquisitor》官方免费发布的游戏（IFWiki / MobyGames 标注 Freeware），版权归原权利人所有。',
    licenseNoteEn: 'Released free by Activision in 1997 as a promotional prequel (listed Freeware on IFWiki/MobyGames); copyright remains with the rights holder.'
  },
  zorkian: {
    license: 'Unspecified', licenseKind: 'commercial',
    licenseNote: '社区同人致敬作品，作者许可条款未明确声明。非商业收藏展示，权利人提出异议即予下架。',
    licenseNoteEn: 'Community fan tribute; license terms are not explicitly stated. Shown non-commercially and removed upon rights-holder request.'
  },
  planetfall: {
    license: 'Commercial', licenseKind: 'commercial', ifdb: 'https://ifdb.org/viewgame?id=xe6kb3cuqwie2q38', sourceUrl: 'https://eblong.com/infocom/'
  },
  stationfall: {
    license: 'Commercial', licenseKind: 'commercial', ifdb: 'https://ifdb.org/viewgame?id=9nlbhqnlyb169uge', sourceUrl: 'https://eblong.com/infocom/'
  },
  enchanter: {
    license: 'Commercial', licenseKind: 'commercial', ifdb: 'https://ifdb.org/viewgame?id=vu4xhul3abknifcr', sourceUrl: 'https://eblong.com/infocom/'
  },
  sorcerer: {
    license: 'Commercial', licenseKind: 'commercial', ifdb: 'https://ifdb.org/viewgame?id=lidg5nx9ig0bwk55', sourceUrl: 'https://eblong.com/infocom/'
  },
  spellbreaker: {
    license: 'Commercial', licenseKind: 'commercial', ifdb: 'https://ifdb.org/viewgame?id=wqsmrahzozosu3r', sourceUrl: 'https://eblong.com/infocom/'
  },
  monkey: {
    license: 'CC BY-SA 4.0', licenseKind: 'cc', ifdb: 'https://ifdb.org/viewgame?id=aearuuxv83plclpl',
    sourceUrl: 'https://www.ifwiki.org/Counterfeit_Monkey',
    licenseNote: '原作者 Emily Short 采用 Creative Commons Attribution-ShareAlike 4.0 许可。本站分发未经修改的原始游戏文件并署名作者。',
    licenseNoteEn: 'Released by Emily Short under Creative Commons Attribution-ShareAlike 4.0. Hosted here unmodified with attribution.'
  },
  galatea: {
    license: 'CC BY-NC-ND 3.0', licenseKind: 'cc', ifdb: 'https://ifdb.org/viewgame?id=urxrv27t7qtu52lb',
    sourceUrl: 'https://www.ifwiki.org/Galatea',
    licenseNote: 'IFDB 标注为 Freeware；维基资料记载其源码/发布许可为 CC BY-NC-ND 3.0 US（非商业、禁止演绎修改）。本站非商业且原样未修改分发。',
    licenseNoteEn: 'Listed Freeware on IFDB; Wikipedia records CC BY-NC-ND 3.0 US (non-commercial, no derivatives). Hosted unmodified and non-commercially here.'
  },
  anchorhead: {
    license: 'Freeware', licenseKind: 'freeware', ifdb: 'https://ifdb.org/viewgame?id=op0uw1gn1tjqmjt7',
    sourceUrl: 'https://www.ifwiki.org/Anchorhead',
    licenseNote: '本站托管的是 1999 年免费发布的原始 Z-code 版（IFDB 标注 Freeware），与 2018 年另行发售的商业彩绘重制版无关。',
    licenseNoteEn: 'Hosts the original 1999 free Z-code release (Freeware on IFDB), unrelated to the separate commercial 2018 illustrated remake.'
  }
}

const ENRICHED_ORIGINAL = ORIGINAL_GAMES.map((g) => ({ ...g, ...(ORIGINAL_META[g.id] || {}) }))

// 排列顺序：前 4 部精选 → 新增现代必玩头部 → 其余 Infocom/Zork 经典 → 其余扩充佳作
const LEAD_ORIGINAL_IDS = new Set(['zork1', 'monkey', 'anchorhead', 'galatea'])
const TOP_NEW_IDS = new Set([
  'spiderweb', 'lostpig', 'photopia', 'impossiblebottle', 'wizardsniffer', 'gostak', 'eatme', 'curses',
  'superluminal', 'suvehnux', 'coloratura', 'violet', 'dreamhold', 'slouching', 'vespers', 'allroads',
  'savoirfaire', 'shade', 'sofar', 'cragnemanor', 'bluelacuna', 'makeitgood', 'aisle', 'nine05'
])
const leadOriginal = ENRICHED_ORIGINAL.filter((g) => LEAD_ORIGINAL_IDS.has(g.id))
const restOriginal = ENRICHED_ORIGINAL.filter((g) => !LEAD_ORIGINAL_IDS.has(g.id))
const topExtra = EXTRA_GAMES.filter((g) => TOP_NEW_IDS.has(g.id))
const restExtra = EXTRA_GAMES.filter((g) => !TOP_NEW_IDS.has(g.id))

export const GAMES: Game[] = [...leadOriginal, ...topExtra, ...restOriginal, ...restExtra]

export const HINTS: HintItem[] = [
  { id: 'zork1inv', title: 'InvisiClues — Zork I', gameId: 'zork1', story: '/games/z-machine/zork/Invisiclues/zork1inv.z5' },
  { id: 'zork2inv', title: 'InvisiClues — Zork II', gameId: 'zork2', story: '/games/z-machine/zork/Invisiclues/zork2inv.z5' },
  { id: 'zork3inv', title: 'InvisiClues — Zork III', gameId: 'zork3', story: '/games/z-machine/zork/Invisiclues/zork3inv.z5' },
  { id: 'ztuuinv', title: 'InvisiClues — The Undiscovered Underground', gameId: 'ztuu', story: '/games/z-machine/zork/Invisiclues/ztuuinv.z5' },
  { id: 'planetinv', title: 'InvisiClues — Planetfall', gameId: 'planetfall', story: '/games/z-machine/zork/Invisiclues/planetinv.z5' },
  { id: 'stationinv', title: 'InvisiClues — Stationfall', gameId: 'stationfall', story: '/games/z-machine/zork/Invisiclues/stationinv.z5' },
  { id: 'enchaninv', title: 'InvisiClues — Enchanter', gameId: 'enchanter', story: '/games/z-machine/zork/Invisiclues/enchaninv.z5' },
  { id: 'sorcinv', title: 'InvisiClues — Sorcerer', gameId: 'sorcerer', story: '/games/z-machine/zork/Invisiclues/sorcinv.z5' },
  { id: 'spellbinv', title: 'InvisiClues — Spellbreaker', gameId: 'spellbreaker', story: '/games/z-machine/zork/Invisiclues/spellbinv.z5' }
]

export const INFICOM_MANUALS = [
  { title: 'Zork Zero — Manual', game: 'Zork Zero', url: '/games/z-machine/zork/man/zork0.pdf' },
  { title: 'Beyond Zork — Manual', game: 'Beyond Zork', url: '/games/z-machine/zork/man/beyondzo.pdf' },
  { title: 'Planetfall — Manual', game: 'Planetfall', url: '/games/z-machine/zork/man/planetfa.pdf' },
  { title: 'Stationfall — Manual', game: 'Stationfall', url: '/games/z-machine/zork/man/stationf.pdf' },
  { title: 'Enchanter — Manual', game: 'Enchanter', url: '/games/z-machine/zork/man/enchante.pdf' },
  { title: 'Sorcerer — Manual', game: 'Sorcerer', url: '/games/z-machine/zork/man/sorcerer.pdf' },
  { title: 'Spellbreaker — Manual', game: 'Spellbreaker', url: '/games/z-machine/zork/man/spellbre.pdf' }
]

export function findGame(id: string | null | undefined): Game | undefined {
  return GAMES.find((g) => g.id === id)
}

export function findHintByGame(id: string | null | undefined): HintItem | undefined {
  return HINTS.find((h) => h.gameId === id)
}

