<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter, withBase } from 'vitepress'
import { GAMES, HINTS, findGame, findHintByGame, type Game } from '@data/games'
import { useLocale } from '../i18n'
import MapTool from './MapTool.vue'

interface ActiveStory {
  type: 'game' | 'hint' | 'custom'
  id: string
  title: string
  short: string
  fmt: string
  ver: string
  story: string
  year?: number
  author?: string
  serial?: string
  manual?: string
  desc?: string
  descEn?: string
  v6?: boolean
}

const route = useRoute()
const router = useRouter()
const { isEn, lp, pick } = useLocale()
const active = ref<ActiveStory | null>(null)
const iframeSrc = ref('')
const loading = ref(false)
const frameKey = ref(0)
const lastPlayed = ref<{ title: string; href: string } | null>(null)
const shellRef = ref<HTMLElement | null>(null)
const workspaceRef = ref<HTMLElement | null>(null)
const dockRef = ref<HTMLElement | null>(null)
const mapOpen = ref(false)
const mapEverOpened = ref(false)
const asideTab = ref<'map' | 'guide'>('map')
const mapDockWidth = ref(430)
const isFullscreen = ref(false)
const pseudoFullscreen = ref(false)
const fsMode = ref<'none' | 'native' | 'pseudo'>('none')
let isMounted = false

function setThemeCookie() {
  try {
    document.cookie = 'parchment_theme=dark; path=/; SameSite=Lax'
  } catch (_) { /* ignore */ }
}

function buildIframeSrc(storyPath: string, autoplay = true): string {
  const storyUrl = new URL(storyPath, window.location.origin).href
  const params = new URLSearchParams()
  params.set('story', storyUrl)
  params.set('autoplay', autoplay ? 'true' : 'false')
  params.set('do_vm_autosave', '1')
  return `/interpreter/parchment.html?${params.toString()}`
}

const newWindowUrl = computed(() => (active.value ? buildIframeSrc(active.value.story, true) : ''))
const activeDesc = computed(() => {
  if (!active.value) return ''
  return isEn.value ? (active.value.descEn || active.value.desc || '') : (active.value.desc || '')
})

function activateStory(item: ActiveStory, remember = true) {
  setThemeCookie()
  active.value = item
  loading.value = true
  iframeSrc.value = buildIframeSrc(item.story, true)
  frameKey.value++
  if (remember) {
    const href = item.type === 'hint' ? lp(`/play/?hint=${item.id}`) : lp(`/play/?game=${item.id}`)
    try {
      localStorage.setItem('ifplay-last-played', JSON.stringify({ title: item.title, href, at: Date.now() }))
    } catch (_) { /* ignore */ }
  }
}

function fromGame(g: Game): ActiveStory {
  return {
    type: 'game', id: g.id, title: g.title, short: g.short, fmt: g.fmt, ver: g.ver,
    story: g.story, year: g.year, author: g.author, serial: g.serial,
    manual: g.manual, desc: g.desc, descEn: g.descEn, v6: g.v6
  }
}

function resolveQuery(queryString: string) {
  const qs = queryString.startsWith('?') ? queryString.slice(1) : queryString
  const params = new URLSearchParams(qs)

  const gameId = params.get('game')
  if (gameId) {
    const g = findGame(gameId)
    if (g) { activateStory(fromGame(g)); return }
  }

  const hintId = params.get('hint')
  if (hintId) {
    const h = HINTS.find((x) => x.id === hintId) || HINTS.find((x) => x.gameId === hintId)
    if (h) {
      activateStory({
        type: 'hint', id: h.id, title: h.title, short: h.title.replace('InvisiClues — ', ''),
        fmt: 'Z-machine', ver: 'Z5 HINTS', story: h.story,
        desc: 'Infocom 官方 InvisiClues 提示程序。在程序内按提示选择你想了解的谜题，逐步展开提示。',
        descEn: 'Official Infocom InvisiClues program. Choose a puzzle inside the program to reveal graduated hints step by step.'
      }, false)
      return
    }
  }

  const storyParam = params.get('story')
  if (storyParam && storyParam.startsWith('/games/') && !storyParam.includes('..') && !storyParam.includes('://')) {
    const clean = storyParam.split('?')[0]
    const name = params.get('title') || clean.split('/').pop() || 'Custom Story'
    activateStory({
      type: 'custom', id: 'custom', title: name, short: name,
      fmt: 'Z-machine / Glulx', ver: 'STORY', story: clean,
      desc: '来自本游戏库目录的自定义加载请求。',
      descEn: 'Custom story file loaded from this archive’s game directory.'
    }, false)
    return
  }

  active.value = null
  iframeSrc.value = ''
}

watch(() => route.query, (q) => {
  if (isMounted) resolveQuery(q)
})

onMounted(() => {
  isMounted = true
  document.addEventListener('fullscreenchange', onFullscreenChange)
  window.addEventListener('keydown', onFullscreenKeydown)
  try {
    const savedW = Number(localStorage.getItem('ifplay-map-dock-width'))
    if (savedW >= 340 && savedW <= 680) mapDockWidth.value = savedW
  } catch (_) { /* ignore */ }
  try {
    const raw = localStorage.getItem('ifplay-last-played')
    if (raw) {
      const saved = JSON.parse(raw)
      if (saved.href) saved.href = saved.href.replace(/^\/(en\/)?play\//, isEn.value ? '/en/play/' : '/play/')
      lastPlayed.value = saved
    }
  } catch (_) { /* ignore */ }
  resolveQuery(route.query || window.location.search)
})

onBeforeUnmount(() => {
  isMounted = false
  document.removeEventListener('fullscreenchange', onFullscreenChange)
  window.removeEventListener('keydown', onFullscreenKeydown)
  document.body.style.overflow = ''
  window.removeEventListener('pointermove', onDockResizeMove)
  window.removeEventListener('pointerup', onDockResizeEnd)
})

const mapNamespace = computed(() => {
  if (!active.value) return undefined
  return active.value.type === 'custom' ? `custom:${active.value.story}` : active.value.id
})

function onFullscreenChange() {
  isFullscreen.value = !!document.fullscreenElement || pseudoFullscreen.value
  fsMode.value = document.fullscreenElement ? 'native' : (pseudoFullscreen.value ? 'pseudo' : 'none')
}

function toggleMapDock() {
  mapOpen.value = !mapOpen.value
  if (mapOpen.value) {
    mapEverOpened.value = true
    asideTab.value = 'map'
  }
}

function scrollToDock() {
  dockRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function scrollToGame() {
  shellRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

let dockResize: { sx: number; w: number } | null = null

function startDockResize(e: PointerEvent) {
  e.preventDefault()
  dockResize = { sx: e.clientX, w: mapDockWidth.value }
  window.addEventListener('pointermove', onDockResizeMove)
  window.addEventListener('pointerup', onDockResizeEnd)
}

function onDockResizeMove(e: PointerEvent) {
  if (!dockResize) return
  const maxW = Math.max(360, Math.min(680, window.innerWidth - 540))
  mapDockWidth.value = Math.round(clampWidth(dockResize.w + (dockResize.sx - e.clientX), 340, maxW))
}

function clampWidth(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v))
}

function onDockResizeEnd() {
  dockResize = null
  window.removeEventListener('pointermove', onDockResizeMove)
  window.removeEventListener('pointerup', onDockResizeEnd)
  try { localStorage.setItem('ifplay-map-dock-width', String(mapDockWidth.value)) } catch (_) { /* ignore */ }
}

function onIframeLoad() {
  loading.value = false
}

function switchSelection(e: Event) {
  const val = (e.target as HTMLSelectElement).value
  if (!val) return
  if (val.startsWith('hint:')) router.go(lp(`/play/?hint=${val.slice(5)}`))
  else router.go(lp(`/play/?game=${val}`))
}

function setPseudoFullscreen(on: boolean) {
  pseudoFullscreen.value = on
  isFullscreen.value = on
  fsMode.value = on ? 'pseudo' : (document.fullscreenElement ? 'native' : 'none')
  document.body.style.overflow = on ? 'hidden' : ''
}

function onFullscreenKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && pseudoFullscreen.value) {
    e.preventDefault()
    setPseudoFullscreen(false)
  }
}

async function toggleFullscreen() {
  if (pseudoFullscreen.value) {
    setPseudoFullscreen(false)
    return
  }
  try {
    if (document.fullscreenElement) {
      await document.exitFullscreen()
      return
    }
    const target = workspaceRef.value || shellRef.value
    if (!target) return
    await target.requestFullscreen()
    if (!document.fullscreenElement) setPseudoFullscreen(true)
  } catch (_) {
    setPseudoFullscreen(true)
  }
}

const relatedHint = computed(() => (active.value && active.value.type === 'game' ? findHintByGame(active.value.id) : undefined))
const selectValue = computed(() => {
  if (!active.value) return ''
  if (active.value.type === 'hint') return `hint:${active.value.id}`
  if (active.value.type === 'game') return active.value.id
  return ''
})

const CMDS = computed(() => [
  ['look', pick('环顾四周', 'Describe the room')],
  ['inventory / i', pick('随身物品', 'What are you carrying?')],
  ['examine / x', pick('仔细观察', 'Inspect something closely')],
  ['n / s / e / w', pick('方向移动', 'Move in a direction')],
  ['take / open', pick('拿取 / 打开', 'Pick up / open an object')],
  ['talk to', pick('与角色交谈', 'Speak to a character')],
  ['save / restore', pick('存档 / 读档', 'Save / restore progress')],
  ['undo', pick('撤销上一步', 'Undo the last move')],
  ['verbose', pick('完整房间描述', 'Always give full room descriptions')]
])
</script>

<template>
  <div class="if-wrap play-page">
    <!-- Lobby -->
    <template v-if="!active">
      <div class="if-page-head">
        <div class="if-eyebrow">THE PLAY ROOM · PARCHMENT VM</div>
        <h1>{{ pick('游玩室', 'Play Room') }}</h1>
        <p>{{ pick('选择一部作品，直接在浏览器里进入故事。解释器（Parchment 2026-08-23 单文件版）托管在本站，支持 Z-machine 与 Glulx，无需外部代理或桌面软件。', 'Pick a story and step straight into it. The interpreter (Parchment, single-file 2026-08-23 release) is hosted on this site with Z-machine and Glulx support — no external proxy or desktop software required.') }}</p>
      </div>

      <div v-if="lastPlayed" class="continue-bar">
        <div>
          <div class="if-mono continue-label">CONTINUE LAST SESSION</div>
          <div class="continue-title">{{ lastPlayed.title }}</div>
        </div>
        <a class="if-btn if-btn-primary" :href="withBase(lastPlayed.href)">▶ {{ pick('继续上次游玩', 'Resume last story') }}</a>
      </div>

      <div class="lobby-feature">
        <div class="if-card lobby-picker">
          <h3>{{ pick('开始一部馆藏', 'Start a Story') }}</h3>
          <p class="if-muted">{{ pick(`从 ${GAMES.length} 部本地故事文件中任选一部（InvisiClues 提示程序也可单独打开）：`, `Choose any of the ${GAMES.length} local story files (InvisiClues programs can be opened on their own too):`) }}</p>
          <select class="story-select" value="" @change="switchSelection">
            <option value="" disabled>{{ pick('请选择作品…', 'Select a story…') }}</option>
            <option v-for="g in GAMES" :key="g.id" :value="g.id">{{ g.title }} ({{ g.year }})</option>
            <optgroup label="InvisiClues">
              <option v-for="h in HINTS" :key="h.id" :value="`hint:${h.id}`">{{ h.title }}</option>
            </optgroup>
          </select>
          <div class="lobby-tips">
            <div>▸ {{ pick('游戏进度通过 Parchment 自动保存在当前浏览器中。', 'Progress is auto-saved in this browser by Parchment.') }}</div>
            <div>▸ {{ pick('也可以点击界面右上方的「新窗口运行」获得完整标签页体验。', 'Use “Open in new tab” for a full-tab interpreter experience.') }}</div>
            <div>▸ {{ pick('若浏览器限制本地存储或画面异常，建议下载后用 Frotz / Lectrote 游玩。', 'If local storage is restricted or graphics look wrong, download the file and play in Frotz or Lectrote.') }}</div>
          </div>
        </div>
      </div>

      <h2 class="lobby-sub">{{ pick('推荐从这里开始', 'Good Places to Start') }}</h2>
      <div class="lobby-grid">
        <a v-for="g in GAMES.filter((x) => x.featured)" :key="g.id" class="lobby-card if-card" :href="lp(`/play/?game=${g.id}`)">
          <span class="if-pill if-pill-green">{{ g.ver }}</span>
          <h3>{{ g.short }}</h3>
          <p class="if-muted">{{ isEn ? g.descEn : g.desc }}</p>
          <span class="if-mono if-green start-link">$ play {{ g.id }} →</span>
        </a>
      </div>
    </template>

    <!-- Active player -->
    <template v-else>
      <div ref="workspaceRef" class="player-workspace" :class="{ 'is-map-open': mapOpen, 'is-pseudo-fullscreen': pseudoFullscreen }" :data-fullscreen-mode="fsMode">
        <div class="player-bar">
          <div class="player-bar-left">
            <a class="if-btn if-btn-secondary if-btn-sm" :href="lp('/games/')">← {{ pick('游戏库', 'Games') }}</a>
            <h1>{{ active.title }}</h1>
            <span class="if-pill if-pill-green">{{ active.ver }}</span>
            <span v-if="active.year" class="if-mono bar-meta">{{ active.year }}</span>
          </div>
          <div class="player-actions">
            <button type="button" class="if-btn if-btn-secondary if-btn-sm map-toggle-btn" :class="{ 'is-on': mapOpen }" data-testid="toggle-map-btn" @click="toggleMapDock">
              🗺 {{ mapOpen ? pick('收起地图', 'Hide map') : pick('地图', 'Map') }}
            </button>
            <button v-if="mapOpen" type="button" class="if-btn if-btn-secondary if-btn-sm narrow-jump-btn" data-testid="jump-to-map-btn" @click="scrollToDock">
              ↓ {{ pick('去地图', 'Jump to map') }}
            </button>
            <button type="button" class="if-btn if-btn-secondary if-btn-sm" @click="toggleFullscreen">⛶ {{ isFullscreen ? pick('退出全屏', 'Exit Fullscreen') : pick('全屏', 'Fullscreen') }}</button>
            <a class="if-btn if-btn-secondary if-btn-sm" :href="newWindowUrl" target="_blank" rel="noopener">↗ {{ pick('新窗口运行', 'New tab') }}</a>
            <a class="if-btn if-btn-secondary if-btn-sm" :href="withBase(active.story)" :download="active.story.split('/').pop()">↓ {{ pick('下载', 'Download') }}</a>
            <a v-if="active.manual" class="if-btn if-btn-secondary if-btn-sm" :href="withBase(active.manual)" target="_blank" rel="noopener">{{ pick('说明书 PDF', 'Manual PDF') }}</a>
          </div>
        </div>

        <div v-if="active.v6" class="v6-banner">
          <template v-if="isEn">
            This is a V6 graphical story (Zork Zero). Browser V6 graphics support is limited — if graphics look broken, <a href="https://davidgriffith.gitlab.io/frotz/" target="_blank" rel="noopener">download and run it in Frotz</a> or Lectrote instead.
          </template>
          <template v-else>
            这是 V6 图形版故事（Zork Zero）。Bocfel 在网页端对 V6 图形的支持有限；若图形无法正常显示，请下载后用 <a href="https://davidgriffith.gitlab.io/frotz/" target="_blank" rel="noopener">Frotz</a> 或 Lectrote 本地运行。
          </template>
        </div>

        <div class="player-grid" :class="{ 'map-open': mapOpen }" :style="{ '--map-dock-w': mapDockWidth + 'px' }">
          <div ref="shellRef" class="player-shell" data-testid="player-shell">
            <div class="if-statusbar">
              <span class="status-room">{{ active.short }}</span>
              <span class="status-right">{{ active.fmt }} · PARCHMENT · AUTOSAVE ON</span>
            </div>
            <div class="frame-wrap">
              <iframe
                :key="frameKey"
                :src="iframeSrc"
                class="parchment-frame"
                title="Parchment Interactive Fiction Interpreter"
                allow="fullscreen"
                allowfullscreen
                @load="onIframeLoad"
              ></iframe>
              <div v-if="loading" class="loading-overlay">
                <div class="if-mono loading-title">&gt; Loading story file…</div>
                <p>{{ pick('正在载入解释器与故事文件。Counterfeit Monkey 等 Glulx 文件约 11 MB，首次加载可能需要几秒。', 'Loading the interpreter and story file. Glulx stories such as Counterfeit Monkey are ~11 MB, so first load may take a few seconds.') }}</p>
              </div>
            </div>
          </div>

          <aside ref="dockRef" class="player-aside" :class="{ 'is-dock': mapOpen }" data-testid="player-aside">
            <div v-if="mapOpen" class="dock-resizer" title="Drag to resize map panel / 拖拽调整地图宽度" @pointerdown="startDockResize"></div>
            <template v-if="mapOpen">
              <div class="dock-head">
                <div class="dock-tabs" role="tablist">
                  <button type="button" role="tab" :aria-selected="asideTab === 'map'" class="dock-tab" :class="{ active: asideTab === 'map' }" @click="asideTab = 'map'">🗺 {{ pick('地图', 'Map') }}</button>
                  <button type="button" role="tab" :aria-selected="asideTab === 'guide'" class="dock-tab" :class="{ active: asideTab === 'guide' }" data-testid="guide-tab-btn" @click="asideTab = 'guide'">⚡ {{ pick('口令与信息', 'Commands') }}</button>
                </div>
                <div class="dock-head-actions">
                  <button type="button" class="if-btn if-btn-ghost if-btn-sm narrow-jump-btn" data-testid="back-to-game-btn" @click="scrollToGame">↑ {{ pick('回游戏', 'To game') }}</button>
                  <button type="button" class="if-btn if-btn-ghost if-btn-sm dock-close-btn" :aria-label="pick('收起地图', 'Close map')" @click="mapOpen = false">✕</button>
                </div>
              </div>
              <div v-show="asideTab === 'map'" class="dock-map-pane">
                <MapTool v-if="mapEverOpened" mode="docked" :game-id="mapNamespace" :game-title="active.title" />
              </div>
            </template>

            <div v-show="!mapOpen || asideTab === 'guide'" class="guide-cards-stack">
              <div class="if-card side-card">
                <h3>{{ pick('切换作品', 'Switch Story') }}</h3>
                <select class="story-select" :value="selectValue" @change="switchSelection">
                  <option value="" disabled>{{ pick('选择作品…', 'Select a story…') }}</option>
                  <optgroup :label="pick(`故事文件（${GAMES.length} 部）`, `Story files (${GAMES.length})`)">
                    <option v-for="g in GAMES" :key="g.id" :value="g.id">{{ g.short }} ({{ g.year }})</option>
                  </optgroup>
                  <optgroup label="InvisiClues">
                    <option v-for="h in HINTS" :key="h.id" :value="`hint:${h.id}`">{{ h.title }}</option>
                  </optgroup>
                </select>
                <p v-if="active.type === 'hint'" class="if-muted tip-small">
                  {{ pick('正在运行 InvisiClues 提示程序。想回到正文？在上方切换回对应作品即可。', 'You are running an InvisiClues hint program. Use the selector above to return to the story itself.') }}
                </p>
                <a v-if="relatedHint" :href="lp(`/play/?hint=${relatedHint.id}`)" class="if-btn if-btn-secondary if-btn-sm hint-btn">? {{ pick('打开本作的 InvisiClues 提示', 'Open InvisiClues hints for this game') }}</a>
              </div>

              <div class="if-card side-card">
                <h3>{{ pick('常用冒险口令', 'Useful Commands') }}</h3>
                <p class="if-muted tip-small">{{ pick('点击上方黑色终端区域获得焦点后直接打字，回车发送：', 'Tap the terminal above to focus it, then type a command and press Enter:') }}</p>
                <div class="cmd-table">
                  <div v-for="c in CMDS" :key="c[0]"><code>{{ c[0] }}</code><span>{{ c[1] }}</span></div>
                </div>
              </div>

              <div class="if-card side-card">
                <h3>{{ pick('馆藏档案', 'Archive Record') }}</h3>
                <table class="meta-table">
                  <tbody>
                    <tr v-if="active.author"><td>AUTHOR</td><td>{{ active.author }}</td></tr>
                    <tr><td>FORMAT</td><td>{{ active.fmt }} · {{ active.ver }}</td></tr>
                    <tr v-if="active.serial"><td>BUILD</td><td class="if-mono mono-xs">{{ active.serial }}</td></tr>
                    <tr><td>FILE</td><td class="if-mono path-cell">{{ active.story }}</td></tr>
                  </tbody>
                </table>
                <p v-if="activeDesc" class="if-muted desc-small">{{ activeDesc }}</p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.play-page { padding-top: 28px; padding-bottom: 56px; }
.continue-bar {
  display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap;
  background: var(--if-surface); border: 1px solid var(--if-brand); border-radius: 13px; padding: 20px 24px; margin-bottom: 24px;
}
.continue-label { font-size: 11px; color: var(--if-brand); letter-spacing: 0.08em; }
.continue-title { font-family: "Noto Serif SC", Georgia, serif; font-size: 20px; font-weight: 700; color: var(--if-text); margin-top: 4px; }
.lobby-feature { margin-bottom: 38px; }
.lobby-picker { padding: 26px; }
.lobby-picker h3 { font-family: "Noto Serif SC", Georgia, serif; margin: 0 0 6px; font-size: 20px; color: var(--if-text); }
.lobby-picker p { margin: 0 0 14px; font-size: 14px; }
.story-select { width: 100%; background: var(--if-bg); border: 1px solid var(--if-line-strong); border-radius: 8px; padding: 10px 12px; font-size: 14px; color: var(--if-text); outline: none; }
.story-select:focus { border-color: var(--if-brand); }
.lobby-tips { margin-top: 16px; font-size: 12.5px; color: var(--if-muted); line-height: 1.85; }
.lobby-sub { font-family: "Noto Serif SC", Georgia, serif; font-size: 23px; margin: 0 0 18px; color: var(--if-text); }
.lobby-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 18px; }
.lobby-card { padding: 20px; color: var(--if-text); transition: border-color .2s, transform .2s; }
.lobby-card:hover { border-color: var(--if-brand); transform: translateY(-2px); }
.lobby-card h3 { font-family: "Noto Serif SC", Georgia, serif; font-size: 19px; margin: 12px 0 8px; }
.lobby-card p { font-size: 13px; line-height: 1.65; margin: 0 0 16px; }
.start-link { font-size: 12px; }

.player-bar { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; margin-bottom: 16px; }
.player-bar-left { display: flex; align-items: center; gap: 8px 10px; flex-wrap: wrap; min-width: 0; }
.player-bar h1 { font-family: "Noto Serif SC", Georgia, serif; font-size: 22px; margin: 0; line-height: 1.3; color: var(--if-text); overflow-wrap: anywhere; }
.bar-meta { font-size: 12px; color: var(--if-muted); }
.player-actions { display: flex; gap: 7px; flex-wrap: wrap; }
.v6-banner { background: var(--if-amber-soft); color: var(--if-amber); font-size: 13px; border-radius: 9px; padding: 10px 14px; margin-bottom: 14px; line-height: 1.65; }
.v6-banner a { color: inherit; text-decoration: underline; }

.player-workspace { min-width: 0; }
.player-workspace:fullscreen, .player-workspace.is-pseudo-fullscreen {
  background: var(--if-bg); padding: 12px 16px; overflow-y: auto; height: 100vh; height: 100dvh; box-sizing: border-box;
}
.player-workspace.is-pseudo-fullscreen { position: fixed; inset: 0; z-index: 1000; margin: 0; width: 100vw; max-width: none; }
.player-workspace:fullscreen .player-bar, .player-workspace.is-pseudo-fullscreen .player-bar { margin-bottom: 10px; }
.player-workspace:fullscreen .player-grid, .player-workspace.is-pseudo-fullscreen .player-grid { align-items: stretch; }
.player-workspace:fullscreen .player-shell, .player-workspace.is-pseudo-fullscreen .player-shell { display: flex; flex-direction: column; height: 100%; }
.player-workspace:fullscreen .frame-wrap, .player-workspace.is-pseudo-fullscreen .frame-wrap { flex: 1; height: auto; min-height: 280px; }

.player-grid { display: grid; grid-template-columns: minmax(0, 1fr) 290px; gap: 20px; align-items: start; }
.map-toggle-btn.is-on { border-color: var(--if-brand); color: var(--if-brand) !important; background: var(--if-brand-soft); }
.narrow-jump-btn { display: none !important; }
.player-shell { border-radius: 13px; overflow: hidden; border: 1px solid rgba(139, 227, 168, 0.28); background: #0b100d; box-shadow: var(--if-shadow); min-width: 0; scroll-margin-top: 76px; }
.if-statusbar { display: flex; justify-content: space-between; gap: 14px; background: #d8e5db; color: #111a14; font-family: var(--vp-font-family-mono); font-size: 12px; font-weight: 600; padding: 8px 14px; }
.status-room { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.status-right { font-size: 10.5px; white-space: nowrap; opacity: 0.8; }
.frame-wrap { position: relative; height: calc(100vh - 205px); height: calc(100dvh - 205px); min-height: 560px; }
.parchment-frame { width: 100%; height: 100%; border: 0; display: block; background: #fff; }
.loading-overlay { position: absolute; inset: 0; background: #0b100d; color: #c4cfc6; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 30px; pointer-events: none; }
.loading-title { color: #8be3a8; font-size: 18px; }
.loading-overlay p { font-size: 13px; max-width: 420px; color: #8e9d92; line-height: 1.65; }

.player-shell:fullscreen { border-radius: 0; border: 0; display: flex; flex-direction: column; }
.player-shell:fullscreen .frame-wrap { flex: 1; height: auto; }

.player-aside { display: flex; flex-direction: column; gap: 14px; min-width: 0; scroll-margin-top: 76px; }
.player-workspace:fullscreen .player-aside.is-dock, .player-workspace.is-pseudo-fullscreen .player-aside.is-dock { position: static; max-height: calc(100dvh - 88px); overflow-y: auto; }
.player-aside.is-dock {
  position: relative; gap: 0; background: var(--if-surface); border: 1px solid var(--if-line);
  border-radius: 13px; overflow: hidden; box-shadow: var(--if-shadow);
}
.dock-resizer { display: none; }
.dock-head {
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  padding: 7px 9px; background: var(--if-bg-soft); border-bottom: 1px solid var(--if-line);
}
.dock-tabs { display: flex; gap: 4px; flex-wrap: wrap; }
.dock-tab {
  background: transparent; border: 1px solid transparent; color: var(--if-muted); border-radius: 7px;
  padding: 5px 10px; font-size: 12px; font-weight: 600; cursor: pointer; line-height: 1.3;
}
.dock-tab:hover { color: var(--if-text); }
.dock-tab.active { background: var(--if-surface); border-color: var(--if-brand); color: var(--if-brand); }
.dock-head-actions { display: flex; align-items: center; gap: 2px; }
.dock-close-btn { font-size: 13px; padding-inline: 7px !important; }
.guide-cards-stack { display: flex; flex-direction: column; gap: 14px; }
.is-dock .guide-cards-stack { padding: 12px; }
.side-card { padding: 17px; margin: 0; }
.side-card h3 { font-family: "Noto Serif SC", Georgia, serif; font-size: 15px; margin: 0 0 11px; color: var(--if-text); }
.tip-small { font-size: 11.5px; margin: 10px 0 0; line-height: 1.6; }
.hint-btn { width: 100%; margin-top: 12px; font-size: 11.5px !important; padding: 7px 8px !important; }
.cmd-table { display: flex; flex-direction: column; gap: 6px; font-size: 12px; }
.cmd-table div { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; border-bottom: 1px solid var(--if-line); padding-bottom: 5px; }
.cmd-table div:last-child { border-bottom: 0; padding-bottom: 0; }
.cmd-table code { font-family: var(--vp-font-family-mono); font-size: 11px; background: var(--if-bg); color: var(--if-brand); padding: 1px 5px; border-radius: 4px; border: 0; white-space: nowrap; }
.cmd-table span { color: var(--if-muted); font-size: 11.5px; text-align: right; }
.meta-table { width: 100%; font-size: 12px; border-collapse: collapse; }
.meta-table td { padding: 5px 0; border-bottom: 1px solid var(--if-line); vertical-align: top; color: var(--if-text-soft); overflow-wrap: anywhere; }
.meta-table td:first-child { color: var(--if-muted); width: 64px; font-family: var(--vp-font-family-mono); font-size: 10.5px; }
.mono-xs { font-size: 10.5px !important; }
.path-cell { font-size: 10.5px !important; word-break: break-all; }
.desc-small { font-size: 12px; line-height: 1.65; margin: 10px 0 0; }

@media (min-width: 1101px) {
  .player-grid.map-open { grid-template-columns: minmax(420px, 1fr) var(--map-dock-w, 430px); }
  .player-aside.is-dock { position: sticky; top: 76px; }
  .dock-resizer {
    display: block; position: absolute; left: 0; top: 0; bottom: 0; width: 8px;
    cursor: col-resize; z-index: 10; touch-action: none;
  }
  .dock-resizer:hover { background: var(--if-brand-soft); }
  .player-aside.is-dock :deep(.mt-canvas-wrap) { height: clamp(260px, calc(100dvh - 560px), 450px); }
}

@media (max-width: 1100px) {
  .player-grid, .player-grid.map-open { grid-template-columns: minmax(0, 1fr); }
  .narrow-jump-btn { display: inline-flex !important; }
  .player-aside.is-dock { width: 100%; }
  .player-aside.is-dock :deep(.mt-canvas-wrap) { height: clamp(300px, 46dvh, 460px); }
}

@media (max-width: 1100px) { .lobby-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 680px) {
  .play-page { padding-top: 20px; padding-bottom: 36px; }
  .lobby-grid { grid-template-columns: 1fr; gap: 12px; }
  .lobby-picker { padding: 18px; }
  .lobby-sub { font-size: 20px; }
  .continue-bar { padding: 16px; }
  .player-bar h1 { font-size: 18px; order: 5; width: 100%; flex-basis: 100%; }
  .player-bar-left { width: 100%; }
  .player-actions { width: 100%; gap: 6px; }
  .player-actions .if-btn { padding: 7px 10px; font-size: 12px; flex: 1 1 auto; white-space: nowrap; }
  .player-workspace:fullscreen, .player-workspace.is-pseudo-fullscreen { padding: 8px 10px; }
  .player-workspace:fullscreen .player-shell, .player-workspace.is-pseudo-fullscreen .player-shell { height: auto; }
  .player-workspace:fullscreen .frame-wrap, .player-workspace.is-pseudo-fullscreen .frame-wrap { min-height: 280px; }
  .frame-wrap { height: calc(100dvh - 235px); min-height: 380px; }
  .status-right { display: none; }
  .player-shell { border-radius: 10px; }
}
</style>
