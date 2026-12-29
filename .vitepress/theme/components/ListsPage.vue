<script setup lang="ts">
import { computed, reactive } from 'vue'
import { useLocale } from '../i18n'
import { CURATED_LISTS, type CuratedList, type ListItem } from '@data/lists'
import { GAMES, type Game } from '@data/games'

const { isEn, lp, pick } = useLocale()

const gameMap = computed(() => {
  const m: Record<string, Game> = {}
  for (const g of GAMES) m[g.id] = g
  return m
})

const onlyLocal = reactive<Record<string, boolean>>({})

function scrollToList(id: string) {
  if (typeof document !== 'undefined') {
    document.getElementById('if-list-' + id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

function titleOf(it: ListItem): string {
  return it.title || (it.gameId && gameMap.value[it.gameId]?.title) || ''
}
function authorOf(it: ListItem): string {
  if (it.author) return it.author
  if (it.gameId) {
    const g = gameMap.value[it.gameId]
    if (g) return isEn.value ? g.authorEn || g.author : g.author
  }
  return ''
}
function yearOf(it: ListItem): string {
  if (it.year) return String(it.year)
  if (it.gameId && gameMap.value[it.gameId]) return String(gameMap.value[it.gameId].year)
  return ''
}
function badgeOf(it: ListItem): string {
  if (it.gameId && gameMap.value[it.gameId]) return gameMap.value[it.gameId].ver
  return ''
}

function visibleItems(l: CuratedList): ListItem[] {
  if (l.filterable && onlyLocal[l.id]) return l.items.filter(i => !!i.gameId)
  return l.items
}

function localCount(l: CuratedList): number {
  return l.items.filter(i => i.gameId).length
}

function groupsOf(l: CuratedList): { key: string, label: string, items: ListItem[] }[] {
  const out: { key: string, label: string, items: ListItem[] }[] = []
  for (const it of l.items) {
    const key = it.group || ''
    const label = isEn.value ? (it.groupEn || key) : key
    let g = out[out.length - 1]
    if (!g || g.key !== key) {
      g = { key, label, items: [] }
      out.push(g)
    }
    g.items.push(it)
  }
  return out
}

const stats = computed(() => ({
  hosted: GAMES.length
}))
const listPlayableCount = computed(() => {
  const s = new Set<string>()
  for (const l of CURATED_LISTS) for (const it of l.items) if (it.gameId) s.add(it.gameId)
  return s.size
})
</script>

<template>
  <div class="if-wrap lists-page">
    <header class="lists-hero">
      <div class="if-eyebrow">INDEX · CURATED RANKINGS &amp; LISTS</div>
      <h1 class="serif-title">{{ pick('榜单与书单', 'Rankings & Reading Lists') }}</h1>
      <p class="hero-sub">
        {{ pick(
          `从社区票选、竞赛冠军、年度大奖到名作者亲荐：用五条公认的坐标系发现下一部必玩的互动小说。以下榜单合计覆盖了本站 ${listPlayableCount} 部可直接在浏览器游玩的作品（全站本地馆藏共 ${stats.hosted} 部）。`,
          `Community polls, competition winners, annual awards and author-curated picks — five trusted coordinates to find your next essential IF. Together they feature ${listPlayableCount} titles you can play directly in our browser library of ${stats.hosted} games.`
        ) }}
      </p>
      <div class="hero-principles">
        <span class="principle-chip">✓ {{ pick('全部注明公开出处', 'All sources cited') }}</span>
        <span class="principle-chip">✓ {{ pick('不自建投票或评分（纯静态站无后端）', 'No self-hosted ratings or votes (static site)') }}</span>
        <span class="principle-chip">✓ {{ pick('商业与 Twine/TADS 作品仅链外部', 'Commercial & Twine/TADS linked externally') }}</span>
      </div>
    </header>

    <nav class="lists-jump" :aria-label="pick('榜单目录', 'List sections')">
      <button v-for="(l, i) in CURATED_LISTS" :key="l.id" type="button" class="jump-btn" @click="scrollToList(l.id)">
        <span class="if-mono jump-num">0{{ i + 1 }}</span>
        <span>{{ isEn ? l.titleEn : l.title }}</span>
      </button>
    </nav>

    <section v-for="(l, idx) in CURATED_LISTS" :key="l.id" :id="'if-list-' + l.id" class="list-section">
      <div class="list-head">
        <div class="list-head-top">
          <div class="list-code if-mono">0{{ idx + 1 }} / {{ l.code }}</div>
          <div v-if="l.filterable" class="filter-bar">
            <button type="button" class="if-fpill" :class="{ active: !onlyLocal[l.id] }" @click="onlyLocal[l.id] = false">
              {{ pick('完整名单', 'Full list') }} ({{ l.items.length }})
            </button>
            <button type="button" class="if-fpill" :class="{ active: !!onlyLocal[l.id] }" @click="onlyLocal[l.id] = true">
              {{ pick('只看本站可玩', 'Playable here only') }} ({{ localCount(l) }})
            </button>
          </div>
        </div>
        <h2 class="serif-title list-title">{{ isEn ? l.titleEn : l.title }}</h2>
        <p class="list-subtitle">{{ isEn ? l.subtitleEn : l.subtitle }}</p>

        <div class="list-meta-row">
          <span class="if-pill if-pill-green">{{ pick(`本站可玩 ${localCount(l)} 部`, `${localCount(l)} playable here`) }}</span>
          <div class="source-links">
            <a :href="l.sourceUrl" target="_blank" rel="noopener" class="source-link if-green">{{ l.sourceName }} ↗</a>
            <a v-if="l.sourceUrl2" :href="l.sourceUrl2" target="_blank" rel="noopener" class="source-link if-green">{{ l.sourceName2 }} ↗</a>
          </div>
        </div>
        <p class="list-method">{{ isEn ? l.methodologyEn : l.methodology }}</p>
      </div>

      <!-- Grouped recommendation lists -->
      <div v-if="l.kind === 'group'" class="group-wrap">
        <div v-for="g in groupsOf(l)" :key="g.key" class="rec-group">
          <h3 class="group-title">
            <span class="if-mono group-bracket">[</span>{{ g.label }}<span class="if-mono group-bracket">]</span>
          </h3>
          <div class="item-list">
            <div v-for="(it, ii) in g.items" :key="ii" class="item-row">
              <div class="item-badge if-mono" :class="{ hosted: it.gameId }">{{ badgeOf(it) || 'EXT' }}</div>
              <div class="item-main">
                <div class="item-title-line">
                  <strong class="item-title">{{ titleOf(it) }}</strong>
                  <span v-if="authorOf(it) || yearOf(it)" class="item-author">
                    {{ [authorOf(it), yearOf(it)].filter(Boolean).join(' · ') }}
                  </span>
                </div>
                <p v-if="it.note || it.noteEn" class="item-note">{{ isEn ? (it.noteEn || it.note) : (it.note || it.noteEn) }}</p>
              </div>
              <div class="item-actions">
                <a v-if="it.gameId" :href="lp(`/play/?game=${it.gameId}`)" class="act-btn act-play">▶ {{ pick('在线玩', 'Play') }}</a>
                <a v-if="it.gameId && gameMap[it.gameId]?.ifdb" :href="gameMap[it.gameId].ifdb" target="_blank" rel="noopener" class="act-btn act-ext">IFDB ↗</a>
                <a v-else-if="!it.gameId && it.url" :href="it.url" target="_blank" rel="noopener" class="act-btn act-ext">IFDB ↗</a>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Ranked / yearly lists -->
      <div v-else class="item-list ranked-list">
        <div v-for="(it, ii) in visibleItems(l)" :key="l.id + '-' + ii" class="item-row">
          <div class="rank-badge if-mono" :class="{ top3: l.kind === 'rank' && it.rank !== undefined && it.rank <= 3 }">
            <template v-if="l.kind === 'rank'">{{ it.rank }}</template>
            <template v-else>{{ it.year }}</template>
          </div>
          <div class="item-main">
            <div class="item-title-line">
              <strong class="item-title">{{ titleOf(it) }}</strong>
              <span v-if="it.votes !== undefined" class="vote-chip if-mono">{{ it.votes }} {{ pick('票', 'votes') }}</span>
              <span v-if="it.meta" class="meta-chip if-mono">{{ it.meta }}</span>
            </div>
            <div class="item-sub">
              <span v-if="authorOf(it)">{{ authorOf(it) }}</span>
              <span v-if="l.kind === 'rank' && yearOf(it)"> · {{ yearOf(it) }}</span>
              <span v-if="it.gameId" class="local-dot"> · {{ pick('本站可玩', 'Playable here') }}</span>
            </div>
          </div>
          <div class="item-actions">
            <a v-if="it.gameId" :href="lp(`/play/?game=${it.gameId}`)" class="act-btn act-play">▶ {{ pick('在线玩', 'Play') }}</a>
            <a v-if="it.gameId && gameMap[it.gameId]?.ifdb" :href="gameMap[it.gameId].ifdb" target="_blank" rel="noopener" class="act-btn act-ext">IFDB ↗</a>
            <a v-else-if="!it.gameId && it.url" :href="it.url" target="_blank" rel="noopener" class="act-btn act-ext">IFDB ↗</a>
          </div>
        </div>
      </div>
    </section>

    <section class="external-more">
      <div class="if-eyebrow">MORE INDEXES</div>
      <h2 class="serif-title">{{ pick('还想继续挖？去 IFDB', 'Want to dig deeper? Visit IFDB') }}</h2>
      <p>
        {{ pick(
          'IFDB（Interactive Fiction Database）是互动小说领域最完整的作品目录与用户评分库。想按标签、引擎或年代自由筛选，可以直接去那边逛。',
          'IFDB (The Interactive Fiction Database) is the medium’s most comprehensive catalogue and rating index — filter by tag, system or year at your leisure.'
        ) }}
      </p>
      <div class="more-links">
        <a href="https://ifdb.org/" target="_blank" rel="noopener" class="if-btn if-btn-secondary">IFDB Home ↗</a>
        <a href="https://ifdb.org/search?browse" target="_blank" rel="noopener" class="if-btn if-btn-secondary">IFDB Browse &amp; Ratings ↗</a>
        <a :href="lp('/games/')" class="if-btn-primary">{{ pick('回本站游戏库（' + stats.hosted + ' 部）', 'Back to Game Library (' + stats.hosted + ')') }}</a>
      </div>
    </section>
  </div>
</template>

<style scoped>
.lists-page { padding-top: 4px; padding-bottom: 40px; }
.lists-hero { margin-bottom: 24px; }
.lists-hero h1 { font-size: clamp(26px, 4vw, 36px); margin: 8px 0 12px; }
.hero-sub { font-size: 14.5px; line-height: 1.8; color: var(--if-text-soft, var(--if-muted)); margin: 0 0 16px; }
.hero-principles { display: flex; flex-wrap: wrap; gap: 8px; }
.principle-chip { font-size: 12px; color: var(--if-muted); border: 1px dashed var(--if-line-strong); border-radius: 999px; padding: 4px 11px; }

.lists-jump {
  position: sticky; top: var(--vp-nav-height, 64px); z-index: 20;
  display: flex; gap: 6px; overflow-x: auto; padding: 8px 2px;
  background: color-mix(in srgb, var(--if-bg) 92%, transparent);
  backdrop-filter: blur(10px);
  border-top: 1px solid var(--if-line); border-bottom: 1px solid var(--if-line);
  margin-bottom: 32px; scrollbar-width: thin;
}
.jump-btn {
  flex-shrink: 0; display: inline-flex; align-items: center; gap: 6px;
  font-size: 12px; font-family: inherit; padding: 6px 11px;
  border-radius: 7px; border: 1px solid transparent; background: transparent; color: var(--if-muted); cursor: pointer;
}
.jump-btn:hover { color: var(--if-brand); background: var(--if-brand-soft); }
.jump-num { color: var(--if-brand); font-size: 11px; }

.list-section { scroll-margin-top: calc(var(--vp-nav-height, 64px) + 64px); margin-bottom: 48px; }
.list-head { border: 1px solid var(--if-line); background: var(--if-surface); border-radius: 12px; padding: 20px 22px; margin-bottom: 14px; }
.list-head-top { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; }
.list-code { font-size: 11px; color: var(--if-brand); letter-spacing: 0.12em; }
.filter-bar { display: flex; gap: 6px; flex-wrap: wrap; }
.list-title { font-size: clamp(20px, 3vw, 26px); margin: 8px 0 8px; }
.list-subtitle { font-size: 13.5px; color: var(--if-text-soft, var(--if-muted)); line-height: 1.75; margin: 0 0 12px; }
.list-meta-row { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 10px; }
.source-links { display: flex; gap: 14px; flex-wrap: wrap; }
.source-link { font-size: 12px; word-break: break-all; }
.list-method { font-size: 12px; line-height: 1.8; color: var(--if-muted); margin: 0; padding-top: 10px; border-top: 1px dashed var(--if-line); }

.group-title { font-size: 14px; font-weight: 600; color: var(--if-amber); margin: 22px 0 8px; }
.group-bracket { color: var(--if-muted); margin: 0 6px; font-weight: 400; }

.item-list { display: flex; flex-direction: column; gap: 8px; }
.item-row {
  display: flex; align-items: flex-start; gap: 14px;
  border: 1px solid var(--if-line); border-radius: 10px;
  background: var(--if-bg-soft, var(--if-surface)); padding: 13px 16px;
}
.item-row:hover { border-color: var(--if-line-strong); }
.rank-badge {
  flex-shrink: 0; min-width: 44px; height: 34px; padding: 0 6px; border-radius: 7px;
  display: inline-flex; align-items: center; justify-content: center;
  background: var(--if-surface); border: 1px solid var(--if-line);
  font-size: 13px; font-weight: 600; color: var(--if-muted);
}
.rank-badge.top3 { color: var(--if-brand); border-color: rgba(116, 216, 162, 0.4); background: var(--if-brand-soft); }
.item-badge {
  flex-shrink: 0; width: 52px; text-align: center; padding: 5px 4px; border-radius: 6px;
  font-size: 10px; border: 1px solid var(--if-line); color: var(--if-muted);
}
.item-badge.hosted { color: var(--if-brand); border-color: rgba(116, 216, 162, 0.3); background: var(--if-brand-soft); }

.item-main { flex: 1; min-width: 0; }
.item-title-line { display: flex; align-items: baseline; flex-wrap: wrap; gap: 4px 10px; }
.item-title { font-size: 14.5px; color: var(--if-text); word-break: break-word; }
.item-author { font-size: 12px; color: var(--if-muted); }
.vote-chip { font-size: 11px; color: var(--if-amber); background: var(--if-amber-soft); border-radius: 4px; padding: 1px 6px; }
.meta-chip { font-size: 10.5px; color: var(--if-muted); border: 1px solid var(--if-line); border-radius: 4px; padding: 1px 6px; }
.item-sub { font-size: 12px; color: var(--if-muted); margin-top: 4px; line-height: 1.5; }
.local-dot { color: var(--if-brand); }
.item-note { font-size: 12.5px; color: var(--if-muted); line-height: 1.7; margin: 6px 0 0; }

.item-actions { flex-shrink: 0; display: flex; align-items: center; gap: 6px; flex-wrap: wrap; justify-content: flex-end; }
.act-btn {
  display: inline-flex; align-items: center; justify-content: center;
  font-size: 12px; line-height: 1; padding: 7px 11px; border-radius: 7px;
  border: 1px solid var(--if-line); text-decoration: none !important; white-space: nowrap;
}
.act-play { color: var(--if-brand-ink); background: var(--if-brand); border-color: var(--if-brand); font-weight: 600; }
.serif-title { font-family: "Noto Serif SC", Georgia, serif; letter-spacing: -0.01em; }
.act-play:hover { filter: brightness(1.08); }
.act-ext { color: var(--if-brand); background: transparent; }
.act-ext:hover { border-color: var(--if-brand); background: var(--if-brand-soft); }

.external-more { border: 1px dashed var(--if-line-strong); border-radius: 12px; padding: 22px; }
.external-more h2 { font-size: 20px; margin: 6px 0 10px; }
.external-more p { font-size: 13px; color: var(--if-muted); line-height: 1.8; margin: 0 0 16px; }
.more-links { display: flex; flex-wrap: wrap; gap: 10px; }

@media (max-width: 640px) {
  .lists-jump { margin-left: 0; margin-right: 0; padding-left: 6px; padding-right: 6px; border-radius: 10px; }
  .list-head { padding: 15px 15px; }
  .list-head-top { flex-direction: column; align-items: flex-start; }
  .item-row {
    display: grid; grid-template-columns: 44px minmax(0, 1fr); gap: 8px 11px; padding: 12px;
  }
  .item-badge { width: 44px; }
  .rank-badge { min-width: 0; width: 44px; font-size: 12px; }
  .item-main { grid-column: 2; grid-row: 1; }
  .item-row > .item-badge, .item-row > .rank-badge { grid-column: 1; grid-row: 1; }
  .item-actions { grid-column: 2; justify-content: flex-start; margin-top: 2px; }
  .act-btn { padding: 8px 13px; min-height: 34px; }
}
</style>
