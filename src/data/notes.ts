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

const META = [
  { slug: 'character-questionnaire', date: '2025-10-09', category: 'guide', tags: ['character design', 'guide', 'reference', 'authoring'] },
  { slug: 'patterns-of-hypertext', date: '2025-07-22', category: 'notes', tags: ['patterns', 'hypertext', 'notes', 'structuralism'] },
  { slug: 'propp-narrative-structure', date: '2025-07-21', category: 'notes', tags: ['narration', 'theory', 'notes', 'structuralism'] },
  { slug: 'getting-started', date: '2025-06-28', category: 'guide', tags: ['getting started', 'guide'] }
]

const ZH_TEXT: Record<string, { title: string; excerpt: string; read: string }> = {
  'character-questionnaire': {
    title: '角色问卷 —— Gotham Writers’ Workshop 与普鲁斯特',
    excerpt: 'Gotham Writers’ Workshop 与普鲁斯特问卷的两组角色提问清单中文版：用具体而意外的问题，为角色建立比设定表更真实的血肉。',
    read: '约 6 分钟'
  },
  'patterns-of-hypertext': {
    title: '阅读笔记：超文本结构模式（Patterns of Hypertext）',
    excerpt: 'Mark Bernstein 超文本模式词汇的中文导读：Cycle、MirrorWorld、Tangle、Sieve、Montage、Split/Join……描述非线性结构的语言。',
    read: '约 5 分钟'
  },
  'propp-narrative-structure': {
    title: '阅读笔记：普罗普的叙事结构（31 个叙事功能）',
    excerpt: '普罗普《民间故事形态学》的 31 个叙事功能与 7 种角色行动范围中文整理，以及组合顺序（syntagmatic）与聚合结构（paradigmatic）之分。',
    read: '约 8 分钟'
  },
  'getting-started': {
    title: '如何开始玩交互式小说（IF）！',
    excerpt: 'The People’s Republic of Interactive Fiction 制作的游玩速查卡与中文导读：第一次面对闪烁光标时，该怎么向一个故事说话？',
    read: '约 2 分钟'
  }
}

const EN_TEXT: Record<string, { title: string; excerpt: string; read: string }> = {
  'character-questionnaire': {
    title: "Character Questionnaire — Gotham Writers' Workshop",
    excerpt: 'Question lists from Gotham Writers’ Workshop and the Proust Questionnaire — concrete, unexpected prompts to give characters more flesh than a profile sheet.',
    read: '6 min'
  },
  'patterns-of-hypertext': {
    title: 'Notes: Patterns of Hypertext',
    excerpt: 'Mark Bernstein’s vocabulary of hypertext structures: Cycle, MirrorWorld, Tangle, Sieve, Montage, Split/Join — ways to describe non-linear form.',
    read: '5 min'
  },
  'propp-narrative-structure': {
    title: "Notes: Vladimir Propp's Narrative Structure",
    excerpt: 'Propp’s 31 narrative functions and seven spheres of action from the Morphology of the Folktale, plus syntagmatic vs. paradigmatic structure.',
    read: '8 min'
  },
  'getting-started': {
    title: 'Getting started to play Interactive Fictions!',
    excerpt: 'The People’s Republic of Interactive Fiction cheat sheet for first-time IF players: how do you talk to a story behind a blinking cursor?',
    read: '2 min'
  }
}

export const NOTES_ZH: NoteItem[] = META.map((m) => ({
  ...m,
  path: `/notes/${m.slug}.html`,
  ...ZH_TEXT[m.slug]
}))

export const NOTES_EN: NoteItem[] = META.map((m) => ({
  ...m,
  path: `/en/notes/${m.slug}.html`,
  ...EN_TEXT[m.slug]
}))

/** 向后兼容：默认导出中文版列表 */
export const NOTES = NOTES_ZH

export function getNotes(isEn: boolean): NoteItem[] {
  return isEn ? NOTES_EN : NOTES_ZH
}
