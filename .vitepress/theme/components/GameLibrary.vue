<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { withBase } from 'vitepress'
import { GAMES, HINTS, SERIES_LABELS, SERIES_LABELS_EN, type SeriesId } from '@data/games'
import GameCard from './GameCard.vue'
import { useLocale } from '../i18n'

const props = defineProps<{
  heading?: string
  subheading?: string
  universeOnly?: boolean
}>()

const { isEn, lp, pick } = useLocale()

const effectiveHeading = computed(() => props.heading || (props.universeOnly
  ? pick('Zork 与大地下帝国', 'Zork & the Great Underground Empire')
  : pick('游戏库', 'Game Library')))
const effectiveSubheading = computed(() => props.subheading || (props.universeOnly
  ? pick('从 1979 年 Original Dungeon 的重编译版到三部曲、Zork Zero、ZTUU，连同同一批目录下的 Planetfall、Enchanter 三部曲、说明书、InvisiClues 与 DOS 源码档案。', 'From the 1979 Original Dungeon recompilation to the trilogy, Zork Zero and ZTUU — plus Planetfall, the Enchanter trilogy, PDF manuals, InvisiClues and DOS source archives stored alongside them.')
  : pick('从 1977 年的 Dungeon 到文字机关与心理对话实验。所有馆藏均托管在站内：可直接在浏览器中运行，也可下载 story file 用 Frotz / Lectrote 本地游玩。', 'From 1977’s Dungeon to linguistic puzzles and psychological dialogue experiments. Every title is hosted right here: play in the browser or download the story file for Frotz / Lectrote.')))

const q = ref('')
const fmt = ref<'all' | 'Z-machine' | 'Glulx'>('all')
const series = ref<SeriesId | 'all'>('all')
const licKind = ref<'all' | 'cc' | 'freeware' | 'commercial'>('all')

const seriesLabels = computed(() => (isEn.value ? SERIES_LABELS_EN : SERIES_LABELS))
const baseGames = computed(() => (props.universeOnly ? GAMES.filter((g) => g.series !== 'standalone') : GAMES))
const seriesOptions = computed(() => {
  const keys: (SeriesId | 'all')[] = ['all', 'zork', 'planetfall', 'enchanter', 'standalone']
  return keys
    .filter((k) => !(props.universeOnly && k === 'standalone'))
    .map((k) => ({ key: k, label: seriesLabels.value[k] }))
})

const filtered = computed(() => {
  const query = q.value.trim().toLowerCase()
  return baseGames.value.filter((g) => {
    if (fmt.value !== 'all' && g.fmt !== fmt.value) return false
    if (series.value !== 'all' && g.series !== series.value) return false
    if (licKind.value !== 'all' && g.licenseKind !== licKind.value) return false
    const hay = `${g.title} ${g.author} ${g.desc} ${g.descEn || ''} ${g.tags.join(' ')} ${(g.tagsEn || []).join(' ')}`.toLowerCase()
    if (query && !hay.includes(query)) return false
    return true
  })
})

function reset() {
  q.value = ''
  fmt.value = 'all'
  series.value = 'all'
  licKind.value = 'all'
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
      <h1>{{ effectiveHeading }}</h1>
      <p>{{ effectiveSubheading }}</p>
    </div>

    <div v-if="!universeOnly" class="quick-banner">
      <span class="if-mono if-amber">{{ pick('ZORK 专架', 'ZORK SHELF') }}</span>
      <span class="quick-text">{{ pick('想按时间线浏览 Zork 三部曲、Planetfall、Enchanter、说明书与 InvisiClues？', 'Browse the Zork trilogy, Planetfall, Enchanter, manuals and InvisiClues on one shelf?') }}</span>
      <a :href="lp('/games/z-machine/zork/')" class="if-green quick-link">{{ pick('打开 Zork 专架 →', 'Open the Zork shelf →') }}</a>
      <a :href="lp('/lists/')" class="if-green quick-link">{{ pick('或看五份榜单 →', 'Or browse rankings →') }}</a>
    </div>

    <div class="if-filter-panel">
      <div class="filter-row">
        <div class="search-box">
          <span class="if-mono">&gt;</span>
          <input v-model="q" :placeholder="pick('搜索标题、作者、标签或简介（如 Zork / Emily）', 'Search title, author or tag (e.g. Zork, Emily)…')" aria-label="Search games">
        </div>
        <div class="pill-group">
          <button v-for="f in (['all', 'Z-machine', 'Glulx'] as const)" :key="f" type="button" class="if-fpill" :class="{ active: fmt === f }" @click="fmt = f">
            {{ f === 'all' ? pick('全部平台', 'All platforms') : f }}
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
      <div v-if="!universeOnly" class="filter-row sub-row">
        <span class="filter-label">LICENSE</span>
        <div class="pill-group">
          <button v-for="l in (['all', 'cc', 'freeware', 'commercial'] as const)" :key="l" type="button" class="if-fpill" :class="{ active: licKind === l }" @click="licKind = l">
            {{ l === 'all' ? pick('全部授权', 'All licenses') : l === 'cc' ? pick('CC 开放许可', 'CC licensed') : l === 'freeware' ? 'Freeware' : pick('商业 / 未明确', 'Commercial / Unspecified') }}
          </button>
        </div>
        <a :href="lp('/legal/#licenses')" class="lic-hint if-green">{{ pick('授权说明 →', 'About licenses →') }}</a>
      </div>
    </div>

    <div v-if="filtered.length" class="grid-3 game-results">
      <GameCard v-for="g in filtered" :key="g.id" :game="g" />
    </div>
    <div v-else class="empty-state game-results">
      <div class="if-mono empty-code">? It seems darker than expected.</div>
      <p>{{ pick('没有找到符合条件的游戏。', 'No games match the current filters.') }} <button type="button" class="if-fpill" @click="reset">{{ pick('重置筛选', 'Reset filters') }}</button></p>
    </div>

    <div class="archive-section">
      <div class="archive-grid">
        <div class="if-card archive-card">
          <h3>{{ pick(`InvisiClues 官方提示程序（${HINTS.length} 份 Z5）`, `Official InvisiClues Programs (${HINTS.length} Z5 files)`) }}</h3>
          <p class="if-muted">{{ pick('Infocom 的“隐形提示”本身也是 Z-machine 故事文件。可以在线运行或下载到本地解释器，按梯度查看提示而不被直接剧透。', 'Infocom’s “invisible clues” are themselves Z-machine story files. Run them online or download them locally to read graduated hints without outright spoilers.') }}</p>
          <ul class="hint-list">
            <li v-for="h in HINTS" :key="h.id">
              <span class="if-mono hint-name">{{ h.title.replace('InvisiClues — ', '') }}</span>
              <span class="hint-actions">
                <a :href="lp(`/play/?hint=${h.id}`)" class="if-green">{{ pick('在线运行', 'Run online') }}</a>
                <a :href="withBase(h.story)" :download="h.story.split('/').pop()" class="if-muted">{{ pick('下载', 'Download') }}</a>
              </span>
            </li>
          </ul>
        </div>

        <div class="if-card archive-card">
          <h3>{{ pick('DOS Dungeon 历史源码档案', 'Historical DOS Dungeon & Source Archives') }}</h3>
          <p class="if-muted">{{ pick('仓库原有的 DOS 可执行版本与 FORTRAN 源码完整保留。它们作为历史资料归档，不与浏览器 story file 混淆。', 'Original DOS executables and FORTRAN source files from this repository are preserved here as historical archives, separate from browser-playable story files.') }}</p>
          <div class="archive-links">
            <a :href="withBase('/games/z-machine/zork/dungn25a/DUNGEON.EXE')" class="if-mono archive-link">▸ dungn25a / DUNGEON.EXE {{ pick('（DOS 2.5A 可执行文件）', '(DOS 2.5A executable)') }} ↓</a>
            <a :href="withBase('/games/z-machine/zork/dungn25a/README')" target="_blank" class="if-mono archive-link">▸ dungn25a / README ↗</a>
            <a :href="withBase('/games/z-machine/zork/dungn32b/dungeon.exe')" class="if-mono archive-link">▸ dungn32b / dungeon.exe {{ pick('（DOS 3.2B 移植）', '(DOS 3.2B port)') }} ↓</a>
            <a :href="withBase('/games/z-machine/zork/dungn32b/dungeon.txt')" target="_blank" class="if-mono archive-link">▸ dungn32b / dungeon.txt {{ pick('（游戏说明）', '(notes)') }} ↗</a>
            <a :href="withBase('/games/z-machine/zork/dungn32b/hints.txt')" target="_blank" class="if-mono archive-link">▸ dungn32b / hints.txt {{ pick('（文字提示）', '(hints)') }} ↗</a>
            <a :href="withBase('/games/z-machine/zork/dungn32b/src/dungeon.f')" target="_blank" class="if-mono archive-link">▸ dungn32b/src/ — {{ pick('FORTRAN 源码（9 个 .f 文件）', 'FORTRAN source (9 .f files)') }} ↗</a>
          </div>
          <div class="frotz-box">
            {{ pick('本地游玩推荐：', 'Recommended local interpreters: ') }}<a href="https://davidgriffith.gitlab.io/frotz/" target="_blank" rel="noopener" class="if-green">Frotz ↗</a> {{ pick('或', 'or') }} <a href="https://github.com/erkyrath/lectrote/releases" target="_blank" rel="noopener" class="if-green">Lectrote ↗</a>{{ pick('（同时支持 Z-machine 与 Glulx）。', ' (both support Z-machine and Glulx).') }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.games-page { padding-bottom: 72px; }
.quick-banner {
  display: flex; align-items: center; gap: 10px 12px; flex-wrap: wrap;
  background: var(--if-amber-soft); border: 1px solid var(--if-line); border-radius: 10px;
  padding: 11px 16px; margin-bottom: 16px; font-size: 13px;
}
.quick-banner .if-mono { font-size: 11px; font-weight: 600; }
.quick-text { color: var(--if-text-soft); flex: 1 1 240px; }
.quick-link { margin-left: auto; font-weight: 600; white-space: nowrap; }

.filter-row { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.sub-row { margin-top: 13px; padding-top: 13px; border-top: 1px solid var(--if-line); }
.search-box { position: relative; flex: 1 1 230px; max-width: 420px; }
.search-box span { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--if-muted); font-size: 13px; }
.search-box input {
  width: 100%; background: var(--if-bg); border: 1px solid var(--if-line-strong); border-radius: 8px;
  padding: 9px 12px 9px 34px; font-size: 14px; outline: none; color: var(--if-text);
}
.search-box input:focus { border-color: var(--if-brand); }
.pill-group { display: flex; gap: 6px; flex-wrap: wrap; }
.filter-label { font-family: var(--vp-font-family-mono); font-size: 11.5px; color: var(--if-muted); min-width: 48px; }
.count-label { font-size: 11.5px; color: var(--if-muted); margin-left: auto; }
.lic-hint { font-size: 12px; margin-left: auto; }

.grid-3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; }
.game-results { margin-bottom: 52px; }
.empty-state { text-align: center; padding: 56px 18px; background: var(--if-surface); border: 1px dashed var(--if-line-strong); border-radius: 13px; color: var(--if-muted); }
.empty-code { font-size: 18px; margin-bottom: 10px; color: var(--if-brand); }

.archive-section { border-top: 1px solid var(--if-line); padding-top: 44px; }
.archive-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px; }
.archive-card { padding: 24px; min-width: 0; }
.archive-card h3 { font-family: "Noto Serif SC", Georgia, serif; font-size: 19px; margin: 0 0 10px; color: var(--if-text); }
.archive-card p { font-size: 13px; margin: 0 0 16px; line-height: 1.7; }
.hint-list { list-style: none; margin: 0; padding: 0; }
.hint-list li { display: flex; justify-content: space-between; align-items: center; gap: 10px; padding: 9px 0; border-bottom: 1px solid var(--if-line); font-size: 13px; }
.hint-list li:last-child { border-bottom: 0; }
.hint-name { font-size: 12px; color: var(--if-text-soft); overflow-wrap: anywhere; }
.hint-actions { display: flex; gap: 12px; font-size: 12px; flex-shrink: 0; white-space: nowrap; }
.archive-links { display: flex; flex-direction: column; gap: 10px; }
.archive-link { font-size: 12px; color: var(--if-text-soft); word-break: break-word; }
.archive-link:hover { color: var(--if-brand); }
.frotz-box { margin-top: 18px; padding-top: 14px; border-top: 1px solid var(--if-line); font-size: 12.5px; color: var(--if-muted); line-height: 1.7; }

@media (max-width: 1060px) { .grid-3 { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 760px) { .grid-3, .archive-grid { grid-template-columns: 1fr; } .quick-link { margin-left: 0; } }
@media (max-width: 480px) {
  .archive-card { padding: 18px; }
  .count-label { margin-left: 0; }
  .search-box { flex-basis: 100%; max-width: none; }
}
</style>
