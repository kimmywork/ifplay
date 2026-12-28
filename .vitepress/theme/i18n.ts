import { computed } from 'vue'
import { useData, withBase } from 'vitepress'

/**
 * VitePress 原生多语言辅助：
 * - 根语言 root：中文（/）
 * - 语言 en：英文（/en/）
 * lp() 仅用于站内页面路由（自动加语言前缀）；静态资源（游戏文件、PDF、解释器、地图工具）请用 withBase()。
 */
export function useLocale() {
  const { localeIndex } = useData()
  const isEn = computed(() => localeIndex.value === 'en')
  const prefix = computed(() => (isEn.value ? '/en' : ''))

  function lp(path: string): string {
    if (!path) return withBase(prefix.value || '/')
    // 外部链接原样返回
    if (/^(https?:)?\/\//i.test(path)) return path
    // 静态资源目录不做语言前缀
    if (/^\/(docs|tools|interpreter)\//.test(path)) return withBase(path)
    // 游戏 story file / 说明书等带扩展名的静态文件不加前缀
    if (/^\/games\/.+\.[a-z0-9]{2,6}(\?|#|$)/i.test(path)) return withBase(path)
    const p = path.startsWith('/') ? path : `/${path}`
    return withBase(`${prefix.value}${p}` || '/')
  }

  function pick<T>(zh: T, en: T): T {
    return isEn.value ? en : zh
  }

  return { isEn, prefix, lp, pick }
}
