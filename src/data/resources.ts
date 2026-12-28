import rawLinks from './readme-links.json'

export interface LinkItem {
  label: string
  url: string
}

export const LINK_GROUPS = rawLinks as Record<string, LinkItem[]>

export const RESOURCE_SECTIONS: { title: string; subtitle: string; keys: string[] }[] = [
  {
    title: '社区与数据库',
    subtitle: '找游戏、看评论、参加年度竞赛与社区讨论的第一站',
    keys: ['Useful links']
  },
  {
    title: '游玩指南与推荐书单',
    subtitle: '第一次玩 IF、或者不知道下一部玩什么时的路线图',
    keys: ['Guides', 'Games']
  },
  {
    title: '理论与超文本文章',
    subtitle: '迷宫隐喻、非线性叙事、选择式游戏模式与交互叙事批评',
    keys: ['Other links and articles']
  }
]

export const ROGUELIKE_ITEMS: LinkItem[] = [
  ...LINK_GROUPS['Non-IF but console game (mostly roguelike)'],
  ...LINK_GROUPS['Possibly non-terminal but with similiar style']
]

export const AUTHORING_ITEMS: LinkItem[] = LINK_GROUPS['Authoring']
export const TOOL_LINKS: LinkItem[] = LINK_GROUPS['Tools'] || []

export function cleanLabel(label: string): string {
  const map: Record<string, string> = {
    'SPAG magzine': 'SPAG magazine',
    'If Archive': 'IF Archive',
    'Course of War': 'Curse of War',
    'notes': 'Game of Video Game Objects — essay',
    'The Game of Video Game Objec': 'Game of Video Game Objects'
  }
  if (map[label]) return map[label]
  return label
}
