<script setup lang="ts">
import { computed, ref } from 'vue'
import { withBase } from 'vitepress'
import { INFICOM_MANUALS } from '@data/games'
import { LOCAL_GUIDES, ONLINE_AUTHORING, SYSTEM_LABELS, SYSTEM_LABELS_EN } from '@data/guides'
import { useLocale } from '../i18n'

const { isEn, pick } = useLocale()
const sys = ref('all')
const sysLabels = computed(() => (isEn.value ? SYSTEM_LABELS_EN : SYSTEM_LABELS))
const localFiltered = computed(() => (sys.value === 'all' ? LOCAL_GUIDES : LOCAL_GUIDES.filter((g) => g.sys === sys.value)))
const hrefOf = (u: string) => encodeURI(withBase(u))
</script>

<template>
  <div class="if-wrap guides-page">
    <div class="if-page-head">
      <div class="if-eyebrow">MANUALS &amp; REFERENCES</div>
      <h1>{{ pick('手册与创作指南', 'Manuals & Authoring Guides') }}</h1>
      <p>{{ pick('本地 PDF 与 TXT 手册按创作系统归档整理，所有文件保持原有 /docs/guides/... 路径，点击在新标签页预览或下载。', 'Local PDF and TXT manuals organized by authoring system. Files keep their original /docs/guides/... URLs — click to preview or download in a new tab.') }}</p>
    </div>

    <div class="if-filter-panel">
      <div class="filter-line">
        <span class="filter-label">SYSTEM</span>
        <div class="pill-group">
          <button
            v-for="(label, key) in sysLabels"
            :key="key"
            type="button"
            class="if-fpill"
            :class="{ active: sys === key }"
            @click="sys = key"
          >{{ label }}</button>
        </div>
      </div>
    </div>

    <div class="guide-grid">
      <a v-for="g in localFiltered" :key="g.url" class="guide-card if-card" :href="hrefOf(g.url)" target="_blank" rel="noopener">
        <div class="guide-top">
          <span class="if-pill if-pill-green">{{ pick('本地馆藏', 'Local archive') }}</span>
          <span class="if-pill if-pill-amber">{{ g.type }} ↗</span>
        </div>
        <h3>{{ g.title }}</h3>
        <p class="if-muted">{{ isEn ? g.descEn : g.desc }}</p>
        <div class="guide-foot if-mono">{{ sysLabels[g.sys] }} · {{ pick('在新标签页打开 →', 'Open in new tab →') }}</div>
      </a>
    </div>

    <section class="sub-section">
      <div class="sub-head">
        <h2>{{ pick('Infocom 游戏说明书', 'Infocom Game Manuals') }}</h2>
        <p class="if-muted">{{ pick('早期文字冒险常常需要配合说明书里的道具图、地图与“防剧透验证问题”——例如 Zork Zero 的图形谜题。以下为游戏同目录下的 7 份 PDF。', 'Classic text adventures were packaged with feelies, maps and copy-protection puzzles — like Zork Zero’s graphic puzzles. Here are the 7 PDFs stored with the games.') }}</p>
      </div>
      <div class="manual-strip">
        <a v-for="m in INFICOM_MANUALS" :key="m.url" class="manual-item if-card" :href="hrefOf(m.url)" target="_blank" rel="noopener">
          <span class="if-pill if-pill-amber">PDF</span>
          <strong>{{ m.game }}</strong>
          <span class="if-mono manual-open">OPEN ↗</span>
        </a>
      </div>
    </section>

    <section class="sub-section">
      <div class="sub-head">
        <h2>{{ pick('在线创作环境与官方文档', 'Online Authoring Tools & Documentation') }}</h2>
        <p class="if-muted">{{ pick('不想安装本地工具？从 Borogove 直接开始写第一段 Inform 故事。', 'Don’t want to install anything locally? Start your first Inform story right in Borogove.') }}</p>
      </div>
      <div class="online-grid">
        <a v-for="o in ONLINE_AUTHORING" :key="o.url" class="online-card if-card" :href="o.url" target="_blank" rel="noopener">
          <span class="if-mono online-tag">{{ isEn ? (o.tagEn || o.tag) : o.tag }}</span>
          <h3>{{ o.title }}</h3>
          <p class="if-muted">{{ isEn ? o.descEn : o.desc }}</p>
        </a>
      </div>
    </section>
  </div>
</template>

<style scoped>
.guides-page { padding-bottom: 76px; }
.filter-line { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.filter-label { font-family: var(--vp-font-family-mono); font-size: 11px; color: var(--if-muted); }
.pill-group { display: flex; gap: 6px; flex-wrap: wrap; }
.guide-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
.guide-card { padding: 21px; display: flex; flex-direction: column; gap: 8px; color: var(--if-text); transition: border-color .2s, transform .2s; min-width: 0; }
.guide-card:hover { border-color: var(--if-brand); transform: translateY(-2px); }
.guide-top { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 6px; }
.guide-card h3 { font-family: "Noto Serif SC", Georgia, serif; font-size: 17.5px; margin: 6px 0 2px; line-height: 1.42; overflow-wrap: break-word; }
.guide-card p { margin: 0; font-size: 13px; line-height: 1.65; flex: 1; }
.guide-foot { font-size: 11px; color: var(--if-brand); margin-top: 8px; }

.sub-section { margin-top: 54px; padding-top: 40px; border-top: 1px solid var(--if-line); }
.sub-head { margin-bottom: 22px; }
.sub-head h2 { font-family: "Noto Serif SC", Georgia, serif; font-size: 26px; margin: 0 0 6px; color: var(--if-text); }
.sub-head p { font-size: 14px; margin: 0; max-width: 760px; line-height: 1.7; }
.manual-strip { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
.manual-item { padding: 15px 16px; display: flex; align-items: center; gap: 10px; color: var(--if-text); flex-wrap: wrap; }
.manual-item:hover { border-color: var(--if-brand); }
.manual-item strong { font-size: 13.5px; font-family: "Noto Serif SC", Georgia, serif; }
.manual-open { margin-left: auto; font-size: 10px; color: var(--if-muted); }

.online-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
.online-card { padding: 19px; color: var(--if-text); }
.online-card:hover { border-color: var(--if-brand); }
.online-tag { font-size: 11px; color: var(--if-brand); }
.online-card h3 { font-family: "Noto Serif SC", Georgia, serif; font-size: 16.5px; margin: 6px 0 6px; overflow-wrap: break-word; }
.online-card p { margin: 0; font-size: 12.5px; line-height: 1.65; }

@media (max-width: 1060px) { .guide-grid, .online-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } .manual-strip { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (max-width: 700px) { .guide-grid, .online-grid, .manual-strip { grid-template-columns: 1fr; } .sub-head h2 { font-size: 22px; } .sub-section { margin-top: 38px; padding-top: 30px; } }
</style>
