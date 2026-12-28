import { defineConfig } from 'vitepress'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  title: 'IFplay',
  titleTemplate: ':title · IFplay',
  description: "Kimmy's IF Collection — 交互式小说、文字冒险、创作手册与叙事笔记的私人藏书室。",
  lang: 'zh-CN',
  base: '/',
  srcDir: 'src',
  outDir: '.vitepress/dist',
  cacheDir: '.vitepress/cache',
  cleanUrls: false,
  appearance: 'dark',
  lastUpdated: false,
  sitemap: {
    hostname: 'https://if.kimmy.fun'
  },
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    ['link', { rel: 'alternate icon', href: '/favicon.ico' }],
    ['meta', { name: 'theme-color', content: '#0d120f' }],
    [
      'link',
      {
        rel: 'stylesheet',
        href: 'https://miaoda.feishu.cn/fonts/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Noto+Sans+SC:wght@400;500;600;700&family=Noto+Serif+SC:wght@500;600;700;900&display=swap'
      }
    ]
  ],
  markdown: {
    container: {
      tipLabel: '提示',
      warningLabel: '注意',
      dangerLabel: '警告',
      infoLabel: '说明',
      detailsLabel: '详情'
    }
  },
  themeConfig: {
    logo: '/favicon.svg',
    siteTitle: 'IFplay',
    nav: [
      { text: '首页', link: '/' },
      { text: '游戏库', link: '/games/' },
      { text: '游玩室', link: '/play/' },
      { text: '笔记', link: '/notes/' },
      { text: '手册', link: '/guides/' },
      { text: '资源与工具', link: '/resources/' }
    ],
    sidebar: {
      '/notes/': [
        {
          text: '笔记目录',
          items: [
            { text: "Vladimir Propp's Narrative Structure", link: '/notes/propp-narrative-structure.html' },
            { text: 'Patterns of Hypertext', link: '/notes/patterns-of-hypertext.html' },
            { text: "Character Questionnaire — Gotham", link: '/notes/character-questionnaire.html' },
            { text: 'Getting Started to Play IF', link: '/notes/getting-started.html' }
          ]
        },
        {
          text: '更多探索',
          items: [
            { text: '← 全部笔记', link: '/notes/' },
            { text: '游戏库', link: '/games/' },
            { text: '创作手册', link: '/guides/' }
          ]
        }
      ]
    },
    search: {
      provider: 'local'
    },
    outline: {
      level: [2, 3],
      label: '本页目录'
    },
    socialLinks: [{ icon: 'github', link: 'https://github.com/kimmywork/ifplay' }],
    footer: {
      message: 'Words into worlds. · Built with VitePress · Interpreter by Parchment',
      copyright: "© Kimmy · IFplay — Kimmy's IF Collection"
    },
    docFooter: {
      prev: '上一篇',
      next: '下一篇'
    },
    darkModeSwitchLabel: '外观',
    lightModeSwitchTitle: '切换到暖纸手稿模式',
    darkModeSwitchTitle: '切换到深夜终端模式',
    sidebarMenuLabel: '目录',
    returnToTopLabel: '回到顶部',
    externalLinkIcon: true
  },
  vite: {
    publicDir: fileURLToPath(new URL('../public', import.meta.url)),
    resolve: {
      alias: {
        '@data': fileURLToPath(new URL('../src/data', import.meta.url))
      }
    }
  }
})
