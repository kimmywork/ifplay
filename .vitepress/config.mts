import { defineConfig } from 'vitepress'
import { fileURLToPath } from 'node:url'
import { applyOgImage, buildOgHead, finalizeOgAssets } from './og.ts'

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
  themeConfig: {
    logo: '/favicon.svg',
    siteTitle: 'IFplay',
    search: {
      provider: 'local'
    },
    outline: {
      level: [2, 3]
    },
    socialLinks: [{ icon: 'github', link: 'https://github.com/kimmywork/ifplay' }],
    externalLinkIcon: true
  },
  locales: {
    root: {
      label: '简体中文',
      lang: 'zh-CN',
      description: "Kimmy's IF Collection — 交互式小说、文字冒险、创作手册与叙事笔记的私人藏书室。",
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
                { text: '角色问卷：Gotham 与普鲁斯特', link: '/notes/character-questionnaire.html' },
                { text: '超文本结构模式', link: '/notes/patterns-of-hypertext.html' },
                { text: '普罗普叙事结构', link: '/notes/propp-narrative-structure.html' },
                { text: 'IF 游玩入门速查卡', link: '/notes/getting-started.html' }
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
        outline: { level: [2, 3], label: '本页目录' },
        footer: {
          message: 'Words into worlds. · Built with VitePress · Interpreter by Parchment',
          copyright: "© Kimmy · IFplay — Kimmy's IF Collection"
        },
        docFooter: { prev: '上一篇', next: '下一篇' },
        darkModeSwitchLabel: '外观',
        lightModeSwitchTitle: '切换到暖纸手稿模式',
        darkModeSwitchTitle: '切换到深夜终端模式',
        sidebarMenuLabel: '目录',
        returnToTopLabel: '回到顶部',
        langMenuLabel: '切换语言'
      }
    },
    en: {
      label: 'English',
      lang: 'en-US',
      description: "Kimmy's IF Collection — interactive fiction archive, story files playable in the browser, authoring manuals and narrative notes.",
      markdown: {
        container: {
          tipLabel: 'Tip',
          warningLabel: 'Warning',
          dangerLabel: 'Danger',
          infoLabel: 'Info',
          detailsLabel: 'Details'
        }
      },
      themeConfig: {
        nav: [
          { text: 'Home', link: '/en/' },
          { text: 'Games', link: '/en/games/' },
          { text: 'Play', link: '/en/play/' },
          { text: 'Notes', link: '/en/notes/' },
          { text: 'Guides', link: '/en/guides/' },
          { text: 'Resources', link: '/en/resources/' }
        ],
        sidebar: {
          '/en/notes/': [
            {
              text: 'Field Notes',
              items: [
                { text: "Character Questionnaire — Gotham", link: '/en/notes/character-questionnaire.html' },
                { text: 'Patterns of Hypertext', link: '/en/notes/patterns-of-hypertext.html' },
                { text: "Vladimir Propp's Structure", link: '/en/notes/propp-narrative-structure.html' },
                { text: 'Getting Started to Play IF', link: '/en/notes/getting-started.html' }
              ]
            },
            {
              text: 'Explore more',
              items: [
                { text: '← All notes', link: '/en/notes/' },
                { text: 'Game library', link: '/en/games/' },
                { text: 'Authoring guides', link: '/en/guides/' }
              ]
            }
          ]
        },
        outline: { level: [2, 3], label: 'On this page' },
        footer: {
          message: 'Words into worlds. · Built with VitePress · Interpreter by Parchment',
          copyright: "© Kimmy · IFplay — Kimmy's IF Collection"
        },
        docFooter: { prev: 'Previous', next: 'Next' },
        darkModeSwitchLabel: 'Appearance',
        lightModeSwitchTitle: 'Switch to warm paper theme',
        darkModeSwitchTitle: 'Switch to midnight terminal theme',
        sidebarMenuLabel: 'Contents',
        returnToTopLabel: 'Back to top',
        langMenuLabel: 'Language'
      }
    }
  },
  async transformPageData(pageData, context) {
    await applyOgImage(pageData, context)
  },
  transformHead(ctx) {
    return buildOgHead(ctx)
  },
  buildEnd(siteConfig) {
    finalizeOgAssets(siteConfig)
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
