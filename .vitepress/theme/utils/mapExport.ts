import {
  DIR_META, ROOM_H, ROOM_W, computeVisualEdges, normalizeDir, wrapRoomName,
  type DirCode, type MapDoc, type MapRoom
} from './mapModel.ts'

function esc(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

export interface BuiltSvg {
  svg: string
  width: number
  height: number
  pixelWidth: number
  pixelHeight: number
}

/** Build a self-contained standalone SVG of all rooms & connections on the current layer. */
export function buildMapSvg(doc: MapDoc, layer = doc.viewLayer, dark = false): BuiltSvg {
  const rooms = doc.rooms.filter((r) => r.z === layer)
  const edges = computeVisualEdges(doc.rooms, layer)

  const palette = dark
    ? {
        bg: '#0d120f', grid: '#18221b', surface: '#151e18', border: '#33453a', text: '#e8ede7',
        muted: '#8e9d92', line: '#8ea896', arrow: '#8ea896', brand: '#8be3a8', amber: '#e6b86e', badge: '#111813'
      }
    : {
        bg: '#f2eee5', grid: '#e4decf', surface: '#faf8f2', border: '#c4beb0', text: '#1d2b23',
        muted: '#68776d', line: '#7c8b80', arrow: '#7c8b80', brand: '#1e6b45', amber: '#9a5e1b', badge: '#faf8f2'
      }

  let minX = -220
  let maxX = 220
  let minY = -140
  let maxY = 140
  for (const r of rooms) {
    minX = Math.min(minX, r.x - ROOM_W / 2 - 50)
    maxX = Math.max(maxX, r.x + ROOM_W / 2 + 50)
    minY = Math.min(minY, r.y - ROOM_H / 2 - 50)
    maxY = Math.max(maxY, r.y + ROOM_H / 2 + 50)
  }
  for (const e of edges) {
    minX = Math.min(minX, e.midX - 60)
    maxX = Math.max(maxX, e.midX + 60)
  }
  // Reserve a header band for the map title.
  const headerBand = 64
  minY -= headerBand
  minX -= 40
  maxX += 40
  maxY += 40

  const width = Math.max(420, Math.round(maxX - minX))
  const height = Math.max(280, Math.round(maxY - minY))
  const pixelWidth = width * 2
  const pixelHeight = height * 2
  const uid = 'mexp'
  const font = `Noto Sans SC, Microsoft YaHei, PingFang SC, system-ui, Arial, sans-serif`
  const mono = `Consolas, SFMono-Regular, monospace`

  const parts: string[] = []
  parts.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${pixelWidth}" height="${pixelHeight}" viewBox="${minX} ${minY} ${width} ${height}">`)
  parts.push(`<defs>
    <pattern id="${uid}-grid" width="20" height="20" patternUnits="userSpaceOnUse">
      <circle cx="1" cy="1" r="1" fill="${palette.grid}"/>
    </pattern>
    <marker id="${uid}-arrow" markerWidth="9" markerHeight="9" refX="7.5" refY="4.5" orient="auto-start-reverse" markerUnits="userSpaceOnUse">
      <path d="M0,0.8 L8.5,4.5 L0,8.2 Z" fill="${palette.arrow}"/>
    </marker>
  </defs>`)
  parts.push(`<rect x="${minX}" y="${minY}" width="${width}" height="${height}" fill="${palette.bg}"/>`)
  parts.push(`<rect x="${minX}" y="${minY}" width="${width}" height="${height}" fill="url(#${uid}-grid)"/>`)
  parts.push(`<text x="${minX + 24}" y="${minY + 38}" font-family="${mono}" font-size="15" font-weight="600" fill="${palette.muted}">${esc(doc.title)}  ·  L${layer}  ·  ${rooms.length} room${rooms.length === 1 ? '' : 's'}</text>`)

  // Edges
  for (const e of edges) {
    const startMarker = e.bidirectional ? ` marker-start="url(#${uid}-arrow)"` : ''
    parts.push(`<path d="${e.d}" fill="none" stroke="${palette.line}" stroke-width="1.8"${startMarker} marker-end="url(#${uid}-arrow)"/>`)
  }
  for (const e of edges) {
    const bw = Math.max(28, e.label.length * 8 + 12)
    parts.push(`<rect x="${(e.midX - bw / 2).toFixed(1)}" y="${(e.midY - 10).toFixed(1)}" width="${bw}" height="20" rx="6" fill="${palette.badge}" stroke="${palette.border}" stroke-width="1"/>`)
    parts.push(`<text x="${e.midX.toFixed(1)}" y="${(e.midY + 4).toFixed(1)}" text-anchor="middle" font-family="${mono}" font-size="11.5" font-weight="600" fill="${palette.muted}">${esc(e.label)}</text>`)
  }

  // Rooms
  for (const r of rooms) {
    const lines = wrapRoomName(r.name || 'Unnamed', 19, 2)
    const hasNotes = !!(r.notes && r.notes.trim())
    const rx = r.x - ROOM_W / 2
    const ry = r.y - ROOM_H / 2
    parts.push(`<rect x="${rx.toFixed(1)}" y="${ry.toFixed(1)}" width="${ROOM_W}" height="${ROOM_H}" rx="11" fill="${palette.surface}" stroke="${hasNotes ? palette.amber : palette.brand}" stroke-width="${hasNotes ? 2 : 1.8}"/>`)
    const firstY = lines.length === 1 ? r.y + 5 : r.y - 3
    const lineEls = lines.map((ln, i) => `<tspan x="${r.x.toFixed(1)}"${i === 0 ? ` y="${firstY}"` : ` dy="16"`}>${esc(ln)}</tspan>`).join('')
    parts.push(`<text text-anchor="middle" font-family="${font}" font-size="12.5" font-weight="600" fill="${palette.text}">${lineEls}</text>`)
    if (hasNotes) {
      parts.push(`<circle cx="${(rx + ROOM_W - 10).toFixed(1)}" cy="${(ry + 10).toFixed(1)}" r="3.5" fill="${palette.amber}"/>`)
    }
  }

  parts.push('</svg>')
  return { svg: parts.join('\n'), width, height, pixelWidth, pixelHeight }
}

interface NoteLine {
  code: DirCode | null
  targetName: string
  twoWay: boolean
}

function groupRoomsByLayer(doc: MapDoc): Array<[number, MapRoom[]]> {
  const byLayer = new Map<number, MapRoom[]>()
  for (const r of doc.rooms) {
    const arr = byLayer.get(r.z) || []
    arr.push(r)
    byLayer.set(r.z, arr)
  }
  return Array.from(byLayer.entries()).sort((a, b) => a[0] - b[0])
}

function exitLinesFor(room: MapRoom, byId: Map<string, MapRoom>, lang: 'zh' | 'en'): NoteLine[] {
  return room.exits.map((e) => {
    const target = byId.get(e.targetRoomId)
    const twoWay = !!target && target.exits.some((te) => te.targetRoomId === room.id)
    const dc = normalizeDir(e.direction)
    const dirLabel = dc ? DIR_META[dc].name : e.direction
    return {
      code: dc,
      targetName: `${dirLabel}: ${target ? target.name : (lang === 'zh' ? '未知房间' : 'Unknown room')}`,
      twoWay
    }
  })
}

export function buildNotesMarkdown(doc: MapDoc, lang: 'zh' | 'en' = 'zh'): string {
  const zh = lang === 'zh'
  const byId = new Map(doc.rooms.map((r) => [r.id, r]))
  const lines: string[] = []
  const noteCount = doc.rooms.filter((r) => r.notes.trim()).length
  lines.push(`# ${doc.title}`, '')
  lines.push(zh
    ? `> 由 IFplay 地图工具导出 · ${new Date().toLocaleString('zh-CN')} · 共 ${doc.rooms.length} 个房间，${noteCount} 条笔记`
    : `> Exported from IFplay Map Tool · ${new Date().toISOString()} · ${doc.rooms.length} rooms, ${noteCount} notes`)
  lines.push('', zh ? '图例：`↔` 表示双向连通，`→` 表示单向连接。' : 'Legend: `↔` two-way passage, `→` one-way passage.', '')

  for (const [z, rooms] of groupRoomsByLayer(doc)) {
    lines.push(`## ${zh ? '楼层' : 'Layer'} L${z} (${z})`, '')
    for (const r of rooms) {
      lines.push(`### ${r.name}`, '')
      lines.push(zh ? `- 坐标：(${Math.round(r.x)}, ${Math.round(r.y)}, ${r.z})` : `- Position: (${Math.round(r.x)}, ${Math.round(r.y)}, ${r.z})`)
      const exits = exitLinesFor(r, byId, lang)
      if (exits.length) {
        lines.push(zh ? '- 出口：' : '- Exits:')
        for (const ex of exits) lines.push(`  - ${ex.twoWay ? '↔' : '→'} ${ex.targetName}`)
      } else {
        lines.push(zh ? '- 出口：（暂无记录）' : '- Exits: (none recorded)')
      }
      if (r.notes.trim()) {
        lines.push('', zh ? '**笔记：**' : '**Notes:**', '', ...r.notes.trim().split(/\r?\n/).map((l) => `> ${l}`))
      }
      lines.push('')
    }
  }
  return lines.join('\n').trimEnd() + '\n'
}

export function buildNotesText(doc: MapDoc, lang: 'zh' | 'en' = 'zh'): string {
  const zh = lang === 'zh'
  const byId = new Map(doc.rooms.map((r) => [r.id, r]))
  const bar = '='.repeat(58)
  const sub = '-'.repeat(58)
  const noteCount = doc.rooms.filter((r) => r.notes.trim()).length
  const lines: string[] = []
  lines.push(bar, doc.title, bar)
  lines.push(zh
    ? `导出时间：${new Date().toLocaleString('zh-CN')}   房间数：${doc.rooms.length}   笔记数：${noteCount}`
    : `Exported: ${new Date().toISOString()}   Rooms: ${doc.rooms.length}   Notes: ${noteCount}`)
  lines.push(zh ? '说明：<-> 双向连通，-> 单向连接。' : 'Legend: <-> two-way, -> one-way.', '')

  for (const [z, rooms] of groupRoomsByLayer(doc)) {
    lines.push(`【${zh ? '楼层' : 'Layer'} L${z} (${z})】`)
    lines.push(sub)
    for (const r of rooms) {
      lines.push(`[${r.name}]`)
      const exits = exitLinesFor(r, byId, lang)
      if (exits.length) {
        for (const ex of exits) {
          lines.push(`    ${ex.twoWay ? '<->' : '->'}  ${ex.targetName}`)
        }
      } else {
        lines.push(zh ? '    （暂无记录出口）' : '    (no exits recorded)')
      }
      if (r.notes.trim()) {
        lines.push(zh ? '  笔记：' : '  Notes:')
        for (const nl of r.notes.trim().split(/\r?\n/)) lines.push(`    ${nl}`)
      }
      lines.push('')
    }
  }
  return lines.join('\n').trimEnd() + '\n'
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.rel = 'noopener'
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

export function downloadNotes(doc: MapDoc, format: 'txt' | 'md', lang: 'zh' | 'en'): void {
  const safe = doc.title.replace(/[\\/:*?"<>|]+/g, '-').trim() || 'if-map'
  if (format === 'md') {
    const content = buildNotesMarkdown(doc, lang)
    downloadBlob(new Blob([content], { type: 'text/markdown;charset=utf-8' }), `${safe}-notes.md`)
  } else {
    // UTF-8 BOM so Windows Notepad reads Chinese text correctly.
    const content = '\uFEFF' + buildNotesText(doc, lang)
    downloadBlob(new Blob([content], { type: 'text/plain;charset=utf-8' }), `${safe}-notes.txt`)
  }
}

export async function downloadMapPng(doc: MapDoc, layer: number, dark: boolean): Promise<void> {
  const built = buildMapSvg(doc, layer, dark)
  const svgBlob = new Blob([built.svg], { type: 'image/svg+xml;charset=utf-8' })
  const svgUrl = URL.createObjectURL(svgBlob)
  try {
    const img = new Image()
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve()
      img.onerror = () => reject(new Error('SVG rasterization failed'))
      img.src = svgUrl
    })
    const canvas = document.createElement('canvas')
    canvas.width = built.pixelWidth
    canvas.height = built.pixelHeight
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas 2D context unavailable')
    ctx.drawImage(img, 0, 0, built.pixelWidth, built.pixelHeight)
    const pngBlob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG encoding failed'))), 'image/png')
    })
    const safe = doc.title.replace(/[\\/:*?"<>|]+/g, '-').trim() || 'if-map'
    downloadBlob(pngBlob, `${safe}-L${layer}.png`)
  } finally {
    URL.revokeObjectURL(svgUrl)
  }
}
