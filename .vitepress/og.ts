import { cpSync, existsSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { addOgImage } from 'vitepress-plugin-og'
import type { PageData } from 'vitepress'

const DOMAIN = 'https://if.kimmy.fun'
const OG_OUT_DIR = 'og'
const OG_TEMPLATE = fileURLToPath(new URL('./og-template.svg', import.meta.url))

// 插件的断行正则按空格切分，中英文混排容易吞字；
// 这里先按视觉宽度（CJK≈1、拉丁字母≈0.52）显式排成带 \n 的 3 行以内标题传给插件，
// 调用后再还原 pageData.frontmatter.title，避免影响正文 H1。
function visualUnits(text: string): number {
  let sum = 0
  for (const ch of text) {
    if (/[\u2e80-\u9fff\uff00-\uffef\u3000-\u303f]/.test(ch)) sum += 1
    else if (/[A-Z]/.test(ch)) sum += 0.58
    else sum += 0.5
  }
  return sum
}

export function wrapOgTitle(title: string, maxUnits = 19.5, maxLines = 3): string {
  const clean = title.trim().replace(/\s+/g, ' ')
  // 按英文单词（保留缩写撇号）或单个中文字符/标点切 token，避免单词被拦腰截断
  const tokens = clean.match(/[\p{Script=Latin}0-9]+(?:['’][\p{Script=Latin}0-9]+)*|\s+|[^\s]/gu) || [clean]
  const lines: string[] = []
  let current = ''
  let i = 0

  while (i < tokens.length && lines.length < maxLines) {
    const t = tokens[i]
    if (/^\s+$/.test(t)) {
      if (current && !current.endsWith(' ')) current += ' '
      i++
      continue
    }
    // 单个 token 本身超长时按字符切片
    if (!current && visualUnits(t) > maxUnits) {
      let piece = ''
      for (const ch of t) {
        if (visualUnits(piece + ch) > maxUnits) break
        piece += ch
      }
      tokens.splice(i, 1, t.slice(piece.length))
      current = piece
      lines.push(current)
      current = ''
      continue
    }
    const candidate = current ? current + t : t
    if (visualUnits(candidate) <= maxUnits) {
      current = candidate
      i++
    } else {
      if (current.trim()) lines.push(current.trim())
      current = ''
    }
  }

  if (lines.length === maxLines && i < tokens.length) {
    // 仍有剩余内容时尝试并入最后一行（不超过安全像素宽度则并入，否则加省略号）
    const rest = tokens.slice(i).join('').trim()
    if (visualUnits(lines[maxLines - 1] + ' ' + rest) <= maxUnits + 2.5) {
      lines[maxLines - 1] = (lines[maxLines - 1] + ' ' + rest).trim()
    } else {
      lines[maxLines - 1] = lines[maxLines - 1].replace(/[，、：;:\s]+$/, '') + '…'
    }
  } else if (current.trim()) {
    lines.push(current.trim())
  }

  return lines.filter(Boolean).slice(0, maxLines).join('\n')
}

export function buildOgHead(ctx: any): any[] {
  const pageData = ctx.pageData || {}
  const rp = pageData.relativePath || ''
  const isEn = (pageData.lang || '').startsWith('en') || rp.startsWith('en/')
  const rawTitle = String(pageData.frontmatter?.title || pageData.title || 'IFplay')
  const desc = ctx.description || pageData.description || ''
  const outPage = String(ctx.page || rp).replace(/(^|\/)index\.(md|html)$/, '$1').replace(/\.md$/, '.html')
  const url = `${DOMAIN}/${outPage}`
  const head: any[] = [
    ['meta', { property: 'og:title', content: rawTitle }],
    ['meta', { property: 'og:description', content: desc }],
    ['meta', { property: 'og:url', content: url }],
    ['meta', { property: 'og:site_name', content: 'IFplay' }],
    ['meta', { property: 'og:type', content: /(^|\/)notes\/[^/]+\.md$/.test(pageData.filePath || '') ? 'article' : 'website' }],
    ['meta', { property: 'og:locale', content: isEn ? 'en_US' : 'zh_CN' }],
    ['meta', { property: 'og:locale:alternate', content: isEn ? 'zh_CN' : 'en_US' }]
  ]
  return head
}

export async function applyOgImage(pageData: PageData, context: any): Promise<void> {
  if (pageData.filePath === '404.md') return
  const rawTitle = pageData.frontmatter.title || pageData.title || 'IFplay'
  const hadFrontmatterTitle = Object.prototype.hasOwnProperty.call(pageData.frontmatter, 'title')
  const prevFrontmatterTitle = pageData.frontmatter.title
  try {
    pageData.frontmatter.title = wrapOgTitle(String(rawTitle))
    await addOgImage(pageData, context, {
      domain: DOMAIN,
      outDir: OG_OUT_DIR,
      ogTemplate: OG_TEMPLATE,
      maxTitleSizePerLine: 40
    })
  } finally {
    if (hadFrontmatterTitle) pageData.frontmatter.title = prevFrontmatterTitle
    else delete pageData.frontmatter.title
  }
}

// 插件写死输出到 <srcDir>/public/og，而我们站点的 publicDir 在根目录 public/。
// buildEnd 在 VitePress 渲染和静态拷贝之后执行，此时把图片复制进 dist/og 并清理临时目录即可。
export function finalizeOgAssets(siteConfig: any): void {
  const tmpOgDir = join(siteConfig.srcDir, 'public', OG_OUT_DIR)
  const destOgDir = join(siteConfig.outDir, OG_OUT_DIR)
  if (existsSync(tmpOgDir)) {
    rmSync(destOgDir, { recursive: true, force: true })
    cpSync(tmpOgDir, destOgDir, { recursive: true })
  }
  rmSync(join(siteConfig.srcDir, 'public'), { recursive: true, force: true })
}
