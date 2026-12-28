<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { withBase } from 'vitepress'
import { GAMES, HINTS, SERIES_LABELS, type SeriesId } from '@data/games'
import GameCard from './GameCard.vue'

const props = withDefaults(
  defineProps<{
    heading?: string
    subheading?: string
    universeOnly?: boolean
  }>(),
  {
    heading: '游戏库',
    subheading: '从 1977 年的 Dungeon 到文字机关与心理对话实验。所有馆藏均托管在站内：可直接在浏览器中运行，也可下载 story file 用 Frotz / Lectrote 本地游玩。',
    universeOnly: false
  }
)

const q = ref('')
const fmt = ref<'all' | 'Z-machine' | 'Glulx'>('all')
const series = ref<SeriesId | 'all'>('all')

const baseGames = computed(() => (props.universeOnly ? GAMES.filter((g) => g.series !== 'standalone') : GAMES))
const seriesOptions = computed(() => {
  const keys: (SeriesId | 'all')[] = ['all', 'zork', 'planetfall', 'enchanter', 'standalone']
  return keys
    .filter((k) => !(props.universeOnly && k === 'standalone'))
    .map((k) => ({ key: k, label: SERIES_LABELS[k] }))
})

const filtered = computed(() => {
  const query = q.value.trim().toLowerCase()
  return baseGames.value.filter((g) => {
    if (fmt.value !== 'all' && g.fmt !== fmt.value) return false
    if (series.value !== 'all' && g.series !== series.value) return false
    if (query && !(g.title + ' ' + g.author + ' ' + g.desc + ' ' + g.tags.join(' ')).toLowerCase().includes(query)) return false
    return true
  })
})

function reset() {
  q.value = ''
  fmt.value = 'all'
  series.value = 'all'
}

onMounted(() => {
  const params = new URLSearchParams(window.location.search)
  const s = params.get('series') as SeriesId | null
  if (s && Object.prototype.hasOwnProperty.call(SERIES_LABELS, s) && s !== 'all') series.value = s
})
</script>

<template>
  <div class="if-wrap games-page">
    <div class="if-page-head">
      <div class="if-eyebrow">GAME SHELF · {{ baseGames.length }} STORY FILES</div>
      <h1>{{ heading }}</h1>
      <p>{{ subheading }}</p>
    </div>

    <div v-if="!universeOnly" class="quick-banner">
      <span class="if-mono if-amber">ZORK 专架</span>
      <span class="quick-text">想按时间线浏览 Zork 三部曲、Planetfall、Enchanter、说明书与 InvisiClues？</span>
      <a :href="withBase('/games/z-machine/zork/')" class="if-green quick-link">打开 Zork 专架 →</a>
    </div>

    <div class="if-filter-panel">
      <div class="filter-row">
        <div class="search-box">
          <span class="if-mono">&gt;</span>
          <input v-model="q" placeholder="搜索标题、作者、标签或简介（如 Zork / Emily）" aria-label="搜索游戏">
        </div>
        <div class="pill-group">
          <button v-for="f in (['all', 'Z-machine', 'Glulx'] as const)" :key="f" type="button" class="if-fpill" :class="{ active: fmt === f }" @click="fmt = f">
            {{ f === 'all' ? '全部平台' : f }}
          </button>
        </div>
        <span class="if-mono count-label">{{ filtered.length }} / {{ baseGames.length }} ITEMS</span>
      </div>
      <div class="filter-row sub-row">
        <span class="filter-label">SERIES</span>
        <div class="pill-group">
          <button v-for="s in seriesOptions" :key="s.key" type="button" class="if-fpill" :class="{ active: series === s.key }" @click="series = s.key">{{ s.label }}</button>
        </div>
      </div>
    </div>

    <div v-if="filtered.length" class="grid-3 game-results">
      <GameCard v-for="g in filtered" :key="g.id" :game="g" />
    </div>
    <div v-else class="empty-state game-results">
      <div class="if-mono empty-code">? It seems darker than expected.</div>
      <p>没有找到符合条件的游戏。<button type="button" class="if-fpill" @click="reset">重置筛选</button></p>
    </div>

    <div class="archive-section">
      <div class="archive-grid">
        <div class="if-card archive-card">
          <h3>InvisiClues 官方提示程序（{{ HINTS.length }} 份 Z5）</h3>
          <p class="if-muted">Infocom 的“隐形提示”本身也是 Z-machine 故事文件。可以在线运行或下载到本地解释器，按梯度查看提示而不被直接剧透。</p>
          <ul class="hint-list">
            <li v-for="h in HINTS" :key="h.id">
              <span class="if-mono hint-name">{{ h.title.replace('InvisiClues — ', '') }}</span>
              <span class="hint-actions">
                <a :href="withBase(`/play/?hint=${h.id}`)" class="if-green">在线运行</a>
                <a :href="withBase(h.story)" :download="h.story.split('/').pop()" class="if-muted">下载</a>
              </span>
            </li>
          </ul>
        </div>

        <div class="if-card archive-card">
          <h3>DOS Dungeon 历史源码档案</h3>
          <p class="if-muted">仓库原有的 DOS 可执行版本与 FORTRAN 源码完整保留。它们作为历史资料归档，不与浏览器 story file 混淆。</p>
          <div class="archive-links">
            <a :href="withBase('/games/z-machine/zork/dungn25a/DUNGEON.EXE')" class="if-mono archive-link">▸ dungn25a / DUNGEON.EXE（DOS 2.5A 可执行文件）↓</a>
            <a :href="withBase('/games/z-machine/zork/dungn25a/README')" target="_blank" class="if-mono archive-link">▸ dungn25a / README ↗</a>
            <a :href="withBase('/games/z-machine/zork/dungn32b/dungeon.exe')" class="if-mono archive-link">▸ dungn32b / dungeon.exe（DOS 3.2B 移植）↓</a>
            <a :href="withBase('/games/z-machine/zork/dungn32b/dungeon.txt')" target="_blank" class="if-mono archive-link">▸ dungn32b / dungeon.txt（游戏说明）↗</a>
            <a :href="withBase('/games/z-machine/zork/dungn32b/hints.txt')" target="_blank" class="if-mono archive-link">▸ dungn32b / hints.txt（文字提示）↗</a>
            <a :href="withBase('/games/z-machine/zork/dungn32b/src/dungeon.f')" target="_blank" class="if-mono archive-link">▸ dungn32b/src/ — FORTRAN 源码（9 个 .f 文件）↗</a>
          </div>
          <div class="frotz-box">
            本地游玩推荐：<a href="https://davidgriffith.gitlab.io/frotz/" target="_blank" rel="noopener" class="if-green">Frotz ↗</a> 或 <a href="https://github.com/erkyrath/lectrote/releases" target="_blank" rel="noopener" class="if-green">Lectrote ↗</a>（同时支持 Z-machine 与 Glulx）。
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.games-page { padding-bottom: 72px; }
.quick-banner {
  display: flex; align-items: center; gap: 12px; flex-wrap: wrap;
  background: var(--if-amber-soft); border: 1px solid var(--if-line); border-radius: 10px;
  padding: 11px 16px; margin-bottom: 16px; font-size: 13px;
}
.quick-banner .if-mono { font-size: 11px; font-weight: 600; }
.quick-text { color: var(--if-text-soft); }
.quick-link { margin-left: auto; font-weight: 600; }

.filter-row { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.sub-row { margin-top: 13px; padding-top: 13px; border-top: 1px solid var(--if-line); }
.search-box { position: relative; flex: 1; min-width: 230px; max-width: 420px; }
.search-box span { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--if-muted); font-size: 13px; }
.search-box input {
  width: 100%; background: var(--if-bg); border: 1px solid var(--if-line-strong); border-radius: 8px;
  padding: 9px 12px 9px 34px; font-size: 13.5px; outline: none; color: var(--if-text);
}
.search-box input:focus { border-color: var(--if-brand); }
.pill-group { display: flex; gap: 6px; flex-wrap: wrap; }
.filter-label { font-family: var(--vp-font-family-mono); font-size: 11.5px; color: var(--if-muted); min-width: 48px; }
.count-label { font-size: 11.5px; color: var(--if-muted); margin-left: auto; }

.grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
.game-results { margin-bottom: 52px; }
.empty-state { text-align: center; padding: 64px 20px; background: var(--if-surface); border: 1px dashed var(--if-line-strong); border-radius: 13px; color: var(--if-muted); }
.empty-code { font-size: 20px; margin-bottom: 10px; color: var(--if-brand); }

.archive-section { border-top: 1px solid var(--if-line); padding-top: 44px; }
.archive-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
.archive-card { padding: 24px; }
.archive-card h3 { font-family: "Noto Serif SC", serif; font-size: 19px; margin: 0 0 10px; color: var(--if-text); }
.archive-card p { font-size: 13px; margin: 0 0 16px; line-height: 1.7; }
.hint-list { list-style: none; margin: 0; padding: 0; }
.hint-list li { display: flex; justify-content: space-between; align-items: center; gap: 10px; padding: 7px 0; border-bottom: 1px solid var(--if-line); font-size: 13px; }
.hint-list li:last-child { border-bottom: 0; }
.hint-name { font-size: 12px; color: var(--if-text-soft); }
.hint-actions { display: flex; gap: 12px; font-size: 12px; flex-shrink: 0; }
.archive-links { display: flex; flex-direction: column; gap: 8px; }
.archive-link { font-size: 12px; color: var(--if-text-soft); }
.archive-link:hover { color: var(--if-brand); }
.frotz-box { margin-top: 18px; padding-top: 14px; border-top: 1px solid var(--if-line); font-size: 12.5px; color: var(--if-muted); }

@media (max-width: 1060px) { .grid-3 { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 760px) { .grid-3, .archive-grid { grid-template-columns: 1fr; } }
</style>
