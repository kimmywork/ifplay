<script setup lang="ts">
import { ref } from 'vue'
import { withBase } from 'vitepress'
import { AUTHORING_ITEMS, LINK_GROUPS, ROGUELIKE_ITEMS, TOOL_LINKS, cleanLabel } from '@data/resources'
import { useLocale } from '../i18n'

const { lp, pick } = useLocale()
const showMap = ref(false)
const linkGroups = LINK_GROUPS

const columns = [
  { title: '核心社区与数据库', titleEn: 'Communities & Databases', sub: '找游戏、看评论、年度竞赛与社区讨论', subEn: 'Discovery, reviews, annual competitions and community hubs', items: linkGroups['Useful links'] || [] },
  { title: '游玩指南与推荐书单', titleEn: 'Playing Guides & Reading Lists', sub: '第一次玩 IF，或不知道下一部玩什么', subEn: 'Where to begin, or what to play next', items: [...(linkGroups['Guides'] || []), ...(linkGroups['Games'] || [])] },
  { title: '理论与文章', titleEn: 'Essays & Theory', sub: '迷宫、非线性叙事、超文本与选择模式', subEn: 'Mazes, non-linear narrative, hypertext and choice structures', items: linkGroups['Other links and articles'] || [] }
]

function domainOf(url: string): string {
  try { return new URL(url).hostname.replace(/^www\./, '') } catch (_) { return '' }
}
</script>

<template>
  <div class="if-wrap resources-page">
    <div class="if-page-head">
      <div class="if-eyebrow">BOOKMARKS &amp; UTILITIES</div>
      <h1>{{ pick('资源与工具', 'Resources & Tools') }}</h1>
      <p>{{ pick('原 README 中多年积累的优质入口、推荐书单与理论文章全部结构化保留；下方附字符美学与 Roguelike 邻接清单，以及地图笔记工具。外部站点名称保留英文原文。', 'Curated links, reading lists and theory essays from the original README, plus roguelike neighbors and the maze map tool. External site names are kept in their original English.') }}</p>
    </div>

    <div class="res-grid-3">
      <div v-for="c in columns" :key="c.titleEn" class="res-col if-card">
        <h2>{{ pick(c.title, c.titleEn) }}</h2>
        <p class="col-sub if-muted">{{ pick(c.sub, c.subEn) }}</p>
        <a v-for="l in c.items" :key="l.url + l.label" class="res-link" :href="l.url" target="_blank" rel="noopener">
          <span>{{ cleanLabel(l.label) }}</span>
          <small class="if-mono">{{ domainOf(l.url) || '↗' }}</small>
        </a>
      </div>
    </div>

    <section class="block-section">
      <div class="if-card authoring-card">
        <div class="auth-head">
          <div>
            <h2>{{ pick('创作系统与编程语言', 'Authoring Systems & Languages') }}</h2>
            <p class="if-muted">{{ pick('Inform 6 / 7、TADS、Hugo、Borogove 与历史上的 MDL、A-code 工具链。', 'Inform 6 / 7, TADS, Hugo, Borogove, plus the historic MDL and A-code toolchains.') }}</p>
          </div>
          <a class="if-btn if-btn-secondary if-btn-sm" :href="lp('/guides/')">{{ pick('查看本地手册 PDF →', 'Local manual PDFs →') }}</a>
        </div>
        <div class="auth-grid">
          <a v-for="l in AUTHORING_ITEMS" :key="l.url" class="res-link" :href="l.url" target="_blank" rel="noopener">
            <span>{{ cleanLabel(l.label) }}</span>
            <small class="if-mono">{{ domainOf(l.url) }}</small>
          </a>
        </div>
      </div>
    </section>

    <section class="block-section">
      <div class="section-head-row">
        <div>
          <h2 class="sec-title">{{ pick('邻接清单：Roguelike 与字符美学', 'Adjacent Worlds: Roguelikes & ASCII Aesthetics') }}</h2>
          <p class="if-muted sec-sub">{{ pick('Non-IF, but with a similar soul —— 回合制 ASCII 世界的另一片天地。', 'Not IF in the parser sense, but cut from the same cloth — turn-based worlds rendered in characters.') }}</p>
        </div>
        <span class="if-mono if-muted count-text">{{ ROGUELIKE_ITEMS.length }} LINKS</span>
      </div>
      <div class="rogue-grid">
        <a v-for="r in ROGUELIKE_ITEMS" :key="r.url" class="rogue-card if-card" :href="r.url" target="_blank" rel="noopener">
          <span class="if-mono if-amber rogue-at">@</span>
          <span class="rogue-name">{{ cleanLabel(r.label) }}</span>
          <small class="if-mono if-muted rogue-domain">{{ domainOf(r.url) }}</small>
        </a>
      </div>
    </section>

    <section id="map-tool" class="block-section">
      <div class="section-head-row">
        <div>
          <div class="if-eyebrow" style="margin-bottom:8px;">BUILT-IN TOOL</div>
          <h2 class="sec-title">{{ pick('迷宫地图与笔记工具', 'Maze Map & Notes Tool') }}</h2>
          <p class="if-muted sec-sub">
            {{ pick('直接沿用你现有的 tools/map/ifmap.html（房间画布、方位连线、Z 轴层与本地存储）。文件位置不变，原有 if-map-rooms 浏览器数据无缝保留。', 'Powered by the original tools/map/ifmap.html (room canvas, compass links, Z-levels and local storage). Its URL and your existing if-map-rooms browser data remain untouched.') }}
          </p>
        </div>
        <div class="map-btns">
          <a class="if-btn if-btn-secondary if-btn-sm" :href="withBase('/tools/map/ifmap.html')" target="_blank" rel="noopener">↗ {{ pick('新窗口全屏打开', 'Open full window') }}</a>
          <button type="button" class="if-btn if-btn-primary if-btn-sm" @click="showMap = !showMap">{{ showMap ? pick('收起内嵌工具', 'Collapse map') : pick('在此页内嵌打开', 'Embed on this page') }}</button>
        </div>
      </div>

      <div v-if="showMap" class="map-frame-wrap">
        <iframe src="/tools/map/ifmap.html" title="Interactive Fiction Map and Notes Tool" class="map-frame"></iframe>
      </div>
      <div v-else class="if-card map-placeholder">
        <svg width="96" height="68" viewBox="0 0 88 66" fill="none" aria-hidden="true">
          <rect x="4" y="24" width="24" height="18" rx="3" stroke="var(--if-brand)" stroke-width="1.6" fill="var(--if-surface)"/>
          <rect x="56" y="4" width="26" height="18" rx="3" stroke="var(--if-amber)" stroke-width="1.6" fill="var(--if-surface)"/>
          <rect x="56" y="44" width="26" height="18" rx="3" stroke="var(--if-brand)" stroke-width="1.6" fill="var(--if-surface)"/>
          <path d="M28 33h14V13h14M42 33v20h14" stroke="var(--if-brand)" stroke-width="1.6"/>
        </svg>
        <div class="map-ph-text">
          <h3>Interactive Fiction Map and Notes Tool</h3>
          <p class="if-muted">{{ pick('点击「在此页内嵌打开」按需加载。手机或平板建议使用「新窗口全屏打开」以获得更宽的画布。也可直接访问：', 'Click “Embed on this page” to load it. On phones and tablets, “Open full window” gives a wider canvas. Direct URL: ') }}<span class="if-mono if-green">/tools/map/ifmap.html</span></p>
        </div>
      </div>
    </section>

    <section class="block-section desktop-tools">
      <div class="if-card tools-strip">
        <strong>{{ pick('桌面解释器与更多工具：', 'Desktop interpreters & more:') }}</strong>
        <a v-for="t in TOOL_LINKS" :key="t.url" :href="t.url" target="_blank" rel="noopener" class="if-green">{{ cleanLabel(t.label) }} ↗</a>
        <a href="https://iplayif.com/" target="_blank" rel="noopener" class="if-green">Parchment iplayif ↗</a>
      </div>
    </section>
  </div>
</template>

<style scoped>
.resources-page { padding-bottom: 76px; }
.res-grid-3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; }
.res-col { padding: 21px; min-width: 0; }
.res-col h2 { font-family: "Noto Serif SC", Georgia, serif; font-size: 18px; margin: 0 0 4px; color: var(--if-text); }
.col-sub { font-size: 12px; margin: 0 0 12px; }
.res-link { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; padding: 8px 0; font-size: 13px; color: var(--if-text-soft); border-bottom: 1px solid transparent; line-height: 1.45; }
.res-link:hover { color: var(--if-brand); }
.res-link span { overflow-wrap: break-word; min-width: 0; }
.res-link small { font-size: 10px; color: var(--if-muted); flex-shrink: 0; max-width: 42%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

.block-section { margin-top: 48px; padding-top: 38px; border-top: 1px solid var(--if-line); }
.authoring-card { padding: 24px; }
.auth-head { display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap; margin-bottom: 16px; }
.auth-head h2 { font-family: "Noto Serif SC", Georgia, serif; font-size: 22px; margin: 0 0 4px; color: var(--if-text); }
.auth-head p { margin: 0; font-size: 13px; }
.auth-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 0 28px; }

.section-head-row { display: flex; justify-content: space-between; align-items: flex-end; gap: 20px; flex-wrap: wrap; margin-bottom: 20px; }
.sec-title { font-family: "Noto Serif SC", Georgia, serif; font-size: 26px; margin: 0 0 6px; color: var(--if-text); }
.sec-sub { font-size: 13.5px; margin: 0; max-width: 760px; line-height: 1.7; }
.count-text { font-size: 11.5px; }

.rogue-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
.rogue-card { display: flex; align-items: center; gap: 9px; padding: 13px 15px; color: var(--if-text-soft); flex-wrap: wrap; min-width: 0; }
.rogue-card:hover { border-color: var(--if-brand); color: var(--if-brand); }
.rogue-at { font-weight: 600; }
.rogue-name { font-size: 13.5px; font-weight: 500; overflow-wrap: break-word; }
.rogue-domain { width: 100%; font-size: 10px; padding-left: 19px; overflow: hidden; text-overflow: ellipsis; }

.map-btns { display: flex; gap: 8px; flex-wrap: wrap; }
.map-frame-wrap { border: 1px solid var(--if-line-strong); border-radius: 13px; overflow: hidden; background: #fff; }
.map-frame { width: 100%; height: 76vh; height: 76dvh; min-height: 620px; border: 0; display: block; }
.map-placeholder { padding: 30px; display: flex; align-items: center; gap: 24px; flex-wrap: wrap; }
.map-placeholder svg { flex-shrink: 0; }
.map-ph-text { flex: 1 1 240px; min-width: 0; }
.map-placeholder h3 { font-family: "Noto Serif SC", Georgia, serif; font-size: 20px; margin: 0 0 6px; color: var(--if-text); }
.map-placeholder p { font-size: 13.5px; margin: 0; max-width: 720px; line-height: 1.7; overflow-wrap: anywhere; }
.tools-strip { padding: 16px 20px; display: flex; align-items: center; flex-wrap: wrap; gap: 14px 18px; font-size: 13px; }
.desktop-tools { margin-top: 20px; padding-top: 0; border-top: 0; }

@media (max-width: 1080px) { .res-grid-3 { grid-template-columns: 1fr; } .rogue-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (max-width: 720px) { .auth-grid, .rogue-grid { grid-template-columns: 1fr; } .sec-title { font-size: 22px; } }
@media (max-width: 480px) {
  .res-col, .authoring-card { padding: 17px 16px; }
  .map-placeholder { padding: 20px 18px; gap: 14px; }
  .map-btns { width: 100%; }
  .map-btns .if-btn { flex: 1 1 auto; }
  .map-frame { height: 70dvh; min-height: 520px; }
}
</style>
