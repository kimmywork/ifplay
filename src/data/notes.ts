export interface NoteItem {
  slug: string
  path: string
  date: string
  title: string
  category: string
  tags: string[]
  excerpt: string
  read: string
}

export const NOTES: NoteItem[] = [
  {
    slug: 'character-questionnaire',
    path: '/notes/character-questionnaire.html',
    date: '2025-10-09',
    title: "Character Questionnaire — Gotham Writers' Workshop",
    category: 'guide',
    tags: ['character design', 'guide', 'reference', 'authoring'],
    excerpt: '来自 Gotham Writers’ Workshop 与普鲁斯特问卷的两组角色提问清单，用来为角色建立比设定表更具体的血肉。',
    read: '6 min'
  },
  {
    slug: 'patterns-of-hypertext',
    path: '/notes/patterns-of-hypertext.html',
    date: '2025-07-22',
    title: 'Notes: Patterns of Hypertext',
    category: 'notes',
    tags: ['patterns', 'hypertext', 'notes', 'structuralism'],
    excerpt: 'Mark Bernstein 的超文本模式词汇：Cycle、MirrorWorld、Tangle、Sieve、Montage、Split/Join……描述非线性结构的语言。',
    read: '5 min'
  },
  {
    slug: 'propp-narrative-structure',
    path: '/notes/propp-narrative-structure.html',
    date: '2025-07-21',
    title: "Notes: Vladimir Propp's Narrative Structure",
    category: 'notes',
    tags: ['narration', 'theory', 'notes', 'structuralism'],
    excerpt: '普罗普《民间故事形态学》的 31 个叙事功能与 7 种角色行动范围，以及组合顺序与聚合结构的区别。',
    read: '8 min'
  },
  {
    slug: 'getting-started',
    path: '/notes/getting-started.html',
    date: '2025-06-28',
    title: 'Getting started to play Interactive Fictions!',
    category: 'guide',
    tags: ['getting started', 'guide'],
    excerpt: 'The People’s Republic of Interactive Fiction 制作的游玩速查卡：第一次面对闪烁光标时，该怎么向一个故事说话？',
    read: '2 min'
  }
]
