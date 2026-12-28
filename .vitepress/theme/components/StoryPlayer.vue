<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter, withBase } from 'vitepress'
import { GAMES, HINTS, findGame, findHintByGame, type Game } from '@data/games'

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
  v6?: boolean
}

const route = useRoute()
const router = useRouter()
const active = ref<ActiveStory | null>(null)
const iframeSrc = ref('')
const loading = ref(false)
const frameKey = ref(0)
const lastPlayed = ref<{ title: string; href: string } | null>(null)
const shellRef = ref<HTMLElement | null>(null)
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

const newWindowUrl = computed(() => {
  if (!active.value) return ''
  return buildIframeSrc(active.value.story, true)
})

function activateStory(item: ActiveStory, remember = true) {
  setThemeCookie()
  active.value = item
  loading.value = true
  iframeSrc.value = buildIframeSrc(item.story, true)
  frameKey.value++
  if (remember) {
    const href = item.type === 'hint' ? `/play/?hint=${item.id}` : `/play/?game=${item.id}`
    try {
      localStorage.setItem('ifplay-last-played', JSON.stringify({ title: item.title, href, at: Date.now() }))
    } catch (_) { /* ignore */ }
  }
}

function fromGame(g: Game): ActiveStory {
  return {
    type: 'game', id: g.id, title: g.title, short: g.short, fmt: g.fmt, ver: g.ver,
    story: g.story, year: g.year, author: g.author, serial: g.serial,
    manual: g.manual, desc: g.desc, v6: g.v6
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
        fmt: 'Z-machine', ver: 'Z5 提示', story: h.story,
        desc: 'Infocom 官方 InvisiClues 提示程序。在程序内按提示选择你想了解的谜题，逐步展开提示。'
      }, false)
      return
    }
  }

  const storyParam = params.get('story')
  if (storyParam && storyParam.startsWith('/games/') && !storyParam.includes('..') && !storyParam.includes('://')) {
    const clean = storyParam.split('?')[0]
    const name = params.get('title') || clean.split('/').pop() || '自定义故事'
    activateStory({
      type: 'custom', id: 'custom', title: name, short: name,
      fmt: 'Z-machine / Glulx', ver: 'STORY', story: clean,
      desc: '来自本游戏库目录的自定义加载请求。'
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
  try {
    const raw = localStorage.getItem('ifplay-last-played')
    if (raw) lastPlayed.value = JSON.parse(raw)
  } catch (_) { /* ignore */ }
  resolveQuery(route.query || window.location.search)
})

onBeforeUnmount(() => { isMounted = false })

function onIframeLoad() {
  loading.value = false
}

function switchSelection(e: Event) {
  const val = (e.target as HTMLSelectElement).value
  if (!val) return
  if (val.startsWith('hint:')) router.go(`/play/?hint=${val.slice(5)}`)
  else router.go(`/play/?game=${val}`)
}

async function toggleFullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await shellRef.value?.requestFullscreen()
  } catch (_) { /* fullscreen unavailable */ }
}

const relatedHint = computed(() => (active.value && active.value.type === 'game' ? findHintByGame(active.value.id) : undefined))
const selectValue = computed(() => {
  if (!active.value) return ''
  if (active.value.type === 'hint') return `hint:${active.value.id}`
  if (active.value.type === 'game') return active.value.id
  return ''
})
</script>

<template>
  <div class="if-wrap play-page">
    <!-- Lobby -->
    <template v-if="!active">
      <div class="if-page-head">
        <div class="if-eyebrow">THE PLAY ROOM · PARCHMENT VM</div>
        <h1>游玩室</h1>
        <p>选择一部作品，直接在浏览器里进入故事。解释器（Parchment 2026-08-23 单文件版）托管在本站，支持 Z-machine 与 Glulx，无需外部代理或桌面软件。</p>
      </div>

      <div v-if="lastPlayed" class="continue-bar">
        <div>
          <div class="if-mono continue-label">CONTINUE LAST SESSION</div>
          <div class="continue-title">{{ lastPlayed.title }}</div>
        </div>
        <a class="if-btn if-btn-primary" :href="withBase(lastPlayed.href)">▶ 继续上次游玩</a>
      </div>

      <div class="lobby-feature">
        <div class="if-card lobby-picker">
          <h3>开始一部馆藏</h3>
          <p class="if-muted">从 18 部本地故事文件中任选一部（InvisiClues 提示程序也可单独打开）：</p>
          <select class="story-select" value="" @change="switchSelection">
            <option value="" disabled>请选择作品…</option>
            <option v-for="g in GAMES" :key="g.id" :value="g.id">{{ g.title }} ({{ g.year }})</option>
            <optgroup label="InvisiClues 提示程序">
              <option v-for="h in HINTS" :key="h.id" :value="`hint:${h.id}`">{{ h.title }}</option>
            </optgroup>
          </select>
          <div class="lobby-tips">
            <div>▸ 游戏进度通过 Parchment 自动保存在当前浏览器中。</div>
            <div>▸ 也可以点击界面右上方的「新窗口运行」获得完整标签页体验。</div>
            <div>▸ 若浏览器限制本地存储或画面异常，建议下载后用 Frotz / Lectrote 游玩。</div>
          </div>
        </div>
      </div>

      <h2 class="lobby-sub">推荐从这里开始</h2>
      <div class="lobby-grid">
        <a v-for="g in GAMES.filter((x) => x.featured)" :key="g.id" class="lobby-card if-card" :href="withBase(`/play/?game=${g.id}`)">
          <span class="if-pill if-pill-green">{{ g.ver }}</span>
          <h3>{{ g.short }}</h3>
          <p class="if-muted">{{ g.desc }}</p>
          <span class="if-mono if-green start-link">$ play {{ g.id }} →</span>
        </a>
      </div>
    </template>

    <!-- Active player -->
    <template v-else>
      <div class="player-bar">
        <div class="player-bar-left">
          <a class="if-btn if-btn-secondary if-btn-sm" :href="withBase('/games/')">← 游戏库</a>
          <h1>{{ active.title }}</h1>
          <span class="if-pill if-pill-green">{{ active.ver }}</span>
          <span v-if="active.year" class="if-mono bar-meta">{{ active.year }}</span>
        </div>
        <div class="player-actions">
          <button type="button" class="if-btn if-btn-secondary if-btn-sm" @click="toggleFullscreen">⛶ 全屏</button>
          <a class="if-btn if-btn-secondary if-btn-sm" :href="newWindowUrl" target="_blank" rel="noopener">↗ 新窗口运行</a>
          <a class="if-btn if-btn-secondary if-btn-sm" :href="withBase(active.story)" :download="active.story.split('/').pop()">↓ 下载</a>
          <a v-if="active.manual" class="if-btn if-btn-secondary if-btn-sm" :href="withBase(active.manual)" target="_blank" rel="noopener">说明书 PDF</a>
        </div>
      </div>

      <div v-if="active.v6" class="v6-banner">
        这是 V6 图形版故事（Zork Zero）。Bocfel 在网页端对 V6 图形的支持有限；若图形无法正常显示，请点击上方「↓ 下载」并用 <a href="https://davidgriffith.gitlab.io/frotz/" target="_blank" rel="noopener">Frotz</a> 或 Lectrote 本地运行。
      </div>

      <div class="player-grid">
        <div ref="shellRef" class="player-shell">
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
              <p>正在载入解释器与故事文件。Counterfeit Monkey 等 Glulx 文件约 11 MB，首次加载可能需要几秒。</p>
            </div>
          </div>
        </div>

        <aside class="player-aside">
          <div class="if-card side-card">
            <h3>切换作品</h3>
            <select class="story-select" :value="selectValue" @change="switchSelection">
              <option value="" disabled>选择作品…</option>
              <optgroup label="故事文件（18 部）">
                <option v-for="g in GAMES" :key="g.id" :value="g.id">{{ g.short }} ({{ g.year }})</option>
              </optgroup>
              <optgroup label="InvisiClues 提示程序">
                <option v-for="h in HINTS" :key="h.id" :value="`hint:${h.id}`">{{ h.title }}</option>
              </optgroup>
            </select>
            <p v-if="active.type === 'hint'" class="if-muted tip-small">
              正在运行 InvisiClues 提示程序。想回到正文？在上方切换回对应作品即可。
            </p>
            <a v-if="relatedHint" :href="withBase(`/play/?hint=${relatedHint.id}`)" class="if-btn if-btn-secondary if-btn-sm hint-btn">? 打开本作的 InvisiClues 提示</a>
          </div>

          <div class="if-card side-card">
            <h3>常用冒险口令</h3>
            <p class="if-muted tip-small">点击上方黑色终端区域获得焦点后直接打字，回车发送：</p>
            <div class="cmd-table">
              <div><code>look</code> <span>环顾四周</span></div>
              <div><code>inventory / i</code> <span>随身物品</span></div>
              <div><code>examine / x</code> <span>仔细观察</span></div>
              <div><code>n / s / e / w</code> <span>方向移动</span></div>
              <div><code>take / open</code> <span>拿取 / 打开</span></div>
              <div><code>talk to</code> <span>与角色交谈</span></div>
              <div><code>save / restore</code> <span>存档 / 读档</span></div>
              <div><code>undo</code> <span>撤销上一步</span></div>
              <div><code>verbose</code> <span>完整房间描述</span></div>
            </div>
          </div>

          <div class="if-card side-card">
            <h3>馆藏档案</h3>
            <table class="meta-table">
              <tbody>
                <tr v-if="active.author"><td>AUTHOR</td><td>{{ active.author }}</td></tr>
                <tr><td>FORMAT</td><td>{{ active.fmt }} · {{ active.ver }}</td></tr>
                <tr v-if="active.serial"><td>BUILD</td><td class="if-mono mono-xs">{{ active.serial }}</td></tr>
                <tr><td>FILE</td><td class="if-mono path-cell">{{ active.story }}</td></tr>
              </tbody>
            </table>
            <p v-if="active.desc" class="if-muted desc-small">{{ active.desc }}</p>
          </div>
        </aside>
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
.continue-title { font-family: "Noto Serif SC", serif; font-size: 20px; font-weight: 700; color: var(--if-text); margin-top: 4px; }
.lobby-feature { margin-bottom: 38px; }
.lobby-picker { padding: 26px; }
.lobby-picker h3 { font-family: "Noto Serif SC", serif; margin: 0 0 6px; font-size: 20px; color: var(--if-text); }
.lobby-picker p { margin: 0 0 14px; font-size: 14px; }
.story-select { width: 100%; background: var(--if-bg); border: 1px solid var(--if-line-strong); border-radius: 8px; padding: 10px 12px; font-size: 13.5px; color: var(--if-text); outline: none; }
.story-select:focus { border-color: var(--if-brand); }
.lobby-tips { margin-top: 16px; font-size: 12.5px; color: var(--if-muted); line-height: 2; }
.lobby-sub { font-family: "Noto Serif SC", serif; font-size: 23px; margin: 0 0 18px; color: var(--if-text); }
.lobby-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 18px; }
.lobby-card { padding: 20px; color: var(--if-text); transition: border-color .2s, transform .2s; }
.lobby-card:hover { border-color: var(--if-brand); transform: translateY(-2px); }
.lobby-card h3 { font-family: "Noto Serif SC", serif; font-size: 19px; margin: 12px 0 8px; }
.lobby-card p { font-size: 13px; line-height: 1.65; margin: 0 0 16px; }
.start-link { font-size: 12px; }

.player-bar { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; margin-bottom: 16px; }
.player-bar-left { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.player-bar h1 { font-family: "Noto Serif SC", serif; font-size: 22px; margin: 0; line-height: 1.3; color: var(--if-text); }
.bar-meta { font-size: 12px; color: var(--if-muted); }
.player-actions { display: flex; gap: 7px; flex-wrap: wrap; }
.v6-banner { background: var(--if-amber-soft); color: var(--if-amber); font-size: 13px; border-radius: 9px; padding: 10px 14px; margin-bottom: 14px; }
.v6-banner a { color: inherit; text-decoration: underline; }

.player-grid { display: grid; grid-template-columns: minmax(0, 1fr) 290px; gap: 20px; align-items: start; }
.player-shell { border-radius: 13px; overflow: hidden; border: 1px solid rgba(139, 227, 168, 0.28); background: #0b100d; box-shadow: var(--if-shadow); }
.if-statusbar { display: flex; justify-content: space-between; gap: 14px; background: #d8e5db; color: #111a14; font-family: var(--vp-font-family-mono); font-size: 12px; font-weight: 600; padding: 8px 14px; }
.status-room { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.status-right { font-size: 10.5px; white-space: nowrap; opacity: 0.8; }
.frame-wrap { position: relative; height: calc(100vh - 205px); min-height: 560px; }
.parchment-frame { width: 100%; height: 100%; border: 0; display: block; background: #fff; }
.loading-overlay { position: absolute; inset: 0; background: #0b100d; color: #c4cfc6; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 30px; pointer-events: none; }
.loading-title { color: #8be3a8; font-size: 18px; }
.loading-overlay p { font-size: 13px; max-width: 420px; color: #8e9d92; }

.player-shell:fullscreen { border-radius: 0; border: 0; display: flex; flex-direction: column; }
.player-shell:fullscreen .frame-wrap { flex: 1; height: auto; }

.player-aside { display: flex; flex-direction: column; gap: 14px; }
.side-card { padding: 17px; margin: 0; }
.side-card h3 { font-family: "Noto Serif SC", serif; font-size: 15px; margin: 0 0 11px; color: var(--if-text); }
.tip-small { font-size: 11.5px; margin: 10px 0 0; line-height: 1.6; }
.hint-btn { width: 100%; margin-top: 12px; font-size: 11.5px !important; padding: 7px 8px !important; }
.cmd-table { display: flex; flex-direction: column; gap: 5px; font-size: 12px; }
.cmd-table div { display: flex; justify-content: space-between; gap: 8px; border-bottom: 1px solid var(--if-line); padding-bottom: 4px; }
.cmd-table div:last-child { border-bottom: 0; padding-bottom: 0; }
.cmd-table code { font-family: var(--vp-font-family-mono); font-size: 11px; background: var(--if-bg); color: var(--if-brand); padding: 1px 5px; border-radius: 4px; border: 0; }
.cmd-table span { color: var(--if-muted); font-size: 11.5px; }
.meta-table { width: 100%; font-size: 12px; border-collapse: collapse; }
.meta-table td { padding: 5px 0; border-bottom: 1px solid var(--if-line); vertical-align: top; color: var(--if-text-soft); }
.meta-table td:first-child { color: var(--if-muted); width: 64px; font-family: var(--vp-font-family-mono); font-size: 10.5px; }
.mono-xs { font-size: 10.5px !important; }
.path-cell { font-size: 10.5px !important; word-break: break-all; }
.desc-small { font-size: 12px; line-height: 1.65; margin: 10px 0 0; }

@media (max-width: 1100px) { .lobby-grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 980px) { .player-grid { grid-template-columns: 1fr; } }
@media (max-width: 680px) {
  .lobby-grid { grid-template-columns: 1fr; }
  .frame-wrap { height: 64vh; min-height: 440px; }
  .status-right { display: none; }
}
</style>
